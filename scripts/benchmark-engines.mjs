import TonnettoEngine from '../tonnetto-src/dist/index.js';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { writeFile, appendFile } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const { Chess } = require('chess.js');
const depth = Number.parseInt(process.env.BENCH_DEPTH, 10) || 4;
const maxPlies = Number.parseInt(process.env.MAX_PLIES, 10) || 60;
const positions = [
  { name: 'starting-position', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
  { name: 'open-game', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3' },
  { name: 'queens-pawn', fen: 'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2' },
  { name: 'rook-endgame', fen: '8/5pk1/6p1/3R4/8/6P1/5PK1/8 w - - 0 1' },
];

const lines = [];
let waiters = [];
let stdoutBuffer = '';
const stockfishPath = require('stockfish').findEngine('lite-single');
const stockfish = spawn(process.execPath, [stockfishPath], { stdio: ['pipe', 'pipe', 'pipe'] });
stockfish.stdout.setEncoding('utf8');
stockfish.stdout.on('data', (chunk) => {
  stdoutBuffer += chunk;
  const parts = stdoutBuffer.split(/\\r?\\n/);
  stdoutBuffer = parts.pop() || '';
  for (const raw of parts) {
    const value = raw.trim();
    if (!value) continue;
    let matched = false;
    waiters = waiters.filter((waiter) => {
      if (!matched && waiter.test(value)) {
        matched = true;
        waiter.resolve(value);
        return false;
      }
      return true;
    });
    if (!matched) lines.push(value);
  }
});
stockfish.stderr.on('data', () => {});
function send(command) {
  stockfish.stdin.write(command + '\\n');
}
function waitFor(test, timeoutMs = 30000) {
  const index = lines.findIndex(test);
  if (index >= 0) return Promise.resolve(lines.splice(index, 1)[0]);
  return new Promise((resolve, reject) => {
    const waiter = { test, resolve: (line) => { clearTimeout(timer); resolve(line); } };
    const timer = setTimeout(() => {
      waiters = waiters.filter((item) => item !== waiter);
      reject(new Error('Timed out waiting for Stockfish UCI response'));
    }, timeoutMs);
    waiters.push(waiter);
  });
}
async function stockfishMove(fen) {
  send('position fen ' + fen);
  const response = waitFor((line) => /^bestmove\\s+\\S+/.test(line));
  send('go depth ' + depth);
  const line = await response;
  const match = line.match(/^bestmove\\s+([a-h][1-8][a-h][1-8][qrbn]?)/i);
  return match?.[1] || null;
}

const games = [];
const totals = { tonnetto: 0, stockfish: 0, draws: 0, capped: 0, errors: 0 };
try {
  send('uci');
  await waitFor((line) => line === 'uciok');
  send('isready');
  await waitFor((line) => line === 'readyok');

  for (let index = 0; index < positions.length * 2; index++) {
    const position = positions[index % positions.length];
    const tonnettoIsWhite = index < positions.length;
    const game = new Chess(position.fen);
    const record = {
      game: index + 1,
      position: position.name,
      tonnettoColor: tonnettoIsWhite ? 'white' : 'black',
      depth,
      plies: 0,
      result: null,
      reason: null,
      moves: [],
      tonnettoThinkMs: 0,
      stockfishThinkMs: 0,
    };

    while (!game.game_over() && record.plies < maxPlies) {
      const isTonnettoTurn = (game.turn() === 'w') === tonnettoIsWhite;
      const fen = game.fen();
      const started = performance.now();
      let uci;
      try {
        if (isTonnettoTurn) {
          const engine = new TonnettoEngine({ fen });
          uci = engine.getBestMove(depth);
          record.tonnettoThinkMs += performance.now() - started;
        } else {
          uci = await stockfishMove(fen);
          record.stockfishThinkMs += performance.now() - started;
        }
        const match = typeof uci === 'string' && uci.match(/^([a-h][1-8])([a-h][1-8])([qrbn])?$/i);
        const move = match && game.move({
          from: match[1], to: match[2], promotion: match[3] || 'q',
        });
        if (!move) throw new Error('Illegal or missing move from ' + (isTonnettoTurn ? 'Tonnetto' : 'Stockfish') + ': ' + String(uci));
        record.moves.push({ ply: record.plies + 1, engine: isTonnettoTurn ? 'Tonnetto' : 'Stockfish', uci, san: move.san });
        record.plies++;
      } catch (error) {
        record.reason = 'engine-error';
        record.error = String(error?.stack || error);
        record.result = 'error';
        totals.errors++;
        break;
      }
    }

    if (!record.result) {
      if (game.in_checkmate()) {
        record.result = game.turn() === (tonnettoIsWhite ? 'w' : 'b') ? 'stockfish-win' : 'tonnetto-win';
        record.reason = 'checkmate';
      } else if (game.game_over()) {
        record.result = 'draw';
        record.reason = 'rules-draw';
      } else {
        record.result = 'draw';
        record.reason = 'ply-cap';
        totals.capped++;
      }
    }
    if (record.result === 'tonnetto-win') totals.tonnetto++;
    else if (record.result === 'stockfish-win') totals.stockfish++;
    else if (record.result === 'draw') totals.draws++;
    games.push(record);
    console.log('[GAME ' + record.game + '] ' + record.position + ' | Tonnetto ' + record.tonnettoColor + ' | ' + record.result + ' (' + record.reason + ') | ' + record.plies + ' plies');
  }
} finally {
  stockfish.kill();
}

const report = {
  title: 'Tonnetto vs Stockfish 19 Lite single-threaded',
  generatedAt: new Date().toISOString(),
  configuration: { depth, maxPlies, games: games.length, stockfishBuild: '19.0.1 lite-single', tonnettoSourceCommit: '5b48e10891a709c6d987943c0a8c2c76a5b582f9' },
  score: totals,
  games,
  caveat: 'Small fixed-opening engine match, not a statistically reliable Elo rating. Both engines use the same nominal search depth, but their search implementations differ.',
};
await writeFile('engine-match-report.json', JSON.stringify(report, null, 2) + '\n');
const summary = [
  '# Tonnetto vs Stockfish 19 Lite — head-to-head',
  '',
  '| Metric | Result |',
  '|---|---:|',
  '| Search depth | ' + depth + ' |',
  '| Games | ' + games.length + ' |',
  '| Tonnetto wins | ' + totals.tonnetto + ' |',
  '| Stockfish wins | ' + totals.stockfish + ' |',
  '| Draws | ' + totals.draws + ' |',
  '| Games ending at ply cap | ' + totals.capped + ' |',
  '| Engine errors / illegal moves | ' + totals.errors + ' |',
  '',
  '| # | Position | Tonnetto color | Result | Plies | Tonnetto ms | Stockfish ms |',
  '|---:|---|---|---|---:|---:|---:|',
  ...games.map((g) => '| ' + g.game + ' | ' + g.position + ' | ' + g.tonnettoColor + ' | ' + g.result + ' | ' + g.plies + ' | ' + Math.round(g.tonnettoThinkMs) + ' | ' + Math.round(g.stockfishThinkMs) + ' |'),
  '',
  '**Caution:** This small fixed-opening match is an initial comparison, not a reliable Elo measurement. Equal nominal depth does not guarantee equal search effort.',
];
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, summary.join('\n') + '\n');
console.log('FINAL SCORE — Tonnetto ' + totals.tonnetto + ' : ' + totals.stockfish + ' Stockfish; draws ' + totals.draws + '; capped ' + totals.capped + '; errors ' + totals.errors);
if (totals.errors) process.exitCode = 1;
