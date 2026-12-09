import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const out = join(root, 'www');
await mkdir(out, { recursive: true });
for (const file of ['index.html', 'styles.css', 'app.js', 'manifest.json']) {
  await cp(join(root, file), join(out, file));
}
await cp(join(root, 'assets'), join(out, 'assets'), { recursive: true });
await mkdir(join(out, 'engine/vendor'), { recursive: true });
// The Web Worker entry point must be copied into the Capacitor web bundle.
await cp(join(root, 'engine/stockfish-loader.js'), join(out, 'engine/stockfish-loader.js'));
await mkdir(join(out, 'vendor'), { recursive: true });

const chess = join(root, 'node_modules/chess.js/chess.js');
if (!existsSync(chess)) throw new Error('Pinned chess.js browser bundle not found');
await cp(chess, join(out, 'vendor/chess.js'));

const sfDir = join(root, 'node_modules/stockfish/bin');
for (const file of ['stockfish-19-lite-single.js', 'stockfish-19-lite-single.wasm']) {
  const source = join(sfDir, file);
  if (!existsSync(source)) throw new Error('Missing Stockfish distribution file: ' + file);
  await cp(source, join(out, 'engine/vendor', file));
}
const license = join(root, 'node_modules/stockfish/Copying.txt');
if (existsSync(license)) await cp(license, join(out, 'THIRD_PARTY_STOCKFISH_GPL-3.0.txt'));
const chessLicense = join(root, 'node_modules/chess.js/LICENSE');
if (existsSync(chessLicense)) await cp(chessLicense, join(out, 'THIRD_PARTY_CHESSJS_LICENSE.txt'));

const notices = `ROYAL CHESS third-party notices

Stockfish.js 19.0.1
Copyright (C) Stockfish developers and Stockfish.js contributors.
License: GNU General Public License v3.0 (GPL-3.0).
The distributed WebAssembly worker is the unmodified lite single-threaded build.
Corresponding source: https://github.com/nmrugg/stockfish.js/tree/v19.0.1
Upstream Stockfish source: https://github.com/official-stockfish/Stockfish
The full GPL-3.0 text is included as THIRD_PARTY_STOCKFISH_GPL-3.0.txt.

chess.js 0.10.3
License: BSD-2-Clause. The upstream license is included as THIRD_PARTY_CHESSJS_LICENSE.txt when provided by the npm package.
`;
await writeFile(join(out, 'THIRD_PARTY_NOTICES.txt'), notices, 'utf8');
console.log('Built local-first web bundle in ./www');
