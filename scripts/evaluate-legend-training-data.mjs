import { readFile, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const enginePath = require.resolve('stockfish/bin/stockfish-19-single.js');
function arg(name, fallback) {
  const index = process.argv.indexOf('--' + name);
  return index >= 0 ? process.argv[index + 1] : fallback;
}
const input = resolve(arg('input', 'training/data/processed/fischer.jsonl'));
const output = resolve(arg('output', input.replace(/\.jsonl$/i, '.evaluated.jsonl')));
const nodes = Math.max(1000, Number(arg('nodes', '5000')) || 5000);
const limit = Math.max(0, Number(arg('limit', '0')) || 0);
const rows = (await readFile(input, 'utf8')).split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line));
const selected = limit ? rows.slice(0, limit) : rows;
if (!selected.length) throw new Error('No training rows found in ' + input);

const engine = spawn(process.execPath, [enginePath], { stdio: ['pipe', 'pipe', 'pipe'] });
const lines = createInterface({ input: engine.stdout });
let stderr = '';
engine.stderr.setEncoding('utf8');
engine.stderr.on('data', chunk => { stderr += chunk; });
const send = command => engine.stdin.write(command + '\n');
let waitFor = null;
let search = null;
const timeout = setTimeout(() => {
  try { engine.kill(); } catch {}
  if (waitFor) waitFor.reject(new Error('Stockfish initialization timed out. ' + stderr));
  if (search) search.reject(new Error('Stockfish analysis timed out. ' + stderr));
}, 120000);
const initialized = new Promise((resolveReady, rejectReady) => { waitFor = { resolve: resolveReady, reject: rejectReady }; });
lines.on('line', line => {
  if (line === 'uciok' || line === 'readyok') {
    if (waitFor) { const done = waitFor; waitFor = null; done.resolve(line); }
    return;
  }
  if (search && line.startsWith('info ')) {
    const multipv = Number((line.match(/\bmultipv (\d+)/) || [])[1] || 1);
    const depth = Number((line.match(/\bdepth (\d+)/) || [])[1] || 0);
    const cp = (line.match(/\bscore cp (-?\d+)/) || [])[1];
    const mate = (line.match(/\bscore mate (-?\d+)/) || [])[1];
    const pv = (line.match(/\bpv (.+)$/) || [])[1] || '';
    if (cp !== undefined || mate !== undefined) {
      const previous = search.candidates.get(multipv);
      if (!previous || depth >= previous.depth) search.candidates.set(multipv, {
        multipv, depth, score_cp: cp === undefined ? null : Number(cp),
        score_mate: mate === undefined ? null : Number(mate), pv
      });
    }
  }
  if (search && line.startsWith('bestmove ')) {
    const current = search;
    search = null;
    current.resolve({
      best_uci: line.split(/\s+/)[1],
      candidates: [...current.candidates.values()].sort((a,b)=>a.multipv-b.multipv)
    });
  }
});
engine.once('error', error => {
  if (waitFor) { waitFor.reject(error); waitFor = null; }
  if (search) { search.reject(error); search = null; }
});
async function ready() {
  const result = await initialized;
  if (result !== 'uciok') throw new Error('Unexpected UCI initialization response: ' + result);
  send('setoption name Threads value 1');
  send('setoption name Hash value 64');
  send('setoption name MultiPV value 5');
  const readyPromise = new Promise((resolveReady, rejectReady) => { waitFor = { resolve: resolveReady, reject: rejectReady }; });
  send('isready');
  await readyPromise;
}
function analyse(fen) {
  return new Promise((resolveSearch, rejectSearch) => {
    search = { resolve: resolveSearch, reject: rejectSearch, candidates: new Map() };
    send('position fen ' + fen);
    send('go nodes ' + nodes);
  });
}
try {
  send('uci');
  await ready();
  const outputRows = [];
  for (const [index, row] of selected.entries()) {
    const result = await analyse(row.fen);
    if (!result.best_uci || result.best_uci === '(none)') throw new Error('Stockfish returned no best move at row ' + (index + 1));
    outputRows.push(JSON.stringify({
      ...row,
      engine: 'Stockfish 19',
      engine_nodes: nodes,
      engine_best_uci: result.best_uci,
      engine_candidates: result.candidates,
      historical_move_in_multipv: result.candidates.some(candidate => candidate.pv.split(/\s+/)[0] === row.uci)
    }));
  }
  await writeFile(output, outputRows.join('\n') + '\n', 'utf8');
  console.log(JSON.stringify({ evaluated: outputRows.length, nodes_per_position: nodes, output }, null, 2));
} finally {
  clearTimeout(timeout);
  try { send('quit'); } catch {}
  try { engine.kill(); } catch {}
}
