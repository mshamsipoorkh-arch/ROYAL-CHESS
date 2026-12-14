import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const [mainLoader, academyLoader, manager, html, build, sw] = await Promise.all([
  read('engine/stockfish-loader.js'),
  read('academy/engine/academy-stockfish-loader.js'),
  read('academy/engine/academy-engine.js'),
  read('index.html'),
  read('scripts/build-web.mjs'),
  read('sw.js')
]);

assert.ok(mainLoader.includes('stockfish-18-lite-single.js'), 'Existing arena engine loader must remain untouched');
assert.ok(academyLoader.includes('stockfish-18-lite-single.js'), 'Academy must use the pinned Stockfish 18 Lite JS file');
assert.ok(academyLoader.includes('stockfish-18-lite-single.wasm'), 'Academy must load the matching local WASM file');
assert.ok(academyLoader.includes("new URL('../../engine/vendor/'"), 'Academy worker must resolve the shared local engine assets');
assert.ok(manager.includes('new Worker(new URL(\'./academy/engine/academy-stockfish-loader.js\''), 'Academy must create its own Worker');
for (const api of ['create:', 'search(fen, options = {})', 'setSkill(level)', 'newGame()', 'stop()', 'dispose()']) {
  assert.ok(manager.includes(api), 'Academy engine API must expose ' + api);
}
assert.ok(html.includes('<script src="./academy/engine/academy-engine.js"></script>'), 'App shell must load the dormant Academy engine controller');
assert.ok(build.includes("join(root, 'academy')"), 'Android/web build must copy Academy worker and controller files');
assert.ok(sw.includes("'./academy/engine/academy-engine.js'"), 'Service worker must precache Academy engine controller');
assert.ok(sw.includes("'./academy/engine/academy-stockfish-loader.js'"), 'Service worker must precache Academy worker entry');
assert.ok(sw.includes('royal-chess-shell-v48'), 'Service worker cache must advance for the new engine module');
console.log('PASS isolated Academy Stockfish 18 Lite worker, controller API, offline bundle and cache checks');
