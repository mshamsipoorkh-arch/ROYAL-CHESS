import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const [html, app, enhancements, css, build, sw] = await Promise.all([
 read('index.html'),read('app.js'),read('royal-enhancements.js'),read('royal-emerald-reference.css'),read('scripts/build-web.mjs'),read('sw.js')
]);
assert.ok(!html.includes('academyScreen')&&!html.includes('openAcademy')&&!html.includes('./academy.js'),'Academy must be absent from main HTML');
assert.ok(!build.includes('academy.js'),'Build must not bundle Academy');
assert.ok(!sw.includes('academy.js')&&!sw.includes('academy/lessons.json'),'Service worker must not precache Academy');
assert.ok(!app.includes('openAcademy')&&!enhancements.includes('academy-footer'),'Main scripts must not depend on Academy');
const required=['enterArena','openProfile','settingsOpenTile','openOnline','openBluetooth','openTournament','openHistory','settingsOpen','musicToggle'];
const ids=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);
for(const id of required)assert.equal(ids.filter(x=>x===id).length,1,id+' must exist once');
const idSet=new Set(ids);
const targets=[...app.matchAll(/\$\(['"]([^'"]+)['"]\)\.addEventListener/g)].map(m=>m[1]);
assert.deepEqual([...new Set(targets.filter(id=>!idSet.has(id)))],[],'All direct app event targets must exist');
assert.ok(app.includes("toggle.dispatchEvent(new Event('change',{bubbles:true}))"),'Home music button must invoke the actual change handler');
assert.ok(app.includes("$('openHistory').addEventListener('click',showHistory)"),'History button must open its own view');
assert.ok(app.includes("$('openProfile').addEventListener('click',showProfile)"),'Profile button must open its own view');
assert.ok(enhancements.includes('Object.entries(extraLabels)'),'Secondary home actions must be translated explicitly');
assert.ok(enhancements.includes("$('languageEn')?.classList.toggle"),'Language selector state must synchronize');
assert.ok(css.includes('overflow-y:auto'),'Mobile home must remain scrollable');
assert.ok(sw.includes('royal-chess-shell-v47'),'Service worker cache must be versioned');
console.log('PASS: Academy isolation, home action wiring, language controls, music toggle, responsive and cache/build checks');
