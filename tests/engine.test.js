import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scoreOpportunity } from '../server/scorer.js';
import { generateApplicationKit } from '../server/generator.js';
import { parseRawListing } from '../server/discovery.js';
import { createAppServer } from '../server/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

async function loadBaselineResources() {
  const profile = JSON.parse(await fs.readFile(path.join(PROJECT_ROOT, 'resources/profile.json'), 'utf8'));
  const tracks = JSON.parse(await fs.readFile(path.join(PROJECT_ROOT, 'resources/tracks.json'), 'utf8'));
  const templates = JSON.parse(await fs.readFile(path.join(PROJECT_ROOT, 'resources/templates.json'), 'utf8'));
  return { profile, tracks, templates };
}

test('scorer gives high score to relevant Morocco PFE Business Analyst offer and flags gaps', async () => {
  const { profile, tracks } = await loadBaselineResources();
  const opp = {
    title: 'Stage PFE - Business Analyst Performance Commerciale',
    company: 'Renault Group Maroc',
    location: 'Casablanca, Maroc',
    contractType: 'Stage PFE (6 mois)',
    description: 'Missions: consolidation de données sous Power Query, Power Pivot, Power BI, DAX, suivi KPI chiffre d\'affaires et marge. Connaissance de Python et SQL appréciée.'
  };

  const result = scoreOpportunity(opp, profile, tracks);
  assert.ok(result.score >= 85, `Expected score >= 85, got ${result.score}`);
  assert.equal(result.grade, 'Strong Fit');
  assert.equal(result.language, 'fr');
  assert.equal(result.bestTrack.id, 'track-bi-performance');
  assert.ok(result.missingKeywords.includes('Python'));
  assert.ok(result.missingKeywords.includes('SQL'));
});

test('scorer penalizes unrelated senior engineering role', async () => {
  const { profile, tracks } = await loadBaselineResources();
  const opp = {
    title: 'Senior Principal Rust Kernel Engineer (10+ years)',
    company: 'DeepSystems',
    location: 'San Francisco',
    contractType: 'Full-Time Senior',
    description: 'Build distributed Linux kernel drivers in Rust and C++ with 10+ years of experience.'
  };

  const result = scoreOpportunity(opp, profile, tracks);
  assert.ok(result.score < 50, `Expected low score < 50, got ${result.score}`);
});

test('kit generator renders bilingual FR and EN cover letters without unreplaced tokens', async () => {
  const { profile, tracks, templates } = await loadBaselineResources();
  const opp = {
    title: 'Assistant Revenue Growth Management & Pricing',
    company: 'Centrale Danone',
    location: 'Casablanca',
    description: 'Stage PFE pricing, élasticité prix, marge, trade marketing et panier moyen.'
  };

  const kitFr = generateApplicationKit(opp, profile, tracks, templates, 'fr');
  assert.equal(kitFr.language, 'fr');
  assert.ok(kitFr.coverLetter.body.includes('Centrale Danone'));
  assert.ok(!kitFr.coverLetter.body.includes('{{'));
  assert.ok(!kitFr.outreachEmail.body.includes('{{'));

  const kitEn = generateApplicationKit(opp, profile, tracks, templates, 'en');
  assert.equal(kitEn.language, 'en');
  assert.ok(kitEn.coverLetter.body.includes('Centrale Danone'));
  assert.ok(!kitEn.coverLetter.body.includes('{{'));
});

test('smart parser extracts fields from pasted French LinkedIn/ReKrute text', async () => {
  const { profile, tracks } = await loadBaselineResources();
  const parsed = await parseRawListing({
    applyUrl: 'https://www.rekrute.com/offre-emploi-stage-pfe-crm-orange.html',
    rawText: 'Stage PFE Chargé CRM & Rétention - Orange Maroc\nLieu: Rabat, Maroc\nDate limite: 2026-12-22\nMissions: campagnes WhatsApp, segmentation client, fidélisation et KPI conversion.'
  }, profile, tracks);

  assert.equal(parsed.company, 'Orange Maroc');
  assert.equal(parsed.deadline, '2026-12-22');
  assert.equal(parsed.source, 'ReKrute.com');
  assert.equal(parsed.match.bestTrack.id, 'track-crm-growth');
});

test('HTTP API supports full CRUD, smart import, kit generation, CV upload, and CSV export', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'internship-finder-test-'));
  const dlDir = path.join(tmpDir, 'downloads');
  await fs.cp(path.join(PROJECT_ROOT, 'resources'), path.join(tmpDir, 'resources'), { recursive: true });
  await fs.mkdir(path.join(tmpDir, 'data'), { recursive: true });
  await fs.writeFile(path.join(tmpDir, 'data/applications.json'), '[]');

  const server = createAppServer({ baseDir: tmpDir, downloadsDir: dlDir });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    // Health & Bootstrap
    const health = await (await fetch(`${base}/api/health`)).json();
    assert.equal(health.ok, true);

    const boot = await (await fetch(`${base}/api/bootstrap`)).json();
    assert.equal(boot.applications.length, 0);
    assert.equal(boot.tracks.length, 5);

    // Import & Save
    const impRes = await fetch(`${base}/api/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        save: true,
        title: 'Stage PFE Business Analyst & Pricing',
        company: 'Stellantis Maroc',
        location: 'Casablanca',
        deadline: '2026-12-20',
        applyUrl: 'https://careers.stellantis.com/job/123',
        rawText: 'Stage PFE Power Query, Power Pivot, pricing après-vente, marge brute, KPI dashboards.'
      })
    });
    assert.equal(impRes.status, 201);
    const impData = await impRes.json();
    assert.equal(impData.application.id, 'APP-001');
    assert.ok(impData.application.match.score >= 80);

    // Update Status -> applied auto-sets appliedDate
    const patchRes = await fetch(`${base}/api/applications/APP-001`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'applied' })
    });
    const patched = await patchRes.json();
    assert.equal(patched.application.status, 'applied');
    assert.ok(patched.application.appliedDate.length === 10);

    // Generate Kit
    const kitRes = await fetch(`${base}/api/applications/APP-001/kit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: 'fr' })
    });
    const kitData = await kitRes.json();
    assert.ok(kitData.kit.coverLetter.body.includes('Stellantis Maroc'));

    // Upload CV & Reject invalid extension
    const cvRes = await fetch(`${base}/api/resources/cvs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: 'CV_Test_2027.pdf',
        base64: Buffer.from('%PDF-1.4 test').toString('base64')
      })
    });
    assert.equal(cvRes.status, 201);

    const badCv = await fetch(`${base}/api/resources/cvs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: '../evil.sh',
        base64: Buffer.from('echo hi').toString('base64')
      })
    });
    assert.equal(badCv.status, 400);

    // Export to Downloads
    const expRes = await fetch(`${base}/api/export/downloads`, { method: 'POST' });
    const expData = await expRes.json();
    assert.equal(expData.count, 1);
    const csvContent = await fs.readFile(expData.path, 'utf8');
    assert.ok(csvContent.includes('Stellantis Maroc'));

    // Delete Application
    const delRes = await fetch(`${base}/api/applications/APP-001`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});
