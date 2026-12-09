# Stockfish integration — ROYAL CHESS

## Engine selection
- Engine: Stockfish.js 19.0.1, lite, single-threaded WASM build.
- Distribution: `stockfish@19.0.1`, pinned to an exact version.
- Worker: `engine/stockfish-loader.js`.
- Protocol: UCI.
- Runtime settings: Threads=1, Hash=32 MB, Skill Level=8, search budget=900 ms per reply.

The lite single-threaded build is deliberately selected for mobile browsers and ordinary static hosting. It avoids SharedArrayBuffer and cross-origin-isolation header requirements. The matching WASM binary is approximately 1.85 MB; the engine JavaScript loader is approximately 28 KB. A full build is much larger and is not appropriate as the default for the target tablet.

## Current connection behavior
The player controls White. After each legal player move, the app sends the current FEN to Stockfish in a Web Worker and applies the returned UCI bestmove as Black. The board remains responsive while the engine searches. New Game and Undo invalidate an in-flight result so a stale engine move cannot be applied to a changed position.

## Network and offline note
The small loader is stored in this repository. The pinned engine JS and matching WASM are currently fetched from jsDelivr on first use; the service worker caches successful same-origin/CORS GET responses where the browser permits it. Therefore the engine is not guaranteed to work on a first launch without internet. A fully self-contained offline release requires committing the exact JS/WASM binaries and their corresponding source/license materials into the project or hosting them on the same origin. Do not describe this integration as fully offline until that packaging step and an offline test are complete.

## Licensing and provenance
Stockfish.js is GPL-3.0. The upstream project and exact release:
- https://github.com/nmrugg/stockfish.js
- https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.1
- https://github.com/official-stockfish/Stockfish

Any redistribution of the engine binaries must comply with GPL-3.0, including providing the corresponding source and license notices. The engine is not bundled as binary content in this initial integration commit; it is loaded from the pinned upstream npm release.

## Verification still required
A real browser test must confirm worker startup, `uciok`, `readyok`, legal AI replies, promotion handling, reset/undo while searching, and offline behavior. GitHub source updates alone do not prove runtime success.
