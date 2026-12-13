# ROYAL CHESS — Tactical Academy

This directory contains the Academy's standalone web module. The main ROYAL CHESS app opens it as an integrated full-screen learning area through a local iframe.

## Run
Serve the repository root with any static HTTP server, then open:
`/academy-standalone/index.html`

All chess rules, puzzle data, progress tracking, and attempt evidence are local. No API, CDN, analytics, or remote engine is required for the installed curriculum. The chess.js vendor copy retains its BSD license header.

## Current learning features
- Persian RTL responsive layout, designed for touch and desktop input.
- Four foundation collections: fork, pin, skewer, and Queen's Gambit.\n- A separate Legend gateway that unlocks after clean mastery of the three core tactics. The release build generates up to 50 additional multi-motif positions from a pinned CC0 Lichess-derived benchmark and bundles them locally for offline play.
- Interactive board with legal move validation, forced opponent replies, hints, solution reveal, and local progress.
- Append-only attempt evidence in `royal.academy.attempts.v1`: puzzle start, legal/illegal wrong moves, correct moves, hints, solution reveals, completion, and resets.
- Clean independent completion is recorded separately from ordinary completion. Hints, mistakes, and solution reveals do not count as clean mastery.
- The player profile reads this evidence and presents per-theme attempt counts, independent completion ratios, and confidence/sample-size labels. A training focus is suggested only after at least three completed attempts for that skill.

## Data integrity
The repository's starter CSV contains 300 rows, not the full Lichess database. The current extract therefore has 10 fork puzzles, 10 pin puzzles, 5 skewer puzzles, and 4 Queen's Gambit puzzles (29 total). The UI displays actual counts and does not fabricate missing puzzles.

The Legend release pack is generated at build time from the revision-pinned 1,000-row `manoletre/chess-puzzles-1k` CC0 benchmark (`7eb44e38192ab37d32010de4d1f66138f8ce328a`). It selects up to 50 positions with at least two explicit tactical motif tags, a multi-ply solution, distinct source games, and a rating floor; every FEN, setup move, and complete solution line is validated with chess.js before packaging. The app ships this generated JavaScript with its offline assets; no runtime network request is made. These are curated source-tagged candidates, not yet individually engine-audited or human-annotated combinations. Those quality-review tasks remain part of the Legend finishing phase.

Lichess puzzle data is released under CC0. See https://database.lichess.org/#puzzles.

## Validation
- Every included FEN, forced setup move, and complete main solution line is replayed with the repository's chess.js rules engine.
- The standalone Academy test checks foundation puzzle metadata, unique IDs, legal move sequences, required evidence-event instrumentation, and at least 30 unique-source, two-motif Legend positions with complete legal lines.
- The integrated app test checks profile aggregation and the existing game/engine/Bluetooth/navigation regressions.
- GitHub Actions validates the standalone Academy, web app, Android APK, and desktop builds.

CI success is not a substitute for real-device visual and interaction testing. The full Stockfish-backed natural-language coach, variation-tree workspace, human-reviewed/engine-audited Legend annotations, adaptive cross-game training plan, and optional cloud sync are still staged work.
