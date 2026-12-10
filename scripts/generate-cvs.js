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
    summary: "Étudiant en Master 2 MBA Marketing & Business Administration (FSJES Fès), alliant maîtrise analytique avancée (ETL Power Query sur +1M de lignes, modélisation Power Pivot/DAX, Power BI) et exécution marketing, pricing et retail terrain (Mercedes-Benz Maroc, Marjane Group, Universal Industrial Steel). Disponible dès janvier 2027 pour un stage PFE de 6 mois orienté performance mesurable et aide à la décision.",
    highlightsFr: ['ETL +1M lignes (5 sites)', '-25% délai reporting', '4 modèles pricing SAV', '22% CRM (+500 VIP)', '8 KPIs (3 hypermarchés)'],
    skills: [
      ['Data & Business Intelligence', 'Power Query (ETL +1M lignes), Power Pivot (DAX), Power BI, Excel avancé (TCD, XLOOKUP, INDEX/EQUIV), Modélisation de données, KPI & Dashboards'],
      ['Performance, Pricing & Conseil', 'Analyse CA / Marge brute / Coûts / Panier moyen, Modélisation tarifaire SAV, Élasticité prix, Contrôle de gestion commercial, Benchmark & PMO'],
      ['Marketing, CRM & Retail', 'Marketing opérationnel 360°, Briefs créatifs & PLV (12 projets), CRM WhatsApp Business (1Confirmed), Merchandising GMS, Planogrammes, Ruptures & Démarque'],
      ['Outils & Environnement', 'Microsoft Excel, Power Query, Power Pivot, Power BI, 1Confirmed CRM, Google Workspace, Canva']
    ],
    mbBullets: [
      'Consolidé et nettoyé sous Excel & Power Query une base multi-sources de +1 million de lignes (2024–2026) couvrant 5 concessions, éliminant les doublons et fiabilisant les données.',
      'Modélisé sous Power Pivot (DAX) des tableaux de bord dynamiques (CA, coûts, marge brute, panier moyen) par succursale et par mois, réduisant de 25% le délai de reporting direction.',
      'Élaboré et benchmarké 4 formules tarifaires de contrats de service et packs d\'entretien après-vente selon les coûts réels, identifiant 3 leviers directs d\'amélioration de la marge.',
      'Conçu et mesuré 6 campagnes CRM WhatsApp Business (1Confirmed) sur +500 clients VIP (22% de taux de réponse vs ~4% emailing) et piloté 12 briefs créatifs avec agences et prestataires PLV.'
    ],
    marjaneBullets: [
      'Assuré le suivi hebdomadaire de 8 KPIs magasin (taux de rupture, démarque, rotation des stocks, planogrammes) sur 3 hypermarchés pilotes pour orienter les plans d\'action commerciaux.',
      'Coordonné la planification opérationnelle et l\'exécution merchandising en point de vente (POS) en lien direct avec les chefs de rayon.',
      'Standardisé les flux de reporting Excel et diagnostiqué les écarts d\'inventaire, générant un gain d\'efficacité administrative estimé à 15%.'
    ],
    steelBullets: [
      'Digitalisé, audité et mis à jour les dossiers administratifs et bases de données RH pour 40 collaborateurs afin de fiabiliser le suivi interne.',
      'Structuré le pilotage statistique du pipeline de recrutement (+80 candidatures présélectionnées) de la présélection à la coordination des entretiens.',
      'Assuré l\'interface entre responsables opérationnels et équipe stratégie pour la planification des besoins et la standardisation des tableaux de suivi.'
    ]
  },
  {
    filename: 'CV_00_EN_Master_Plug_All_In_One_Latrache_Hamidoullah.pdf',
    lang: 'en',
    trackId: 'all',
    roleTitle: 'Graduation Internship / PFE (Jan 2027) — Business Analytics, Marketing & Strategy',
    summary: "Final-year MBA student in Marketing & Business Administration (FSJES Fès) combining large-scale commercial analytics (Power Query ETL on 1M+ rows, Power Pivot/DAX, Power BI) with hands-on pricing, CRM, and retail operations (Mercedes-Benz Morocco, Marjane Group, Universal Industrial Steel). Available January 2027 for a 6-month high-impact internship.",
    highlightsEn: ['1M+ Rows ETL (5 Sites)', '-25% Reporting Time', '4 Pricing Tiers', '22% CRM (500+ VIPs)', '8 Store KPIs (3 Stores)'],
    skills: [
      ['Data & Business Intelligence', 'Power Query (ETL 1M+ rows), Power Pivot (DAX), Power BI, Advanced Excel (Pivot Tables, XLOOKUP), Data Modeling, Automated KPI Dashboards'],
      ['Commercial, Pricing & Advisory', 'Revenue / Gross Margin / Cost / Basket Analysis, Aftersales Pricing Models, Price Elasticity, Commercial Controlling, Competitive Benchmarking & PMO'],
      ['Marketing, CRM & Retail', '360° Operational Marketing, Creative & POS Briefs (12 projects), WhatsApp Business CRM (1Confirmed), FMCG Merchandising, Planograms, Stockout Control'],
      ['Tools & Platforms', 'Microsoft Excel, Power Query, Power Pivot, Power BI, 1Confirmed CRM, Google Workspace, Canva']
    ],
    mbBullets: [
      'Consolidated and cleaned a multi-source commercial dataset of 1M+ transaction rows (2024–2026) across 5 dealerships in Excel & Power Query, eliminating reporting discrepancies.',
      'Engineered automated Power Pivot (DAX) KPI dashboards tracking revenue, costs, gross margin, and average basket size, cutting executive reporting turnaround time by 25%.',
      'Modeled and benchmarked 4 aftersales service contract & maintenance pack pricing tiers against cost structures, uncovering 3 actionable profitability levers.',
      'Executed 6 targeted WhatsApp Business CRM campaigns (1Confirmed) across 500+ VIP clients (22% response rate vs ~4% email) and managed 12 creative/POS agency briefs.'
    ],
    marjaneBullets: [
      'Monitored 8 weekly store-level KPIs (out-of-stock rates, shrinkage, stock rotation, planograms) across 3 pilot hypermarkets to guide commercial field actions.',
      'Coordinated in-store POS merchandising execution and promotional rollouts alongside department managers in a high-volume retail environment.',
      'Standardized operational Excel reporting workflows and diagnosed inventory variances, delivering an estimated 15% team efficiency gain.'
    ],
    steelBullets: [
      'Digitized, audited, and updated HR administrative files and employee databases for 40 staff members to ensure data reliability.',
      'Structured statistical recruitment pipeline tracking across 80+ screened candidates from shortlisting through interview scheduling.',
      'Acted as operational-to-strategy liaison for workforce planning and standardized internal candidate tracking dashboards.'
    ]
  },

  // 01: Marketing, Brand & CRM
  {
    filename: 'CV_01_FR_Marketing_Brand_CRM_Latrache_Hamidoullah.pdf',
    lang: 'fr',
    trackId: 'track-marketing-brand',
    roleTitle: 'Stage PFE (Janvier 2027) — Marketing Opérationnel, Brand Activation & CRM',
    summary: "Étudiant en Master 2 MBA Marketing & Business Administration (FSJES Fès), orienté exécution marketing 360°, activation de marque et CRM direct. Expérience prouvée chez Mercedes-Benz Maroc (12 briefs créatifs, 6 campagnes CRM WhatsApp VIP à 22% de réponse, +1M de lignes analysées) et Marjane Group (merchandising POS sur 3 hypermarchés pilotes).",
    highlightsFr: ['12 Briefs créatifs & PLV', '6 Campagnes CRM (22%)', '+500 Clients VIP', '3 Hypermarchés POS', 'Data ROI (+1M lignes)'],
    skills: [
      ['Marketing & Brand Activation', 'Marketing opérationnel 360°, Gestion de marque & chartes graphiques, Briefs créatifs & agences, PLV / POS, Lancement d\'offres & Go-to-Market'],
      ['CRM, Direct & Rétention', 'CRM WhatsApp Business (1Confirmed), Segmentation client VIP, Marketing relationnel & Lifecycle, Lead nurturing, Mesure du taux de conversion & ROI'],
      ['Marketing Analytics & Trade', 'Suivi KPI campagnes, Power Query (+1M lignes), Power Pivot, Excel avancé (TCD), Analyse panier moyen, Merchandising GMS & Planogrammes'],
      ['Outils & Environnement', '1Confirmed CRM, Power BI, Canva, Meta / Social Media, Microsoft Excel, Google Workspace']
    ],
    mbBullets: [
      'Piloté 12 briefs créatifs de bout en bout et coordonné les agences et prestataires PLV dans le strict respect des chartes de marque Mercedes-Benz et BYD.',
      'Conçu, segmenté et mesuré 6 campagnes CRM ciblées via WhatsApp Business (1Confirmed) auprès de +500 clients VIP, atteignant 22% de taux de réponse.',
      'Analysé la conversion et le ROI commercial des actions marketing en consolidant +1M de lignes de transactions sous Power Query pour relier campagnes et marge.',
      'Contribué au positionnement marketing et à l\'argumentaire de vente de 4 formules de packs d\'entretien après-vente destinées à fidéliser la clientèle.'
    ],
    marjaneBullets: [
      'Coordonné la planification opérationnelle et l\'exécution merchandising en point de vente (POS) et respect des planogrammes sur 3 hypermarchés pilotes.',
      'Suivi 8 KPIs commerciaux hebdomadaires (ruptures en linéaire, rotation des stocks, démarque) pour appuyer les opérations promotionnelles en magasin.',
      'Optimisé et standardisé les reportings terrain sous Excel, générant un gain de productivité estimé à 15% pour les équipes.'
    ],
    steelBullets: [
      'Structuré la communication et le suivi du pipeline de recrutement (+80 candidatures) en coordination avec les responsables opérationnels.',
      'Digitalisé 40 dossiers collaborateurs et fiabilisé les tableaux de bord administratifs internes pour la direction.'
    ]
  },
  {
    filename: 'CV_01_EN_Marketing_Brand_CRM_Latrache_Hamidoullah.pdf',
    lang: 'en',
    trackId: 'track-marketing-brand',
    roleTitle: 'Graduation Internship / PFE (Jan 2027) — Brand Marketing, Activation & CRM',
    summary: "Final-year MBA student in Marketing & Business Administration (FSJES Fès) focused on operational brand marketing, POS activation, and direct CRM. Proven impact at Mercedes-Benz Morocco (12 creative briefs, 22% VIP WhatsApp CRM response rate, 1M+ transaction rows analyzed) and Marjane Group (POS execution across 3 pilot hypermarkets).",
    highlightsEn: ['12 Creative & POS Briefs', '6 CRM Campaigns (22%)', '500+ VIP Accounts', '3 Pilot Hypermarkets', '1M+ Rows ROI Analytics'],
    skills: [
      ['Brand & Operational Marketing', '360° Brand Activation, Creative & Agency Briefs, Brand Guidelines Compliance, POS / PLV Execution, Offer Positioning & Go-to-Market'],
      ['CRM, Lifecycle & Retention', 'WhatsApp Business CRM (1Confirmed), VIP Customer Segmentation, Direct Push Messaging, Conversion & ROI Tracking, Lead Nurturing'],
      ['Marketing & Trade Analytics', 'Campaign KPI Tracking, Power Query (1M+ rows), Power Pivot, Advanced Excel, Basket Size Analysis, In-Store Merchandising & Planograms'],
      ['Tools & Platforms', '1Confirmed CRM, Power BI, Canva, Microsoft 365, Google Workspace']
    ],
    mbBullets: [
      'Managed 12 end-to-end creative agency briefs and coordinated POS/merchandising vendors under strict Mercedes-Benz and BYD brand guidelines.',
      'Designed, segmented, and tracked 6 WhatsApp Business CRM campaigns (1Confirmed) for 500+ VIP clients, achieving a 22% response rate vs ~4% email.',
      'Evaluated campaign conversion ROI and consolidated 1M+ transaction rows in Power Query to link marketing activations directly to gross margin.',
      'Supported value-proposition design and customer-facing messaging for 4 aftersales service pack offers to boost client retention.'
    ],
    marjaneBullets: [
      'Coordinated in-store POS merchandising execution, promotional visibility, and planogram compliance across 3 pilot Marjane hypermarkets.',
      'Tracked 8 weekly commercial KPIs (shelf availability, stock turn, shrinkage) to support high-cadence retail promotional cycles.',
      'Streamlined field Excel reporting workflows and inventory tracking, delivering an estimated 15% efficiency gain.'
    ],
    steelBullets: [
      'Structured candidate communication and recruitment pipeline tracking across 80+ applicants with operational managers.',
      'Digitized 40 employee records and standardized internal administrative tracking dashboards.'
    ]
  },

  // 02: Business Performance, Data & Pricing
  {
    filename: 'CV_02_FR_Business_Performance_Data_Pricing_Latrache_Hamidoullah.pdf',
    lang: 'fr',
    trackId: 'track-bi-performance',
    roleTitle: 'Stage PFE (Janvier 2027) — Business Analyst, Data BI & Pricing Commercial',
    summary: "Étudiant en Master 2 MBA Marketing & Business Administration (FSJES Fès), spécialisé en Business Intelligence commerciale, automatisation de KPIs et modélisation pricing. Expérience prouvée chez Mercedes-Benz Maroc (pipeline ETL Power Query sur +1M de lignes, modèles DAX, -25% de délai de reporting) et Marjane Group.",
    highlightsFr: ['ETL +1M lignes (Power Query)', 'Modèles DAX', '-25% délai reporting', '4 Modèles Pricing SAV', '3 Leviers de marge'],
    skills: [
      ['ETL & Business Intelligence', 'Power Query (M / ETL +1M lignes), Power Pivot (DAX), Power BI, Excel avancé (TCD, XLOOKUP, INDEX/EQUIV), Modélisation en étoile & Nettoyage'],
      ['Performance & Pricing', 'Analyse CA / Marge brute / Coûts / Panier moyen, Modélisation tarifaire & Packs de service, Élasticité prix, Contrôle de gestion commercial'],
      ['Reporting & Décisionnel', 'Dashboards multi-succursales (5 sites), Automatisation de KPIs, Suivi d\'écarts budgétaires et inventaires, Restitution direction générale'],
      ['Outils & Environnement', 'Microsoft Excel, Power BI, Power Query, Power Pivot, Google Sheets, 1Confirmed CRM']
    ],
    mbBullets: [
      'Automatisé le pipeline ETL sous Power Query pour consolider et nettoyer +1 million de lignes de transactions multi-sources (2024–2026) sur 5 concessions.',
      'Conçu sous Power Pivot (DAX) des tableaux de bord dynamiques (CA, coûts, marge brute, panier moyen), réduisant de 25% le délai de production des reportings.',
      'Modélisé 4 grilles tarifaires de contrats de service et packs d\'entretien SAV selon la structure de coûts et le marché, identifiant 3 leviers de rentabilité.',
      'Quantifié le ROI financier et la conversion de 6 campagnes CRM (+500 clients VIP, 22% de réponse) pour optimiser l\'allocation commerciale.'
    ],
    marjaneBullets: [
      'Assuré le contrôle hebdomadaire de 8 KPIs financiers et opérationnels (stocks, ruptures, démarque, rotation) sur 3 hypermarchés pilotes.',
      'Analysé les écarts d\'inventaire et accompagné les managers dans le pilotage des objectifs chiffrés de performance magasin.',
      'Optimisé les modèles Excel de reporting interne, réduisant de 15% le temps de traitement administratif quotidien.'
    ],
    steelBullets: [
      'Structuré le reporting statistique du recrutement (+80 candidatures suivies) avec indicateurs de conversion par étape.',
      'Audité, digitalisé et fiabilisé les bases de données administratives RH pour 40 collaborateurs.'
    ]
  },
  {
    filename: 'CV_02_EN_Business_Performance_Data_Pricing_Latrache_Hamidoullah.pdf',
    lang: 'en',
    trackId: 'track-bi-performance',
    roleTitle: 'Graduation Internship / PFE (Jan 2027) — Business Analyst, BI & Commercial Pricing',
    summary: "Final-year MBA student in Marketing & Business Administration (FSJES Fès) specializing in commercial Business Intelligence, KPI automation, and pricing modeling. Proven impact at Mercedes-Benz Morocco (1M+ row Power Query ETL, DAX modeling, -25% reporting turnaround) and Marjane Group.",
    highlightsEn: ['1M+ Rows ETL (Power Query)', 'DAX Data Models', '-25% Reporting Time', '4 Pricing Tiers', '3 Margin Levers'],
    skills: [
      ['ETL & BI Modeling', 'Power Query (ETL 1M+ rows), Power Pivot (DAX), Power BI, Advanced Excel (Pivot Tables, XLOOKUP), Multi-Source Data Cleaning & Modeling'],
      ['Commercial & Pricing', 'Revenue / Gross Margin / Cost / Basket Analysis, Aftersales Pricing Models, Price Elasticity, Commercial Controlling & Variance Analysis'],
      ['KPI & Decision Support', 'Multi-Branch Dashboards (5 sites), Automated Reporting Pipelines, Inventory Variance Tracking, Executive Decision Support'],
      ['Tools & Platforms', 'Microsoft Excel, Power BI, Power Query, Power Pivot, Google Workspace, 1Confirmed']
    ],
    mbBullets: [
      'Automated multi-source ETL pipelines in Power Query to clean and consolidate 1M+ transaction rows (2024–2026) across 5 dealerships.',
      'Engineered Power Pivot (DAX) data models and executive KPI dashboards (revenue, costs, gross margin, basket size), cutting reporting turnaround by 25%.',
      'Built profitability and pricing models for 4 aftersales maintenance pack tiers against cost structures and benchmarks, identifying 3 margin levers.',
      'Quantified financial conversion ROI across 6 WhatsApp CRM campaigns (500+ VIP clients, 22% response rate) to guide commercial spend.'
    ],
    marjaneBullets: [
      'Tracked 8 weekly store performance and financial KPIs (out-of-stock rates, shrinkage, stock rotation) across 3 pilot hypermarkets.',
      'Diagnosed inventory variances and partnered with store leadership to monitor quantitative commercial targets.',
      'Standardized Excel reporting templates for store operations, cutting daily reporting preparation time by ~15%.'
    ],
    steelBullets: [
      'Built statistical recruitment funnel tracking (+80 candidates) with stage-by-stage conversion metrics.',
      'Audited and digitized internal HR database records across 40 staff members.'
    ]
  },

  // 03: Consulting, Strategy & PMO
  {
    filename: 'CV_03_FR_Consulting_Strategy_PMO_Latrache_Hamidoullah.pdf',
    lang: 'fr',
    trackId: 'track-retail-consulting',
    roleTitle: 'Stage PFE (Janvier 2027) — Consultant Junior, Stratégie, Organisation & PMO',
    summary: "Étudiant en Master 2 MBA Marketing & Business Administration (FSJES Fès), doté d'une forte capacité de structuration analytique, d'optimisation de processus et de pilotage de la performance. Expérience en environnement multi-sites chez Mercedes-Benz Maroc (-25% délai reporting, +1M de lignes) et Marjane Group (-15% temps opérationnel).",
    highlightsFr: ['Référentiel +1M lignes', '-25% délai reporting', '-15% temps process', '3 Recommandations marge', '12 Projets coordonnés'],
    skills: [
      ['Stratégie & Conseil', 'Cadrage de problématiques business, Benchmark concurrentiel, Business Models, Identification de leviers de rentabilité, Synthèse & Aide à la décision'],
      ['PMO & Transformation', 'Optimisation de flux opérationnels, Standardisation de reportings multi-entités, Coordination transverse (agences, terrain, direction générale)'],
      ['Data & Modélisation', 'Power Query (ETL +1M lignes), Power Pivot (DAX), Power BI, Excel avancé (TCD), Tableaux de bord exécutifs et suivi KPIs'],
      ['Outils & Environnement', 'Microsoft 365, Power BI, Power Query, Google Workspace, Canva']
    ],
    mbBullets: [
      'Structuré la consolidation de +1 million de lignes de données commerciales hétérogènes (5 concessions) sous Power Query pour créer un référentiel décisionnel unique.',
      'Réduit de 25% le délai de production des reportings direction grâce à l\'automatisation de modèles Power Pivot (DAX) orientés CA, coûts et marges.',
      'Mené un benchmark stratégique et modélisé 4 offres de services après-vente, aboutissant à 3 recommandations concrètes d\'amélioration de la rentabilité.',
      'Coordonné 12 projets de communication avec prestataires externes et piloté 6 campagnes CRM (22% de réponse sur +500 clients VIP).'
    ],
    marjaneBullets: [
      'Diagnostiqué les flux de reporting terrain sur 3 hypermarchés pilotes et standardisé 8 KPIs clés, générant un gain de productivité de 15%.',
      'Accompagné les managers opérationnels dans l\'analyse des écarts d\'inventaire et le suivi des plans d\'action hebdomadaires.',
      'Structuré la coordination terrain entre équipes magasin et pilotage de la performance réseau.'
    ],
    steelBullets: [
      'Assuré l\'interface entre directions opérationnelles et équipe stratégie pour la planification des besoins en effectifs.',
      'Digitalisé 40 dossiers collaborateurs et standardisé le suivi statistique du pipeline de recrutement (+80 candidatures).'
    ]
  },
  {
    filename: 'CV_03_EN_Consulting_Strategy_PMO_Latrache_Hamidoullah.pdf',
    lang: 'en',
    trackId: 'track-retail-consulting',
    roleTitle: 'Graduation Internship / PFE (Jan 2027) — Junior Strategy, Operations & PMO Consultant',
    summary: "Final-year MBA student in Marketing & Business Administration (FSJES Fès) combining structured problem-solving, process optimization, and executive data modeling. Proven multi-site impact at Mercedes-Benz Morocco (-25% reporting turnaround on 1M+ rows) and Marjane Group (-15% operational reporting time).",
    highlightsEn: ['1M+ Rows Repository', '-25% Reporting Time', '-15% Process Time', '3 Margin Levers', '12 Projects Coordinated'],
    skills: [
      ['Strategy & Advisory', 'Business Problem Framing, Competitive Benchmarking, Business Model Design, Profitability Levers, Executive Synthesis & Decision Support'],
      ['PMO & Transformation', 'Process Optimization, Multi-Entity Reporting Standardization, Cross-Functional Coordination (Agencies, Field Teams, Leadership)'],
      ['Data & Analytics', 'Power Query (ETL 1M+ rows), Power Pivot (DAX), Power BI, Advanced Excel, Executive KPI Dashboards'],
      ['Tools & Platforms', 'Microsoft 365, Power BI, Power Query, Google Workspace, Canva']
    ],
    mbBullets: [
      'Architected a unified commercial data repository across 5 dealerships by consolidating 1M+ fragmented transaction rows in Power Query.',
      'Reduced executive reporting turnaround by 25% by automating Power Pivot (DAX) KPI models tracking revenue, cost structure, and margin.',
      'Conducted competitive benchmarking and priced 4 aftersales service tiers, delivering 3 prioritized profitability recommendations.',
      'Coordinated 12 cross-functional agency briefs and executed 6 CRM initiatives achieving a 22% engagement rate across 500+ VIP accounts.'
    ],
    marjaneBullets: [
      'Audited field reporting workflows across 3 pilot hypermarkets and standardized 8 core store KPIs, improving team efficiency by 15%.',
      'Partnered with store managers to diagnose inventory variances and align operational action plans with commercial targets.',
      'Structured weekly performance review cadences across high-volume retail operations.'
    ],
    steelBullets: [
      'Served as operational-to-strategy liaison for workforce planning and cross-department alignment.',
      'Digitized 40 HR records and built a standardized 80+ candidate pipeline tracking dashboard.'
    ]
  },

  // 04: Retail Operations & Trade / Category Management
  {
    filename: 'CV_04_FR_Retail_Operations_Trade_Category_Latrache_Hamidoullah.pdf',
    lang: 'fr',
    trackId: 'track-pricing-rgm',
    roleTitle: 'Stage PFE (Janvier 2027) — Retail Operations, Trade Marketing & Category Management',
    summary: "Étudiant en Master 2 MBA Marketing & Business Administration (FSJES Fès), combinant immersion terrain en grande distribution (Marjane Group — 3 hypermarchés pilotes, 8 KPIs magasin) et expertise analytique commerciale/pricing (Mercedes-Benz Maroc — +1M de lignes sous Power Query). Opérationnel dès janvier 2027.",
    highlightsFr: ['3 Hypermarchés pilotes', '8 KPIs magasin', '+15% productivité', '+1M lignes analysées', '4 Offres & 12 briefs PLV'],
    skills: [
      ['Retail & Opérations GMS', 'Gestion de rayon & Planogrammes, Suivi ruptures & démarque, Rotation des stocks, Exécution point de vente (POS), Performance réseau'],
      ['Trade & Category Management', 'Animation commerciale & PLV, Analyse du panier moyen, Promotions distributeurs, Pricing & Assortiment, Benchmark concurrence'],
      ['Data & Reporting Commercial', 'Power Query (ETL +1M lignes), Power Pivot (DAX), Excel avancé (TCD), Tableaux de bord multi-magasins (-25% délai reporting)'],
      ['Outils & Environnement', 'Microsoft Excel, Power BI, Power Query, 1Confirmed CRM, Canva']
    ],
    marjaneBullets: [
      'Piloté le suivi hebdomadaire de 8 KPIs magasin (taux de rupture, démarque, rotation des stocks, planogrammes) sur 3 hypermarchés pilotes Marjane.',
      'Coordonné la planification opérationnelle et l\'exécution merchandising en point de vente (POS) en appui aux équipes rayon.',
      'Analysé les écarts d\'inventaire et standardisé les flux de reporting Excel magasin, générant un gain d\'efficacité estimé à 15%.'
    ],
    mbBullets: [
      'Consolidé sous Power Query +1 million de lignes de ventes multi-concessions (5 sites) et modélisé CA, marge brute et panier moyen sous Power Pivot.',
      'Analysé et structuré 4 offres packagées après-vente (pricing & positionnement) et coordonné 12 briefs PLV/agences pour le réseau.',
      'Déployé 6 campagnes CRM WhatsApp Business (22% de réponse sur +500 clients) pour dynamiser le trafic et la rétention en point de vente.'
    ],
    steelBullets: [
      'Digitalisé 40 dossiers collaborateurs et structuré le tableau de suivi de +80 candidatures pour appuyer la planification opérationnelle.',
      'Standardisé les reportings administratifs internes en lien avec les responsables terrain.'
    ]
  },
  {
    filename: 'CV_04_EN_Retail_Operations_Trade_Category_Latrache_Hamidoullah.pdf',
    lang: 'en',
    trackId: 'track-pricing-rgm',
    roleTitle: 'Graduation Internship / PFE (Jan 2027) — Retail Operations, Trade & Category Management',
    summary: "Final-year MBA student in Marketing & Business Administration (FSJES Fès) combining hands-on modern retail execution (Marjane Group — 3 pilot hypermarkets, 8 store KPIs) with commercial analytics and pricing (Mercedes-Benz Morocco — 1M+ rows in Power Query). Ready for January 2027.",
    highlightsEn: ['3 Pilot Hypermarkets', '8 Store KPIs', '+15% Efficiency', '1M+ Rows Analyzed', '4 Tiers & 12 POS Briefs'],
    skills: [
      ['Retail Operations', 'Shelf & Planogram Execution, Out-of-Stock & Shrinkage Control, Stock Turn, In-Store POS Operations, Multi-Site Network Performance'],
      ['Trade & Category Management', 'Trade Promotions & POSM, Basket Size Analysis, Assortment & Pricing Strategy, Competitive Benchmarking, Gross Margin Optimization'],
      ['Data & Commercial Analytics', 'Power Query (ETL 1M+ rows), Power Pivot (DAX), Advanced Excel (Pivot Tables), Store-Level KPI Dashboards (-25% reporting time)'],
      ['Tools & Platforms', 'Microsoft Excel, Power BI, Power Query, 1Confirmed CRM, Canva']
    ],
    marjaneBullets: [
      'Monitored 8 weekly store KPIs (out-of-stock rates, shrinkage, stock rotation, planogram compliance) across 3 pilot Marjane hypermarkets.',
      'Coordinated in-store POS merchandising execution and promotional rollouts alongside department managers.',
      'Diagnosed inventory variances and streamlined store-level Excel reporting workflows, achieving an estimated 15% efficiency gain.'
    ],
    mbBullets: [
      'Consolidated 1M+ multi-dealership sales rows (5 branches) in Power Query and modeled revenue, gross margin, and basket size in Power Pivot.',
      'Priced and positioned 4 aftersales service pack tiers and coordinated 12 POS/creative agency briefs across the dealership network.',
      'Executed 6 WhatsApp Business CRM campaigns (22% response rate across 500+ VIP clients) to drive repeat branch visits.'
    ],
    steelBullets: [
      'Digitized 40 employee records and built structured tracking for 80+ recruitment candidates to support operations.',
      'Standardized internal administrative reporting workflows with operational department heads.'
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
  const highlights = isEn ? (spec.highlightsEn || spec.highlightsFr) : (spec.highlightsFr || spec.highlightsEn);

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
    font-size: 9pt;
    line-height: 1.32;
    color: #111827;
    background: #FFFFFF;
  }
  .page {
    width: 210mm;
    height: 297mm;
    padding: 8.5mm 12mm 8mm 12mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    border-bottom: 2px solid #1E3A8A;
    padding-bottom: 5.5px;
  }
  .header-text { flex: 1; }
  .name {
    font-size: 17.5pt;
    font-weight: 700;
    color: #0F172A;
    letter-spacing: 0.02em;
    line-height: 1.08;
  }
  .role-line {
    font-size: 9.4pt;
    font-weight: 700;
    color: #1E3A8A;
    margin-top: 2.5px;
  }
  .contact-line {
    font-size: 8.2pt;
    color: #374151;
    margin-top: 3.5px;
    white-space: nowrap;
  }
  .contact-line a { color: #1E3A8A; text-decoration: none; font-weight: 600; }
  .photo {
    width: 22mm;
    height: 22mm;
    border-radius: 5px;
    object-fit: cover;
    border: 1.5px solid #CBD5E1;
    flex-shrink: 0;
  }
  .highlights-strip {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 5px;
  }
  .hl-pill {
    background: #EFF6FF;
    border: 1px solid #BFDBFE;
    border-radius: 4px;
    padding: 3.5px 4px;
    font-size: 7.7pt;
    font-weight: 700;
    color: #1E3A8A;
    text-align: center;
    white-space: nowrap;
  }
  .section { margin-top: 0; }
  .sec-title {
    font-size: 9pt;
    font-weight: 700;
    color: #1E3A8A;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1.2px solid #CBD5E1;
    padding-bottom: 1.5px;
    margin-bottom: 3.5px;
  }
  .summary-text {
    font-size: 8.8pt;
    color: #1F2937;
    text-align: left;
  }
  .skills-list { list-style: none; }
  .skills-list li {
    margin-bottom: 2px;
    font-size: 8.65pt;
  }
  .skills-list li:last-child { margin-bottom: 0; }
  .skills-list strong { color: #0F172A; }
  .exp-item { margin-bottom: 5.5px; }
  .exp-item:last-child { margin-bottom: 0; }
  .exp-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
    font-size: 8.95pt;
    color: #0F172A;
    margin-bottom: 1.5px;
  }
  .exp-date {
    font-size: 8.2pt;
    font-weight: 700;
    color: #1E3A8A;
    white-space: nowrap;
  }
  .exp-item ul {
    padding-left: 14px;
    margin-top: 1px;
  }
  .exp-item li {
    margin-bottom: 1.5px;
    font-size: 8.6pt;
    color: #1F2937;
  }
  .edu-item {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: 8.65pt;
    margin-bottom: 1.5px;
  }
  .edu-item:last-child { margin-bottom: 0; }
  .edu-sub {
    font-size: 8.1pt;
    color: #4B5563;
    margin-bottom: 2px;
  }
  .lang-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 8.65pt;
    color: #1F2937;
  }
  .proj-list { padding-left: 14px; }
  .proj-list li {
    font-size: 8.55pt;
    margin-bottom: 1.5px;
    color: #1F2937;
  }
  .proj-list li:last-child { margin-bottom: 0; }
</style>
</head>
<body>
  <div class="page">
    <header class="header">
      <div class="header-text">
        <div class="name">HAMIDOULLAH LATRACHE</div>
        <div class="role-line">${escapeHtml(spec.roleTitle)}</div>
        <div class="contact-line">
          Casablanca / Fès, ${isEn ? 'Morocco' : 'Maroc'} &nbsp;|&nbsp; ${escapeHtml(id.phone || '+212 656 075 251')} &nbsp;|&nbsp; ${escapeHtml(id.email || 'hamidoullahlat@gmail.com')} &nbsp;|&nbsp; <a href="${escapeHtml(id.linkedin || 'https://www.linkedin.com/in/hamidoullah-latrache-066496307')}">LinkedIn : Hamidoullah Latrache</a>
        </div>
      </div>
      <img class="photo" src="${photoDataUri}" alt="Hamidoullah LATRACHE" />
    </header>

    <div class="highlights-strip">
      ${highlights.map((h) => `<div class="hl-pill">${escapeHtml(h)}</div>`).join('')}
    </div>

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
      <div class="edu-sub">${isEn ? 'Key coursework: Marketing Audit & Control, Business Intelligence, Budgetary Control, Commercial Strategy, CRM.' : 'Modules clés : Audit & Contrôle Marketing, Business Intelligence, Contrôle Budgétaire, Stratégie Commerciale, CRM.'}</div>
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
      <h2 class="sec-title">${isEn ? 'LANGUAGES' : 'LANGUES'}</h2>
      <div class="lang-row">
        <span><strong>${isEn ? 'Arabic :' : 'Arabe :'}</strong> ${isEn ? 'Native' : 'Langue maternelle'}</span>
        <span><strong>${isEn ? 'French :' : 'Français :'}</strong> ${isEn ? 'Advanced Professional' : 'Professionnel avancé'}</span>
        <span><strong>${isEn ? 'English :' : 'Anglais :'}</strong> ${isEn ? 'Advanced Professional' : 'Professionnel avancé'}</span>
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

  await fs.mkdir(CVS_DIR, { recursive: true });
  for (const f of await fs.readdir(CVS_DIR)) {
    if (f.endsWith('.pdf') || f.endsWith('.docx')) await fs.unlink(path.join(CVS_DIR, f));
  }
  await fs.mkdir(DOWNLOADS_CVS_DIR, { recursive: true });
  for (const f of await fs.readdir(DOWNLOADS_CVS_DIR)) {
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
    console.log('Updated tracks.json.');
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
