# ROYAL CHESS for Windows

The desktop package reuses the same local-first web application and bundled Stockfish 19.0.2 single-threaded WebAssembly engine as the Android build.

## Development

- Install dependencies: `npm install`
- Install Python 3.12+ and Pillow for the native Windows `.ico` launcher asset: `python -m pip install Pillow`
- Run the desktop app: `npm run desktop:dev`
- Build Windows x64 installer and portable package: `npm run desktop:dist`
- Run desktop packaging/server checks: `npm run test:desktop`

The desktop shell serves the built `www` directory from a loopback-only HTTP server. This gives the local Stockfish worker and WASM binary a same-origin URL, without requiring an internet connection. Electron renderer Node.js access is disabled and context isolation and sandboxing are enabled.

## Windows features

- Windows x64 installer (NSIS) and portable executable.
- Persian/English interface, local match history, difficulty levels 1–100, and offline Stockfish.
- Player color selection and existing analysis tools.

Bluetooth Classic duel currently depends on the Android native plugin and is not advertised as a working Windows feature. A dedicated Windows Bluetooth implementation and two-device testing are separate follow-up work.
