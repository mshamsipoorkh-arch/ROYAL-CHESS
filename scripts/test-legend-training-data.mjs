import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { Chess } = require('chess.js');
const root = process.cwd();
const temp = await mkdtemp(join(tmpdir(), 'royal-legend-training-'));
try {
  const input = join(temp, 'pgn');
  const output = join(temp, 'fischer.jsonl');
  await mkdir(input, { recursive: true });
  const pgn = '[Event "Pipeline fixture"]\n[Site "Local test"]\n[Date "2020.01.01"]\n[Round "1"]\n[White "Fischer, Robert James"]\n[Black "Training Opponent"]\n[Result "*"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 *\n';
  await writeFile(join(input, 'one.pgn'), pgn);
  await writeFile(join(input, 'duplicate.pgn'), pgn);
  const run = spawnSync(process.execPath, [
    join(root, 'scripts/prepare-legend-training-data.mjs'),
    '--profile', 'fischer', '--input', input, '--output', output
  ], { cwd: root, encoding: 'utf8' });
  assert.equal(run.status, 0, 'PGN ingestion must succeed: ' + run.stderr + run.stdout);
  const rows = (await readFile(output, 'utf8')).trim().split('\n').map(line => JSON.parse(line));
  assert.equal(rows.length, 3, 'only Fischer white-to-move positions must be extracted');
  assert.deepEqual(rows.map(row => row.uci), ['e2e4', 'g1f3', 'f1b5']);
  assert.ok(rows.every(row => row.profile === 'fischer' && row.side_to_move === 'w' && row.fen));
  for (const row of rows) {
    const position = new Chess(row.fen);
    const move = position.move({ from: row.uci.slice(0, 2), to: row.uci.slice(2, 4), promotion: row.uci[4] });
    assert.ok(move, 'each exported target move must be legal in its source FEN');
  }
  const evaluatedOutput = join(temp, 'fischer.evaluated.jsonl');
  const evaluation = spawnSync(process.execPath, [
    join(root, 'scripts/evaluate-legend-training-data.mjs'),
    '--input', output, '--output', evaluatedOutput, '--nodes', '1000', '--limit', '2'
  ], { cwd: root, encoding: 'utf8' });
  assert.equal(evaluation.status, 0, 'Stockfish 19 evaluation must succeed: ' + evaluation.stderr + evaluation.stdout);
  const evaluated = (await readFile(evaluatedOutput, 'utf8')).trim().split(/\r?\n/).map(line => JSON.parse(line));
  assert.equal(evaluated.length, 2);
  assert.ok(evaluated.every(row => row.engine === 'Stockfish 19' && row.engine_best_uci && Array.isArray(row.engine_candidates)));
  const report = JSON.parse(await readFile(output.replace(/\.jsonl$/i, '.manifest.json'), 'utf8'));
  assert.equal(report.positions, 3);
  assert.equal(report.matched_games, 1);
  assert.equal(report.duplicate_games_skipped, 1);
  console.log('PASS historical training ingestion: player filtering, legal FEN/UCI replay, duplicate suppression and provenance manifest.');
} finally {
  await rm(temp, { recursive: true, force: true });
}
