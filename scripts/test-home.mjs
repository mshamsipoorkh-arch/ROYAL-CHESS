import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const [html, academy, css, build, sw, workflow] = await Promise.all([
  read('index.html'), read('academy.js'), read('royal-emerald-reference.css'),
  read('scripts/build-web.mjs'), read('sw.js'), read('.github/workflows/android-apk.yml')
]);

const idCount = (source, id) => (source.match(new RegExp('id=["\\\\']' + id + '["\\\\']', 'g')) || []).length;
assert.equal(idCount(html, 'openAcademy'), 1, 'Home must contain exactly one Academy entry');
assert.match(html, /id="openAcademy"[^>]*aria-label="ورود به آکادمی تاکتیک‌ها"/, 'Academy entry must be explicitly accessible');
assert.match(html, /id="openAcademy"[\\s\\S]*?آموزش تعاملی/, 'Academy entry must communicate its purpose');
assert.match(academy, /\$\(['"]openAcademy['"]\)\.addEventListener\(['"]click['"],open\)/, 'Academy entry must open the Academy screen');
assert.match(academy, /function open\(\)[\\s\\S]*?academyScreen['"]\)\.hidden=false[\\s\\S]*?landingScreen['"]\)\.hidden=true/, 'Academy navigation must switch screens');
assert.match(css, /\.academy-primary-action[\\s\\S]*?border:2px solid/, 'Academy must have distinct visual priority');
assert.match(css, /@media\(max-width:700px\)[\\s\\S]*?overflow-y:auto/, 'Mobile home must remain scrollable on short screens');
assert.match(build, /'royal-emerald-reference\\.css'/, 'Web and Android build must copy the home stylesheet');
assert.match(sw, /royal-chess-shell-v42/, 'Service worker cache must be versioned');
assert.match(sw, /royal-emerald-reference\\.css\\?v=emerald-layout-05/, 'Precache URL must match index stylesheet version');
assert.equal((sw.match(/'\.\/academy\.js'/g) || []).length, 1, 'Service worker must not duplicate Academy script');
assert.match(workflow, /royal-emerald-reference\\.css/, 'Android build must run when home stylesheet changes');
console.log('Home layout, Academy navigation, responsive rules, build inclusion and cache checks passed.');
