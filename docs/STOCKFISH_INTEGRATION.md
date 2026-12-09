# Stockfish integration — ROYAL CHESS

## Engine selection
- Engine: Stockfish.js 19.0.1, lite, single-threaded WASM build.
- Worker entry: same-origin `engine/stockfish-loader.js`.
- Engine payload: pinned jsDelivr package files `stockfish-19-lite-single.js` and `stockfish-19-lite-single.wasm`.
- Protocol: UCI.
- Runtime settings: Threads=1, Hash=32 MB, Skill Level=1–20.

## Runtime loading
The app creates a same-origin Web Worker from `engine/stockfish-loader.js`. That bootstrap loads the exact Stockfish 19.0.1 JavaScript file from jsDelivr and resolves the matching WASM file from the same pinned package directory. The app must not point directly at `engine/vendor/` in a GitHub Pages deployment because those generated files are not committed to the repository.

For Capacitor builds, `scripts/build-web.mjs` copies the pinned npm package JS/WASM files into `www/engine/vendor`. The loader can be switched to local assets for a fully self-contained APK build; the current web deployment uses the CDN bootstrap. The service worker precache contains only files that exist in the repository, so installation is not rejected by missing generated engine files.

## Network and offline note
The direct GitHub Pages build needs internet on the first engine launch to fetch the JS/WASM pair. Once available, browser caching may help subsequent launches, but offline first-run behavior is not guaranteed. The Capacitor build script packages the matching engine files locally. Do not claim offline operation until the packaged build is tested with network disabled.

## Licensing and provenance
Stockfish.js is GPL-3.0. Exact release: https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.1
The npm package is pinned to `stockfish@19.0.1`. Any redistribution of the engine binaries must comply with GPL-3.0, including providing the corresponding source and license notices.

## Verification still required
A real browser/device test must confirm worker startup (`uciok`, `readyok`), legal AI replies, promotion handling, reset/undo while searching, and offline behavior. Repository commits alone do not prove runtime success.
