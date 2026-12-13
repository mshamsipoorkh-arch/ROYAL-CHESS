# ROYAL CHESS — Standalone Tactical Academy

This is an isolated HTML prototype. It is intentionally not wired into the main game.

## Run
Serve the repository root with any static HTTP server, then open:
`/academy-standalone/index.html`

All chess rules and puzzle data are local. No API, CDN, analytics, or engine worker is used by this prototype. The chess.js vendor copy retains its BSD license header.

## Prototype scope
- Persian RTL responsive layout
- Four independent collections: fork, pin, skewer, Queen's Gambit
- Interactive touch/click chessboard
- Legal move validation, forced opponent replies, hints, solution reveal, local progress
- Each puzzle is based on a real Lichess puzzle row; the first move in the source line is automatically played as the opponent's setup move.

## Data integrity
The repository's starter CSV contains 300 rows, not the full Lichess database. The current extract therefore has 10 fork puzzles, 10 pin puzzles, 5 skewer puzzles, and 4 Queen's Gambit puzzles. The UI displays the actual count and does not fabricate missing puzzles. Completing all four chapters to ten puzzles requires expanding the source corpus and reviewing the resulting curated positions.

Lichess puzzle data is released under CC0. See https://database.lichess.org/#puzzles.
