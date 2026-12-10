import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CVS_DIR = path.join(ROOT, 'resources', 'cvs');
const DOWNLOADS_CVS_DIR = '/home/hamidoullahlat/Downloads/Renewed_CVs_PFE_2027';

const CV_SPECS = [
  // 00: Master Plug (All-in-One)
  {
    filename: 'CV_00_FR_Master_Plug_Complet_Latrache_Hamidoullah.pdf',
    lang: 'fr',
    trackId: 'all',
    roleTitle: 'Stage PFE (Janvier 2027) — Business Performance, Data BI, Marketing & Stratégie',
    summary: "Étudiant en Master 2 MBA Marketing & Business Administration (FSJES Fès), alliant maîtrise analytique avancée (Power Query ETL sur +1M de lignes, Power Pivot/DAX, Power BI) et exécution marketing, pricing et retail terrain (Mercedes-Benz Maroc, Marjane Group). Disponible dès janvier 2027 pour un stage PFE de 6 mois à fort impact décisionnel.",
    skills: [
      ['Data & BI', 'Power Query (ETL +1M lignes), Power Pivot (DAX), Power BI, Excel avancé (TCD), Modélisation de données, KPI & Dashboarding'],
      ['Business & Pricing', 'Analyse CA / Marge brute / Panier moyen, Modélisation tarifaire & Pricing SAV, Contrôle de gestion commercial, Benchmark concurrentiel'],
      ['Marketing & Retail', 'Marketing opérationnel, Briefs créatifs & PLV, CRM WhatsApp Business (1Confirmed), Merchandising GMS, Planogrammes, Gestion des ruptures'],
      ['Outils & Langues', 'Microsoft 365, Google Workspace, Canva | Arabe (Natif), Français (Courant C1), Anglais (Professionnel B2/C1)']
    ],
    mbBullets: [
      'Consolidé et nettoyé sous Excel & Power Query une base multi-sources de +1 million de lignes (2024–2026) couvrant 5 concessions, éliminant les écarts de saisie.',
      'Modélisé sous Power Pivot (DAX) des dashboards KPI dynamiques (CA, marge brute, panier moyen, coûts), réduisant de 25% le délai de production des reportings direction.',
      'Élaboré et benchmarké 4 formules tarifaires de contrats de service et packs d\'entretien après-vente, identifiant 3 leviers directs d\'amélioration de la rentabilité.',
      'Déployé et mesuré 6 campagnes CRM WhatsApp Business (1Confirmed) sur +500 clients VIP (22% de taux de réponse) et coordonné 12 briefs créatifs avec agences/prestataires PLV.'
    ],
    marjaneBullets: [
      'Assuré le suivi hebdomadaire de 8 KPIs magasin (stocks, ruptures, démarque, planogrammes) sur 3 hypermarchés pilotes pour orienter les plans d\'action terrain.',
      'Standardisé les flux de reporting Excel opérationnels et l\'analyse des écarts d\'inventaire, générant un gain d\'efficacité estimé à 15% pour les équipes.'
    ],
    steelBullets: [
      'Digitalisé et audité 40 dossiers administratifs RH et structuré le suivi statistique du pipeline de recrutement (+80 candidatures présélectionnées).'
    ]
  },
  {
    filename: 'CV_00_EN_Master_Plug_All_In_One_Latrache_Hamidoullah.pdf',
    lang: 'en',
    trackId: 'all',
    roleTitle: 'Graduation Internship / PFE (Jan 2027) — Business Analytics, Marketing & Strategy',
    summary: "Final-year MBA student in Marketing & Business Administration (FSJES Fès) combining large-scale commercial analytics (Power Query ETL on 1M+ rows, Power Pivot/DAX, Power BI) with hands-on pricing, CRM, and retail execution (Mercedes-Benz Morocco, Marjane Group). Available from January 2027 for a 6-month high-impact internship.",
    skills: [
      ['Data & BI', 'Power Query (ETL 1M+ rows), Power Pivot (DAX), Power BI, Advanced Excel (Pivot Tables), Data Modeling, KPI Dashboards'],
      ['Commercial & Pricing', 'Revenue / Gross Margin / Basket Analysis, Aftersales Pricing Models, Commercial Controlling, Competitive Benchmarking'],
      ['Marketing & Retail', 'Operational Marketing, Creative & POS Briefs, WhatsApp Business CRM (1Confirmed), FMCG Merchandising, Planograms, Stockout Control'],
      ['Tools & Languages', 'Microsoft 365, Google Workspace, Canva | Arabic (Native), French (Fluent C1), English (Professional B2/C1)']
    ],
    mbBullets: [
      'Consolidated and cleaned a multi-source commercial dataset of 1M+ transaction rows (2024–2026) across 5 dealerships using Excel & Power Query.',
      'Built automated Power Pivot (DAX) KPI dashboards tracking revenue, gross margin, costs, and average basket size, cutting reporting turnaround time by 25%.',
      'Modeled and benchmarked 4 aftersales service contract & maintenance pack pricing tiers, uncovering 3 actionable profitability levers.',
      'Executed 6 targeted WhatsApp Business CRM campaigns (1Confirmed) across 500+ VIP clients (22% response rate) and coordinated 12 agency creative/POS briefs.'
    ],
    marjaneBullets: [
      'Monitored 8 weekly store-level KPIs (stockouts, shrinkage, inventory, planograms) across 3 pilot hypermarkets to guide field execution.',
      'Standardized operational Excel reporting workflows and inventory variance tracking, delivering an estimated 15% efficiency gain.'
    ],
    steelBullets: [
      'Digitized and audited 40 HR employee files and structured recruitment pipeline analytics across 80+ screened candidates.'
    ]
  },

  // 01: Marketing, Brand & CRM
  {
    filename: 'CV_01_FR_Marketing_Brand_CRM_Latrache_Hamidoullah.pdf',
    lang: 'fr',
    trackId: 'track-marketing-brand',
    roleTitle: 'Stage PFE (Janvier 2027) — Marketing Opérationnel, Brand Activation & CRM',
    summary: "Étudiant en Master 2 MBA Marketing & Business Administration (FSJES Fès), orienté exécution marketing terrain, activation de marque et CRM direct. Expérience prouvée chez Mercedes-Benz Maroc (12 briefs créatifs, campagnes WhatsApp VIP à 22% de réponse) et Marjane Group (merchandising POS sur 3 hypermarchés pilotes).",
    skills: [
      ['Marketing & Marque', 'Marketing opérationnel 360°, Activation de marque, Briefs créatifs & agences, Suivi chartes graphiques, PLV / POS, Lancement d\'offres'],
      ['CRM & Croissance', 'CRM WhatsApp Business (1Confirmed), Segmentation client, Marketing direct, Rétention & Fidélisation, Mesure du ROI et conversion'],
      ['Analytique Marketing', 'Suivi KPI campagnes, Power Query (+1M lignes), Power Pivot, Excel avancé (TCD), Analyse du panier moyen et élasticité promotionnelle'],
      ['Outils & Langues', '1Confirmed CRM, Power BI, Canva, Google Workspace | Arabe (Natif), Français (Courant C1), Anglais (Professionnel B2/C1)']
    ],
    mbBullets: [
      'Piloté 12 briefs créatifs et coordonné les prestataires PLV/communication dans le strict respect des chartes de marque Mercedes-Benz et BYD Maroc.',
      'Conçu et mesuré 6 campagnes CRM ciblées via WhatsApp Business (1Confirmed) auprès de +500 clients VIP, atteignant un taux de réponse de 22% (vs ~4% emailing).',
      'Analysé le ROI commercial des actions marketing et consolidé +1M de lignes de transactions sous Power Query pour relier campagnes et marge brute.',
      'Contribué au positionnement et à l\'argumentaire commercial de 4 formules de packs d\'entretien après-vente adaptés aux attentes clients.'
    ],
    marjaneBullets: [
      'Coordonné la planification et l\'exécution merchandising en point de vente (POS) et planogrammes sur 3 hypermarchés pilotes.',
      'Suivi 8 KPIs commerciaux hebdomadaires (ruptures en linéaire, rotation, démarque) et optimisé les reportings terrain (+15% d\'efficacité).'
    ],
    steelBullets: [
      'Animé la communication interne et structuré le suivi des candidatures (+80 profils) en coordination avec les responsables opérationnels.'
    ]
  },
  {
    filename: 'CV_01_EN_Marketing_Brand_CRM_Latrache_Hamidoullah.pdf',
    lang: 'en',
    trackId: 'track-marketing-brand',
    roleTitle: 'Graduation Internship / PFE (Jan 2027) — Brand Marketing, Activation & CRM',
    summary: "Final-year MBA student in Marketing & Business Administration (FSJES Fès) focused on operational marketing, brand activation, and direct CRM. Proven track record at Mercedes-Benz Morocco (12 creative briefs, 22% VIP WhatsApp CRM response rate) and Marjane Group (POS execution across 3 pilot hypermarkets).",
    skills: [
      ['Brand & Activation', '360° Operational Marketing, Creative & Agency Briefs, Brand Guidelines Compliance, POS / PLV Execution, Go-to-Market Support'],
      ['CRM & Retention', 'WhatsApp Business CRM (1Confirmed), Customer Segmentation, Lifecycle Messaging, Conversion & ROI Tracking, Lead Nurturing'],
      ['Marketing Analytics', 'Campaign KPI Tracking, Power Query (1M+ rows), Power Pivot, Advanced Excel, Basket Size & Promotional Performance'],
      ['Tools & Languages', '1Confirmed CRM, Power BI, Canva, Microsoft 365 | Arabic (Native), French (Fluent C1), English (Professional B2/C1)']
    ],
    mbBullets: [
      'Managed 12 creative agency briefs and coordinated POS/merchandising vendors under strict Mercedes-Benz and BYD brand guidelines.',
      'Designed and tracked 6 segmented WhatsApp Business CRM campaigns (1Confirmed) for 500+ VIP clients, achieving a 22% response rate.',
      'Evaluated marketing campaign conversion and consolidated 1M+ transaction rows in Power Query to link activations directly to gross margin.',
      'Supported value-proposition design and commercial positioning for 4 aftersales service pack offers.'
    ],
    marjaneBullets: [
      'Coordinated in-store POS activation, promotional execution, and planogram compliance across 3 pilot Marjane hypermarkets.',
      'Tracked 8 weekly commercial KPIs (shelf availability, stock turn, shrinkage) and streamlined field reporting (+15% efficiency).'
    ],
    steelBullets: [
      'Supported internal employer-branding coordination and structured candidate communication pipelines across 80+ applicants.'
    ]
  },

  // 02: Business Performance, Data & Pricing
  {
    filename: 'CV_02_FR_Business_Performance_Data_Pricing_Latrache_Hamidoullah.pdf',
    lang: 'fr',
    trackId: 'track-bi-performance',
    roleTitle: 'Stage PFE (Janvier 2027) — Business Analyst, Data BI & Pricing Commercial',
    summary: "Étudiant en Master 2 MBA Marketing & Business Administration (FSJES Fès), spécialisé en Business Intelligence commerciale et modélisation financière/pricing. Expérience concrète chez Mercedes-Benz Maroc (ETL Power Query sur +1M de lignes, modèles DAX, -25% de délai de reporting) et Marjane Group.",
    skills: [
      ['ETL & Modélisation BI', 'Power Query (M / ETL +1M lignes), Power Pivot (DAX), Power BI, Excel avancé (TCD, INDEX/EQUIV, XLOOKUP), Fiabilisation de bases'],
      ['Performance & Pricing', 'Analyse CA / Marge brute / Coûts / Panier moyen, Modélisation tarifaire & Packs de service, Élasticité prix, Contrôle de gestion'],
      ['Reporting & Pilotage', 'Dashboards multi-succursales, Automatisation de KPIs, Suivi d\'écarts budgétaires et inventaires, Restitution direction'],
      ['Outils & Langues', 'Microsoft Excel, Power BI, Google Sheets, 1Confirmed | Arabe (Natif), Français (Courant C1), Anglais (Professionnel B2/C1)']
    ],
    mbBullets: [
      'Automatisé le pipeline ETL sous Power Query pour consolider et nettoyer +1 million de lignes de transactions multi-sources (2024–2026) sur 5 concessions.',
      'Conçu sous Power Pivot (DAX) des tableaux de bord dynamiques (CA, coûts, marge brute, panier moyen), réduisant de 25% le délai de production des reportings.',
      'Modélisé 4 grilles tarifaires de contrats de service et packs d\'entretien SAV selon la structure de coûts et la concurrence, révélant 3 leviers de rentabilité.',
      'Mesuré la performance financière et la conversion de 6 campagnes CRM (+500 clients VIP, 22% de réponse) pour optimiser le ROI commercial.'
    ],
    marjaneBullets: [
      'Assuré le contrôle hebdomadaire de 8 KPIs financiers et opérationnels (stocks, ruptures, démarque) sur 3 hypermarchés pilotes.',
      'Optimisé les modèles Excel de suivi des écarts d\'inventaire, réduisant de 15% le temps de traitement administratif quotidien.'
    ],
    steelBullets: [
      'Structuré le reporting statistique RH (40 dossiers audités, +80 candidatures suivies) avec tableaux de bord standardisés.'
    ]
  },
  {
    filename: 'CV_02_EN_Business_Performance_Data_Pricing_Latrache_Hamidoullah.pdf',
    lang: 'en',
    trackId: 'track-bi-performance',
    roleTitle: 'Graduation Internship / PFE (Jan 2027) — Business Analyst, BI & Commercial Pricing',
    summary: "Final-year MBA student in Marketing & Business Administration (FSJES Fès) specializing in commercial Business Intelligence, KPI automation, and pricing modeling. Proven impact at Mercedes-Benz Morocco (1M+ row Power Query ETL, DAX modeling, -25% reporting turnaround) and Marjane Group.",
    skills: [
      ['ETL & BI Modeling', 'Power Query (ETL 1M+ rows), Power Pivot (DAX), Power BI, Advanced Excel (Pivot Tables, XLOOKUP), Multi-Source Data Cleaning'],
      ['Commercial & Pricing', 'Revenue / Gross Margin / Cost / Basket Analysis, Aftersales Pricing Models, Price Elasticity, Commercial Controlling'],
      ['KPI & Reporting', 'Multi-Branch Dashboards, Automated Reporting Pipelines, Variance & Inventory Analysis, Executive Decision Support'],
      ['Tools & Languages', 'Microsoft Excel, Power BI, Google Workspace, 1Confirmed | Arabic (Native), French (Fluent C1), English (Professional B2/C1)']
    ],
    mbBullets: [
      'Automated multi-source ETL pipelines in Power Query to clean and consolidate 1M+ transaction rows (2024–2026) across 5 dealerships.',
      'Engineered Power Pivot (DAX) data models and executive KPI dashboards (revenue, gross margin, basket size), cutting reporting time by 25%.',
      'Built profitability and pricing models for 4 aftersales maintenance pack tiers against cost structures and market benchmarks, identifying 3 margin levers.',
      'Quantified conversion ROI across 6 WhatsApp CRM campaigns (500+ VIP clients, 22% response rate) to guide commercial budget allocation.'
    ],
    marjaneBullets: [
      'Tracked 8 weekly store performance and financial KPIs (stockouts, shrinkage, inventory variance) across 3 pilot hypermarkets.',
      'Standardized Excel reporting templates for store operations, cutting daily reporting preparation time by ~15%.'
    ],
    steelBullets: [
      'Standardized statistical recruitment tracking (+80 candidates) and audited 40 internal HR database records.'
    ]
  },

  // 03: Consulting, Strategy & PMO
  {
    filename: 'CV_03_FR_Consulting_Strategy_PMO_Latrache_Hamidoullah.pdf',
    lang: 'fr',
    trackId: 'track-retail-consulting',
    roleTitle: 'Stage PFE (Janvier 2027) — Consultant Junior, Stratégie, Organisation & PMO',
    summary: "Étudiant en Master 2 MBA Marketing & Business Administration (FSJES Fès), doté d'une forte capacité de structuration analytique, d'optimisation de processus et de pilotage de la performance. Expérience en environnement multi-sites chez Mercedes-Benz Maroc (-25% délai reporting, +1M de lignes) et Marjane Group (-15% temps opérationnel).",
    skills: [
      ['Stratégie & Conseil', 'Cadrage de problématiques business, Benchmark concurrentiel, Business Models, Identification de leviers de rentabilité, Aide à la décision'],
      ['PMO & Processus', 'Optimisation de flux opérationnels, Standardisation de reportings multi-entités, Coordination transverse (agences, terrain, direction)'],
      ['Data & Modélisation', 'Power Query (ETL +1M lignes), Power Pivot (DAX), Power BI, Excel avancé, Tableaux de bord exécutifs et suivi KPIs'],
      ['Outils & Langues', 'Microsoft 365, Power BI, Google Workspace, Canva | Arabe (Natif), Français (Courant C1), Anglais (Professionnel B2/C1)']
    ],
    mbBullets: [
      'Structuré la consolidation de +1 million de lignes de données commerciales hétérogènes (5 concessions) sous Power Query pour créer un référentiel décisionnel unique.',
      'Réduit de 25% le délai de production des reportings direction grâce à l\'automatisation de modèles Power Pivot (DAX) orientés CA, coûts et marges.',
      'Mené un benchmark stratégique et modélisé 4 offres de services après-vente, aboutissant à 3 recommandations concrètes de rentabilité.',
      'Coordonné 12 projets de communication avec prestataires externes et piloté 6 campagnes CRM (22% de réponse sur +500 clients VIP).'
    ],
    marjaneBullets: [
      'Diagnostiqué les flux de reporting terrain sur 3 hypermarchés pilotes et standardisé 8 KPIs clés, générant un gain de productivité de 15%.',
      'Accompagné les managers opérationnels dans l\'analyse des écarts d\'inventaire et le suivi des objectifs de performance.'
    ],
    steelBullets: [
      'Assuré l\'interface entre directions opérationnelles et stratégie pour la planification des besoins (+80 candidatures, 40 dossiers digitalisés).'
    ]
  },
  {
    filename: 'CV_03_EN_Consulting_Strategy_PMO_Latrache_Hamidoullah.pdf',
    lang: 'en',
    trackId: 'track-retail-consulting',
    roleTitle: 'Graduation Internship / PFE (Jan 2027) — Junior Strategy, Operations & PMO Consultant',
    summary: "Final-year MBA student in Marketing & Business Administration (FSJES Fès) combining structured problem-solving, process optimization, and executive data modeling. Proven multi-site impact at Mercedes-Benz Morocco (-25% reporting turnaround on 1M+ rows) and Marjane Group (-15% operational reporting time).",
    skills: [
      ['Strategy & Advisory', 'Business Problem Framing, Competitive Benchmarking, Business Model Design, Profitability Levers, Executive Decision Support'],
      ['PMO & Transformation', 'Process Optimization, Multi-Entity Reporting Standardization, Cross-Functional Coordination (Agencies, Field, Leadership)'],
      ['Data & Analytics', 'Power Query (ETL 1M+ rows), Power Pivot (DAX), Power BI, Advanced Excel, Executive KPI Dashboards'],
      ['Tools & Languages', 'Microsoft 365, Power BI, Google Workspace, Canva | Arabic (Native), French (Fluent C1), English (Professional B2/C1)']
    ],
    mbBullets: [
      'Architected a unified commercial data repository across 5 dealerships by consolidating 1M+ fragmented transaction rows in Power Query.',
      'Reduced executive reporting turnaround by 25% by automating Power Pivot (DAX) KPI models tracking revenue, cost structure, and margin.',
      'Conducted competitive benchmarking and priced 4 aftersales service tiers, delivering 3 prioritized profitability recommendations.',
      'Coordinated 12 cross-functional agency briefs and executed 6 CRM initiatives achieving a 22% engagement rate across 500+ VIP accounts.'
    ],
    marjaneBullets: [
      'Audited field reporting workflows across 3 pilot hypermarkets and standardized 8 core store KPIs, improving team efficiency by 15%.',
      'Partnered with store managers to diagnose inventory variances and align operational action plans with commercial targets.'
    ],
    steelBullets: [
      'Served as operational-to-strategy liaison for workforce planning, digitizing 40 HR records and structuring an 80+ candidate pipeline.'
    ]
  },

  // 04: Retail Operations & Trade / Category Management
  {
    filename: 'CV_04_FR_Retail_Operations_Trade_Category_Latrache_Hamidoullah.pdf',
    lang: 'fr',
    trackId: 'track-pricing-rgm',
    roleTitle: 'Stage PFE (Janvier 2027) — Retail Operations, Trade Marketing & Category Management',
    summary: "Étudiant en Master 2 MBA Marketing & Business Administration (FSJES Fès), combinant immersion terrain en grande distribution (Marjane Group — 3 hypermarchés pilotes, 8 KPIs magasin) et expertise analytique commerciale/pricing (Mercedes-Benz Maroc — +1M de lignes sous Power Query). Opérationnel dès janvier 2027.",
    skills: [
      ['Retail & GMS', 'Gestion de rayon & Planogrammes, Suivi ruptures & démarque, Rotation des stocks, Exécution point de vente (POS), Performance réseau'],
      ['Trade & Category Mgt', 'Animation commerciale & PLV, Analyse du panier moyen, Promotions distributeurs, Pricing & Assortiment, Benchmark concurrence'],
      ['Data & Reporting', 'Power Query (ETL +1M lignes), Power Pivot (DAX), Excel avancé (TCD), Tableaux de bord multi-magasins, Gain de productivité'],
      ['Outils & Langues', 'Microsoft Excel, Power BI, 1Confirmed CRM, Canva | Arabe (Natif), Français (Courant C1), Anglais (Professionnel B2/C1)']
    ],
    marjaneBullets: [
      'Piloté le suivi hebdomadaire de 8 KPIs magasin (taux de rupture, démarque, rotation des stocks, planogrammes) sur 3 hypermarchés pilotes Marjane.',
      'Coordonné l\'exécution opérationnelle en point de vente (POS) et l\'analyse des écarts d\'inventaire avec les chefs de rayon.',
      'Standardisé les flux de reporting Excel magasin, générant un gain d\'efficacité administrative estimé à 15%.'
    ],
    mbBullets: [
      'Consolidé sous Power Query +1 million de lignes de ventes multi-concessions (5 sites) et modélisé CA, marge brute et panier moyen sous Power Pivot.',
      'Analysé et structuré 4 offres packagées après-vente (pricing & positionnement) et coordonné 12 briefs PLV/agences pour le réseau.',
      'Déployé 6 campagnes CRM WhatsApp Business (22% de réponse sur +500 clients) pour dynamiser le trafic et la rétention en concession.'
    ],
    steelBullets: [
      'Digitalisé 40 dossiers collaborateurs et structuré le tableau de suivi de +80 candidatures pour appuyer les opérations.'
    ]
  },
  {
    filename: 'CV_04_EN_Retail_Operations_Trade_Category_Latrache_Hamidoullah.pdf',
    lang: 'en',
    trackId: 'track-pricing-rgm',
    roleTitle: 'Graduation Internship / PFE (Jan 2027) — Retail Operations, Trade & Category Management',
    summary: "Final-year MBA student in Marketing & Business Administration (FSJES Fès) combining hands-on modern retail execution (Marjane Group — 3 pilot hypermarkets, 8 store KPIs) with commercial analytics and pricing (Mercedes-Benz Morocco — 1M+ rows in Power Query). Ready for January 2027.",
    skills: [
      ['Retail Operations', 'Shelf & Planogram Execution, Out-of-Stock & Shrinkage Control, Stock Turn, In-Store POS Operations, Multi-Site Performance'],
      ['Trade & Category Mgt', 'Trade Promotions & POSM, Basket Size Analysis, Assortment & Pricing Strategy, Competitive Benchmarking, Margin Optimization'],
      ['Data & Analytics', 'Power Query (ETL 1M+ rows), Power Pivot (DAX), Advanced Excel (Pivot Tables), Store-Level KPI Dashboards (-25% reporting time)'],
      ['Tools & Languages', 'Microsoft Excel, Power BI, 1Confirmed CRM, Canva | Arabic (Native), French (Fluent C1), English (Professional B2/C1)']
    ],
    marjaneBullets: [
      'Monitored 8 weekly store KPIs (out-of-stock rates, shrinkage, stock rotation, planogram compliance) across 3 pilot Marjane hypermarkets.',
      'Coordinated in-store POS merchandising execution and diagnosed inventory variances alongside department managers.',
      'Streamlined store-level Excel reporting workflows, achieving an estimated 15% reduction in daily reporting time.'
    ],
    mbBullets: [
      'Consolidated 1M+ multi-dealership sales rows (5 branches) in Power Query and modeled revenue, gross margin, and basket size in Power Pivot.',
      'Priced and positioned 4 aftersales service pack tiers and coordinated 12 POS/creative agency briefs across the dealership network.',
      'Executed 6 WhatsApp Business CRM campaigns (22% response rate across 500+ VIP clients) to drive repeat service visits.'
    ],
    steelBullets: [
      'Digitized 40 employee records and built structured tracking for 80+ recruitment candidates.'
    ]
  }
];

function escapeHtml(s = '') {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function buildHtml(spec, profile, photoDataUri) {
  const isEn = spec.lang === 'en';
  const id = profile.identity || {};
  const isRetailFirst = spec.trackId === 'track-pricing-rgm';

  const mbBlock = `
    <div class="exp-item">
      <div class="exp-head">
        <div><strong>${isEn ? 'Marketing & Business Performance Intern (After-Sales)' : 'Stagiaire Marketing & Performance Commerciale (SAV)'}</strong> — Mercedes-Benz Maroc (Auto-Nejma / BYD)</div>
        <span class="exp-date">${isEn ? 'Jul 2026 – Sep 2026' : 'Juil. 2026 – Sep. 2026'}</span>
      </div>
      <ul>${spec.mbBullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
    </div>
  `;

  const marjaneBlock = `
    <div class="exp-item">
      <div class="exp-head">
        <div><strong>${isEn ? 'Business Performance & Operations Intern' : 'Stagiaire Performance & Opérations Retail'}</strong> — Marjane Group</div>
        <span class="exp-date">${isEn ? 'Jul 2024 – Sep 2024' : 'Juil. 2024 – Sep. 2024'}</span>
      </div>
      <ul>${spec.marjaneBullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
    </div>
  `;

  const steelBlock = `
    <div class="exp-item">
      <div class="exp-head">
        <div><strong>${isEn ? 'Marketing & Recruitment Coordinator Intern' : 'Stagiaire Coordination Marketing & Recrutement'}</strong> — Universal Industrial Steel (Casablanca)</div>
        <span class="exp-date">${isEn ? 'Jul 2023 – Aug 2023' : 'Juil. 2023 – Août 2023'}</span>
      </div>
      <ul>${spec.steelBullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
    </div>
  `;

  const experiencesHtml = isRetailFirst
    ? `${marjaneBlock}${mbBlock}${steelBlock}`
    : `${mbBlock}${marjaneBlock}${steelBlock}`;

  return `<!DOCTYPE html>
<html lang="${spec.lang}">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(spec.filename)}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 210mm;
    height: 297mm;
    font-family: 'Liberation Sans', 'Arial', 'Helvetica Neue', sans-serif;
    font-size: 9.2pt;
    line-height: 1.36;
    color: #111827;
    background: #FFFFFF;
  }
  .page {
    width: 210mm;
    height: 297mm;
    padding: 10mm 13mm 9.5mm 13mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 14px;
    border-bottom: 2px solid #1E3A8A;
    padding-bottom: 7px;
  }
  .header-text { flex: 1; }
  .name {
    font-size: 18pt;
    font-weight: 700;
    color: #0F172A;
    letter-spacing: 0.02em;
    line-height: 1.1;
  }
  .role-line {
    font-size: 9.8pt;
    font-weight: 700;
    color: #1E3A8A;
    margin-top: 3px;
  }
  .contact-line {
    font-size: 8.2pt;
    color: #374151;
    margin-top: 4px;
  }
  .contact-line a { color: #1E3A8A; text-decoration: none; }
  .photo {
    width: 23.5mm;
    height: 23.5mm;
    border-radius: 5px;
    object-fit: cover;
    border: 1.5px solid #CBD5E1;
    flex-shrink: 0;
  }
  .section { margin-top: 6px; }
  .sec-title {
    font-size: 9.4pt;
    font-weight: 700;
    color: #1E3A8A;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid #CBD5E1;
    padding-bottom: 2px;
    margin-bottom: 4px;
  }
  .summary-text {
    font-size: 9pt;
    color: #1F2937;
    text-align: justify;
  }
  .skills-list { list-style: none; }
  .skills-list li {
    margin-bottom: 2.5px;
    font-size: 8.9pt;
  }
  .skills-list strong { color: #0F172A; }
  .exp-item { margin-bottom: 6px; }
  .exp-item:last-child { margin-bottom: 0; }
  .exp-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
    font-size: 9.2pt;
    color: #0F172A;
    margin-bottom: 2px;
  }
  .exp-date {
    font-size: 8.5pt;
    font-weight: 700;
    color: #1E3A8A;
    white-space: nowrap;
  }
  .exp-item ul {
    padding-left: 14px;
    margin-top: 1px;
  }
  .exp-item li {
    margin-bottom: 2px;
    font-size: 8.9pt;
    color: #1F2937;
  }
  .edu-item {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: 8.9pt;
    margin-bottom: 2.5px;
  }
  .edu-item:last-child { margin-bottom: 0; }
  .proj-list { padding-left: 14px; }
  .proj-list li {
    font-size: 8.8pt;
    margin-bottom: 2px;
    color: #1F2937;
  }
</style>
</head>
<body>
  <div class="page">
    <header class="header">
      <div class="header-text">
        <div class="name">HAMIDOULLAH LATRACHE</div>
        <div class="role-line">${escapeHtml(spec.roleTitle)}</div>
        <div class="contact-line">
          Casablanca / Fès, ${isEn ? 'Morocco' : 'Maroc'} &nbsp;|&nbsp; ${escapeHtml(id.phone || '+212 656 075 251')} &nbsp;|&nbsp; ${escapeHtml(id.email || 'hamidoullahlat@gmail.com')} &nbsp;|&nbsp; <a href="${escapeHtml(id.linkedin || 'https://www.linkedin.com/in/hamidoullah-latrache-066496307')}">linkedin.com/in/hamidoullah-latrache-066496307</a>
        </div>
      </div>
      <img class="photo" src="${photoDataUri}" alt="Hamidoullah LATRACHE" />
    </header>

    <section class="section">
      <h2 class="sec-title">${isEn ? 'PROFESSIONAL SUMMARY' : 'PROFIL PROFESSIONNEL'}</h2>
      <p class="summary-text">${escapeHtml(spec.summary)}</p>
    </section>

    <section class="section">
      <h2 class="sec-title">${isEn ? 'CORE COMPETENCIES' : 'COMPÉTENCES CLÉS'}</h2>
      <ul class="skills-list">
        ${spec.skills.map(([cat, items]) => `<li><strong>${escapeHtml(cat)} :</strong> ${escapeHtml(items)}</li>`).join('')}
      </ul>
    </section>

    <section class="section">
      <h2 class="sec-title">${isEn ? 'PROFESSIONAL EXPERIENCE' : 'EXPÉRIENCES PROFESSIONNELLES'}</h2>
      ${experiencesHtml}
    </section>

    <section class="section">
      <h2 class="sec-title">${isEn ? 'EDUCATION' : 'FORMATION ACADÉMIQUE'}</h2>
      <div class="edu-item">
        <span><strong>${isEn ? 'Master MBA in Marketing & Business Administration (M1–M2)' : 'Master MBA Marketing & Business Administration (M1–M2)'}</strong> — FSJES Fès (USMBA)</span>
        <span class="exp-date">2025 – 2027</span>
      </div>
      <div class="edu-item">
        <span><strong>${isEn ? 'Bachelor’s Degree in Management (Licence en Gestion)' : 'Licence en Gestion'}</strong> — ${isEn ? 'Faculty of Economics & Management, Béni Mellal (FEGBM)' : 'Faculté d\'Économie et de Gestion, Béni Mellal (FEGBM)'}</span>
        <span class="exp-date">2024 – 2025</span>
      </div>
      <div class="edu-item">
        <span><strong>${isEn ? 'DEUG in Economics & Management' : 'DEUG en Économie & Gestion'}</strong> — FEGBM, Béni Mellal</span>
        <span class="exp-date">2021 – 2023</span>
      </div>
    </section>

    <section class="section">
      <h2 class="sec-title">${isEn ? 'PROJECTS & AVAILABILITY' : 'PROJETS & DISPONIBILITÉ'}</h2>
      <ul class="proj-list">
        <li><strong>${isEn ? 'Football Pitch Booking Platform :' : 'Plateforme de réservation de terrains de football :'}</strong> ${isEn ? 'User-needs analysis, business model design, UX flow, and go-to-market strategy.' : 'Étude des besoins utilisateurs, modèle économique, parcours UX et stratégie de déploiement.'}</li>
        <li><strong>${isEn ? 'Digital Growth for Local SMBs :' : 'Accompagnement digital de commerces locaux :'}</strong> ${isEn ? 'Content strategy, social media management, and local customer acquisition for SMEs.' : 'Création de contenu, gestion des réseaux sociaux et visibilité locale pour PME.'}</li>
        <li><strong>${isEn ? 'Mobility & Availability :' : 'Mobilité & Disponibilité :'}</strong> ${isEn ? 'Available January 2027 (6-month graduation internship) — Casablanca, Rabat, Tangier, Kenitra, France / International.' : 'Disponible dès Janvier 2027 (stage PFE 6 mois) — Casablanca, Rabat, Tanger, Kénitra, France / International.'}</li>
      </ul>
    </section>
  </div>
</body>
</html>`;
}

async function countPdfPages(pdfPath) {
  const buf = await fs.readFile(pdfPath);
  const text = buf.toString('latin1');
  const m = /\/Type\s*\/Pages\b[\s\S]*?\/Count\s+(\d+)/.exec(text);
  if (m) return Number(m[1]);
  const pages = text.match(/\/Type\s*\/Page\b(?!s)/g);
  return pages ? pages.length : 0;
}

async function main() {
  const profile = JSON.parse(await fs.readFile(path.join(ROOT, 'resources', 'profile.json'), 'utf8'));
  const photoBuf = await fs.readFile(path.join(ROOT, 'resources', 'candidate_photo.png'));
  const photoDataUri = `data:image/png;base64,${photoBuf.toString('base64')}`;

  // Clean old CVs in resources/cvs/ and prepare Downloads folder
  await fs.mkdir(CVS_DIR, { recursive: true });
  const existing = await fs.readdir(CVS_DIR);
  for (const f of existing) {
    if (f.endsWith('.pdf') || f.endsWith('.docx')) {
      await fs.unlink(path.join(CVS_DIR, f));
    }
  }
  await fs.mkdir(DOWNLOADS_CVS_DIR, { recursive: true });
  const existingDl = await fs.readdir(DOWNLOADS_CVS_DIR);
  for (const f of existingDl) {
    if (f.endsWith('.pdf')) await fs.unlink(path.join(DOWNLOADS_CVS_DIR, f));
  }

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'cv-gen-'));

  try {
    for (const spec of CV_SPECS) {
      const htmlPath = path.join(tmpDir, spec.filename.replace('.pdf', '.html'));
      const outPdf = path.join(CVS_DIR, spec.filename);
      const dlPdf = path.join(DOWNLOADS_CVS_DIR, spec.filename);

      await fs.writeFile(htmlPath, buildHtml(spec, profile, photoDataUri), 'utf8');

      await execFileAsync('google-chrome', [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--no-pdf-header-footer',
        `--print-to-pdf=${outPdf}`,
        `file://${htmlPath}`
      ]);

      const pages = await countPdfPages(outPdf);
      const stat = await fs.stat(outPdf);
      await fs.copyFile(outPdf, dlPdf);
      console.log(`${spec.filename} -> ${pages} page(s), ${Math.round(stat.size / 1024)} KB`);
      if (pages !== 1) {
        throw new Error(`Page count mismatch for ${spec.filename}: got ${pages} pages!`);
      }
    }

    // Update tracks.json to point to the renewed 5 FR/EN CVs
    const tracksPath = path.join(ROOT, 'resources', 'tracks.json');
    const tracks = JSON.parse(await fs.readFile(tracksPath, 'utf8'));
    const trackCvMap = {
      'track-bi-performance': 'CV_02_FR_Business_Performance_Data_Pricing_Latrache_Hamidoullah.pdf',
      'track-pricing-rgm': 'CV_04_FR_Retail_Operations_Trade_Category_Latrache_Hamidoullah.pdf',
      'track-marketing-brand': 'CV_01_FR_Marketing_Brand_CRM_Latrache_Hamidoullah.pdf',
      'track-crm-growth': 'CV_01_FR_Marketing_Brand_CRM_Latrache_Hamidoullah.pdf',
      'track-retail-consulting': 'CV_03_FR_Consulting_Strategy_PMO_Latrache_Hamidoullah.pdf'
    };
    for (const t of tracks) {
      if (trackCvMap[t.id]) t.cvFile = trackCvMap[t.id];
    }
    await fs.writeFile(tracksPath, JSON.stringify(tracks, null, 2) + '\n', 'utf8');
    console.log('Updated tracks.json with renewed CV mappings.');
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
