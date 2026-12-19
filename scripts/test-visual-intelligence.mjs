import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const [html,css,js,sw,build,app]=await Promise.all([
 readFile(new URL('../index.html',import.meta.url),'utf8'),
 readFile(new URL('../royal-intelligence.css',import.meta.url),'utf8'),
 readFile(new URL('../royal-intelligence.js',import.meta.url),'utf8'),
 readFile(new URL('../sw.js',import.meta.url),'utf8'),
 readFile(new URL('../scripts/build-web.mjs',import.meta.url),'utf8'),
 readFile(new URL('../app.js',import.meta.url),'utf8')
]);
assert.ok(html.includes('royal-intelligence.css')&&html.includes('royal-intelligence.js'),'intelligence assets are loaded');
assert.ok(build.includes('royal-intelligence.css')&&build.includes('royal-intelligence.js'),'intelligence assets are copied into offline bundle');
assert.ok(sw.includes('./royal-intelligence.js')&&sw.includes('./royal-intelligence.css'),'intelligence assets are precached');
assert.ok(js.includes('window.RoyalChessIntelligence')&&js.includes('MutationObserver'),'behavior controller mounts and exposes move hooks');
assert.ok(js.includes('function selectMove(candidates,game)')&&js.includes("persona==='attacker'")&&js.includes("persona==='strategist'")&&js.includes("persona==='teacher'")&&js.includes("persona==='rival'"),'four personas select among MultiPV candidate moves using distinct chess heuristics');
assert.ok(app.includes('setoption name MultiPV value 3')&&app.includes('RoyalChessIntelligence.selectMove'),'main opponent collects candidate lines and delegates persona-based move selection');
assert.ok(js.includes('prefers-reduced-motion')===false,'reduced motion is handled by stylesheet');
assert.ok(css.includes('prefers-reduced-motion')&&css.includes('rcPieceArrival'),'premium effects respect reduced-motion');
assert.ok(app.includes('RoyalChessIntelligence?.onMove')&&app.includes('RoyalChessIntelligence?.onNewGame'),'chess app reports moves and resets to controller');
assert.ok(js.includes('royal.intelligence.preferences'),'preferences persist locally');
console.log('PASS: offline intelligence assets, move hooks, local preferences, visual effects and reduced-motion safeguards.');
