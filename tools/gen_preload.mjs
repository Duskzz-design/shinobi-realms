// Writes the list of game files the sign-in page should fetch all at once (modulepreload) into play/index.html.
// Without it the browser finds each file only after the one before it has arrived, which is slow on a phone.
// Run: node tools/gen_preload.mjs   (re-run after adding a new js file or a new import)
import fs from 'fs';
import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const seen = new Set();
const re = /(?:^|\n)\s*(?:import|export)\s[^'"\n]*?from\s*['"](\.\/[^'"]+\.js)['"]|(?:^|\n)\s*import\s*['"](\.\/[^'"]+\.js)['"]/g;
function walk(f) {
  if (seen.has(f)) return; seen.add(f);
  const src = fs.readFileSync(path.join(root, 'js', f), 'utf8');
  for (const m of src.matchAll(re)) walk(path.basename(m[1] || m[2]));
}
walk('main.js');
const list = [...seen].filter((f) => f !== 'main.js').sort();
const html = fs.readFileSync(path.join(root, 'play/index.html'), 'utf8');
const block = '<!-- preload:start (made by tools/gen_preload.mjs) -->\n' + ['main.js', ...list].map((f) => `<link rel="modulepreload" href="../js/${f}">`).join('\n') + '\n<!-- preload:end -->';
let out;
if (html.includes('<!-- preload:start')) out = html.replace(/<!-- preload:start[\s\S]*?<!-- preload:end -->/, block);
else out = html.replace('<script src="https://cdn.jsdelivr.net', block + '\n<script src="https://cdn.jsdelivr.net');
fs.writeFileSync(path.join(root, 'play/index.html'), out);
console.log('preload list:', list.length + 1, 'files');
