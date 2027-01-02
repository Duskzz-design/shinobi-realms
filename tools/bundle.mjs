// Packs the game into a few files for the published website (used only by tools/deploy.py, on the temporary copy it publishes).
// Why: the sign-in page used to fetch ~65 separate small files; on a phone each one costs a round trip. Now it fetches
// one game file (js/app.js), one style file (css/app.css), plus a couple of extra files that only load when needed (offline mode).
// The separate files stay published (old cached pages still point at them). The files in the repository stay readable.
// Usage: node tools/bundle.mjs <site dir>      Prints what it did. Exits 1 on a problem so deploy.py can stop.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const here = path.dirname(new URL(import.meta.url).pathname);
let esbuild = null;
for (const base of [here, '/opt/node-tools/esb', '/opt/node-tools', process.cwd()]) {
  try { esbuild = createRequire(path.join(base, 'x.js'))('esbuild'); break; } catch {}
}
if (!esbuild) { console.error('bundle: esbuild not found (npm i esbuild in /opt/node-tools/esb)'); process.exit(1); }
const site = path.resolve(process.argv[2]);
const jsDir = path.join(site, 'js'), cssDir = path.join(site, 'css');
const html = path.join(site, 'play', 'index.html');

// 1. JavaScript: main.js and everything it imports; files that are only loaded on demand become their own small files.
for (const f of fs.readdirSync(jsDir)) if (/^(app|c-.*)\.js$/.test(f)) fs.unlinkSync(path.join(jsDir, f));
const r = esbuild.buildSync({
  entryPoints: ['js/main.js'], bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2020',
  legalComments: 'none', outdir: 'js', entryNames: 'app', chunkNames: 'c-[hash]', metafile: true, write: true, absWorkingDir: site,
});
const outs = Object.keys(r.metafile.outputs).map((p) => path.basename(p));
const app = fs.readFileSync(path.join(jsDir, 'app.js'), 'utf8');
// chunks that app.js loads straight away (not on demand) are announced up front so they download in parallel
const staticChunks = [...app.matchAll(/(?:from|import)\s*"\.\/(c-[A-Za-z0-9_-]+\.js)"/g)].map((m) => m[1]);

// 2. CSS: the two style files the play page uses, in the same order, as one file.
const css = ['fonts.css', 'style.css'].map((f) => esbuild.transformSync(fs.readFileSync(path.join(cssDir, f), 'utf8'), { loader: 'css', minify: true, target: 'chrome80', legalComments: 'none' }).code).join('\n');
fs.writeFileSync(path.join(cssDir, 'app.css'), css);

// 3. Point the play page at the packed files.
let h = fs.readFileSync(html, 'utf8');
const before = h;
h = h.replace(/<!-- preload:start[\s\S]*?<!-- preload:end -->/, ['app.js', ...staticChunks].map((f) => `<link rel="modulepreload" href="../js/${f}">`).join('\n'));
h = h.replace('<script type="module" src="../js/main.js"></script>', '<script type="module" src="../js/app.js"></script>');
h = h.replace(/<link rel="stylesheet" href="\.\.\/css\/fonts\.css">\s*<link rel="stylesheet" href="\.\.\/css\/style\.css">/, '<link rel="stylesheet" href="../css/app.css">');
if (!h.includes('src="../js/app.js"') || !h.includes('css/app.css') || h === before) { console.error('bundle: play/index.html did not have the expected lines'); process.exit(1); }
fs.writeFileSync(html, h);
const kb = (f) => (fs.statSync(f).size / 1024).toFixed(0);
console.log(`bundle: js/app.js ${kb(path.join(jsDir, 'app.js'))} KB + ${outs.length - 1} on-demand/shared file(s) [${outs.filter((f) => f !== 'app.js').join(', ')}], css/app.css ${kb(path.join(cssDir, 'app.css'))} KB; preloaded chunks: ${staticChunks.length}`);
