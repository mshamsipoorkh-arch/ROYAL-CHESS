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


## MIND MIRROR — move-by-move player performance

The Windows/AI arena records player-owned moves incrementally in localStorage under royal.mindmirror.v1. Each entry includes the actor, side, SAN/UCI, before/after FEN, decision time, provisional state and per-move metrics. Opponent moves are processed only as turn context; they never enter the player's scored-move list. Bluetooth Duel is stored as a separate match type: only the local player's moves are scored, while the remote player's moves remain opponent context. Undo removes the corresponding player move from the report.

For each eligible player move, the same offline Stockfish worker analyzes the position before and after the move at depth 9. The difference is converted to centipawn loss from the player's perspective and mapped to a 0–100 accuracy estimate. If the worker is not ready, the analysis times out, or the game is interrupted, the move remains explicitly provisional rather than receiving a fabricated accuracy score. Pending work and session data are saved so an interrupted game can resume when its PGN is available.

The ten indicators are:
1. Decision accuracy — based on Stockfish centipawn loss.
2. Decision speed — measured turn time moderated by move quality; fast but poor moves are not rewarded.
3. Planning — board-feature estimate for central control, development, castling and purposeful pawn progress.
4. Planning strength — engine search depth and whether the played move matched the best move found.
5. Analysis/problem solving — quality combined with tactical features.
6. Purposefulness — board-feature estimate of development, central control and tactical intent.
7. Foresight — search depth and best-move alignment.
8. Risk management — centipawn loss and king-safety state.
9. Adaptability — response features such as escaping check and answering the opponent's preceding pressure.
10. Consistency/pattern recognition — consistency estimate from the player's analyzed move-quality sequence.

Only accuracy is a direct engine-based move-quality estimate. Several other indicators are transparent chess-behavior proxies, not validated psychological measurements or a measure of general intelligence. The dashboard shows move counts and keeps unanalysed moves provisional. It includes a move trend, per-move report and saved-game selector. All information stays on the device.

The engine analysis adds two depth-9 searches per eligible player move and can increase response time on low-powered PCs. A real Windows-device performance test remains required before release. The regression checks are run by the Windows workflow through npm run test:mind-mirror and npm run test:academy-move-ownership.
