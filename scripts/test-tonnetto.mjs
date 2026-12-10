import TonnettoEngine from '../tonnetto-src/dist/index.js';
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const { Chess } = require('chess.js');

const cases = [
  {
    name: 'starting-position',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    depth: 3,
  },
  {
    name: 'open-game',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
    depth: 3,
  },
  {
    name: 'rook-endgame',
    fen: '8/5pk1/6p1/3R4/8/6P1/5PK1/8 w - - 0 1',
    depth: 3,
  },
];

const results = [];
let failures = 0;

for (const test of cases) {
  const started = performance.now();
  try {
    const engine = new TonnettoEngine({ fen: test.fen });
    const move = engine.getBestMove(test.depth);
    const elapsedMs = Math.round(performance.now() - started);
    const match = typeof move === 'string' && move.match(/^([a-h][1-8])([a-h][1-8])([qrbn])?$/i);
    const board = new Chess(test.fen);
    const legalMove = match
      ? board.move({ from: match[1], to: match[2], promotion: match[3] || 'q' })
      : null;
    const passed = Boolean(legalMove);
    if (!passed) failures++;
    results.push({
      name: test.name,
      depth: test.depth,
      move: move ?? null,
      san: legalMove?.san ?? null,
      elapsedMs,
      legal: passed,
      status: passed ? 'PASS' : 'FAIL',
    });
  } catch (error) {
    failures++;
    results.push({
      name: test.name,
      depth: test.depth,
      elapsedMs: Math.round(performance.now() - started),
      legal: false,
      status: 'ERROR',
      error: String(error?.stack || error),
    });
  }
}

const report = {
  engine: 'Tonnetto',
  version: '1.0.2',
  generatedAt: new Date().toISOString(),
  cases: results,
  passed: results.filter((item) => item.status === 'PASS').length,
  failed: failures,
};
await writeFile('tonnetto-report.json', JSON.stringify(report, null, 2) + '\n');
for (const item of results) {
  console.log(`[${item.status}] ${item.name}: ${item.move || 'no move'} ${item.san ? '(' + item.san + ')' : ''} — ${item.elapsedMs ?? 0} ms`);
}
console.log(`Tonnetto benchmark: ${report.passed}/${results.length} legal moves`);
if (process.env.GITHUB_STEP_SUMMARY) {
  const { appendFile } = await import('node:fs/promises');
  const lines = [
    '# Tonnetto 1.0.2 benchmark',
    '',
    '| Position | Depth | Move | SAN | Time | Result |',
    '|---|---:|---|---|---:|---|',
    ...results.map((item) => `| ${item.name} | ${item.depth} | ${item.move || '—'} | ${item.san || '—'} | ${item.elapsedMs ?? 0} ms | ${item.status} |`),
    '',
    `**Result: ${report.passed}/${results.length} positions returned legal moves.**`,
    '',
    'This is a smoke/latency test, not an Elo-strength match against Stockfish.',
  ];
  await appendFile(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n');
}
if (failures) process.exitCode = 1;
