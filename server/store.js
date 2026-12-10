import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

export const ALLOWED_STATUSES = [
  'new',
  'shortlisted',
  'applied',
  'interview',
  'offer',
  'archived'
];

export const ALLOWED_CV_EXTS = new Set(['.pdf', '.docx', '.doc', '.md', '.txt']);

export class Store {
  constructor(baseDir) {
    this.baseDir = baseDir;
    this.resourcesDir = path.join(baseDir, 'resources');
    this.cvsDir = path.join(this.resourcesDir, 'cvs');
    this.dataDir = path.join(baseDir, 'data');
  }

  async ensureDirs() {
    await fs.mkdir(this.resourcesDir, { recursive: true });
    await fs.mkdir(this.cvsDir, { recursive: true });
    await fs.mkdir(this.dataDir, { recursive: true });
  }

  async _readJson(filePath, fallback) {
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      return JSON.parse(raw);
    } catch (err) {
      if (err.code === 'ENOENT') return fallback;
      throw err;
    }
  }

  async _writeJsonAtomic(filePath, data) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
    await fs.rename(tmp, filePath);
  }

  // --- Resources ---
  async getProfile() {
    return this._readJson(path.join(this.resourcesDir, 'profile.json'), {});
  }

  async saveProfile(profile) {
    const updated = {
      ...profile,
      meta: {
        ...(profile.meta || {}),
        lastRenewed: new Date().toISOString().slice(0, 10)
      }
    };
    await this._writeJsonAtomic(path.join(this.resourcesDir, 'profile.json'), updated);
    return updated;
  }

  async getTracks() {
    return this._readJson(path.join(this.resourcesDir, 'tracks.json'), []);
  }

  async saveTracks(tracks) {
    if (!Array.isArray(tracks)) throw new Error('Tracks must be an array');
    await this._writeJsonAtomic(path.join(this.resourcesDir, 'tracks.json'), tracks);
    return tracks;
  }

  async getTemplates() {
    return this._readJson(path.join(this.resourcesDir, 'templates.json'), {});
  }

  async saveTemplates(templates) {
    await this._writeJsonAtomic(path.join(this.resourcesDir, 'templates.json'), templates);
    return templates;
  }

  async getSources() {
    return this._readJson(path.join(this.resourcesDir, 'sources.json'), { liveFeeds: [], targetedPortals: [] });
  }

  async saveSources(sources) {
    await this._writeJsonAtomic(path.join(this.resourcesDir, 'sources.json'), sources);
    return sources;
  }

  // --- CV Files ---
  sanitizeFilename(name) {
    const base = path.basename(String(name || '').trim());
    const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '_');
    const ext = path.extname(cleaned).toLowerCase();
    if (!cleaned || !ALLOWED_CV_EXTS.has(ext)) {
      throw new Error('Unsupported file type. Upload PDF, DOCX, DOC, MD, or TXT.');
    }
    return cleaned;
  }

  async listCvs() {
    await this.ensureDirs();
    const entries = await fs.readdir(this.cvsDir, { withFileTypes: true });
    const items = [];
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (!ALLOWED_CV_EXTS.has(ext)) continue;
      const fullPath = path.join(this.cvsDir, entry.name);
      const stat = await fs.stat(fullPath);
      items.push({
        name: entry.name,
        ext: ext.slice(1).toUpperCase(),
        sizeBytes: stat.size,
        updatedAt: stat.mtime.toISOString()
      });
    }
    return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async saveCv(filename, base64Data) {
    await this.ensureDirs();
    const safeName = this.sanitizeFilename(filename);
    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.length === 0) throw new Error('Uploaded file is empty.');
    if (buffer.length > 15 * 1024 * 1024) throw new Error('File exceeds 15 MB limit.');
    const target = path.join(this.cvsDir, safeName);
    await fs.writeFile(target, buffer);
    const stat = await fs.stat(target);
    return {
      name: safeName,
      ext: path.extname(safeName).slice(1).toUpperCase(),
      sizeBytes: stat.size,
      updatedAt: stat.mtime.toISOString()
    };
  }

  async getCvFile(filename) {
    const safeName = this.sanitizeFilename(filename);
    const fullPath = path.join(this.cvsDir, safeName);
    const data = await fs.readFile(fullPath);
    return { name: safeName, data, fullPath };
  }

  async deleteCv(filename) {
    const safeName = this.sanitizeFilename(filename);
    const fullPath = path.join(this.cvsDir, safeName);
    await fs.unlink(fullPath);
    return { deleted: safeName };
  }

  // --- Applications Pipeline ---
  async listApplications() {
    return this._readJson(path.join(this.dataDir, 'applications.json'), []);
  }

  async saveApplications(apps) {
    await this._writeJsonAtomic(path.join(this.dataDir, 'applications.json'), apps);
    return apps;
  }

  async getApplication(id) {
    const apps = await this.listApplications();
    return apps.find((a) => a.id === id) || null;
  }

  async createApplication(input) {
    const apps = await this.listApplications();
    const now = new Date().toISOString();
    const nextNum = apps.reduce((max, a) => {
      const m = /^APP-(\d+)$/.exec(a.id || '');
      return m ? Math.max(max, Number(m[1])) : max;
    }, 0) + 1;
    const id = `APP-${String(nextNum).padStart(3, '0')}`;
    const status = ALLOWED_STATUSES.includes(input.status) ? input.status : 'new';

    const record = {
      id,
      title: String(input.title || 'Untitled Internship').trim(),
      company: String(input.company || 'Unknown Company').trim(),
      location: String(input.location || 'Casablanca, Maroc').trim(),
      contractType: String(input.contractType || 'Stage PFE (6 mois)').trim(),
      source: String(input.source || 'Manual').trim(),
      applyUrl: String(input.applyUrl || '').trim(),
      deadline: String(input.deadline || '').trim(),
      appliedDate: status === 'applied' ? (input.appliedDate || now.slice(0, 10)) : String(input.appliedDate || '').trim(),
      followUpDate: String(input.followUpDate || '').trim(),
      contact: String(input.contact || '').trim(),
      description: String(input.description || '').trim(),
      notes: String(input.notes || '').trim(),
      status,
      language: input.language || 'fr',
      trackId: input.trackId || '',
      cvUsed: input.cvUsed || '',
      match: input.match || null,
      createdAt: now,
      updatedAt: now
    };

    apps.unshift(record);
    await this.saveApplications(apps);
    return record;
  }

  async updateApplication(id, patch) {
    const apps = await this.listApplications();
    const idx = apps.findIndex((a) => a.id === id);
    if (idx === -1) return null;

    const current = apps[idx];
    const nextStatus = patch.status && ALLOWED_STATUSES.includes(patch.status)
      ? patch.status
      : current.status;

    const appliedDate =
      patch.appliedDate !== undefined
        ? patch.appliedDate
        : (nextStatus === 'applied' && !current.appliedDate ? new Date().toISOString().slice(0, 10) : current.appliedDate);

    const updated = {
      ...current,
      ...patch,
      id: current.id,
      status: nextStatus,
      appliedDate,
      updatedAt: new Date().toISOString()
    };
    apps[idx] = updated;
    await this.saveApplications(apps);
    return updated;
  }

  async deleteApplication(id) {
    const apps = await this.listApplications();
    const filtered = apps.filter((a) => a.id !== id);
    if (filtered.length === apps.length) return false;
    await this.saveApplications(filtered);
    return true;
  }
}
