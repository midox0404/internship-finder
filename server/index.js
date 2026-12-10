import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Store } from './store.js';
import { scoreOpportunity } from './scorer.js';
import { generateApplicationKit } from './generator.js';
import { discoverLiveJobs, parseRawListing } from './discovery.js';
import { applicationsToCsv, exportCsvToPath } from './exporter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_BASE_DIR = path.resolve(__dirname, '..');
const DEFAULT_DOWNLOADS_DIR = '/home/hamidoullahlat/Downloads';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.doc': 'application/msword',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

async function readBody(req, maxBytes = 20 * 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) throw new Error('Request payload too large');
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error('Invalid JSON payload');
  }
}

function computeStats(applications) {
  const byStatus = { new: 0, shortlisted: 0, applied: 0, interview: 0, offer: 0, archived: 0 };
  let scoreSum = 0;
  let scoredCount = 0;
  let urgentDeadlines = 0;
  const today = new Date().toISOString().slice(0, 10);
  const soon = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

  for (const app of applications) {
    if (byStatus[app.status] !== undefined) byStatus[app.status]++;
    if (typeof app.match?.score === 'number') {
      scoreSum += app.match.score;
      scoredCount++;
    }
    if (app.deadline && !['applied', 'offer', 'archived'].includes(app.status)) {
      if (app.deadline >= today && app.deadline <= soon) urgentDeadlines++;
    }
  }

  return {
    total: applications.length,
    byStatus,
    avgScore: scoredCount ? Math.round(scoreSum / scoredCount) : 0,
    urgentDeadlines
  };
}

export function createAppServer({ baseDir = DEFAULT_BASE_DIR, downloadsDir = DEFAULT_DOWNLOADS_DIR } = {}) {
  const store = new Store(baseDir);
  const webDir = path.join(DEFAULT_BASE_DIR, 'web');

  const server = http.createServer(async (req, res) => {
    try {
      const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const pathname = decodeURIComponent(urlObj.pathname);
      const method = req.method || 'GET';

      // --- API Routes ---
      if (pathname.startsWith('/api/')) {
        if (method === 'GET' && pathname === '/api/health') {
          return sendJson(res, 200, { ok: true, timestamp: new Date().toISOString() });
        }

        if (method === 'GET' && pathname === '/api/bootstrap') {
          const [profile, tracks, templates, sources, cvs, applications] = await Promise.all([
            store.getProfile(),
            store.getTracks(),
            store.getTemplates(),
            store.getSources(),
            store.listCvs(),
            store.listApplications()
          ]);
          return sendJson(res, 200, {
            profile,
            tracks,
            templates,
            sources,
            cvs,
            applications,
            stats: computeStats(applications)
          });
        }

        // Applications CRUD
        if (method === 'GET' && pathname === '/api/applications') {
          const applications = await store.listApplications();
          return sendJson(res, 200, { applications, stats: computeStats(applications) });
        }

        if (method === 'POST' && pathname === '/api/applications') {
          const body = await readBody(req);
          const [profile, tracks] = await Promise.all([store.getProfile(), store.getTracks()]);
          const match = scoreOpportunity(body, profile, tracks);
          const created = await store.createApplication({
            ...body,
            language: body.language || match.language,
            trackId: body.trackId || match.bestTrack?.id || '',
            cvUsed: body.cvUsed || match.bestTrack?.cvFile || '',
            match
          });
          return sendJson(res, 201, { application: created });
        }

        if (method === 'POST' && pathname === '/api/applications/rescore') {
          const [profile, tracks, applications] = await Promise.all([
            store.getProfile(),
            store.getTracks(),
            store.listApplications()
          ]);
          const rescored = applications.map((app) => {
            const match = scoreOpportunity(app, profile, tracks);
            return {
              ...app,
              match,
              trackId: app.trackId || match.bestTrack?.id || '',
              cvUsed: app.cvUsed || match.bestTrack?.cvFile || ''
            };
          });
          await store.saveApplications(rescored);
          return sendJson(res, 200, { applications: rescored, stats: computeStats(rescored) });
        }

        const appKitMatch = /^\/api\/applications\/([^/]+)\/kit$/.exec(pathname);
        if (method === 'POST' && appKitMatch) {
          const id = appKitMatch[1];
          const body = await readBody(req);
          const [app, profile, tracks, templates] = await Promise.all([
            store.getApplication(id),
            store.getProfile(),
            store.getTracks(),
            store.getTemplates()
          ]);
          if (!app) return sendJson(res, 404, { error: 'Application not found' });
          const kit = generateApplicationKit(app, profile, tracks, templates, body.language);
          return sendJson(res, 200, { kit });
        }

        const appItemMatch = /^\/api\/applications\/([^/]+)$/.exec(pathname);
        if (appItemMatch) {
          const id = appItemMatch[1];
          if (method === 'GET') {
            const app = await store.getApplication(id);
            if (!app) return sendJson(res, 404, { error: 'Application not found' });
            return sendJson(res, 200, { application: app });
          }
          if (method === 'PATCH') {
            const body = await readBody(req);
            const existing = await store.getApplication(id);
            if (!existing) return sendJson(res, 404, { error: 'Application not found' });
            const shouldRescore = ['title', 'company', 'location', 'contractType', 'description', 'language'].some((k) => k in body);
            let match = existing.match;
            if (shouldRescore) {
              const [profile, tracks] = await Promise.all([store.getProfile(), store.getTracks()]);
              match = scoreOpportunity({ ...existing, ...body }, profile, tracks);
            }
            const updated = await store.updateApplication(id, { ...body, match });
            return sendJson(res, 200, { application: updated });
          }
          if (method === 'DELETE') {
            const deleted = await store.deleteApplication(id);
            if (!deleted) return sendJson(res, 404, { error: 'Application not found' });
            return sendJson(res, 200, { deleted: id });
          }
        }

        // Smart Import & Live Discovery
        if (method === 'POST' && pathname === '/api/import') {
          const body = await readBody(req);
          const [profile, tracks] = await Promise.all([store.getProfile(), store.getTracks()]);
          const parsed = await parseRawListing(body, profile, tracks);
          if (body.save === true) {
            const created = await store.createApplication({ ...parsed, status: body.status || 'new' });
            return sendJson(res, 201, { parsed, application: created });
          }
          return sendJson(res, 200, { parsed });
        }

        if (method === 'POST' && pathname === '/api/discover') {
          const body = await readBody(req);
          const [sources, profile, tracks] = await Promise.all([
            store.getSources(),
            store.getProfile(),
            store.getTracks()
          ]);
          const discovery = await discoverLiveJobs({ query: body.query || '', sources, profile, tracks });
          return sendJson(res, 200, discovery);
        }

        // Resources CRUD
        if (pathname === '/api/resources/profile') {
          if (method === 'GET') return sendJson(res, 200, { profile: await store.getProfile() });
          if (method === 'PUT') {
            const body = await readBody(req);
            const profile = await store.saveProfile(body);
            return sendJson(res, 200, { profile });
          }
        }

        if (pathname === '/api/resources/tracks') {
          if (method === 'GET') return sendJson(res, 200, { tracks: await store.getTracks() });
          if (method === 'PUT') {
            const body = await readBody(req);
            const tracks = await store.saveTracks(body.tracks || body);
            return sendJson(res, 200, { tracks });
          }
        }

        if (pathname === '/api/resources/templates') {
          if (method === 'GET') return sendJson(res, 200, { templates: await store.getTemplates() });
          if (method === 'PUT') {
            const body = await readBody(req);
            const templates = await store.saveTemplates(body);
            return sendJson(res, 200, { templates });
          }
        }

        if (pathname === '/api/resources/sources') {
          if (method === 'GET') return sendJson(res, 200, { sources: await store.getSources() });
          if (method === 'PUT') {
            const body = await readBody(req);
            const sources = await store.saveSources(body);
            return sendJson(res, 200, { sources });
          }
        }

        // CV Library
        if (pathname === '/api/resources/cvs') {
          if (method === 'GET') return sendJson(res, 200, { cvs: await store.listCvs() });
          if (method === 'POST') {
            const body = await readBody(req);
            if (!body.filename || !body.base64) {
              return sendJson(res, 400, { error: 'filename and base64 are required' });
            }
            const saved = await store.saveCv(body.filename, body.base64);
            return sendJson(res, 201, { cv: saved });
          }
        }

        const cvMatch = /^\/api\/resources\/cvs\/([^/]+)$/.exec(pathname);
        if (cvMatch) {
          const filename = cvMatch[1];
          if (method === 'GET') {
            try {
              const file = await store.getCvFile(filename);
              const ext = path.extname(file.name).toLowerCase();
              res.writeHead(200, {
                'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
                'Content-Disposition': `attachment; filename="${file.name}"`,
                'Content-Length': file.data.length
              });
              return res.end(file.data);
            } catch {
              return sendJson(res, 404, { error: 'CV file not found' });
            }
          }
          if (method === 'DELETE') {
            try {
              const result = await store.deleteCv(filename);
              return sendJson(res, 200, result);
            } catch {
              return sendJson(res, 404, { error: 'CV file not found' });
            }
          }
        }

        // Export CSV
        if (method === 'GET' && pathname === '/api/export/csv') {
          const applications = await store.listApplications();
          const csv = applicationsToCsv(applications);
          res.writeHead(200, {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': 'attachment; filename="Internship_Finder_Pipeline.csv"',
            'Content-Length': Buffer.byteLength(csv)
          });
          return res.end(csv);
        }

        if (method === 'POST' && pathname === '/api/export/downloads') {
          const applications = await store.listApplications();
          const target = path.join(downloadsDir, 'Internship_Finder_Pipeline.csv');
          const result = await exportCsvToPath(applications, target);
          return sendJson(res, 200, result);
        }

        return sendJson(res, 404, { error: 'API route not found' });
      }

      // --- Static Frontend Files ---
      const requested = pathname === '/' ? '/index.html' : pathname;
      const safePath = path.normalize(requested).replace(/^(\.\.[/\\])+/, '');
      const filePath = path.join(webDir, safePath);
      if (!filePath.startsWith(webDir)) {
        res.writeHead(403);
        return res.end('Forbidden');
      }

      try {
        const data = await fs.readFile(filePath);
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Cache-Control': 'no-cache'
        });
        return res.end(data);
      } catch {
        const indexData = await fs.readFile(path.join(webDir, 'index.html'));
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(indexData);
      }
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Server error' });
    }
  });

  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const port = Number(process.env.PORT || 3080);
  const host = process.env.HOST;
  const server = createAppServer();
  const onReady = () => {
    console.log(`Internship Finder running at http://localhost:${port}`);
  };
  if (host) server.listen(port, host, onReady);
  else server.listen(port, onReady);
}
