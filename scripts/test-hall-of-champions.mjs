import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
const css=await readFile(new URL('../hall-sovereign-mobile.css',import.meta.url),'utf8');
const js=await readFile(new URL('../hall-of-champions.js',import.meta.url),'utf8');
const portraits=await readFile(new URL('../assets/legend-portraits.svg',import.meta.url),'utf8');
const personality=await readFile(new URL('../legend-personality.css',import.meta.url),'utf8');
const manifest=JSON.parse(await readFile(new URL('../manifest.json',import.meta.url),'utf8'));
const sw=await readFile(new URL('../sw.js',import.meta.url),'utf8');
const builder=await readFile(new URL('../scripts/build-web.mjs',import.meta.url),'utf8');
const workflow=await readFile(new URL('../.github/workflows/android-apk.yml',import.meta.url),'utf8');
assert.ok(html.includes('id="championsHall"')&&html.includes('id="championsGrid"')&&html.includes('id="championDetail"'));
assert.ok(html.includes('hall-sovereign-mobile.css')&&!html.includes('championsIntro')&&!html.includes('hall-reference.js'));
assert.ok(css.includes('Sovereign Gallery')&&css.includes('overflow-x:auto')&&css.includes('champions-hall[hidden]'));
for(const id of ['fischer','kasparov','tal','karpov','capablanca','alekhine','anand','carlsen','polgar','angry-robot']){
 assert.ok(personality.includes('.portrait-'+id+'{--portrait-position:'),'missing designed portrait '+id);
 assert.ok(js.includes("id:'"+id+"'"),'missing champion '+id);
}
assert.ok(personality.includes("url('./assets/legend-portraits.svg')")&&!personality.includes('https://')&&!personality.includes('http://'));
assert.ok(portraits.includes('<svg')&&portraits.includes('FISCHER')&&portraits.includes('ANGRY ROBOT'));
assert.equal(manifest.orientation,'portrait');
assert.ok(workflow.includes('SCREEN_ORIENTATION_PORTRAIT')&&!workflow.includes('setLandscape'));
assert.ok(js.includes('window.RoyalChessStartLegend')&&js.includes('function renderGrid()')&&js.includes('function renderDetail()'));
assert.ok(sw.includes('hall-sovereign-mobile.css')&&sw.includes('royal-chess-shell-v100')&&!sw.includes('legend-portraits.webp'));
assert.ok(builder.includes('hall-sovereign-mobile.css'));
assert.ok(js.includes('./assets/hall-of-fame/'+p.id+'.jpg') || js.includes('./assets/hall-of-fame/'+selected.id+'.jpg'));
assert.ok(builder.includes("download-hall-portraits.mjs"));
assert.ok(sw.includes("'./assets/hall-of-fame/fischer.jpg'")&&sw.includes("'./assets/hall-of-fame/polgar.jpg'"));
console.log('Premium portrait Hall, bundled archival photography, navigation, and fixed portrait orientation verified.');
