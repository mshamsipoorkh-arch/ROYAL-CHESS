# Chess puzzle data notice

ROYAL CHESS includes a starter set of 300 chess puzzles in `puzzles/lichess-starter-300.csv`.

- Puzzle source: Lichess open chess puzzle database.
- Dataset license: Creative Commons CC0 1.0 (public-domain dedication).
- Source sample used for this starter bundle: `refaustria/daisychess`, `packages/puzzles/test/fixtures/puzzles-sample.csv`.
- The FEN and UCI move sequence are retained as puzzle data; the trainer implementation in `royal-enhancements.js` is original to ROYAL CHESS.
- Source project: https://github.com/refaustria/daisychess
- Lichess database: https://database.lichess.org/#puzzles

The first move in each stored Lichess line is the opponent's setup move; the following move is the player's solution. The included CI workflow replays every move with the repository's chess.js rules library before accepting the bundle.
