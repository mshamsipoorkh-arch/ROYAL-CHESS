import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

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

class MockWorker {
  static latest = null;
  constructor(url) { this.url = String(url); this.messages = []; this.terminated = false; this.autoBestMove = true; MockWorker.latest = this; }
  postMessage(command) {
    this.messages.push(command);
    if (command === 'uci') queueMicrotask(() => this.onmessage?.({ data: 'uciok' }));
    else if (command === 'isready') queueMicrotask(() => this.onmessage?.({ data: 'readyok' }));
    else if (command.startsWith('go ') && this.autoBestMove) queueMicrotask(() => {
      this.onmessage?.({ data: 'info depth 8 score cp 23 pv e2e4 e7e5' });
      this.onmessage?.({ data: 'bestmove e2e4 ponder e7e5' });
    });
    else if (command === 'stop') queueMicrotask(() => this.onmessage?.({ data: 'bestmove (none)' }));
  }
  terminate() { this.terminated = true; }
}
const mockWindow = {};
vm.runInNewContext(manager, {
  window: mockWindow, Worker: MockWorker,
  document: { baseURI: 'https://royal-chess.test/' }, URL,
  Promise, Error, TypeError, Number, String, Math, setTimeout, clearTimeout
});
const engine = mockWindow.RoyalAcademyEngine.create({ timeoutMs: 4000 });
await engine.ready();
assert.ok(MockWorker.latest.messages.includes('setoption name Threads value 1'));
assert.ok(MockWorker.latest.messages.includes('setoption name Hash value 16'));
await engine.setSkill(7);
const position = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const result = await engine.search(position, { depth: 8 });
assert.equal(result.bestmove, 'e2e4');
assert.equal(result.info.depth, 8);
assert.equal(result.info.scoreCp, 23);
assert.deepEqual(Array.from(result.info.pv), ['e2e4', 'e7e5']);
MockWorker.latest.autoBestMove = false;
const pendingSearch = engine.search(position, { depth: 12 });
await new Promise(resolve => setTimeout(resolve, 0));
const stopped = await engine.stop();
const cancelledResult = await pendingSearch;
assert.equal(stopped.cancelled, true);
assert.equal(cancelledResult.cancelled, true);
await engine.newGame();
await engine.dispose();
assert.equal(MockWorker.latest.terminated, true);
console.log('PASS Academy Stockfish controller UCI handshake, search, info parsing, cancellation, disposal, offline assets and cache checks');
