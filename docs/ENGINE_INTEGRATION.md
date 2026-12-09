# Chess engine integration

## Target
Stockfish compiled to WebAssembly, isolated in a Web Worker. The UI thread must never run engine search.

## Responsibilities
- `EngineClient`: worker lifecycle, UCI command queue, readiness and cancellation.
- `GameController`: legal moves and game state via chess.js.
- `AnalysisPresenter`: Persian explanation layer for centipawn evaluation, mate score, principal variation and move classification.
- `DifficultyProfile`: limits search by skill level, depth and move time; do not pretend a lower depth is a calibrated Elo rating.

## UCI lifecycle
1. Create worker and send `uci`.
2. Wait for `uciok`; send `isready`.
3. Wait for `readyok`.
4. Send `position fen ...` and `go movetime ...` (or a bounded depth).
5. Parse `info` and `bestmove`; stop with `stop` before replacing a search.
6. Validate the returned move against the current game before applying it.

## Important
- Pin and document the exact Stockfish WASM build and its license.
- Keep engine binaries local so analysis can work offline after first installation.
- Use a single-thread build as the compatibility baseline; test multi-thread builds only where SharedArrayBuffer isolation is available.
- Engine evaluations are evidence for analysis, not a complete natural-language explanation. Persian explanations need a separate rule-based interpretation layer.
