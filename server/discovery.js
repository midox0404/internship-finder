import { scoreOpportunity, normalizeText, detectLanguage } from './scorer.js';

function stripHtml(html = '') {
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildPortalLinks(sources, customQuery) {
  const portals = sources?.targetedPortals || [];
  return portals.map((p) => {
    const q = (customQuery && customQuery.trim()) || p.defaultQuery || 'stage PFE';
    const url = String(p.urlTemplate || '').replace('{{query}}', encodeURIComponent(q));
    return {
      id: p.id,
      name: p.name,
      region: p.region,
      category: p.category,
      query: q,
      url
    };
  });
}

async function fetchJsonWithTimeout(url, timeoutMs = 8000) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      'User-Agent': 'InternshipFinder/1.0 (+personal-career-hub)',
      'Accept': 'application/json'
    }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function queryRemotive(query) {
  const url = `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(query || 'marketing')}&limit=25`;
  const data = await fetchJsonWithTimeout(url);
  const jobs = Array.isArray(data.jobs) ? data.jobs : [];
  return jobs.slice(0, 20).map((j) => ({
    externalId: `remotive-${j.id}`,
    title: j.title || '',
    company: j.company_name || '',
    location: j.candidate_required_location || 'Remote',
    contractType: j.job_type || 'Remote / Internship',
    source: 'Remotive',
    applyUrl: j.url || '',
    publishedAt: (j.publication_date || '').slice(0, 10),
    description: stripHtml(j.description || '').slice(0, 1800)
  }));
}

async function queryArbeitnow(query) {
  const data = await fetchJsonWithTimeout('https://www.arbeitnow.com/api/job-board-api');
  const jobs = Array.isArray(data.data) ? data.data : [];
  const qNorm = normalizeText(query || '');
  const terms = qNorm.split(/\s+/).filter((t) => t.length >= 3);

  const filtered = jobs.filter((j) => {
    const blob = normalizeText(`${j.title} ${j.company_name} ${(j.tags || []).join(' ')} ${j.location}`);
    if (terms.length === 0) {
      return /(intern|stage|junior|analyst|marketing|data|business|pricing|crm|retail)/.test(blob);
    }
    return terms.some((t) => blob.includes(t));
  });

  return filtered.slice(0, 20).map((j) => ({
    externalId: `arbeitnow-${j.slug}`,
    title: j.title || '',
    company: j.company_name || '',
    location: j.location || (j.remote ? 'Remote' : 'Europe'),
    contractType: j.remote ? 'Remote / International' : 'International',
    source: 'Arbeitnow',
    applyUrl: j.url || '',
    publishedAt: j.created_at ? new Date(j.created_at * 1000).toISOString().slice(0, 10) : '',
    description: stripHtml(j.description || '').slice(0, 1800)
  }));
}

async function queryTheMuse(query) {
  const params = new URLSearchParams({ level: 'Internship', page: '1' });
  const data = await fetchJsonWithTimeout(`https://www.themuse.com/api/public/jobs?${params.toString()}`);
  const jobs = Array.isArray(data.results) ? data.results : [];
  const qNorm = normalizeText(query || '');
  const terms = qNorm.split(/\s+/).filter((t) => t.length >= 3);

  const filtered = jobs.filter((j) => {
    if (terms.length === 0) return true;
    const blob = normalizeText(`${j.name} ${j.company?.name || ''} ${(j.categories || []).map((c) => c.name).join(' ')}`);
    return terms.some((t) => blob.includes(t));
  });

  const pool = filtered.length > 0 ? filtered : jobs;
  return pool.slice(0, 20).map((j) => ({
    externalId: `themuse-${j.id}`,
    title: j.name || '',
    company: j.company?.name || '',
    location: (j.locations || []).map((l) => l.name).join(', ') || 'International',
    contractType: 'Internship',
    source: 'The Muse',
    applyUrl: j.refs?.landing_page || '',
    publishedAt: (j.publication_date || '').slice(0, 10),
    description: stripHtml(j.contents || '').slice(0, 1800)
  }));
}

export async function discoverLiveJobs({ query = '', sources, profile, tracks }) {
  const portals = buildPortalLinks(sources, query);
  const feeds = (sources?.liveFeeds || []).filter((f) => f.enabled);
  const feedStatus = [];
  const collected = [];

  const tasks = feeds.map(async (feed) => {
    try {
      let items = [];
      if (feed.type === 'remotive') items = await queryRemotive(query);
      else if (feed.type === 'arbeitnow') items = await queryArbeitnow(query);
      else if (feed.type === 'themuse') items = await queryTheMuse(query);
      feedStatus.push({ id: feed.id, name: feed.name, ok: true, count: items.length });
      return items;
    } catch (err) {
      feedStatus.push({ id: feed.id, name: feed.name, ok: false, count: 0, error: err.message });
      return [];
    }
  });

  const results = await Promise.all(tasks);
  const seen = new Set();
  for (const list of results) {
    for (const item of list) {
      const key = `${normalizeText(item.company)}|${normalizeText(item.title)}`;
      if (!item.title || seen.has(key)) continue;
      seen.add(key);
      const match = scoreOpportunity(item, profile, tracks);
      collected.push({ ...item, match });
    }
  }

  collected.sort((a, b) => (b.match?.score || 0) - (a.match?.score || 0));

  return {
    query,
    fetchedAt: new Date().toISOString(),
    feedStatus,
    results: collected.slice(0, 30),
    portals
  };
}

const KNOWN_CITIES = [
  'Casablanca', 'Rabat', 'Tangier', 'Tanger', 'Kenitra', 'Kénitra', 'Fès', 'Fes',
  'Marrakech', 'Agadir', 'Mohammedia', 'Paris', 'Lyon', 'Lille', 'Marseille',
  'London', 'Remote', 'Hybride', 'Hybrid', 'Maroc', 'Morocco', 'France'
];

export function inferSourceFromUrl(url = '') {
  const u = String(url).toLowerCase();
  if (u.includes('linkedin.com')) return 'LinkedIn Jobs';
  if (u.includes('rekrute.com')) return 'ReKrute.com';
  if (u.includes('emploi.ma')) return 'Emploi.ma';
  if (u.includes('welcometothejungle')) return 'Welcome to the Jungle';
  if (u.includes('workday')) return 'Workday Portal';
  if (u.includes('indeed')) return 'Indeed';
  if (u.includes('renault')) return 'Renault Careers';
  if (u.includes('stellantis')) return 'Stellantis Careers';
  if (u.includes('loreal')) return "L'Oréal Careers";
  if (u.includes('danone')) return 'Danone Careers';
  if (u.includes('orange.jobs')) return 'Orange Jobs';
  if (u.includes('capgemini')) return 'Capgemini Careers';
  if (u.startsWith('http')) {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return 'Web Portal';
    }
  }
  return 'Manual Paste';
}

export async function parseRawListing(input, profile, tracks) {
  let rawText = String(input.rawText || '').trim();
  const applyUrl = String(input.applyUrl || '').trim();
  let fetchNote = '';

  if (applyUrl && !rawText) {
    try {
      const res = await fetch(applyUrl, {
        signal: AbortSignal.timeout(6000),
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; InternshipFinder/1.0)' }
      });
      if (res.ok) {
        const html = await res.text();
        const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
        const pageTitle = titleMatch ? stripHtml(titleMatch[1]) : '';
        const cleaned = stripHtml(html).slice(0, 3000);
        if (cleaned.length > 120 && !/sign in|join linkedin|authwall|captcha/i.test(pageTitle)) {
          rawText = `${pageTitle}\n${cleaned}`;
          fetchNote = 'Fetched public page metadata automatically.';
        } else {
          fetchNote = 'Portal requires login or blocked automated fetch. Paste the job description text below for full scoring.';
        }
      } else {
        fetchNote = `Portal returned HTTP ${res.status}. Paste the job description text below for accurate scoring.`;
      }
    } catch {
      fetchNote = 'Could not fetch URL directly (site may block bots). Paste the job description text below.';
    }
  }

  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  let title = String(input.title || '').trim();
  let company = String(input.company || '').trim();
  let location = String(input.location || '').trim();
  let deadline = String(input.deadline || '').trim();
  let contractType = String(input.contractType || '').trim();

  if (!title && lines.length > 0) {
    const first = lines[0];
    const dashSplit = first.split(/\s[-–|@]\s/);
    if (dashSplit.length >= 2 && !company) {
      title = dashSplit[0].trim();
      company = dashSplit[1].trim();
    } else {
      title = first.slice(0, 120);
    }
  }

  if (!company) {
    const companyLine = lines.find((l) => /^(entreprise|company|société|employeur)\s*[:\-]/i.test(l));
    if (companyLine) {
      company = companyLine.replace(/^(entreprise|company|société|employeur)\s*[:\-]\s*/i, '').trim();
    } else if (lines.length > 1 && lines[1].length <= 60) {
      company = lines[1];
    } else {
      company = 'Target Company';
    }
  }

  if (!location) {
    const locLine = lines.find((l) => /^(lieu|location|ville|city)\s*[:\-]/i.test(l));
    if (locLine) {
      location = locLine.replace(/^(lieu|location|ville|city)\s*[:\-]\s*/i, '').trim();
    } else {
      const foundCity = KNOWN_CITIES.find((c) => normalizeText(rawText).includes(normalizeText(c)));
      location = foundCity || 'Casablanca, Maroc';
    }
  }

  if (!deadline) {
    const iso = /\b(202\d-\d{2}-\d{2})\b/.exec(rawText);
    const frDate = /\b(\d{2})\/(\d{2})\/(202\d)\b/.exec(rawText);
    if (iso) deadline = iso[1];
    else if (frDate) deadline = `${frDate[3]}-${frDate[2]}-${frDate[1]}`;
  }

  if (!contractType) {
    const norm = normalizeText(rawText);
    if (norm.includes('pfe') || norm.includes('fin d\'etudes')) contractType = 'Stage PFE (6 mois)';
    else if (norm.includes('graduate')) contractType = 'Graduate Program';
    else if (norm.includes('intern') || norm.includes('stage')) contractType = 'Internship / Stage';
    else contractType = 'Stage PFE (6 mois)';
  }

  const candidate = {
    title: title || 'Stage PFE',
    company,
    location,
    contractType,
    deadline,
    source: input.source || inferSourceFromUrl(applyUrl),
    applyUrl,
    description: rawText,
    language: detectLanguage(`${title} ${rawText}`)
  };

  const match = scoreOpportunity(candidate, profile, tracks);

  return {
    ...candidate,
    trackId: match.bestTrack?.id || '',
    cvUsed: match.bestTrack?.cvFile || '',
    match,
    fetchNote
  };
}
