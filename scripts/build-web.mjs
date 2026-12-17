import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const out = join(root, 'www');
// Always rebuild from a clean output directory so removed engine versions cannot survive in stale bundles.
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const file of ['index.html', 'styles.css', 'royal-emerald-reference.css', 'royal-premium-board.css', 'mobile-shell.css', 'app.js', 'royal-enhancements.js', 'hall-of-fame.js', 'hall-of-fame.css', 'academy.js', 'manifest.json', 'sw.js', 'PUZZLE_DATA_NOTICE.md']) {
  await cp(join(root, file), join(out, file));
}
await cp(join(root, 'assets'), join(out, 'assets'), { recursive: true });
await import('./download-hall-portraits.mjs');
await cp(join(root, 'puzzles'), join(out, 'puzzles'), { recursive: true });
await cp(join(root, 'academy'), join(out, 'academy'), { recursive: true });
// Bundle the balanced CC0 puzzle selection when the public source is reachable.
// The local 300-position starter remains available if this optional download is unavailable.
const balancedPuzzlePath = join(out, 'puzzles/lichess-balanced-1000.csv');
try {
  const puzzleResponse = await fetch('https://huggingface.co/datasets/manoletre/chess-puzzles-1k/resolve/main/benchmark.csv', { signal: AbortSignal.timeout(30000) });
  if (!puzzleResponse.ok) throw new Error('HTTP ' + puzzleResponse.status);
  const puzzleCsv = await puzzleResponse.text();
  const puzzleLines = puzzleCsv.trim().split(/\r?\n/);
  if (!puzzleCsv.startsWith('PuzzleId,FEN,Moves,') || puzzleLines.length !== 1001) throw new Error('Unexpected puzzle dataset format or row count');
  await writeFile(balancedPuzzlePath, puzzleCsv, 'utf8');
  console.log('Bundled balanced Lichess puzzle selection (' + (puzzleLines.length - 1) + ' puzzles).');
} catch (error) {
  console.warn('Balanced puzzle download skipped; the app will use its online fallback and local starter set:', error.message);
}
await mkdir(join(out, 'engine/vendor'), { recursive: true });
// Keep the worker same-origin, but point the generated Capacitor bundle at its local engine files.
await cp(join(root, 'engine/stockfish-loader.js'), join(out, 'engine/stockfish-loader.js'));
await writeFile(join(out, 'engine/stockfish-loader.js'), `/* Generated local Stockfish.js 18.0.8 worker bootstrap. */
'use strict';
const ENGINE_BASE = new URL('./vendor/', self.location.href).toString();
self.Module = self.Module || {};
self.Module.locateFile = function (path) {
  if (String(path).endsWith('.wasm')) return new URL('stockfish-18-lite-single.wasm', ENGINE_BASE).toString();
  return new URL(path, ENGINE_BASE).toString();
};
importScripts(ENGINE_BASE + 'stockfish-18-lite-single.js');
`, 'utf8');
await mkdir(join(out, 'vendor'), { recursive: true });

const chess = join(root, 'node_modules/chess.js/chess.js');
if (!existsSync(chess)) throw new Error('Pinned chess.js browser bundle not found');
await cp(chess, join(out, 'vendor/chess.js'));

const sfDir = join(root, 'node_modules/stockfish/bin');
for (const file of ['stockfish-18-lite-single.js', 'stockfish-18-lite-single.wasm']) {
  const source = join(sfDir, file);
  if (!existsSync(source)) throw new Error('Missing Stockfish distribution file: ' + file);
  await cp(source, join(out, 'engine/vendor', file));
}
const license = join(root, 'node_modules/stockfish/Copying.txt');
if (existsSync(license)) await cp(license, join(out, 'THIRD_PARTY_STOCKFISH_GPL-3.0.txt'));
const chessLicense = join(root, 'node_modules/chess.js/LICENSE');
if (existsSync(chessLicense)) await cp(chessLicense, join(out, 'THIRD_PARTY_CHESSJS_LICENSE.txt'));

const notices = `ROYAL CHESS third-party notices

Stockfish.js 18.0.8
Copyright (C) Stockfish developers and Stockfish.js contributors.
License: GNU General Public License v3.0 (GPL-3.0).
The distributed WebAssembly worker is the unmodified lite single-threaded build.
Corresponding source: https://github.com/nmrugg/stockfish.js/tree/v18.0.8
Upstream Stockfish source: https://github.com/official-stockfish/Stockfish
The full GPL-3.0 text is included as THIRD_PARTY_STOCKFISH_GPL-3.0.txt.

chess.js 0.10.3
License: BSD-2-Clause. The upstream license is included as THIRD_PARTY_CHESSJS_LICENSE.txt when provided by the npm package.
`;
await writeFile(join(out, 'THIRD_PARTY_NOTICES.txt'), notices, 'utf8');

// The source service worker must not precache generated files that are absent from GitHub Pages.
// In the Capacitor bundle, both engine files exist locally and can be safely precached.
const swPath = join(out, 'sw.js');
if (existsSync(balancedPuzzlePath)) {
  const swForPuzzle = await readFile(swPath, 'utf8');
  const starterEntry = "'./puzzles/lichess-starter-300.csv'";
  if (swForPuzzle.includes(starterEntry) && !swForPuzzle.includes("'./puzzles/lichess-balanced-1000.csv'")) {
    await writeFile(swPath, swForPuzzle.replace(starterEntry, starterEntry + ",'./puzzles/lichess-balanced-1000.csv'"), 'utf8');
  }
}
const sw = await readFile(swPath, 'utf8');
const portraitIds = ['fischer','kasparov','tal','capablanca','alekhine','botvinnik','karpov','anand','carlsen','polgar'];
const portraitEntries = portraitIds.filter(id => existsSync(join(out, 'assets/hall-of-fame/' + id + '.jpg'))).map(id => "'./assets/hall-of-fame/" + id + ".jpg'");
if (portraitEntries.length) {
  const currentSw = await readFile(swPath, 'utf8');
  const marker = "'./assets/icon.svg'";
  if (currentSw.includes(marker)) await writeFile(swPath, currentSw.replace(marker, marker + ',' + portraitEntries.join(',')), 'utf8');
}
const precacheNeedle = "'./engine/stockfish-loader.js','./vendor/chess.js'";
const localEngineFiles = [
  "'./engine/vendor/stockfish-18-lite-single.js'",
  "'./engine/vendor/stockfish-18-lite-single.wasm'"
];
if (sw.includes(precacheNeedle)) {
  await writeFile(swPath, sw.replace(precacheNeedle, "'./engine/stockfish-loader.js','./engine/vendor/stockfish-18-lite-single.js','./engine/vendor/stockfish-18-lite-single.wasm','./vendor/chess.js'"), 'utf8');
} else if (!localEngineFiles.every(file => sw.includes(file))) {
  throw new Error('Service worker does not precache both local Stockfish Lite files');
}
// Verify that the exact source files—not stale or previously generated variants—land in www.
const mirroredFiles = ['index.html','styles.css','royal-emerald-reference.css','royal-premium-board.css','mobile-shell.css','app.js','royal-enhancements.js','academy.js'];
for (const file of mirroredFiles) {
  const source = await readFile(join(root, file));
  const bundled = await readFile(join(out, file));
  if (!source.equals(bundled)) throw new Error('Web bundle differs from source file: ' + file);
}
const bundledHtml = await readFile(join(out, 'index.html'), 'utf8');
const bundledSw = await readFile(join(out, 'sw.js'), 'utf8');
const cssVersion = bundledHtml.match(/royal-emerald-reference\.css\?v=([^"'&]+)/)?.[1];
if (!cssVersion || !bundledSw.includes('royal-emerald-reference.css?v=' + cssVersion) || !bundledSw.includes('mobile-shell.css?v=1')) {
  throw new Error('HTML and service-worker stylesheet versions do not match');
}
if (!bundledHtml.includes('id="historyModal"') || !bundledHtml.includes('id="enterArena"') || !bundledHtml.includes('id="academyScreen"')) {
  throw new Error('Required home navigation controls are missing from the built bundle');
}
console.log('Verified Android/web source copies and matching stylesheet cache version.');
console.log('Built local-first web bundle in ./www');
