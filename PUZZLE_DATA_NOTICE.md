# Chess puzzle data notice

ROYAL CHESS uses an expanded 1,000-puzzle balanced selection from the Lichess puzzle corpus when online, with a 300-puzzle local starter fallback in `puzzles/lichess-starter-300.csv`. The web/Android build attempts to bundle the expanded CSV directly and adds it to the service-worker precache when available. If the build host cannot reach the source, the app tries the public source on first use and the service worker caches a successful download; the local 300-puzzle starter remains the final fallback.

- Puzzle source: Lichess open chess puzzle database.
- Dataset license: Creative Commons CC0 1.0 (public-domain dedication).
- Expanded selection: `manoletre/chess-puzzles-1k` (`benchmark.csv`), a balanced sample across 50 tactical themes and five rating bands.
- Expanded dataset license: CC0 1.0; source: https://huggingface.co/datasets/manoletre/chess-puzzles-1k
- Source sample used for the local starter bundle: `refaustria/daisychess`, `packages/puzzles/test/fixtures/puzzles-sample.csv`.
- The FEN and UCI move sequence are retained as puzzle data; the trainer implementation in `royal-enhancements.js` is original to ROYAL CHESS.
- Source project: https://github.com/refaustria/daisychess
- Lichess database: https://database.lichess.org/#puzzles

The first move in each stored Lichess line is the opponent's setup move; the following move is the player's solution. The trainer filters the expanded collection by popularity, play count, rating and multi-move length, and replays each loaded line with chess.js before presenting it. The included CI workflow also replays every move in the local starter bundle.
