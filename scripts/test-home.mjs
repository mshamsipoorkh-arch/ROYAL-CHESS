import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const build = await readFile(new URL('./build-web.mjs', import.meta.url), 'utf8');
const sw = await readFile(new URL('../sw.js', import.meta.url), 'utf8');

const required = [
  'homeScreen','gameScreen','settingsPage','homeStart','homeSettings','backHome',
  'settings','gameSettings','closeSettings','saveSettings','newGame','undo',
  'flip','zoomPlus','zoomMinus','resetZoom','board','engineStatus'
];
const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(match => match[1]));
for (const id of required) assert.ok(ids.has(id), 'Missing original v0.4 UI element: ' + id);

assert.ok(html.includes('id="homeScreen" class="home-screen"'), 'Home must be a dedicated screen');
assert.ok(html.includes('id="gameScreen" hidden'), 'Game must be a separate screen, hidden until started');
assert.ok(html.includes('id="settingsPage" class="settings-page" hidden'), 'Settings must be a separate screen');
assert.ok(html.includes("$('homeStart').onclick=enterGame"), 'Start button must open the game screen');
assert.ok(html.includes("$('backHome').onclick=()=>"), 'Back-to-home button must return to the home screen');
assert.ok(html.includes("$('settings').onclick=openSettings"), 'Header settings button must open settings');
assert.ok(html.includes("$('homeSettings').onclick=openSettings"), 'Home settings button must open settings');
assert.ok(html.includes("$('gameSettings').onclick=openSettings"), 'In-game settings button must open settings');
assert.ok(html.includes("$('closeSettings').onclick=closeSettings"), 'Settings close button must restore the previous screen');
assert.ok(html.includes("$('saveSettings').onclick=()=>"), 'Save settings button must persist and return');
assert.ok(html.includes("$('newGame').onclick=fresh"), 'New game button must restart the position');
assert.ok(html.includes("$('undo').onclick=()=>"), 'Undo button must restore previous game state');
assert.ok(html.includes("$('flip').onclick=()=>"), 'Board rotation button must work');
assert.ok(html.includes("$('zoomPlus').onclick=()=>") && html.includes("$('zoomMinus').onclick=()=>"), 'Zoom controls must work');
assert.ok(html.includes("new Worker(new URL('./engine/stockfish-loader.js', document.baseURI))"), 'Original UI must use the bundled local Stockfish worker');
assert.ok(html.includes("engineWorker.postMessage('uci')") && html.includes("line.startsWith('bestmove')"), 'Stockfish UCI handshake and bestmove handling must be present');
assert.ok(html.includes("engineWorker.postMessage('position fen '+C.fen(state))"), 'Stockfish must receive the current board position');
assert.ok(!html.includes('stockfish-19') && !html.includes('Stockfish 19'), 'The app must not reference the unavailable Stockfish 19 worker');
assert.ok(!html.includes('./app.js') && !html.includes('./academy.js'), 'The unrelated replacement app and Tactical Academy must not be loaded');
assert.ok(!html.includes('id="academyScreen"') && !html.includes('id="openAcademy"'), 'Tactical Academy must remain excluded');
assert.ok(html.includes('@media(max-width:480px)') && html.includes('@media(min-width:700px)'), 'Original responsive phone/tablet layouts must remain');
assert.ok(build.includes('Required original Royal Chess v0.4 control'), 'Android build must verify the original UI controls');
assert.ok(sw.includes('royal-chess-shell-v48'), 'Service worker cache must be versioned for the restored source');

console.log('PASS original Royal Chess v0.4 screens, navigation controls, board actions, responsive layout and local Stockfish integration');
