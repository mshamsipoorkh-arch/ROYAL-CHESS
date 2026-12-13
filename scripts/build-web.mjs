import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const out = join(root, 'www');
// Always rebuild from a clean output directory so removed engine versions cannot survive in stale bundles.
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const file of ['index.html', 'styles.css', 'royal-emerald-reference.css', 'royal-premium-board.css', 'royal-emerald-design-upgrade.css', 'royal-customization-gallery.css', 'app.js', 'royal-enhancements.js', 'academy.js', 'manifest.json', 'sw.js', 'PUZZLE_DATA_NOTICE.md']) {
  await cp(join(root, file), join(out, file));
}
await cp(join(root, 'assets'), join(out, 'assets'), { recursive: true });
await cp(join(root, 'puzzles'), join(out, 'puzzles'), { recursive: true });
await cp(join(root, 'academy'), join(out, 'academy'), { recursive: true });
await cp(join(root, 'academy-standalone'), join(out, 'academy-standalone'), { recursive: true });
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
await mkdir(join(out, 'engine/runtime'), { recursive: true });
// Stockfish JS and its matching WASM are colocated and loaded directly as a Web Worker.\nawait mkdir(join(out, 'vendor'), { recursive: true });

const chess = join(root, 'node_modules/chess.js/chess.js');
if (!existsSync(chess)) throw new Error('Pinned chess.js browser bundle not found');
await cp(chess, join(out, 'vendor/chess.js'));

const sfDir = join(root, 'node_modules/stockfish/bin');
for (const file of ['stockfish-19-single.js', 'stockfish-19-single.wasm']) {
  const source = join(sfDir, file);
  if (!existsSync(source)) throw new Error('Missing Stockfish distribution file: ' + file);
}
await cp(join(sfDir, 'stockfish-19-single.js'), join(out, 'engine/runtime/stockfish.js'));
await cp(join(sfDir, 'stockfish-19-single.wasm'), join(out, 'engine/runtime/stockfish.wasm'));
const license = join(root, 'node_modules/stockfish/Copying.txt');
if (existsSync(license)) await cp(license, join(out, 'THIRD_PARTY_STOCKFISH_GPL-3.0.txt'));
const chessLicense = join(root, 'node_modules/chess.js/LICENSE');
if (existsSync(chessLicense)) await cp(chessLicense, join(out, 'THIRD_PARTY_CHESSJS_LICENSE.txt'));

const notices = `ROYAL CHESS third-party notices

Stockfish.js 19.0.2 Full Single
Copyright (C) Stockfish developers and Stockfish.js contributors.
License: GNU General Public License v3.0 (GPL-3.0).
The distributed WebAssembly worker is the unmodified full single-threaded build.
Corresponding source: https://github.com/nmrugg/stockfish.js/tree/v19.0.2
Upstream Stockfish source: https://github.com/official-stockfish/Stockfish
The full GPL-3.0 text is included as THIRD_PARTY_STOCKFISH_GPL-3.0.txt.

chess.js 0.10.3
License: BSD-2-Clause. The upstream license is included as THIRD_PARTY_CHESSJS_LICENSE.txt when provided by the npm package.
`;
await writeFile(join(out, 'THIRD_PARTY_NOTICES.txt'), notices, 'utf8');

// The service worker must precache the exact JS worker and its colocated WASM binary.
const swPath = join(out, 'sw.js');
if (existsSync(balancedPuzzlePath)) {
  const swForPuzzle = await readFile(swPath, 'utf8');
  const starterEntry = "'./puzzles/lichess-starter-300.csv'";
  if (swForPuzzle.includes(starterEntry) && !swForPuzzle.includes("'./puzzles/lichess-balanced-1000.csv'")) {
    await writeFile(swPath, swForPuzzle.replace(starterEntry, starterEntry + ",'./puzzles/lichess-balanced-1000.csv'"), 'utf8');
  }
}
const sw = await readFile(swPath, 'utf8');
const localEngineFiles = ["'./engine/runtime/stockfish.js'", "'./engine/runtime/stockfish.wasm'"];
if (!localEngineFiles.every(file => sw.includes(file))) {
  throw new Error('Service worker must precache the direct Stockfish worker and matching WASM files');
}
// Verify that the exact source files—not stale or previously generated variants—land in www.
const mirroredFiles = ['index.html','styles.css','royal-emerald-reference.css','royal-premium-board.css','royal-emerald-design-upgrade.css','royal-customization-gallery.css','app.js','royal-enhancements.js','academy.js'];
for (const file of mirroredFiles) {
  const source = await readFile(join(root, file));
  const bundled = await readFile(join(out, file));
  if (!source.equals(bundled)) throw new Error('Web bundle differs from source file: ' + file);
}
const bundledHtml = await readFile(join(out, 'index.html'), 'utf8');
const bundledSw = await readFile(join(out, 'sw.js'), 'utf8');
for (const file of ['royal-premium-board.css','royal-emerald-design-upgrade.css','royal-customization-gallery.css']) {
  if (!bundledHtml.includes(file) || !bundledSw.includes(file)) throw new Error('Visual stylesheet is not linked and precached: ' + file);
}
const cssVersion = bundledHtml.match(/royal-emerald-reference\.css\?v=([^"'&]+)/)?.[1];
if (!cssVersion || !bundledSw.includes('royal-emerald-reference.css?v=' + cssVersion)) {
  throw new Error('HTML and service-worker stylesheet versions do not match');
}
const academyHtml = await readFile(join(out, 'academy-standalone/index.html'), 'utf8');
for (const asset of ['academy.css','vendor/chess.js','puzzles.js','academy.js']) {
  if (!academyHtml.includes(asset) || !existsSync(join(out, 'academy-standalone', asset))) throw new Error('Academy offline asset missing: ' + asset);
}
if (!bundledHtml.includes('id="openAcademy"') || !bundledHtml.includes('id="academyScreen"') || !bundledHtml.includes('academy-standalone/index.html')) throw new Error('Integrated academy navigation is missing from the built bundle');
if (!bundledHtml.includes('id="historyModal"') || !bundledHtml.includes('id="enterArena"')) {
  throw new Error('Required home navigation controls are missing from the built bundle');
}
console.log('Verified Android/web source copies and matching stylesheet cache version.');
console.log('Built local-first web bundle in ./www');
