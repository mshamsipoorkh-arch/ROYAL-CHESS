import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';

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
assert.equal(new Chess('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1').in_checkmate(), true, 'checkmate must be detected');
assert.equal(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1').in_stalemate(), true, 'stalemate must be detected');

// Exercise repeated searches in one persistent Stockfish process. A single
// successful first move is not enough: the app must get valid replies on
// consecutive turns without recreating the engine after every move.
const enginePath = require.resolve('stockfish/bin/stockfish-19-single.js');
const requiredEngineTurns = 8;
const result = await new Promise((resolve, reject) => {
  const engine = spawn(process.execPath, [enginePath], { stdio: ['pipe', 'pipe', 'pipe'] });
  let buffer = '';
  let stderr = '';
  let settled = false;
  let initialized = false;
  let waitingForSearchReady = false;
  let engineTurns = 0;
  let game = new Chess();
  let timer;

  const finish = (error, value) => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    try { engine.kill(); } catch {}
    if (error) reject(error); else resolve(value);
  };
  const send = command => engine.stdin.write(command + '\n');
  const beginSearch = () => {
    waitingForSearchReady = true;
    send('isready');
  };
  const makeWhiteMove = () => {
    const choices = game.moves({ verbose: true });
    assert.ok(choices.length, 'white must have a legal move before each engine search');
    const move = choices[0];
    assert.ok(game.move({ from: move.from, to: move.to, promotion: move.promotion || 'q' }));
  };

  timer = setTimeout(() => finish(new Error('Stockfish timed out during sequential UCI searches. stderr: ' + stderr)), 30000);
  engine.once('error', error => finish(error));
  engine.stderr.setEncoding('utf8');
  engine.stderr.on('data', chunk => { stderr += chunk; });
  engine.stdout.setEncoding('utf8');
  engine.stdout.on('data', chunk => {
    buffer += chunk;
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const raw of lines) {
      const line = raw.trim();
      if (line === 'uciok') {
        send('setoption name Threads value 1');
        send('setoption name Hash value 32');
        send('setoption name MultiPV value 1');
        beginSearch();
      } else if (line === 'readyok') {
        if (!initialized) {
          initialized = true;
          makeWhiteMove();
          beginSearch();
        } else if (waitingForSearchReady) {
          waitingForSearchReady = false;
          send('position fen ' + game.fen());
          send('go movetime 250');
        }
      } else if (line.startsWith('bestmove ')) {
        const uci = line.split(/\s+/)[1];
        assert.ok(uci && uci !== '(none)', 'Stockfish must return a move on engine turn ' + (engineTurns + 1));
        assert.equal(game.turn(), 'b', 'engine must move for black');
        const move = game.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci[4] || 'q'
        });
        assert.ok(move, 'Stockfish returned a legal move on engine turn ' + (engineTurns + 1) + ': ' + uci);
        engineTurns++;
        if (engineTurns >= requiredEngineTurns) {
          finish(null, { engineTurns, lastMove: uci });
          return;
        }
        makeWhiteMove();
        beginSearch();
      }
    }
  });
  engine.once('exit', (code, signal) => {
    if (!settled) finish(new Error('Stockfish exited before completing sequential searches (code=' + code + ', signal=' + signal + '). stderr: ' + stderr));
  });
  engine.once('spawn', () => send('uci'));
});

console.log('PASS chess.js special rules: castling, en passant, all promotions, checkmate, stalemate');
console.log('PASS Stockfish 19.0.2 Full Single: ' + result.engineTurns + ' consecutive legal engine replies in one persistent process (last ' + result.lastMove + ')');
