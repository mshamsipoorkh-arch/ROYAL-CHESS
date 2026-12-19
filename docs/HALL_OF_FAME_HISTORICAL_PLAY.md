# Historical Master Games — Data and Offline Import

The Hall of Fame historical-play module is implemented as an offline-first PGN importer, replay viewer, and imitation move provider.

## Current data status
No third-party PGN corpus is bundled by this repository. PGN Mentor lists free player collections for all nine Hall of Fame profiles, but the public download page does not itself grant a clear blanket right to redistribute those database files inside a commercial or public installer. Free download is not treated as redistribution permission.

PGN Mentor player collection counts shown on its files page (page updated July 2026):
- Bobby Fischer: 827
- Garry Kasparov: 2,128
- Mikhail Tal: 2,431
- Anatoly Karpov: 3,529
- José Raúl Capablanca: 597
- Alexander Alekhine: 1,661
- Viswanathan Anand: 4,204
- Magnus Carlsen: 6,615
- Judit Polgár: 1,825

Source and download index: https://www.pgnmentor.com/files.html

## How to populate the local archive
1. Open the Hall of Fame and select one of the nine human masters.
2. Open **بازی‌های تاریخی**.
3. Use the PGN Mentor collection index or another source whose terms permit your intended use.
4. Save the selected player's PGN file to the device.
5. Import the file in the Historical Games window.
6. The parsed PGN archive is stored locally in IndexedDB and remains available offline on that device.

Archives are stored separately per champion. Imported games are parsed with the bundled chess.js library; only games whose White or Black header identifies the selected master are indexed.

## Behaviour
- **Replay:** step through a verified imported game on a board, backwards and forwards, and inspect its move score.
- **Play by imitation:** on the opponent's turn, first search for an exact historical position; if none exists, search for a similar position with matching material and castling state, require at least 78% piece-placement overlap, and validate the candidate move as legal in the current position.
- **Fallback:** if the imported archive contains no sufficiently relevant legal move, the standard local Stockfish opponent continues. The UI does not claim that such a fallback move is historical.
- **Move feedback:** after a player's move, the app checks whether it matches the selected master's move in an exact archived position.

Similarity-based imitation is an approximation from recorded games, not a reconstruction of a player's private thought process. Style weights are explicit heuristics and should be tuned against curated game samples.

## Limitations
- The archive starts empty until the user imports PGN files. This is intentional until redistribution permissions for a bundled corpus are verified.
- Historical coverage depends on the imported PGN file's completeness and player-name tags.
- Exact matches are strongest evidence; similar-position moves are labeled separately; ordinary engine fallback is not attributed to the master.
