# ROYAL CHESS — Offline visual and behavioral intelligence

## Implemented in this branch

The existing Electron + HTML/CSS/JavaScript architecture is retained. The new layer does not replace chess.js, Stockfish, or the board renderer.

- `royal-intelligence.js` mounts an in-arena control panel and stores preferences locally.
- Four presentation/response personas are available: strategist, attacker, teacher, and competitive rival.
- The optional coach gives local feedback for checks, checkmates, promotions, captures, material exchanges, and central-square development.
- The controller receives player and opponent move events from the existing game lifecycle. It does not alter legal move generation or Stockfish's selected moves.
- `royal-intelligence.css` adds restrained arrival, capture, and threat effects, focus styling, and reduced-motion support.
- The assets are copied into the Windows offline bundle and precached by the PWA service worker.
- A dedicated test is included in the Windows workflow.

## Deliberate scope limits

The personas currently change presentation and coaching, not chess strength or Stockfish's move-selection algorithm. The selected difficulty remains authoritative. No cloud model, API key, account, telemetry, advertisement, or additional runtime dependency is introduced.

This is the first functional layer, not a claim that a general-purpose autonomous game director or adaptive difficulty system is complete. Those features need separate gameplay tests and should never silently change the player's chosen level.

## Validation

Run:

```bash
npm run test:visual-intelligence
npm run test:historical-play
npm run test:desktop
npm run build:web
npm run desktop:dist
```

The Windows CI workflow performs these checks and builds NSIS and Portable artifacts. A successful CI run is necessary but does not replace testing the installer on a real Windows machine.

## Licensing

No new third-party runtime library is bundled by this implementation. It uses browser-native CSS, SVG/DOM, Web Animations-compatible CSS keyframes, MutationObserver, and localStorage APIs already available in the app's runtime.
