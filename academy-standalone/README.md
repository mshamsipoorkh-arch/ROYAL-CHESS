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

## Validation performed for this prototype
- Parsed all 29 puzzle records.
- Replayed each forced setup move and every move in each solution line with the repository's bundled chess.js rules engine: all 29 lines were legal.
- Checked JavaScript syntax and confirmed every DOM id referenced by the controller exists in the HTML.
- Confirmed all runtime scripts and stylesheets are local files and no external font/CDN dependency remains.
- The automated Node regression script is included at `scripts/test-academy-standalone.mjs`; a GitHub Actions workflow is included for subsequent CI runs.

This is a prototype validation, not a real-device visual acceptance test. The module has not been integrated into the game, and Stockfish/AI commentary is not connected yet.
