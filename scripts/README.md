# Build scripts

Run `npm install` once, then:

- `npm run build:web` creates a self-contained `www/` bundle.
- `npm run build:android` builds the web bundle and syncs it into Capacitor Android.

The web bundle vendors chess.js 0.10.3 and Stockfish.js 19.0.1 lite single-threaded.
The Stockfish JavaScript and WASM files are copied unmodified from the pinned npm release.
