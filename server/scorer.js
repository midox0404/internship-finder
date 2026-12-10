const MARKET_GAP_SKILLS = [
  'python', 'sql', 'r studio', 'tableau', 'looker', 'sap', 'salesforce',
  'hubspot', 'google ads', 'meta ads', 'seo', 'sem', 'google analytics',
  'ga4', 'vba', 'macros', 'figma', 'jira', 'notion', 'snowflake', 'bigquery',
  'ab testing', 'a/b testing', 'crm dynamics', 'shopify', 'magento', 'stata', 'spss'
];

const FRENCH_MARKERS = [
  'stage', 'pfe', 'fin d\'etudes', 'maroc', 'casablanca', 'rabat', 'entreprise',
  'missions', 'profil', 'recherche', 'equipe', 'analyse', 'commerciale',
  'gestion', 'suivi', 'bac+5', 'master', 'candidature', 'tableau de bord'
];

const ENGLISH_MARKERS = [
  'internship', 'intern', 'graduation', 'responsibilities', 'requirements',
  'qualifications', 'team', 'analytics', 'revenue', 'strategy', 'reporting',
  'dashboard', 'business analyst', 'growth', 'marketing', 'candidate'
];

const INTERNSHIP_SIGNALS = [
  'stage', 'pfe', 'intern', 'internship', 'fin d\'etudes', 'graduate',
  'junior', 'entry level', 'entry-level', 'bac+5', 'master 2', 'm2',
  'etudiant', 'student', 'trainee', 'off-cycle', 'pre-embauche', 'cesure'
];

const SENIOR_SIGNALS = [
  'senior', 'director', 'directeur', 'vp ', 'head of', 'principal',
  '5+ years', '7+ years', '10+ years', '5 ans d\'experience', '8 ans d\'experience'
];

export function normalizeText(str = '') {
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function detectLanguage(text = '') {
  const norm = normalizeText(text);
  let fr = 0;
  let en = 0;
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
    const re = new RegExp(`(^|[^a-z0-9])${escapeRegExp(normTerm)}([^a-z0-9]|$)`);
    return re.test(normText);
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

  // 1. Track matching (up to 40 pts)
  let bestTrack = tracks[0] || {
    id: 'general',
    code: 'T0',
    name: 'General Business & Marketing',
    shortName: 'General',
    cvFile: '',
    keywords: []
  };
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

  // 2. Candidate Profile Skills overlap (up to 30 pts)
  const profileSkillList = [
    ...(profile.skills?.dataAndBi || []),
    ...(profile.skills?.commercialAndMarketing || []),
    ...(profile.skills?.tools || [])
  ];
  const uniqueProfileSkills = [...new Set(profileSkillList)];
  const matchedProfileSkills = [];
  for (const skill of uniqueProfileSkills) {
    if (containsTerm(fullText, skill)) {
      matchedProfileSkills.push(skill);
    }
  }
  const profileSkillsScore = Math.min(30, Math.round(10 + matchedProfileSkills.length * 4));

  // 3. Location / Mobility fit (up to 15 pts)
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

  // 4. Internship / Stage PFE suitability (up to 15 pts)
  const hasInternSignal = INTERNSHIP_SIGNALS.some((s) => containsTerm(fullText, s));
  const hasSeniorSignal = SENIOR_SIGNALS.some((s) => containsTerm(titleNorm, s) || containsTerm(contractNorm, s));
  let stageFit = 10;
  if (hasInternSignal && !hasSeniorSignal) stageFit = 15;
  else if (hasSeniorSignal) stageFit = 3;

  const rawScore = trackFit + profileSkillsScore + locationFit + stageFit;
  const score = Math.max(15, Math.min(99, rawScore));

  // Missing / gap skills explicitly requested in JD but absent from profile
  const profileNormBlob = normalizeText(uniqueProfileSkills.join(' '));
  const missingKeywords = [];
  for (const skill of MARKET_GAP_SKILLS) {
    if (containsTerm(fullText, skill) && !containsTerm(profileNormBlob, skill)) {
      missingKeywords.push(skill.toUpperCase().length <= 4 ? skill.toUpperCase() : skill.replace(/\b\w/g, (c) => c.toUpperCase()));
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
    bestTrack: {
      id: bestTrack.id,
      code: bestTrack.code,
      name: bestTrack.name,
      shortName: bestTrack.shortName,
      cvFile: bestTrack.cvFile || ''
    },
    breakdown: {
      trackFit,
      profileSkills: profileSkillsScore,
      locationFit,
      stageFit
    },
    matchedKeywords,
    missingKeywords: missingKeywords.slice(0, 8),
    recommendation
  };
}
