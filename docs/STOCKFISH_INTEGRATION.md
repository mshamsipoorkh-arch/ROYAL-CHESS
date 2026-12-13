# Stockfish integration — ROYAL CHESS

## Engine selection
- Engine: Stockfish.js 19.0.2, Full single-threaded WASM build (approximately 95 MB).
- Worker entry used by the game: `engine/vendor/stockfish-19-single.js`.
- Matching WASM binary: `engine/vendor/stockfish-19-single.wasm`.
- Protocol: UCI.
- Runtime baseline: Threads=1, Hash=32 MB.
- Difficulty: 100 selectable steps with continuous scaling and 20 named difficulty bands.

## Difficulty model
- Levels 1–40 are intentionally beginner-oriented. They combine Stockfish's Skill Level setting with a gradually decreasing probability of choosing a random legal move, because Stockfish's UCI Elo limiter has a minimum rating around 1320 and cannot represent a true beginner by itself. Every selector step changes the random-move probability and/or search time.
- Levels 41–100 use `UCI_LimitStrength=true` and a gradually increasing `UCI_Elo` target from 1320 to 3190, alongside the corresponding Skill Level.
- The 100 UI values are grouped into 20 named bands for readability, but each individual value changes the underlying difficulty configuration. Engine options are re-applied before searches and after a new game so stale settings do not carry over.
- The random beginner move selection uses the legal-move list supplied by chess.js; it cannot make an illegal move, but it can make strategically poor moves by design.

## Runtime loading and packaging
The game creates a Web Worker from the local Stockfish 19 Full single-threaded JavaScript/WASM pair. This variant does not require cross-origin isolation, but its larger WASM payload increases APK size and startup time. The Capacitor build script copies the pinned npm package files once into `www/engine/runtime` and packages the matching license notice. The exact deployment path must include both files at `engine/vendor/` relative to the app page.

## Network and offline note
The bundled Capacitor output contains the matching Stockfish 19 JS/WASM assets locally. Offline behavior still requires an actual device test with the network disabled; do not infer successful offline operation from a successful build alone.

## Licensing and provenance
Stockfish.js is GPL-3.0. The project pins `stockfish@19.0.2`. Any redistribution of the engine binaries must comply with GPL-3.0, including providing the corresponding source and license notices.

## Verification status
Repository CI checks JavaScript syntax, creates the offline bundle, verifies the Stockfish 19 files, and runs chess-rules plus UCI engine tests. These automated checks do not replace hands-on Android/browser testing of all difficulty tiers. In particular, compare the same FEN at tiers 1, 5, 10, 15, and 20 and confirm the expected difference in move quality and response time.
