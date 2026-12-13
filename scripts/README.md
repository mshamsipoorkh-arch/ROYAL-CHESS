# Build scripts

Run `npm install` once, then:

- `npm run build:web` creates a self-contained `www/` bundle.
- `npm run build:android` builds the web bundle and syncs it into Capacitor Android.

The web bundle vendors chess.js 0.10.3 and Stockfish.js 19.0.2 Full Single-threaded. The matching Stockfish JavaScript and WebAssembly files are copied unmodified from the pinned npm release during the build. The shipped Android/web runtime loads these files locally; the app does not require a runtime CDN request for chess calculation.
