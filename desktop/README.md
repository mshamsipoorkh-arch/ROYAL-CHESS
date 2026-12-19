# ROYAL CHESS for Windows

The Windows edition is a fully local desktop application. After installation, gameplay, Stockfish, the Academy, the Hall of Fame, themes, music controls and local history work without an internet connection.

## Requirements for building (developers only)

- Node.js 20 or newer
- Install the pinned project dependencies with `npm install`
- Run locally: `npm run desktop:dev`
- Build Windows x64 installer and portable executable: `npm run desktop:dist`
- Run packaging checks: `npm run test:desktop`

The end user does not need Node.js, npm, a browser, or an internet connection. The installer bundles the built application, chess rules library, Stockfish 19 JavaScript/WASM files, Academy assets, puzzles, graphics, fonts and sounds.

## Local-only runtime

The desktop shell serves the packaged `www` folder through a loopback-only HTTP listener bound to `127.0.0.1:47831`. The port remains stable between launches so local history and preferences stay attached to the same application origin. This is an internal file-serving bridge on the same PC, not an external server, account, cloud service or internet dependency. The app blocks navigation away from its local origin. External HTTPS links are handed to the user's default browser only when deliberately clicked.

## Windows product scope

- Windows x64 NSIS installer and portable executable.
- Stockfish 19 offline opponent with 100 difficulty steps.
- Local two-player mode, where available in the shared application.
- Offline Academy, interactive Hall of Fame, analysis and local match history.
- Persian/English interface, board and piece themes, custom music.
- No ads, accounts, matchmaking, online tournaments, Bluetooth duel or runtime update requirement.
- Internet may be used separately by the user to obtain a future update; updates are not required to play.

## Licensing

Stockfish is distributed under GPL-3.0. The web build copies the upstream license text and third-party notices into the packaged application. The corresponding source is identified in those notices and in `CREDITS_AND_LICENSES.md`; distribution releases must provide the corresponding source or a valid written source offer in accordance with GPL-3.0.
