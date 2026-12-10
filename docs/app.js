import {
  scoreOpportunity,
  generateApplicationKit,
  parseRawListingClient,
  applicationsToCsv,
  discoverLiveJobsClient,
  loadLocalState,
  saveLocalState
} from './client-engine.js';

const state = {
  mode: 'server', // 'server' | 'browser'
  profile: {},
  tracks: [],
  templates: {},
  sources: { liveFeeds: [], targetedPortals: [] },
  cvs: [],
  applications: [],
  stats: {},
  view: 'pipeline',
  pipelineMode: 'table',
  activeAppId: null,
  kitLang: 'fr'
};

const STATUS_LABELS = {
  new: 'New',
  shortlisted: 'Shortlisted',
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  archived: 'Archived'
};

const VIEW_META = {
  pipeline: ['Pipeline', 'Track active internships, match scores, deadlines, and tailored application kits.'],
  discover: ['Discover & Import', 'Paste any LinkedIn or portal offer to score it instantly, or scan live open feeds.'],
  resources: ['Resources Studio', 'Renew your profile, career tracks, CV library, cover letter templates, and target portals.']
};

function persistIfBrowser() {
  if (state.mode !== 'browser') return;
  saveLocalState({
    profile: state.profile,
    tracks: state.tracks,
    templates: state.templates,
    sources: state.sources,
    cvs: state.cvs,
    applications: state.applications
  });
}

async function detectMode() {
  if (window.__INTERNSHIP_SEED__ || window.location.protocol === 'file:') {
    return 'browser';
  }
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') {
    try {
      const res = await fetch('/api/health', { signal: AbortSignal.timeout(1200) });
      if (res.ok) return 'server';
    } catch {
      return 'browser';
    }
  }
  return 'browser';
}

async function loadSeedData() {
  if (window.__INTERNSHIP_SEED__) return window.__INTERNSHIP_SEED__;
  const res = await fetch('./seed-data.json');
  if (!res.ok) throw new Error('Could not load seed-data.json');
  return res.json();
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

// Unified Data Layer (Server API or Browser Local Engine)
const backend = {
  async bootstrap() {
    state.mode = await detectMode();
    if (state.mode === 'server') {
      return api('/api/bootstrap');
    }
    const saved = loadLocalState();
    if (saved && saved.profile && Array.isArray(saved.applications)) {
      return saved;
    }
    const seed = await loadSeedData();
    saveLocalState(seed);
    return seed;
  },

  async createApplication(body) {
    if (state.mode === 'server') {
      return api('/api/applications', { method: 'POST', body: JSON.stringify(body) });
    }
    const now = new Date().toISOString();
    const nextNum = state.applications.reduce((max, a) => {
      const m = /^APP-(\d+)$/.exec(a.id || '');
      return m ? Math.max(max, Number(m[1])) : max;
    }, 0) + 1;
    const match = scoreOpportunity(body, state.profile, state.tracks);
    const application = {
      id: `APP-${String(nextNum).padStart(3, '0')}`,
      title: String(body.title || 'Untitled Internship').trim(),
      company: String(body.company || 'Unknown Company').trim(),
      location: String(body.location || 'Casablanca, Maroc').trim(),
      contractType: String(body.contractType || 'Stage PFE (6 mois)').trim(),
      source: String(body.source || 'Manual').trim(),
      applyUrl: String(body.applyUrl || '').trim(),
      deadline: String(body.deadline || '').trim(),
      appliedDate: body.status === 'applied' ? now.slice(0, 10) : String(body.appliedDate || '').trim(),
      followUpDate: String(body.followUpDate || '').trim(),
      contact: String(body.contact || '').trim(),
      description: String(body.description || '').trim(),
      notes: String(body.notes || '').trim(),
      status: body.status || 'new',
      language: body.language || match.language,
      trackId: body.trackId || match.bestTrack?.id || '',
      cvUsed: body.cvUsed || match.bestTrack?.cvFile || '',
      match,
      createdAt: now,
      updatedAt: now
    };
    return { application };
  },

  async updateApplication(id, patch) {
    if (state.mode === 'server') {
      return api(`/api/applications/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(patch) });
    }
    const existing = state.applications.find((a) => a.id === id);
    if (!existing) throw new Error('Application not found');
    const next = { ...existing, ...patch, updatedAt: new Date().toISOString() };
    if (patch.status === 'applied' && !next.appliedDate) next.appliedDate = new Date().toISOString().slice(0, 10);
    if (['title', 'company', 'location', 'contractType', 'description', 'language'].some((k) => k in patch)) {
      next.match = scoreOpportunity(next, state.profile, state.tracks);
    }
    return { application: next };
  },

  async deleteApplication(id) {
    if (state.mode === 'server') {
      return api(`/api/applications/${encodeURIComponent(id)}`, { method: 'DELETE' });
    }
    return { deleted: id };
  },

  async importListing(payload) {
    if (state.mode === 'server') {
      return api('/api/import', { method: 'POST', body: JSON.stringify(payload) });
    }
    const parsed = parseRawListingClient(payload, state.profile, state.tracks);
    if (payload.save) {
      const { application } = await this.createApplication({ ...parsed, status: payload.status || 'new' });
      return { parsed, application };
    }
    return { parsed };
  },

  async discover(query) {
    if (state.mode === 'server') {
      return api('/api/discover', { method: 'POST', body: JSON.stringify({ query }) });
    }
    return discoverLiveJobsClient(query, state.profile, state.tracks, state.sources);
  },

  async generateKit(id, language) {
    if (state.mode === 'server') {
      return api(`/api/applications/${encodeURIComponent(id)}/kit`, { method: 'POST', body: JSON.stringify({ language }) });
    }
    const app = state.applications.find((a) => a.id === id);
    if (!app) throw new Error('Application not found');
    return { kit: generateApplicationKit(app, state.profile, state.tracks, state.templates, language) };
  },

  async rescoreAll() {
    if (state.mode === 'server') {
      return api('/api/applications/rescore', { method: 'POST' });
    }
    const applications = state.applications.map((app) => {
      const match = scoreOpportunity(app, state.profile, state.tracks);
      return { ...app, match, trackId: app.trackId || match.bestTrack?.id || '', cvUsed: app.cvUsed || match.bestTrack?.cvFile || '' };
    });
    return { applications };
  },

  async saveProfile(profile) {
    if (state.mode === 'server') {
      return api('/api/resources/profile', { method: 'PUT', body: JSON.stringify(profile) });
    }
    const updated = { ...profile, meta: { ...(profile.meta || {}), lastRenewed: new Date().toISOString().slice(0, 10) } };
    return { profile: updated };
  },

  async saveTracks(tracks) {
    if (state.mode === 'server') {
      return api('/api/resources/tracks', { method: 'PUT', body: JSON.stringify({ tracks }) });
    }
    return { tracks };
  },

  async saveTemplates(templates) {
    if (state.mode === 'server') {
      return api('/api/resources/templates', { method: 'PUT', body: JSON.stringify(templates) });
    }
    return { templates };
  },

  async saveSources(sources) {
    if (state.mode === 'server') {
      return api('/api/resources/sources', { method: 'PUT', body: JSON.stringify(sources) });
    }
    return { sources };
  },

  async uploadCv(filename, base64, sizeBytes) {
    if (state.mode === 'server') {
      return api('/api/resources/cvs', { method: 'POST', body: JSON.stringify({ filename, base64 }) });
    }
    const ext = (filename.split('.').pop() || 'PDF').toUpperCase();
    return {
      cv: {
        name: filename,
        ext,
        sizeBytes: sizeBytes || Math.round(base64.length * 0.75),
        updatedAt: new Date().toISOString(),
        dataUrl: `data:application/octet-stream;base64,${base64}`
      }
    };
  },

  async deleteCv(name) {
    if (state.mode === 'server') {
      return api(`/api/resources/cvs/${encodeURIComponent(name)}`, { method: 'DELETE' });
    }
    return { deleted: name };
  }
};

function escapeHtml(str = '') {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 3400);
}

function scoreClass(score) {
  if (score >= 78) return 'score-high';
  if (score >= 60) return 'score-mid';
  return 'score-low';
}

function deadlineClass(dateStr, status) {
  if (!dateStr || ['applied', 'offer', 'archived'].includes(status)) return '';
  const diffDays = Math.ceil((new Date(dateStr) - new Date()) / 86400000);
  if (diffDays <= 2) return 'deadline-urgent';
  if (diffDays <= 7) return 'deadline-soon';
  return '';
}

function formatBytes(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

// --- Bootstrap ---
async function loadBootstrap() {
  const data = await backend.bootstrap();
  state.profile = data.profile || {};
  state.tracks = data.tracks || [];
  state.templates = data.templates || {};
  state.sources = data.sources || { liveFeeds: [], targetedPortals: [] };
  state.cvs = data.cvs || [];
  state.applications = data.applications || [];

  // Hide server-only Downloads sync button when running on GitHub Pages / offline browser mode
  const dlBtn = document.getElementById('btnExportDownloads');
  if (state.mode === 'browser') {
    dlBtn.classList.add('hidden');
  } else {
    dlBtn.classList.remove('hidden');
  }

  renderAll();
}

function recomputeLocalStats() {
  const byStatus = { new: 0, shortlisted: 0, applied: 0, interview: 0, offer: 0, archived: 0 };
  let sum = 0, cnt = 0, urgent = 0;
  const today = new Date().toISOString().slice(0, 10);
  const soon = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  for (const a of state.applications) {
    if (byStatus[a.status] !== undefined) byStatus[a.status]++;
    if (typeof a.match?.score === 'number') { sum += a.match.score; cnt++; }
    if (a.deadline && !['applied', 'offer', 'archived'].includes(a.status) && a.deadline >= today && a.deadline <= soon) urgent++;
  }
  state.stats = { total: state.applications.length, byStatus, avgScore: cnt ? Math.round(sum / cnt) : 0, urgentDeadlines: urgent };
}

function renderAll() {
  recomputeLocalStats();
  renderSidebar();
  renderPipeline();
  renderPortals();
  renderResources();
}

function renderSidebar() {
  document.getElementById('sidebarName').textContent = state.profile.identity?.fullName || 'Candidate';
  document.getElementById('sidebarSeason').textContent = state.profile.identity?.targetSeason || 'Stage PFE 2027';
  const modeTag = state.mode === 'browser' ? 'Browser sync' : 'Local server';
  document.getElementById('sidebarRenewed').textContent = state.profile.meta?.lastRenewed
    ? `${modeTag} · ${state.profile.meta.lastRenewed}`
    : modeTag;
  document.getElementById('navCountPipeline').textContent = String(state.applications.length);
  document.getElementById('navCountCvs').textContent = `${state.cvs.length} CV${state.cvs.length === 1 ? '' : 's'}`;
}

function switchView(view) {
  state.view = view;
  document.querySelectorAll('.nav-item').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.view === view));
  document.querySelectorAll('.view').forEach((sec) => sec.classList.toggle('is-active', sec.id === `view-${view}`));
  const [title, sub] = VIEW_META[view] || VIEW_META.pipeline;
  document.getElementById('pageTitle').textContent = title;
  document.getElementById('pageSubtitle').textContent = sub;
}

// --- Pipeline Rendering ---
function getFilteredApplications() {
  const q = document.getElementById('filterSearch').value.trim().toLowerCase();
  const status = document.getElementById('filterStatus').value;
  const track = document.getElementById('filterTrack').value;
  const sort = document.getElementById('filterSort').value;

  let list = state.applications.filter((a) => {
    if (status !== 'all' && a.status !== status) return false;
    const appTrack = a.trackId || a.match?.bestTrack?.id || '';
    if (track !== 'all' && appTrack !== track) return false;
    if (q) {
      const hay = `${a.title} ${a.company} ${a.location} ${a.source} ${(a.match?.matchedKeywords || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  list = [...list];
  if (sort === 'score') list.sort((a, b) => (b.match?.score || 0) - (a.match?.score || 0));
  else if (sort === 'deadline') list.sort((a, b) => (a.deadline || '9999-12-31').localeCompare(b.deadline || '9999-12-31'));
  else list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  return list;
}

function renderPipeline() {
  document.getElementById('statTotal').textContent = String(state.stats.total || 0);
  document.getElementById('statShortlisted').textContent = String(state.stats.byStatus?.shortlisted || 0);
  document.getElementById('statApplied').textContent = String(state.stats.byStatus?.applied || 0);
  document.getElementById('statInterview').textContent = String(state.stats.byStatus?.interview || 0);
  document.getElementById('statAvgScore').textContent = state.stats.avgScore ? `${state.stats.avgScore}%` : '—';
  document.getElementById('statUrgent').textContent = String(state.stats.urgentDeadlines || 0);

  const trackSelect = document.getElementById('filterTrack');
  const prevTrack = trackSelect.value;
  trackSelect.innerHTML = '<option value="all">All tracks</option>' +
    state.tracks.map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.code)} — ${escapeHtml(t.shortName)}</option>`).join('');
  if ([...trackSelect.options].some((o) => o.value === prevTrack)) trackSelect.value = prevTrack;

  const emptyEl = document.getElementById('pipelineEmpty');
  const tableWrap = document.getElementById('pipelineTableWrap');
  const boardWrap = document.getElementById('pipelineBoardWrap');

  if (state.applications.length === 0) {
    emptyEl.classList.remove('hidden');
    tableWrap.classList.add('hidden');
    boardWrap.classList.add('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  const rows = getFilteredApplications();

  if (state.pipelineMode === 'table') {
    tableWrap.classList.remove('hidden');
    boardWrap.classList.add('hidden');
    const tbody = document.getElementById('pipelineTableBody');
    if (rows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--ink-muted);padding:28px;">No internships match your active filters.</td></tr>';
      return;
    }
    tbody.innerHTML = rows.map((a) => {
      const score = a.match?.score ?? 0;
      const trackObj = state.tracks.find((t) => t.id === (a.trackId || a.match?.bestTrack?.id));
      const trackLabel = trackObj ? `${trackObj.code} · ${trackObj.shortName}` : (a.match?.bestTrack?.shortName || 'General');
      const dCls = deadlineClass(a.deadline, a.status);
      return `
        <tr data-id="${escapeHtml(a.id)}">
          <td>
            <span class="cell-title">${escapeHtml(a.title)}</span>
            <span class="cell-company">${escapeHtml(a.company)}</span>
          </td>
          <td><span class="chip chip-neutral">${escapeHtml(trackLabel)}</span></td>
          <td>${escapeHtml(a.location || '—')}</td>
          <td><span class="score-pill ${scoreClass(score)}">${score}%</span></td>
          <td class="tabular ${dCls}">${escapeHtml(a.deadline || '—')}</td>
          <td><span class="status-pill status-${escapeHtml(a.status)}">${escapeHtml(STATUS_LABELS[a.status] || a.status)}</span></td>
          <td class="col-actions">
            ${a.applyUrl ? `<a class="btn btn-ghost btn-sm" href="${escapeHtml(a.applyUrl)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Apply</a>` : ''}
            <button class="btn btn-secondary btn-sm" data-open-kit="${escapeHtml(a.id)}" onclick="event.stopPropagation()">Kit</button>
          </td>
        </tr>
      `;
    }).join('');
  } else {
    tableWrap.classList.add('hidden');
    boardWrap.classList.remove('hidden');
    const cols = ['new', 'shortlisted', 'applied', 'interview', 'offer'];
    boardWrap.innerHTML = cols.map((st) => {
      const colApps = rows.filter((a) => a.status === st);
      return `
        <div class="board-col">
          <div class="board-col-head">
            <span>${STATUS_LABELS[st]}</span>
            <span class="nav-count">${colApps.length}</span>
          </div>
          ${colApps.length === 0 ? '<div class="muted" style="font-size:12px;">No items</div>' : colApps.map((a) => `
            <div class="board-card" data-id="${escapeHtml(a.id)}">
              <div class="board-card-title">${escapeHtml(a.title)}</div>
              <div class="cell-company">${escapeHtml(a.company)}</div>
              <div class="board-card-meta">
                <span class="score-pill ${scoreClass(a.match?.score || 0)}">${a.match?.score || 0}%</span>
                <span class="tabular ${deadlineClass(a.deadline, a.status)}">${escapeHtml(a.deadline || a.location || '')}</span>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }).join('');
  }
}

// --- Discover & Import ---
function renderPortals() {
  const query = document.getElementById('discoverQuery').value.trim();
  const portals = state.sources?.targetedPortals || [];
  document.getElementById('portalGrid').innerHTML = portals.map((p) => {
    const q = query || p.defaultQuery || 'stage PFE';
    const url = String(p.urlTemplate || '').replace('{{query}}', encodeURIComponent(q));
    return `
      <a class="portal-card" href="${escapeHtml(url)}" target="_blank" rel="noopener">
        <span class="portal-name">${escapeHtml(p.name)}</span>
        <span class="portal-meta">${escapeHtml(p.region || '')} — ${escapeHtml(p.category || '')}</span>
      </a>
    `;
  }).join('');
}

async function handleImport(save) {
  const payload = {
    applyUrl: document.getElementById('impUrl').value.trim(),
    title: document.getElementById('impTitle').value.trim(),
    company: document.getElementById('impCompany').value.trim(),
    location: document.getElementById('impLocation').value.trim(),
    deadline: document.getElementById('impDeadline').value,
    rawText: document.getElementById('impRawText').value.trim(),
    save
  };
  if (!payload.applyUrl && !payload.rawText && !payload.title) {
    showToast('Paste a job description, title, or URL first.');
    return;
  }
  try {
    const res = await backend.importListing(payload);
    const p = res.parsed;
    const preview = document.getElementById('importPreview');
    preview.classList.remove('hidden');
    preview.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;">
        <div><strong>${escapeHtml(p.title)}</strong> — ${escapeHtml(p.company)} (${escapeHtml(p.location)})</div>
        <span class="score-pill ${scoreClass(p.match?.score || 0)}">${p.match?.score || 0}% ${escapeHtml(p.match?.grade || '')}</span>
      </div>
      <div class="muted" style="margin-bottom:8px;">
        Track: <strong>${escapeHtml(p.match?.bestTrack?.name || 'General')}</strong> | Language: <strong>${escapeHtml((p.language || 'fr').toUpperCase())}</strong>
        ${p.fetchNote ? `<br>${escapeHtml(p.fetchNote)}` : ''}
      </div>
      <div class="chip-wrap">
        ${(p.match?.matchedKeywords || []).map((k) => `<span class="chip chip-match">${escapeHtml(k)}</span>`).join('')}
        ${(p.match?.missingKeywords || []).map((k) => `<span class="chip chip-gap">Gap: ${escapeHtml(k)}</span>`).join('')}
      </div>
    `;
    if (save && res.application) {
      state.applications.unshift(res.application);
      persistIfBrowser();
      renderAll();
      ['impUrl', 'impTitle', 'impCompany', 'impLocation', 'impDeadline', 'impRawText'].forEach((id) => { document.getElementById(id).value = ''; });
      showToast(`Saved ${res.application.id} (${res.application.match?.score || 0}% match)`);
      openDrawer(res.application.id);
    } else {
      showToast(`Scored at ${p.match?.score || 0}% — ready to save.`);
    }
  } catch (err) {
    showToast(err.message);
  }
}

async function runLiveDiscovery() {
  const btn = document.getElementById('btnRunDiscover');
  const query = document.getElementById('discoverQuery').value.trim();
  btn.disabled = true;
  btn.textContent = 'Scanning...';
  renderPortals();
  try {
    const data = await backend.discover(query);
    document.getElementById('feedStatusRow').innerHTML = (data.feedStatus || []).map((f) => `
      <span class="chip ${f.ok ? 'chip-match' : 'chip-gap'}">${escapeHtml(f.name)}: ${f.ok ? `${f.count} hits` : 'unavailable'}</span>
    `).join('');

    const wrap = document.getElementById('liveResultsWrap');
    if (!data.results || data.results.length === 0) {
      wrap.innerHTML = '<div class="muted">No live open-feed hits matched this query. Try broader English keywords or use the Moroccan corporate portals below.</div>';
    } else {
      wrap.innerHTML = data.results.map((item, idx) => `
        <div class="live-item">
          <div>
            <div style="font-weight:600;">${escapeHtml(item.title)}</div>
            <div class="cell-company">${escapeHtml(item.company)} — ${escapeHtml(item.location)} (${escapeHtml(item.source)})</div>
            <div class="chip-wrap" style="margin-top:6px;">
              <span class="score-pill ${scoreClass(item.match?.score || 0)}">${item.match?.score || 0}%</span>
              <span class="chip chip-neutral">${escapeHtml(item.match?.bestTrack?.shortName || 'General')}</span>
            </div>
          </div>
          <div class="btn-row">
            ${item.applyUrl ? `<a class="btn btn-ghost btn-sm" href="${escapeHtml(item.applyUrl)}" target="_blank" rel="noopener">View</a>` : ''}
            <button class="btn btn-primary btn-sm" data-save-live="${idx}">Save</button>
          </div>
        </div>
      `).join('');

      wrap.querySelectorAll('[data-save-live]').forEach((b) => {
        b.addEventListener('click', async () => {
          const item = data.results[Number(b.dataset.saveLive)];
          b.disabled = true;
          try {
            const created = await backend.createApplication({
              title: item.title, company: item.company, location: item.location,
              contractType: item.contractType, source: item.source, applyUrl: item.applyUrl,
              description: item.description, status: 'new'
            });
            state.applications.unshift(created.application);
            persistIfBrowser();
            renderAll();
            b.textContent = 'Saved';
            showToast(`Added ${item.company} to pipeline.`);
          } catch (err) {
            b.disabled = false;
            showToast(err.message);
          }
        });
      });
    }
  } catch (err) {
    showToast(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Scan live feeds';
  }
}

// --- Detail Drawer & Kit ---
function openDrawer(appId, initialTab = 'overview') {
  const app = state.applications.find((a) => a.id === appId);
  if (!app) return;
  state.activeAppId = appId;

  document.getElementById('drCompany').textContent = `${app.company} (${app.id})`;
  document.getElementById('drTitle').textContent = app.title;

  const m = app.match || { score: 0, grade: 'Unscored', breakdown: {}, matchedKeywords: [], missingKeywords: [], recommendation: '' };
  document.getElementById('drScore').textContent = `${m.score || 0}%`;
  document.getElementById('drGrade').textContent = `${m.grade || 'Match'} — ${m.bestTrack?.shortName || 'General'}`;
  document.getElementById('drRec').textContent = m.recommendation || '';

  const bd = m.breakdown || {};
  const bars = [
    ['Track alignment', bd.trackFit || 0, 40],
    ['Profile skills', bd.profileSkills || 0, 30],
    ['Location mobility', bd.locationFit || 0, 15],
    ['Internship level fit', bd.stageFit || 0, 15]
  ];
  document.getElementById('drBreakdown').innerHTML = bars.map(([label, val, max]) => `
    <div>
      <div class="bar-row-label"><span>${label}</span><span class="tabular">${val}/${max}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.round((val / max) * 100)}%"></div></div>
    </div>
  `).join('');

  document.getElementById('drMatchedKw').innerHTML = (m.matchedKeywords || []).length
    ? m.matchedKeywords.map((k) => `<span class="chip chip-match">${escapeHtml(k)}</span>`).join('')
    : '<span class="muted">Add full JD text to extract keywords.</span>';

  document.getElementById('drMissingKw').innerHTML = (m.missingKeywords || []).length
    ? m.missingKeywords.map((k) => `<span class="chip chip-gap">${escapeHtml(k)}</span>`).join('')
    : '<span class="chip chip-neutral">No major gaps detected</span>';

  const applyLink = document.getElementById('drApplyLink');
  if (app.applyUrl) {
    applyLink.href = app.applyUrl;
    applyLink.classList.remove('hidden');
  } else {
    applyLink.classList.add('hidden');
  }

  document.getElementById('drStatus').value = app.status || 'new';
  const trackSel = document.getElementById('drTrack');
  trackSel.innerHTML = state.tracks.map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.code)} — ${escapeHtml(t.name)}</option>`).join('');
  trackSel.value = app.trackId || m.bestTrack?.id || (state.tracks[0]?.id || '');

  document.getElementById('cvDatalist').innerHTML = state.cvs.map((c) => `<option value="${escapeHtml(c.name)}"></option>`).join('');
  document.getElementById('drCv').value = app.cvUsed || m.bestTrack?.cvFile || '';
  document.getElementById('drDeadline').value = app.deadline || '';
  document.getElementById('drAppliedDate').value = app.appliedDate || '';
  document.getElementById('drFollowUp').value = app.followUpDate || '';
  document.getElementById('drUrlInput').value = app.applyUrl || '';
  document.getElementById('drContact').value = app.contact || '';
  document.getElementById('drNotes').value = app.notes || '';
  document.getElementById('drDescription').value = app.description || '';

  state.kitLang = app.language === 'en' ? 'en' : 'fr';
  updateKitLangButtons();

  document.getElementById('drawerBackdrop').classList.remove('hidden');
  document.getElementById('detailDrawer').classList.remove('hidden');
  switchDrawerTab(initialTab);
}

function closeDrawer() {
  state.activeAppId = null;
  document.getElementById('drawerBackdrop').classList.add('hidden');
  document.getElementById('detailDrawer').classList.add('hidden');
}

function switchDrawerTab(tab) {
  document.querySelectorAll('.dtab').forEach((b) => b.classList.toggle('is-active', b.dataset.dtab === tab));
  document.querySelectorAll('.dtab-panel').forEach((p) => p.classList.toggle('is-active', p.id === `dtab-${tab}`));
  if (tab === 'kit') generateKitForActive();
}

function updateKitLangButtons() {
  document.getElementById('kitLangFr').classList.toggle('is-active', state.kitLang === 'fr');
  document.getElementById('kitLangEn').classList.toggle('is-active', state.kitLang === 'en');
}

async function generateKitForActive() {
  if (!state.activeAppId) return;
  try {
    const { kit } = await backend.generateKit(state.activeAppId, state.kitLang);
    document.getElementById('kitClSubject').value = kit.coverLetter.subject;
    document.getElementById('kitClBody').value = kit.coverLetter.body;
    document.getElementById('kitEmailSubject').value = kit.outreachEmail.subject;
    document.getElementById('kitEmailBody').value = kit.outreachEmail.body;
    const matchedCv = state.cvs.find((c) => c.name === kit.checklist.attachCv);
    const cvHref = state.mode === 'server'
      ? `/api/resources/cvs/${encodeURIComponent(kit.checklist.attachCv)}`
      : (matchedCv?.dataUrl || matchedCv?.downloadUrl || '');
    document.getElementById('kitChecklist').innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <div><strong>Recommended CV:</strong> <code>${escapeHtml(kit.checklist.attachCv)}</code></div>
        ${cvHref ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(cvHref)}" target="_blank" rel="noopener">Open / Download CV</a>` : ''}
      </div>
      <div style="margin-top:6px;"><strong>Track:</strong> ${escapeHtml(kit.recommendedTrack)} (${kit.matchScore}% match)</div>
      <ul>${(kit.checklist.interviewAngles || []).map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>
    `;
  } catch (err) {
    showToast(err.message);
  }
}

async function saveActiveAppChanges(includeDescription = false) {
  if (!state.activeAppId) return;
  const patch = {
    status: document.getElementById('drStatus').value,
    trackId: document.getElementById('drTrack').value,
    cvUsed: document.getElementById('drCv').value.trim(),
    deadline: document.getElementById('drDeadline').value,
    appliedDate: document.getElementById('drAppliedDate').value,
    followUpDate: document.getElementById('drFollowUp').value,
    applyUrl: document.getElementById('drUrlInput').value.trim(),
    contact: document.getElementById('drContact').value.trim(),
    notes: document.getElementById('drNotes').value.trim()
  };
  if (includeDescription) patch.description = document.getElementById('drDescription').value.trim();
  try {
    const { application } = await backend.updateApplication(state.activeAppId, patch);
    const idx = state.applications.findIndex((a) => a.id === application.id);
    if (idx !== -1) state.applications[idx] = application;
    persistIfBrowser();
    renderAll();
    openDrawer(application.id, 'overview');
    showToast('Saved changes.');
  } catch (err) {
    showToast(err.message);
  }
}

// --- Resources Studio ---
function renderResources() {
  const id = state.profile.identity || {};
  const sk = state.profile.skills || {};
  document.getElementById('profName').value = id.fullName || '';
  document.getElementById('profSeason').value = id.targetSeason || '';
  document.getElementById('profHeadline').value = id.headline || '';
  document.getElementById('profLocation').value = id.location || '';
  document.getElementById('profMobility').value = (id.mobility || []).join(', ');
  document.getElementById('profPhone').value = id.phone || '';
  document.getElementById('profEmail').value = id.email || '';
  document.getElementById('profLinkedin').value = id.linkedin || '';
  document.getElementById('profSummaryFr').value = state.profile.summary?.fr || '';
  document.getElementById('profSummaryEn').value = state.profile.summary?.en || '';
  document.getElementById('profSkillsData').value = (sk.dataAndBi || []).join(', ');
  document.getElementById('profSkillsCommercial').value = (sk.commercialAndMarketing || []).join(', ');
  document.getElementById('profSkillsTools').value = (sk.tools || []).join(', ');
  document.getElementById('profExperiencesJson').value = JSON.stringify({
    education: state.profile.education || [],
    experiences: state.profile.experiences || [],
    projects: state.profile.projects || [],
    languages: sk.languages || []
  }, null, 2);

  renderTracksEditor();
  renderCvList();

  document.getElementById('tplClFrSubject').value = state.templates?.coverLetter?.fr?.subject || '';
  document.getElementById('tplClFrBody').value = state.templates?.coverLetter?.fr?.body || '';
  document.getElementById('tplClEnSubject').value = state.templates?.coverLetter?.en?.subject || '';
  document.getElementById('tplClEnBody').value = state.templates?.coverLetter?.en?.body || '';
  document.getElementById('tplEmFrSubject').value = state.templates?.outreachEmail?.fr?.subject || '';
  document.getElementById('tplEmFrBody').value = state.templates?.outreachEmail?.fr?.body || '';
  document.getElementById('tplEmEnSubject').value = state.templates?.outreachEmail?.en?.subject || '';
  document.getElementById('tplEmEnBody').value = state.templates?.outreachEmail?.en?.body || '';

  document.getElementById('sourcesJsonEditor').value = JSON.stringify(state.sources, null, 2);
}

function renderTracksEditor() {
  const wrap = document.getElementById('tracksEditorList');
  const cvOpts = ['<option value="">No CV assigned yet</option>']
    .concat(state.cvs.map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`))
    .join('');

  wrap.innerHTML = state.tracks.map((t, idx) => `
    <div class="track-card" data-tidx="${idx}">
      <div class="track-card-head">
        <strong>${escapeHtml(t.code || `T${idx + 1}`)} — ${escapeHtml(t.name || 'Track')}</strong>
        <button class="btn btn-danger-ghost btn-sm" data-del-track="${idx}">Remove</button>
      </div>
      <div class="form-grid">
        <div class="field"><label>Track name</label><input class="input" data-tf="name" value="${escapeHtml(t.name || '')}" /></div>
        <div class="field"><label>Short label</label><input class="input" data-tf="shortName" value="${escapeHtml(t.shortName || '')}" /></div>
        <div class="field"><label>Code</label><input class="input" data-tf="code" value="${escapeHtml(t.code || '')}" /></div>
        <div class="field"><label>Linked CV file</label><select class="input" data-tf="cvFile">${cvOpts}</select></div>
        <div class="field field-full"><label>Scoring keywords (comma-separated)</label><input class="input" data-tf="keywords" value="${escapeHtml((t.keywords || []).join(', '))}" /></div>
        <div class="field field-full"><label>Proof point paragraph (French)</label><textarea class="input textarea" rows="2" data-tf="proofPointsFr">${escapeHtml(t.proofPointsFr || '')}</textarea></div>
        <div class="field field-full"><label>Proof point paragraph (English)</label><textarea class="input textarea" rows="2" data-tf="proofPointsEn">${escapeHtml(t.proofPointsEn || '')}</textarea></div>
      </div>
    </div>
  `).join('');

  wrap.querySelectorAll('.track-card').forEach((card) => {
    const idx = Number(card.dataset.tidx);
    const sel = card.querySelector('[data-tf="cvFile"]');
    if (sel) sel.value = state.tracks[idx]?.cvFile || '';
  });

  wrap.querySelectorAll('[data-del-track]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.tracks.splice(Number(btn.dataset.delTrack), 1);
      renderTracksEditor();
    });
  });
}

function collectTracksFromDom() {
  return [...document.querySelectorAll('#tracksEditorList .track-card')].map((card, i) => {
    const orig = state.tracks[i] || {};
    const val = (f) => card.querySelector(`[data-tf="${f}"]`)?.value?.trim() || '';
    return {
      ...orig,
      id: orig.id || `track-${Date.now()}-${i}`,
      code: val('code') || `T${i + 1}`,
      name: val('name') || `Track ${i + 1}`,
      shortName: val('shortName') || val('name') || `Track ${i + 1}`,
      cvFile: val('cvFile'),
      keywords: val('keywords').split(',').map((s) => s.trim()).filter(Boolean),
      proofPointsFr: val('proofPointsFr'),
      proofPointsEn: val('proofPointsEn')
    };
  });
}

function renderCvList() {
  const wrap = document.getElementById('cvListWrap');
  if (state.cvs.length === 0) {
    wrap.innerHTML = '<div class="muted" style="padding:18px 0;">No renewed CVs uploaded yet. Upload your fresh PDF or DOCX resumes above and link them to your career tracks.</div>';
    return;
  }
  wrap.innerHTML = state.cvs.map((cv) => {
    const dlHref = state.mode === 'server'
      ? `/api/resources/cvs/${encodeURIComponent(cv.name)}`
      : (cv.dataUrl || cv.downloadUrl || '');
    return `
      <div class="cv-row">
        <div>
          <strong>${escapeHtml(cv.name)}</strong>
          <div class="cell-company">${escapeHtml(cv.ext || 'PDF')} — ${formatBytes(cv.sizeBytes)} — ${(cv.updatedAt || '').slice(0, 10)}</div>
        </div>
        <div class="btn-row">
          ${dlHref ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(dlHref)}" target="_blank" rel="noopener">Open</a><a class="btn btn-secondary btn-sm" href="${escapeHtml(dlHref)}" download="${escapeHtml(cv.name)}">Download</a>` : '<span class="chip chip-neutral">Reference only</span>'}
          <button class="btn btn-danger-ghost btn-sm" data-del-cv="${escapeHtml(cv.name)}">Delete</button>
        </div>
      </div>
    `;
  }).join('');

  wrap.querySelectorAll('[data-del-cv]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const name = btn.dataset.delCv;
      try {
        await backend.deleteCv(name);
        state.cvs = state.cvs.filter((c) => c.name !== name);
        persistIfBrowser();
        renderSidebar();
        renderCvList();
        renderTracksEditor();
        showToast(`Deleted ${name}`);
      } catch (err) {
        showToast(err.message);
      }
    });
  });
}

// --- Event Wiring ---
function bindEvents() {
  document.querySelectorAll('.nav-item').forEach((btn) => btn.addEventListener('click', () => switchView(btn.dataset.view)));
  document.querySelectorAll('[data-jump]').forEach((btn) => btn.addEventListener('click', () => switchView(btn.dataset.jump)));

  document.getElementById('btnQuickAdd').addEventListener('click', () => {
    switchView('discover');
    document.getElementById('impUrl').focus();
  });

  ['filterSearch', 'filterStatus', 'filterTrack', 'filterSort'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderPipeline);
    document.getElementById(id).addEventListener('change', renderPipeline);
  });

  document.getElementById('modeTable').addEventListener('click', () => {
    state.pipelineMode = 'table';
    document.getElementById('modeTable').classList.add('is-active');
    document.getElementById('modeBoard').classList.remove('is-active');
    renderPipeline();
  });

  document.getElementById('modeBoard').addEventListener('click', () => {
    state.pipelineMode = 'board';
    document.getElementById('modeBoard').classList.add('is-active');
    document.getElementById('modeTable').classList.remove('is-active');
    renderPipeline();
  });

  document.getElementById('pipelineTableBody').addEventListener('click', (e) => {
    const kitBtn = e.target.closest('[data-open-kit]');
    if (kitBtn) { openDrawer(kitBtn.dataset.openKit, 'kit'); return; }
    const row = e.target.closest('tr[data-id]');
    if (row) openDrawer(row.dataset.id, 'overview');
  });

  document.getElementById('pipelineBoardWrap').addEventListener('click', (e) => {
    const card = e.target.closest('.board-card[data-id]');
    if (card) openDrawer(card.dataset.id, 'overview');
  });

  document.getElementById('btnPreviewImport').addEventListener('click', () => handleImport(false));
  document.getElementById('btnSaveImport').addEventListener('click', () => handleImport(true));
  document.getElementById('btnRunDiscover').addEventListener('click', runLiveDiscovery);
  document.getElementById('discoverQuery').addEventListener('input', renderPortals);

  document.getElementById('btnCloseDrawer').addEventListener('click', closeDrawer);
  document.getElementById('drawerBackdrop').addEventListener('click', closeDrawer);
  document.querySelectorAll('.dtab').forEach((b) => b.addEventListener('click', () => switchDrawerTab(b.dataset.dtab)));
  document.getElementById('btnGenerateKitJump').addEventListener('click', () => switchDrawerTab('kit'));
  document.getElementById('btnSaveAppChanges').addEventListener('click', () => saveActiveAppChanges(false));
  document.getElementById('btnSaveDescription').addEventListener('click', () => saveActiveAppChanges(true));

  document.getElementById('btnDeleteApp').addEventListener('click', async () => {
    if (!state.activeAppId) return;
    const id = state.activeAppId;
    try {
      await backend.deleteApplication(id);
      state.applications = state.applications.filter((a) => a.id !== id);
      persistIfBrowser();
      closeDrawer();
      renderAll();
      showToast(`Deleted ${id}`);
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('kitLangFr').addEventListener('click', () => { state.kitLang = 'fr'; updateKitLangButtons(); generateKitForActive(); });
  document.getElementById('kitLangEn').addEventListener('click', () => { state.kitLang = 'en'; updateKitLangButtons(); generateKitForActive(); });
  document.getElementById('btnRegenKit').addEventListener('click', generateKitForActive);

  document.getElementById('btnCopyCL').addEventListener('click', async () => {
    await navigator.clipboard.writeText(`${document.getElementById('kitClSubject').value}\n\n${document.getElementById('kitClBody').value}`);
    showToast('Cover letter copied.');
  });

  document.getElementById('btnCopyEmail').addEventListener('click', async () => {
    await navigator.clipboard.writeText(`${document.getElementById('kitEmailSubject').value}\n\n${document.getElementById('kitEmailBody').value}`);
    showToast('Outreach email copied.');
  });

  document.getElementById('btnDownloadCL').addEventListener('click', () => {
    const app = state.applications.find((a) => a.id === state.activeAppId);
    const txt = `${document.getElementById('kitClSubject').value}\n\n${document.getElementById('kitClBody').value}\n`;
    downloadBlob(txt, `Cover_Letter_${(app?.company || 'Application').replace(/[^a-zA-Z0-9]+/g, '_')}_${state.kitLang.toUpperCase()}.txt`, 'text/plain;charset=utf-8');
  });

  document.getElementById('btnRescoreAll').addEventListener('click', async () => {
    try {
      const data = await backend.rescoreAll();
      state.applications = data.applications;
      persistIfBrowser();
      renderAll();
      showToast('Re-scored all applications.');
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('btnExportDownloads').addEventListener('click', async () => {
    try {
      const res = await api('/api/export/downloads', { method: 'POST' });
      showToast(`Saved ${res.count} row(s) to Downloads/Internship_Finder_Pipeline.csv`);
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('btnDownloadCsv').addEventListener('click', () => {
    const csv = applicationsToCsv(state.applications);
    downloadBlob(csv, 'Internship_Finder_Pipeline.csv', 'text/csv;charset=utf-8');
    showToast('CSV downloaded.');
  });

  document.getElementById('btnExportBackup').addEventListener('click', () => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      profile: state.profile,
      tracks: state.tracks,
      templates: state.templates,
      sources: state.sources,
      cvs: state.cvs,
      applications: state.applications
    };
    downloadBlob(JSON.stringify(snapshot, null, 2), 'Internship_Finder_Backup.json', 'application/json');
    showToast('Full JSON backup downloaded.');
  });

  document.getElementById('importBackupInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const snap = JSON.parse(String(reader.result));
        if (!snap.profile || !Array.isArray(snap.applications)) throw new Error('Invalid backup format.');
        state.profile = snap.profile;
        state.tracks = snap.tracks || state.tracks;
        state.templates = snap.templates || state.templates;
        state.sources = snap.sources || state.sources;
        state.cvs = snap.cvs || state.cvs;
        state.applications = snap.applications;
        persistIfBrowser();
        renderAll();
        showToast(`Restored ${state.applications.length} applications from backup.`);
      } catch (err) {
        showToast(`Import failed: ${err.message}`);
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  });

  document.querySelectorAll('.res-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.res-tab').forEach((b) => b.classList.toggle('is-active', b === btn));
      document.querySelectorAll('.rtab-panel').forEach((p) => p.classList.toggle('is-active', p.id === `rtab-${btn.dataset.rtab}`));
    });
  });

  document.getElementById('btnSaveProfile').addEventListener('click', async () => {
    try {
      const structured = JSON.parse(document.getElementById('profExperiencesJson').value);
      const splitList = (id) => document.getElementById(id).value.split(',').map((s) => s.trim()).filter(Boolean);
      const updated = {
        ...state.profile,
        identity: {
          fullName: document.getElementById('profName').value.trim(),
          targetSeason: document.getElementById('profSeason').value.trim(),
          headline: document.getElementById('profHeadline').value.trim(),
          location: document.getElementById('profLocation').value.trim(),
          mobility: splitList('profMobility'),
          phone: document.getElementById('profPhone').value.trim(),
          email: document.getElementById('profEmail').value.trim(),
          linkedin: document.getElementById('profLinkedin').value.trim()
        },
        summary: { fr: document.getElementById('profSummaryFr').value.trim(), en: document.getElementById('profSummaryEn').value.trim() },
        skills: { dataAndBi: splitList('profSkillsData'), commercialAndMarketing: splitList('profSkillsCommercial'), tools: splitList('profSkillsTools'), languages: structured.languages || [] },
        education: structured.education || [],
        experiences: structured.experiences || [],
        projects: structured.projects || []
      };
      const { profile } = await backend.saveProfile(updated);
      state.profile = profile;
      const rescored = await backend.rescoreAll();
      state.applications = rescored.applications;
      persistIfBrowser();
      renderAll();
      showToast('Profile saved and pipeline re-scored.');
    } catch (err) {
      showToast(`Profile error: ${err.message}`);
    }
  });

  document.getElementById('btnAddTrack').addEventListener('click', () => {
    state.tracks = collectTracksFromDom();
    state.tracks.push({ id: `track-${Date.now()}`, code: `T${state.tracks.length + 1}`, name: 'New Career Track', shortName: 'New Track', cvFile: '', keywords: [], proofPointsFr: '', proofPointsEn: '' });
    renderTracksEditor();
  });

  document.getElementById('btnSaveTracks').addEventListener('click', async () => {
    try {
      const tracks = collectTracksFromDom();
      const res = await backend.saveTracks(tracks);
      state.tracks = res.tracks;
      const rescored = await backend.rescoreAll();
      state.applications = rescored.applications;
      persistIfBrowser();
      renderAll();
      showToast('Tracks saved and pipeline re-scored.');
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('cvUploadInput').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = String(reader.result).split(',')[1] || '';
        const { cv } = await backend.uploadCv(file.name, base64, file.size);
        state.cvs = [cv, ...state.cvs.filter((c) => c.name !== cv.name)];
        persistIfBrowser();
        renderSidebar();
        renderCvList();
        renderTracksEditor();
        showToast(`Uploaded ${cv.name}`);
      } catch (err) {
        showToast(err.message);
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('btnSaveTemplates').addEventListener('click', async () => {
    const templates = {
      coverLetter: {
        fr: { subject: document.getElementById('tplClFrSubject').value.trim(), body: document.getElementById('tplClFrBody').value },
        en: { subject: document.getElementById('tplClEnSubject').value.trim(), body: document.getElementById('tplClEnBody').value }
      },
      outreachEmail: {
        fr: { subject: document.getElementById('tplEmFrSubject').value.trim(), body: document.getElementById('tplEmFrBody').value },
        en: { subject: document.getElementById('tplEmEnSubject').value.trim(), body: document.getElementById('tplEmEnBody').value }
      }
    };
    try {
      const res = await backend.saveTemplates(templates);
      state.templates = res.templates;
      persistIfBrowser();
      showToast('Templates saved.');
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('btnSaveSources').addEventListener('click', async () => {
    try {
      const parsed = JSON.parse(document.getElementById('sourcesJsonEditor').value);
      const res = await backend.saveSources(parsed);
      state.sources = res.sources;
      persistIfBrowser();
      renderPortals();
      showToast('Sources saved.');
    } catch (err) {
      showToast(`Invalid JSON: ${err.message}`);
    }
  });

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });
}

bindEvents();
loadBootstrap().catch((err) => showToast(err.message));
