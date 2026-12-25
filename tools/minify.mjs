// Makes the published copy of the game smaller (whitespace and long names removed). Used only by tools/deploy.py,
// on the temporary copy it publishes. The files in the repository stay readable. Usage: node tools/minify.mjs <site dir>
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const here = path.dirname(new URL(import.meta.url).pathname);
let esbuild = null;
for (const base of [here, '/opt/node-tools/esb', '/opt/node-tools', process.cwd()]) {
  try { esbuild = createRequire(path.join(base, 'x.js'))('esbuild'); break; } catch {}
}
if (!esbuild) { console.log('minify: esbuild not found, publishing readable files'); process.exit(0); }
const dir = process.argv[2];
let before = 0, after = 0;
for (const sub of ['js', 'css']) {
  const d = path.join(dir, sub);
  if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d)) {
    const loader = f.endsWith('.js') ? 'js' : f.endsWith('.css') ? 'css' : null;
    if (!loader) continue;
    const p = path.join(d, f), src = fs.readFileSync(p, 'utf8');
    const out = esbuild.transformSync(src, { loader, minify: true, target: loader === 'js' ? 'es2020' : 'chrome80', format: loader === 'js' ? 'esm' : undefined, legalComments: 'none' }).code;
    before += src.length; after += out.length;
    fs.writeFileSync(p, out);
  }
}
console.log(`minify: ${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB`);
