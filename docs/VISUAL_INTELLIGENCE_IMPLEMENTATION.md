# ROYAL CHESS — Offline visual and behavioral intelligence

## Implemented in this branch

The existing Electron + HTML/CSS/JavaScript architecture is retained. The new layer does not replace chess.js, Stockfish, or the board renderer.

- `royal-intelligence.js` mounts an in-arena control panel and stores preferences locally.
- Four opponent personas are available: strategist, attacker, teacher, and competitive rival.
- The main game requests three Stockfish MultiPV candidate lines and lets the selected persona choose among legal candidates using distinct local heuristics: checks/captures for the attacker, central control/development/castling for the strategist, a conservative preference profile for the teacher, and bounded near-best variation for the rival.
- Candidate selection is layered on top of Stockfish's analysis; it does not invent moves or bypass chess.js legality. The user's difficulty setting remains the primary strength control.
- The optional coach gives local feedback for checks, checkmates, promotions, captures, material exchanges, and central-square development.
- The controller receives player and opponent move events from the existing game lifecycle. It does not alter legal move generation; it may select a persona-weighted move from Stockfish's top candidate lines.
- `royal-intelligence.css` adds restrained arrival, capture, and threat effects, focus styling, and reduced-motion support.
- The assets are copied into the Windows offline bundle and precached by the PWA service worker.
- A dedicated test is included in the Windows workflow.

## Deliberate scope limits

The personas now influence move choice within the candidate set returned by Stockfish, while the selected difficulty remains authoritative. This is a lightweight behavioral layer, not a claim that each persona has a fully independent chess engine or a deep strategic model. Adaptive difficulty is not implemented. No cloud model, API key, account, telemetry, advertisement, or additional runtime dependency is introduced.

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
