# Internship Finder — Career & Stage PFE Command Center

A clean, zero-dependency Node.js + Web application built from scratch to discover, score, prepare, and track internships — backed by a structured `resources/` directory that you can renew anytime directly inside the UI.

## Architecture

```text
internship-finder/
├── package.json              # npm start / npm run dev / npm test
├── resources/                # YOUR RENEWABLE CAREER RESOURCES (single source of truth)
│   ├── profile.json          # Master candidate profile, skills, education, experiences
│   ├── tracks.json           # Career tracks, scoring keywords, CV links, proof points
│   ├── templates.json        # Bilingual FR/EN anti-AI cover letter & email templates
│   ├── sources.json          # Live public job feeds + targeted company portal links
│   └── cvs/                  # Your renewed PDF / DOCX resumes (uploaded in-app or dropped here)
├── data/
│   └── applications.json     # Clean application pipeline database (starts empty at [])
├── server/
│   ├── index.js              # HTTP server, static frontend host & REST API
│   ├── store.js              # Atomic JSON store & sanitized CV file manager
│   ├── scorer.js             # Transparent 4-pillar bilingual (FR/EN) match scorer (0–100%)
│   ├── generator.js          # Bilingual Cover Letter, Recruiter Email & Interview Kit builder
│   ├── discovery.js          # Live public feeds (Remotive, Arbeitnow, The Muse) + Smart Paste parser
│   └── exporter.js           # Excel-safe UTF-8 CSV exporter (browser download & ~/Downloads sync)
├── web/
│   ├── index.html            # Responsive Desktop & Tablet UI
│   ├── styles.css            # Daylight architectural ledger design system
│   └── app.js                # Pipeline Table/Board, Discover/Import, Kit Drawer, Resources Studio
└── tests/
    └── engine.test.js        # Automated Node native test suite
```

## Quick Start

```bash
cd /home/hamidoullahlat/.gemini/antigravity/scratch/internship-finder
npm test        # Run automated verification suite
npm start       # Launch at http://localhost:3080
```

## How to Renew Your Data After Launch

1. Open **http://localhost:3080** and click **Resources Studio** in the left rail.
2. **Master Profile:** Update your headline, summary, skills, mobility cities, experiences, or education → click **Save profile & re-score**.
3. **CV Library:** Upload your fresh PDF/DOCX resumes directly into `resources/cvs/`.
4. **Career Tracks:** Link each uploaded CV to its matching career track, tune keywords, and refine your FR/EN proof points.
5. **Templates & Sources:** Customize your cover letter/email voice or add new company career portals.
6. **Export:** Click **Save CSV to Downloads** anytime to sync `/home/hamidoullahlat/Downloads/Internship_Finder_Pipeline.csv`.
