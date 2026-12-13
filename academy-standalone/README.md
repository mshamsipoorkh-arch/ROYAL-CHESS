# ROYAL CHESS — Tactical Academy

This directory contains the Academy's standalone web module. The main ROYAL CHESS app opens it as an integrated full-screen learning area through a local iframe.

## Run
Serve the repository root with any static HTTP server, then open:
`/academy-standalone/index.html`

All chess rules, puzzle data, progress tracking, and attempt evidence are local. No API, CDN, analytics, or remote engine is required for the installed curriculum. The chess.js vendor copy retains its BSD license header.

## Current learning features
- Persian RTL responsive layout, designed for touch and desktop input.
- Four collections: fork, pin, skewer, and Queen's Gambit.
- Interactive board with legal move validation, forced opponent replies, hints, solution reveal, and local progress.
- Append-only attempt evidence in `royal.academy.attempts.v1`: puzzle start, legal/illegal wrong moves, correct moves, hints, solution reveals, completion, and resets.
- Clean independent completion is recorded separately from ordinary completion. Hints, mistakes, and solution reveals do not count as clean mastery.
- The player profile reads this evidence and presents per-theme attempt counts, independent completion ratios, and confidence/sample-size labels. A training focus is suggested only after at least three completed attempts for that skill.

## Data integrity
The repository's starter CSV contains 300 rows, not the full Lichess database. The current extract therefore has 10 fork puzzles, 10 pin puzzles, 5 skewer puzzles, and 4 Queen's Gambit puzzles (29 total). The UI displays actual counts and does not fabricate missing puzzles.

The current Legend gateway still filters the existing sample and has only a small number of qualifying high-rating, multi-ply candidates. It is not yet a 30+ authored multi-motif curriculum. Do not describe it as such until that content has been sourced, reviewed, and validated.

Lichess puzzle data is released under CC0. See https://database.lichess.org/#puzzles.

## Validation
- Every included FEN, forced setup move, and complete main solution line is replayed with the repository's chess.js rules engine.
- The standalone Academy test checks puzzle metadata, unique IDs, legal move sequences, and required evidence-event instrumentation.
- The integrated app test checks profile aggregation and the existing game/engine/Bluetooth/navigation regressions.
- GitHub Actions validates the standalone Academy, web app, Android APK, and desktop builds.

CI success is not a substitute for real-device visual and interaction testing. The full Stockfish-backed natural-language coach, variation-tree workspace, 30+ authored Legend set, adaptive cross-game training plan, and cloud sync are still staged work.
