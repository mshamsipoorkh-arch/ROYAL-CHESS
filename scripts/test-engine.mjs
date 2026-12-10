import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { Chess } = require('chess.js');
const stockfish = require('stockfish');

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

// Run the checked-in, version-pinned JS + WASM engine using the package's
// supported Node interface. This verifies the actual vendored binary pair.
const enginePath = new URL('../engine/vendor/stockfish-19-lite-single.js', import.meta.url).pathname;
const timeoutMs = 30000;
let engine;
let timer;
let settled = false;

const result = await new Promise((resolve, reject) => {
  const finish = (error, value) => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    try { engine?.terminate(); } catch {}
    if (error) reject(error); else resolve(value);
  };

  timer = setTimeout(() => finish(new Error('Stockfish UCI handshake/search timed out')), timeoutMs);

  try {
    engine = stockfish(enginePath, line => {
      const output = String(line).trim();
      if (output === 'uciok') {
        engine.processCommand('isready');
      } else if (output === 'readyok') {
        engine.processCommand('position startpos');
        engine.processCommand('go depth 8');
      } else if (output.startsWith('bestmove ')) {
        const uci = output.split(/\\s+/)[1];
        if (!uci || uci === '(none)') return finish(new Error('Stockfish returned no move: ' + output));
        const game = new Chess();
        const move = game.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci[4] || 'q'
        });
        if (!move) return finish(new Error('Stockfish returned an illegal start-position move: ' + uci));
        finish(null, { uci, san: move.san });
      }
    });
    engine.processCommand('uci');
  } catch (error) {
    finish(error);
  }
});

console.log('PASS chess.js special rules: castling, en passant, all promotions, checkmate, stalemate');
console.log('PASS Stockfish 19 Lite UCI: uciok -> readyok -> bestmove ' + result.uci + ' (' + result.san + ')');
