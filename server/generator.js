import { scoreOpportunity } from './scorer.js';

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
    : (lang === 'en' ? 'commercial analytics, KPI reporting, and operational execution' : 'le pilotage KPI, l\'analyse commerciale et l\'exécution opérationnelle');

  const cvName = opportunity.cvUsed || track.cvFile || `CV_${track.code || 'PFE'}_${(track.shortName || 'General').replace(/[^a-zA-Z0-9]+/g, '_')}_${lang.toUpperCase()}.pdf`;

  const vars = {
    fullName: identity.fullName || 'Hamidoullah LATRACHE',
    phone: identity.phone || '',
    email: identity.email || '',
    linkedin: identity.linkedin || '',
    company: opportunity.company || 'votre entreprise',
    role: opportunity.title || 'Stage PFE',
    location: opportunity.location || 'Casablanca',
    topKeywords,
    cvName,
    trackProof: lang === 'en'
      ? (track.proofPointsEn || 'At Mercedes-Benz Morocco, I built Power Query & Power Pivot dashboards consolidating 1M+ sales rows across 5 dealerships, reducing reporting time by 25%.')
      : (track.proofPointsFr || 'Chez Mercedes-Benz Maroc, j\'ai consolidé sous Power Query +1 million de lignes de ventes sur 5 concessions et bâti des dashboards Power Pivot réduisant de 25% les délais de reporting.')
  };

  const clTpl = templates?.coverLetter?.[lang] || {
    subject: `Application — ${vars.role} — ${vars.fullName}`,
    body: ''
  };
  const emailTpl = templates?.outreachEmail?.[lang] || {
    subject: `Application — ${vars.role} — ${vars.fullName}`,
    body: ''
  };

  const interviewAngles = lang === 'en'
    ? [
        `Be ready to walk through your Power Query / Power Pivot pipeline at Mercedes-Benz Morocco (1M+ rows across 5 dealerships, -25% reporting time) and tie it to ${vars.company}'s commercial reporting.`,
        `Prepare a 90-second STAR story from Marjane Group showing how tracking 8 store KPIs led to concrete operational decisions.`,
        match.missingKeywords?.length
          ? `Address potential gaps proactively (${match.missingKeywords.slice(0, 3).join(', ')}): emphasize fast ramp-up from strong Power Query/DAX data modeling fundamentals.`
          : `Ask 2 sharp questions about ${vars.company}'s 2027 commercial KPIs and how a 6-month PFE intern can deliver measurable value in the first 60 days.`
      ]
    : [
        `Préparez une explication concrète (méthode STAR) de votre consolidation Power Query / Power Pivot chez Mercedes-Benz Maroc (+1 million de lignes, 5 concessions, -25% de délai) en la reliant aux enjeux de ${vars.company}.`,
        `Préparez un cas terrain Marjane Group montrant comment le suivi des 8 KPIs magasin (ruptures, démarque, planogrammes) a guidé des actions opérationnelles.`,
        match.missingKeywords?.length
          ? `Anticipez les questions sur les outils mentionnés dans l'offre (${match.missingKeywords.slice(0, 3).join(', ')}) en montrant votre maîtrise déjà prouvée de la logique ETL / DAX / modélisation.`
          : `Préparez 2 questions pertinentes sur les priorités commerciales 2027 de ${vars.company} et les livrables attendus sur les 6 mois de stage PFE.`
      ];

  return {
    language: lang,
    recommendedCv: cvName,
    recommendedTrack: track.name || match.bestTrack?.name || 'General',
    matchScore: match.score,
    coverLetter: {
      subject: fillTemplate(clTpl.subject, vars),
      body: fillTemplate(clTpl.body, vars)
    },
    outreachEmail: {
      subject: fillTemplate(emailTpl.subject, vars),
      body: fillTemplate(emailTpl.body, vars)
    },
    checklist: {
      attachCv: cvName,
      emphasizeKeywords: match.matchedKeywords || [],
      gapKeywords: match.missingKeywords || [],
      interviewAngles
    }
  };
}
