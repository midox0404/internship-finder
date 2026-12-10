// Browser-compatible Scoring, Kit Generation, Smart Parser & LocalStorage Engine
// Used automatically on GitHub Pages and standalone offline HTML builds.

const MARKET_GAP_SKILLS = [
  'python', 'sql', 'r studio', 'tableau', 'looker', 'sap', 'salesforce',
  'hubspot', 'google ads', 'meta ads', 'seo', 'sem', 'google analytics',
  'ga4', 'vba', 'macros', 'figma', 'jira', 'notion', 'snowflake', 'bigquery',
  'ab testing', 'a/b testing', 'crm dynamics', 'shopify', 'magento', 'stata', 'spss'
];

const FRENCH_MARKERS = [
  'stage', 'pfe', "fin d'etudes", 'maroc', 'casablanca', 'rabat', 'entreprise',
  'missions', 'profil', 'recherche', 'equipe', 'analyse', 'commerciale',
  'gestion', 'suivi', 'bac+5', 'master', 'candidature', 'tableau de bord'
];

const ENGLISH_MARKERS = [
  'internship', 'intern', 'graduation', 'responsibilities', 'requirements',
  'qualifications', 'team', 'analytics', 'revenue', 'strategy', 'reporting',
  'dashboard', 'business analyst', 'growth', 'marketing', 'candidate'
];

const INTERNSHIP_SIGNALS = [
  'stage', 'pfe', 'intern', 'internship', "fin d'etudes", 'graduate',
  'junior', 'entry level', 'entry-level', 'bac+5', 'master 2', 'm2',
  'etudiant', 'student', 'trainee', 'off-cycle', 'pre-embauche', 'cesure'
];

const SENIOR_SIGNALS = [
  'senior', 'director', 'directeur', 'vp ', 'head of', 'principal',
  '5+ years', '7+ years', '10+ years', "5 ans d'experience", "8 ans d'experience"
];

const KNOWN_CITIES = [
  'Casablanca', 'Rabat', 'Tangier', 'Tanger', 'Kenitra', 'Kénitra', 'Fès', 'Fes',
  'Marrakech', 'Agadir', 'Mohammedia', 'Paris', 'Lyon', 'Lille', 'Marseille',
  'London', 'Remote', 'Hybride', 'Hybrid', 'Maroc', 'Morocco', 'France'
];

export function normalizeText(str = '') {
  return String(str).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
}

export function detectLanguage(text = '') {
  const norm = normalizeText(text);
  let fr = 0, en = 0;
  for (const w of FRENCH_MARKERS) if (norm.includes(w)) fr++;
  for (const w of ENGLISH_MARKERS) if (norm.includes(w)) en++;
  return en > fr ? 'en' : 'fr';
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsTerm(normText, term) {
  const normTerm = normalizeText(term);
  if (!normTerm) return false;
  if (normTerm.length <= 3) {
    return new RegExp(`(^|[^a-z0-9])${escapeRegExp(normTerm)}([^a-z0-9]|$)`).test(normText);
  }
  return normText.includes(normTerm);
}

export function scoreOpportunity(opportunity, profile = {}, tracks = []) {
  const titleNorm = normalizeText(opportunity.title || '');
  const companyNorm = normalizeText(opportunity.company || '');
  const locationNorm = normalizeText(opportunity.location || '');
  const descNorm = normalizeText(opportunity.description || '');
  const contractNorm = normalizeText(opportunity.contractType || '');
  const fullText = `${titleNorm} ${companyNorm} ${locationNorm} ${contractNorm} ${descNorm}`;

  const language = opportunity.language === 'en' || opportunity.language === 'fr'
    ? opportunity.language
    : detectLanguage(`${opportunity.title || ''} ${opportunity.description || ''}`);

  let bestTrack = tracks[0] || { id: 'general', code: 'T0', name: 'General', shortName: 'General', cvFile: '', keywords: [] };
  let bestTrackPoints = -1;
  let bestTrackMatched = [];

  for (const track of tracks) {
    let weightedHits = 0;
    const matched = [];
    for (const kw of track.keywords || []) {
      const inTitle = containsTerm(titleNorm, kw);
      const inBody = containsTerm(descNorm, kw) || containsTerm(companyNorm, kw);
      if (inTitle || inBody) {
        matched.push(kw);
        weightedHits += inTitle ? 2.5 : 1;
      }
    }
    if (weightedHits > bestTrackPoints) {
      bestTrackPoints = weightedHits;
      bestTrack = track;
      bestTrackMatched = matched;
    }
  }

  const trackFit = Math.min(40, Math.round(14 + bestTrackPoints * 4.5));

  const profileSkillList = [
    ...(profile.skills?.dataAndBi || []),
    ...(profile.skills?.commercialAndMarketing || []),
    ...(profile.skills?.tools || [])
  ];
  const uniqueProfileSkills = [...new Set(profileSkillList)];
  const matchedProfileSkills = uniqueProfileSkills.filter((skill) => containsTerm(fullText, skill));
  const profileSkillsScore = Math.min(30, Math.round(10 + matchedProfileSkills.length * 4));

  const mobility = (profile.identity?.mobility || ['casablanca', 'rabat', 'maroc', 'morocco', 'france', 'remote']).map(normalizeText);
  let locationFit = 8;
  if (locationNorm.includes('casablanca') || locationNorm.includes('rabat') || locationNorm.includes('maroc') || locationNorm.includes('morocco')) {
    locationFit = 15;
  } else if (mobility.some((m) => m && locationNorm.includes(m))) {
    locationFit = 13;
  } else if (locationNorm.includes('remote') || locationNorm.includes('hybride') || locationNorm.includes('hybrid')) {
    locationFit = 12;
  } else if (!locationNorm) {
    locationFit = 10;
  }

  const hasInternSignal = INTERNSHIP_SIGNALS.some((s) => containsTerm(fullText, s));
  const hasSeniorSignal = SENIOR_SIGNALS.some((s) => containsTerm(titleNorm, s) || containsTerm(contractNorm, s));
  let stageFit = 10;
  if (hasInternSignal && !hasSeniorSignal) stageFit = 15;
  else if (hasSeniorSignal) stageFit = 3;

  const score = Math.max(15, Math.min(99, trackFit + profileSkillsScore + locationFit + stageFit));
  const profileNormBlob = normalizeText(uniqueProfileSkills.join(' '));
  const missingKeywords = [];
  for (const skill of MARKET_GAP_SKILLS) {
    if (containsTerm(fullText, skill) && !containsTerm(profileNormBlob, skill)) {
      missingKeywords.push(skill.length <= 4 ? skill.toUpperCase() : skill.replace(/\b\w/g, (c) => c.toUpperCase()));
    }
  }

  const matchedKeywords = [...new Set([...bestTrackMatched, ...matchedProfileSkills])].slice(0, 12);
  let grade = 'Low Fit';
  let recommendation = 'Weak alignment — skip unless the company is a top target.';
  if (score >= 80) {
    grade = 'Strong Fit';
    recommendation = `High-priority target for ${bestTrack.shortName}. Apply with tailored kit and follow up directly.`;
  } else if (score >= 65) {
    grade = 'Good Fit';
    recommendation = `Solid match for ${bestTrack.shortName}. Highlight quantified Mercedes-Benz & Marjane outcomes.`;
  } else if (score >= 48) {
    grade = 'Stretch';
    recommendation = `Partial fit — bridge missing skills (${missingKeywords.slice(0, 3).join(', ') || 'domain tools'}) in your cover letter.`;
  }

  return {
    score,
    grade,
    language,
    bestTrack: { id: bestTrack.id, code: bestTrack.code, name: bestTrack.name, shortName: bestTrack.shortName, cvFile: bestTrack.cvFile || '' },
    breakdown: { trackFit, profileSkills: profileSkillsScore, locationFit, stageFit },
    matchedKeywords,
    missingKeywords: missingKeywords.slice(0, 8),
    recommendation
  };
}

function fillTemplate(str, vars) {
  return String(str || '').replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? '');
}

export function generateApplicationKit(opportunity, profile, tracks, templates, langOverride) {
  const match = opportunity.match || scoreOpportunity(opportunity, profile, tracks);
  const lang = langOverride === 'en' || langOverride === 'fr' ? langOverride : (match.language || 'fr');
  const track = tracks.find((t) => t.id === (opportunity.trackId || match.bestTrack?.id)) || tracks[0] || {};
  const identity = profile.identity || {};
  const topKeywordsList = (match.matchedKeywords || []).slice(0, 4);
  const topKeywords = topKeywordsList.length > 0
    ? topKeywordsList.join(', ')
    : (lang === 'en' ? 'commercial analytics, KPI reporting, and operational execution' : "le pilotage KPI, l'analyse commerciale et l'exécution opérationnelle");
  const cvName = opportunity.cvUsed || track.cvFile || `CV_${track.code || 'PFE'}_${lang.toUpperCase()}.pdf`;

  const vars = {
    fullName: identity.fullName || 'Hamidoullah LATRACHE',
    phone: identity.phone || '[Your Phone]',
    email: identity.email || '[Your Email]',
    linkedin: identity.linkedin || '',
    company: opportunity.company || 'votre entreprise',
    role: opportunity.title || 'Stage PFE',
    location: opportunity.location || 'Casablanca',
    topKeywords,
    cvName,
    trackProof: lang === 'en' ? (track.proofPointsEn || '') : (track.proofPointsFr || '')
  };

  const clTpl = templates?.coverLetter?.[lang] || { subject: `Application — ${vars.role}`, body: '' };
  const emailTpl = templates?.outreachEmail?.[lang] || { subject: `Application — ${vars.role}`, body: '' };

  const interviewAngles = lang === 'en'
    ? [
        `Walk through your Power Query / Power Pivot pipeline at Mercedes-Benz Morocco (1M+ rows across 5 dealerships, -25% reporting time) and connect it to ${vars.company}.`,
        `Prepare a concise STAR story from Marjane Group showing how tracking 8 store KPIs drove concrete action.`,
        match.missingKeywords?.length
          ? `Proactively address ${match.missingKeywords.slice(0, 3).join(', ')} by highlighting fast ramp-up from strong ETL/DAX modeling.`
          : `Prepare 2 sharp questions on ${vars.company}'s 2027 priorities and first 60-day PFE deliverables.`
      ]
    : [
        `Présentez en méthode STAR votre consolidation Power Query / Power Pivot chez Mercedes-Benz Maroc (+1 million de lignes, 5 concessions, -25% de délai) en lien avec ${vars.company}.`,
        `Préparez un exemple terrain Marjane Group montrant l'impact du suivi des 8 KPIs magasin (ruptures, démarque, planogrammes).`,
        match.missingKeywords?.length
          ? `Anticipez les questions sur ${match.missingKeywords.slice(0, 3).join(', ')} en valorisant votre logique ETL / DAX déjà éprouvée.`
          : `Préparez 2 questions précises sur les priorités 2027 de ${vars.company} et vos livrables sur les 6 mois de stage PFE.`
      ];

  return {
    language: lang,
    recommendedCv: cvName,
    recommendedTrack: track.name || match.bestTrack?.name || 'General',
    matchScore: match.score,
    coverLetter: { subject: fillTemplate(clTpl.subject, vars), body: fillTemplate(clTpl.body, vars) },
    outreachEmail: { subject: fillTemplate(emailTpl.subject, vars), body: fillTemplate(emailTpl.body, vars) },
    checklist: { attachCv: cvName, emphasizeKeywords: match.matchedKeywords || [], gapKeywords: match.missingKeywords || [], interviewAngles }
  };
}

export function inferSourceFromUrl(url = '') {
  const u = String(url).toLowerCase();
  if (u.includes('linkedin.com')) return 'LinkedIn Jobs';
  if (u.includes('rekrute.com')) return 'ReKrute.com';
  if (u.includes('emploi.ma')) return 'Emploi.ma';
  if (u.includes('welcometothejungle')) return 'Welcome to the Jungle';
  if (u.includes('workday')) return 'Workday Portal';
  if (u.startsWith('http')) {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return 'Web Portal'; }
  }
  return 'Manual Paste';
}

export function parseRawListingClient(input, profile, tracks) {
  const rawText = String(input.rawText || '').trim();
  const applyUrl = String(input.applyUrl || '').trim();
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  let title = String(input.title || '').trim();
  let company = String(input.company || '').trim();
  let location = String(input.location || '').trim();
  let deadline = String(input.deadline || '').trim();
  let contractType = String(input.contractType || '').trim();

  if (!title && lines.length > 0) {
    const dashSplit = lines[0].split(/\s[-–|@]\s/);
    if (dashSplit.length >= 2 && !company) {
      title = dashSplit[0].trim();
      company = dashSplit[1].trim();
    } else {
      title = lines[0].slice(0, 120);
    }
  }
  if (!company) {
    const cLine = lines.find((l) => /^(entreprise|company|société|employeur)\s*[:\-]/i.test(l));
    company = cLine ? cLine.replace(/^(entreprise|company|société|employeur)\s*[:\-]\s*/i, '').trim() : (lines[1] && lines[1].length <= 60 ? lines[1] : 'Target Company');
  }
  if (!location) {
    const lLine = lines.find((l) => /^(lieu|location|ville|city)\s*[:\-]/i.test(l));
    location = lLine ? lLine.replace(/^(lieu|location|ville|city)\s*[:\-]\s*/i, '').trim() : (KNOWN_CITIES.find((c) => normalizeText(rawText).includes(normalizeText(c))) || 'Casablanca, Maroc');
  }
  if (!deadline) {
    const iso = /\b(202\d-\d{2}-\d{2})\b/.exec(rawText);
    const fr = /\b(\d{2})\/(\d{2})\/(202\d)\b/.exec(rawText);
    if (iso) deadline = iso[1];
    else if (fr) deadline = `${fr[3]}-${fr[2]}-${fr[1]}`;
  }
  if (!contractType) {
    const norm = normalizeText(rawText);
    contractType = (norm.includes('pfe') || norm.includes("fin d'etudes")) ? 'Stage PFE (6 mois)' : (norm.includes('graduate') ? 'Graduate Program' : 'Stage PFE (6 mois)');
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
  return { ...candidate, trackId: match.bestTrack?.id || '', cvUsed: match.bestTrack?.cvFile || '', match };
}

export function applicationsToCsv(applications) {
  const esc = (v) => {
    const s = String(v ?? '');
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const headers = ['ID', 'Company', 'Title', 'Location', 'Contract Type', 'Status', 'Match Score (%)', 'Track', 'CV Used', 'Deadline', 'Applied Date', 'Follow-up Date', 'Source', 'Apply URL', 'Contact', 'Notes'];
  const rows = [headers.map(esc).join(',')];
  for (const app of applications) {
    rows.push([
      app.id, app.company, app.title, app.location, app.contractType, app.status,
      app.match?.score ?? '', app.match?.bestTrack?.shortName || app.trackId || '',
      app.cvUsed || app.match?.bestTrack?.cvFile || '', app.deadline, app.appliedDate,
      app.followUpDate, app.source, app.applyUrl, app.contact, app.notes
    ].map(esc).join(','));
  }
  return '\uFEFF' + rows.join('\r\n') + '\r\n';
}

export async function discoverLiveJobsClient(query, profile, tracks, sources) {
  const feedStatus = [];
  const results = [];
  const seen = new Set();

  // Remotive supports browser CORS natively
  try {
    const res = await fetch(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(query || 'marketing')}&limit=25`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const jobs = (data.jobs || []).slice(0, 20);
    feedStatus.push({ id: 'remotive', name: 'Remotive Public API', ok: true, count: jobs.length });
    for (const j of jobs) {
      const item = {
        title: j.title || '',
        company: j.company_name || '',
        location: j.candidate_required_location || 'Remote',
        contractType: j.job_type || 'Remote',
        source: 'Remotive',
        applyUrl: j.url || '',
        description: String(j.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 1500)
      };
      const key = `${normalizeText(item.company)}|${normalizeText(item.title)}`;
      if (!seen.has(key)) {
        seen.add(key);
        results.push({ ...item, match: scoreOpportunity(item, profile, tracks) });
      }
    }
  } catch (err) {
    feedStatus.push({ id: 'remotive', name: 'Remotive Public API', ok: false, count: 0, error: err.message });
  }

  results.sort((a, b) => (b.match?.score || 0) - (a.match?.score || 0));
  return { feedStatus, results, portals: sources?.targetedPortals || [] };
}

const STORAGE_KEY = 'internship_finder_v1_state';

export function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLocalState(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn('localStorage save warning:', err);
  }
}

export function resetLocalState() {
  localStorage.removeItem(STORAGE_KEY);
}
