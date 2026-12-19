import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

// The full multi-motif Legend curriculum is generated and bundled before any app assets are copied.
await import('./extract-mentor-assets.mjs');
await import('./build-legend-puzzles.mjs');
// Fetch the licensed historical champion portraits before copying assets into the offline bundle.
await import('./download-hall-portraits.mjs');

const root = process.cwd();
const out = join(root, 'www');
// Always rebuild from a clean output directory so removed engine versions cannot survive in stale bundles.
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const file of ['index.html', 'styles.css', 'royal-emerald-reference.css', 'royal-premium-board.css', 'royal-emerald-design-upgrade.css', 'royal-customization-gallery.css', 'royal-ux-polish.css', 'hall-of-champions.css', 'hall-of-champions.js', 'historical-play.css', 'historical-play.js', 'royal-intelligence.css', 'royal-intelligence.js', 'royal-mobile-interface.css', 'hall-sovereign-mobile.css', 'legend-personality.css', 'legend-personality.js', 'app.js', 'royal-enhancements.js', 'academy.js', 'manifest.json', 'sw.js', 'PUZZLE_DATA_NOTICE.md', 'CREDITS_AND_LICENSES.md']) {
  await cp(join(root, file), join(out, file));
}
await cp(join(root, 'assets'), join(out, 'assets'), { recursive: true });
await mkdir(join(out, 'desktop'), { recursive: true });
await cp(join(root, 'desktop/windows.css'), join(out, 'desktop/windows.css'));
await cp(join(root, 'puzzles'), join(out, 'puzzles'), { recursive: true });
await cp(join(root, 'academy'), join(out, 'academy'), { recursive: true });
await cp(join(root, 'academy-standalone'), join(out, 'academy-standalone'), { recursive: true });
const queenAppIcon = join(root, 'assets/royal-chess-queen-icon.jpg');
if (!existsSync(queenAppIcon)) throw new Error('Royal Queen app artwork is required for the application icon.');
await cp(queenAppIcon, join(out, 'assets/app-icon.jpg'));
const webManifestPath = join(out, 'manifest.json');
const webManifest = JSON.parse(await readFile(webManifestPath, 'utf8'));
webManifest.icons = [
  { src: './assets/app-icon.jpg', sizes: '160x160', type: 'image/jpeg', purpose: 'any maskable' },
  { src: './assets/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }
];
await writeFile(webManifestPath, JSON.stringify(webManifest, null, 2) + '\n', 'utf8');
// The pinned 1,000-position CC0 source and generated Legend curriculum were downloaded and validated above.
const balancedPuzzlePath = join(out, 'puzzles/lichess-balanced-1000.csv');
if (!existsSync(join(root, 'puzzles/lichess-balanced-1000.csv'))) throw new Error('Required offline CC0 puzzle bundle is missing.');
console.log('Bundled 1,000 CC0 Lichess puzzles and the generated multi-motif Legend curriculum.');

await mkdir(join(out, 'engine/runtime'), { recursive: true });
// Stockfish JS and its matching WASM are colocated and loaded directly as a Web Worker.
await mkdir(join(out, 'vendor'), { recursive: true });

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

// Academy-only Stockfish 18 Lite: separate package, files, worker and UCI process.
const academySfDir = join(root, 'node_modules/stockfish18/bin');
const academyEngineDir = join(out, 'academy-standalone/engine');
await mkdir(academyEngineDir, { recursive: true });
for (const file of ['stockfish-18-lite-single.js', 'stockfish-18-lite-single.wasm']) {
  const source = join(academySfDir, file);
  if (!existsSync(source)) throw new Error('Missing Academy Stockfish 18 Lite file: ' + file);
  await cp(source, join(academyEngineDir, file));
}

const license = join(root, 'node_modules/stockfish/Copying.txt');
if (existsSync(license)) await cp(license, join(out, 'THIRD_PARTY_STOCKFISH_GPL-3.0.txt'));
const academyLicense = join(root, 'node_modules/stockfish18/Copying.txt');
if (existsSync(academyLicense)) await cp(academyLicense, join(out, 'THIRD_PARTY_STOCKFISH18_GPL-3.0.txt'));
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

Academy-only Stockfish.js 18.0.8 Lite Single
Copyright (C) Stockfish developers and Stockfish.js contributors.
License: GNU General Public License v3.0 (GPL-3.0).
This separate single-threaded Lite worker is used only inside Academy story matches; it does not replace or share the main game's Stockfish 19 worker.
Corresponding source: https://github.com/nmrugg/stockfish.js/tree/v18.0.8
The full GPL-3.0 text is included as THIRD_PARTY_STOCKFISH18_GPL-3.0.txt.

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
let sw = await readFile(swPath, 'utf8');
if (!sw.includes("'./assets/app-icon.jpg'")) {
  sw = sw.replace("'./assets/icon.svg'", "'./assets/icon.svg','./assets/app-icon.jpg'");
  await writeFile(swPath, sw, 'utf8');
}

const localEngineFiles = ["'./engine/runtime/stockfish.js'", "'./engine/runtime/stockfish.wasm'"];
if (!localEngineFiles.every(file => sw.includes(file))) {
  throw new Error('Service worker must precache the direct Stockfish worker and matching WASM files');
}
// Verify that the exact source files—not stale or previously generated variants—land in www.
const mirroredFiles = ['historical-play.js','historical-play.css','index.html','styles.css','hall-sovereign-mobile.css','royal-emerald-reference.css','royal-premium-board.css','royal-emerald-design-upgrade.css','royal-customization-gallery.css','app.js','royal-enhancements.js','academy.js'];
for (const file of mirroredFiles) {
  const source = await readFile(join(root, file));
  const bundled = await readFile(join(out, file));
  if (!source.equals(bundled)) throw new Error('Web bundle differs from source file: ' + file);
}
const bundledHtml = await readFile(join(out, 'index.html'), 'utf8');
const bundledSw = await readFile(join(out, 'sw.js'), 'utf8');
for (const file of ['royal-premium-board.css','royal-emerald-design-upgrade.css','royal-customization-gallery.css','hall-sovereign-mobile.css']) {
  if (!bundledHtml.includes(file) || !bundledSw.includes(file)) throw new Error('Visual stylesheet is not linked and precached: ' + file);
}
const cssVersion = bundledHtml.match(/royal-emerald-reference\.css\?v=([^"'&]+)/)?.[1];
if (!cssVersion || !bundledSw.includes('royal-emerald-reference.css?v=' + cssVersion)) {
  throw new Error('HTML and service-worker stylesheet versions do not match');
}
const academyHtml = await readFile(join(out, 'academy-standalone/index.html'), 'utf8');
for (const asset of ['academy.css','vendor/chess.js','puzzles.js','legend-puzzles.js','academy.js','story-mode.js','island-chronicles.js','mentor-assets.js','engine/academy-stockfish18-worker.js']) {
  if (!existsSync(join(out, 'academy-standalone', asset))) throw new Error('Academy offline asset missing: ' + asset);
}
for (const asset of ['stockfish-18-lite-single.js','stockfish-18-lite-single.wasm']) {
  if (!existsSync(join(out, 'academy-standalone/engine', asset))) throw new Error('Academy Stockfish 18 asset missing: ' + asset);
}
if (!academyHtml.includes('./mentor-assets.js') || !academyHtml.includes('./island-chronicles.js')) throw new Error('Academy portrait or story scripts are not linked.');
const academyStory = await readFile(join(out, 'academy-standalone/island-chronicles.js'), 'utf8');
if (!academyStory.includes("new Worker(new URL('./engine/stockfish-18-lite-single.js',document.baseURI),{type:'classic'})")) throw new Error('Academy story must load its isolated Stockfish 18 distribution directly as a browser worker.');
if (!bundledHtml.includes('id="openAcademy"') || !bundledHtml.includes('id="academyScreen"') || !bundledHtml.includes('academy-standalone/index.html')) throw new Error('Integrated academy navigation is missing from the built bundle');
if (!bundledHtml.includes('id="historyModal"') || !bundledHtml.includes('id="enterArena"')) {
  throw new Error('Required home navigation controls are missing from the built bundle');
}
if (!bundledHtml.includes('historical-play.js') || !bundledHtml.includes('historical-play.css')) throw new Error('Historical Hall assets are not linked in the offline app shell');
if (!bundledSw.includes("'./historical-play.js'") || !bundledSw.includes("'./historical-play.css?v=1'")) throw new Error('Historical Hall assets are not precached for offline use');
console.log('Verified Android/web source copies and matching stylesheet cache version.');
console.log('Built local-first web bundle in ./www');
