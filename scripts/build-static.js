import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Store } from '../server/store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');
const WEB_DIR = path.join(ROOT, 'web');
const DOWNLOADS_HTML = '/home/hamidoullahlat/Downloads/Internship_Finder_App.html';

const store = new Store(ROOT);
const [profile, tracks, templates, sources, cvs, applications] = await Promise.all([
  store.getProfile(),
  store.getTracks(),
  store.getTemplates(),
  store.getSources(),
  store.listCvs(),
  store.listApplications()
]);

// Privacy-safe profile for public GitHub Pages (phone & email kept out of public git)
const publicProfile = structuredClone(profile);
if (publicProfile.identity) {
  publicProfile.identity.phone = '';
  publicProfile.identity.email = '';
}

const publicSeed = {
  profile: publicProfile,
  tracks,
  templates,
  sources,
  cvs: cvs.map(({ name, ext, sizeBytes, updatedAt }) => ({
    name,
    ext,
    sizeBytes,
    updatedAt,
    downloadUrl: `./cvs/${encodeURIComponent(name)}`
  })),
  applications
};

const privateSeed = {
  profile,
  tracks,
  templates,
  sources,
  cvs: cvs.map(({ name, ext, sizeBytes, updatedAt }) => ({
    name,
    ext,
    sizeBytes,
    updatedAt,
    downloadUrl: `./Renewed_CVs_PFE_2027/${encodeURIComponent(name)}`
  })),
  applications
};

// 1. Build docs/ for GitHub Pages
await fs.rm(DOCS_DIR, { recursive: true, force: true });
await fs.mkdir(DOCS_DIR, { recursive: true });
await fs.mkdir(path.join(DOCS_DIR, 'cvs'), { recursive: true });
await fs.writeFile(path.join(DOCS_DIR, '.nojekyll'), '');
await fs.copyFile(path.join(WEB_DIR, 'index.html'), path.join(DOCS_DIR, 'index.html'));
await fs.copyFile(path.join(WEB_DIR, 'styles.css'), path.join(DOCS_DIR, 'styles.css'));
await fs.copyFile(path.join(WEB_DIR, 'app.js'), path.join(DOCS_DIR, 'app.js'));
await fs.copyFile(path.join(WEB_DIR, 'client-engine.js'), path.join(DOCS_DIR, 'client-engine.js'));
for (const cv of cvs) {
  await fs.copyFile(path.join(ROOT, 'resources', 'cvs', cv.name), path.join(DOCS_DIR, 'cvs', cv.name));
}
await fs.writeFile(path.join(DOCS_DIR, 'seed-data.json'), JSON.stringify(publicSeed, null, 2) + '\n', 'utf8');

// 2. Also write privacy-safe profile example for repo
await fs.writeFile(path.join(ROOT, 'resources/profile.example.json'), JSON.stringify(publicProfile, null, 2) + '\n', 'utf8');

// 3. Build single-file private standalone HTML in Downloads
const [htmlRaw, cssRaw, engineRaw, appRaw] = await Promise.all([
  fs.readFile(path.join(WEB_DIR, 'index.html'), 'utf8'),
  fs.readFile(path.join(WEB_DIR, 'styles.css'), 'utf8'),
  fs.readFile(path.join(WEB_DIR, 'client-engine.js'), 'utf8'),
  fs.readFile(path.join(WEB_DIR, 'app.js'), 'utf8')
]);

// Strip ES module import/export so standalone file works even via file:// protocol
const engineInline = engineRaw.replace(/^export\s+/gm, '');
const appInline = appRaw.replace(/^import\s+\{[\s\S]*?\}\s+from\s+'\.\/client-engine\.js';\s*/m, '');
const safeSeedJson = JSON.stringify(privateSeed).replace(/<\/script>/gi, '<\\/script>');

const standaloneHtml = htmlRaw
  .replace('<link rel="stylesheet" href="./styles.css" />', () => `<style>\n${cssRaw}\n</style>`)
  .replace(
    '<script src="./app.js" type="module"></script>',
    () => `<script>\nwindow.__INTERNSHIP_SEED__ = ${safeSeedJson};\n(() => {\n${engineInline}\n${appInline}\n})();\n</script>`
  );

await fs.writeFile(DOWNLOADS_HTML, standaloneHtml, 'utf8');

console.log('Built GitHub Pages bundle:', DOCS_DIR);
console.log('Built standalone private HTML:', DOWNLOADS_HTML, `(${Math.round(standaloneHtml.length / 1024)} KB)`);
