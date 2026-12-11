import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const [html, academy, css, build, sw, workflow] = await Promise.all([
  read('index.html'), read('academy.js'), read('royal-emerald-reference.css'),
  read('scripts/build-web.mjs'), read('sw.js'), read('.github/workflows/android-apk.yml')
]);

assert.equal((html.match(/id="openAcademy"/g) || []).length, 1, 'Home must contain exactly one Academy entry');
assert.ok(html.includes('aria-label="ورود به آکادمی تاکتیک‌ها"'), 'Academy entry must be accessible');
assert.ok(html.includes('آموزش تعاملی · تمرین · پیشرفت هوشمند'), 'Academy entry must communicate its purpose');
assert.ok(academy.includes("$('openAcademy').addEventListener('click',open)"), 'Academy entry must open the Academy screen');
assert.ok(academy.includes("$('academyScreen').hidden=false") && academy.includes("$('landingScreen').hidden=true"), 'Academy navigation must switch screens');
assert.ok(css.includes('.academy-primary-action') && css.includes('border:2px solid'), 'Academy must have distinct visual priority');
assert.ok(css.includes('overflow-y:auto'), 'Mobile home must remain scrollable on short screens');
assert.ok(build.includes("'royal-emerald-reference.css'"), 'Web and Android build must copy the home stylesheet');
assert.ok(sw.includes("royal-chess-shell-v42"), 'Service worker cache must be versioned');
assert.ok(sw.includes("royal-emerald-reference.css?v=emerald-layout-05"), 'Precache URL must match index stylesheet version');
assert.equal((sw.match(/'\.\/academy\.js'/g) || []).length, 1, 'Service worker must not duplicate Academy script');
assert.ok(workflow.includes("royal-emerald-reference.css"), 'Android build must run when home stylesheet changes');
console.log('Home layout, Academy navigation, responsive rules, build inclusion and cache checks passed.');
