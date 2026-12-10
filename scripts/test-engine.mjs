import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { Chess } = require('chess.js');

function hasMove(fen, from, to, promotion) {
  const game = new Chess(fen);
  return game.moves({ verbose: true }).some(move =>
    move.from === from && move.to === to &&
    (!promotion || move.promotion === promotion)
  );
}

// Exercise special rules through the exact chess.js API used by the app.
const castle = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
assert.ok(hasMove(castle, 'e1', 'g1'), 'white kingside castling must be legal');
assert.ok(hasMove(castle, 'e1', 'c1'), 'white queenside castling must be legal');

const enPassant = '8/8/8/3pP3/8/8/8/4K2k w - d6 0 1';
assert.ok(hasMove(enPassant, 'e5', 'd6'), 'en-passant capture must be legal');

const promotion = '4k3/P7/8/8/8/8/8/4K3 w - - 0 1';
for (const piece of ['q', 'r', 'b', 'n']) {
  assert.ok(hasMove(promotion, 'a7', 'a8', piece), 'promotion to ' + piece + ' must be legal');
}

const mate = new Chess('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1');
assert.equal(mate.in_checkmate(), true, 'checkmate must be detected');
const stalemate = new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
assert.equal(stalemate.in_stalemate(), true, 'stalemate must be detected');

// Execute the exact checked-in Stockfish JS + WASM pair as a Node process.
// This uses the upstream-supported stdin/stdout UCI interface and avoids
// assuming the npm wrapper can load an arbitrary vendored engine path.
const enginePath = fileURLToPath(new URL('../engine/vendor/stockfish-19-lite-single.js', import.meta.url));
const timeoutMs = 30000;

const result = await new Promise((resolve, reject) => {
  const engine = spawn(process.execPath, [enginePath], { stdio: ['pipe', 'pipe', 'pipe'] });
  let buffer = '';
  let stderr = '';
  let settled = false;
  let timer;

  const finish = (error, value) => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    try { engine.kill(); } catch {}
    if (error) reject(error); else resolve(value);
  };

  const send = command => engine.stdin.write(command + '\\n');
  timer = setTimeout(() => finish(new Error('Stockfish UCI handshake/search timed out. stderr: ' + stderr)), timeoutMs);

  engine.once('error', error => finish(error));
  engine.stderr.setEncoding('utf8');
  engine.stderr.on('data', chunk => { stderr += chunk; });
  engine.stdout.setEncoding('utf8');
  engine.stdout.on('data', chunk => {
    buffer += chunk;
    const lines = buffer.split(/\\r?\\n/);
    buffer = lines.pop() ?? '';
    for (const raw of lines) {
      const line = raw.trim();
      if (line === 'uciok') {
        send('isready');
      } else if (line === 'readyok') {
        send('position startpos');
        send('go depth 8');
      } else if (line.startsWith('bestmove ')) {
        const uci = line.split(/\\s+/)[1];
        if (!uci || uci === '(none)') {
          finish(new Error('Stockfish returned no move: ' + line));
          return;
        }
        const game = new Chess();
        const move = game.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci[4] || 'q'
        });
        if (!move) {
          finish(new Error('Stockfish returned an illegal start-position move: ' + uci));
          return;
        }
        finish(null, { uci, san: move.san });
        return;
      }
    }
  });
  engine.once('exit', (code, signal) => {
    if (!settled) finish(new Error('Stockfish exited before bestmove (code=' + code + ', signal=' + signal + '). stderr: ' + stderr));
  });
  engine.once('spawn', () => send('uci'));
});

console.log('PASS chess.js special rules: castling, en passant, all promotions, checkmate, stalemate');
console.log('PASS Stockfish 19 Lite UCI: uciok -> readyok -> bestmove ' + result.uci + ' (' + result.san + ')');
