# Hall of Fame — Historical Play & Learning-by-Imitation

Status: product/engineering specification; implementation is not yet complete.

## Scope
Provide all nine human Hall of Fame profiles with three distinct experiences:
1. **Play the master** — the selected champion acts as the opponent using a style model derived from verified historical games.
2. **Replay a historical game** — select a documented game, replay it move-by-move, pause/step/rewind, switch sides where appropriate, and optionally play the master's side.
3. **Learn by imitation** — at selected decision points, the user chooses a move; the app compares it with the master's actual move, explains the position, and optionally compares both against Stockfish analysis.

The Angry Robot is not a historical human champion and is excluded from this feature.

## Initial roster
| ID | Player | Intended style dimensions |
|---|---|---|
| fischer | Bobby Fischer | opening preparation, precision, active piece play, endgame technique |
| kasparov | Garry Kasparov | initiative, dynamic pressure, tactical attack, preparation |
| tal | Mikhail Tal | complications, initiative, speculative sacrifices, king attacks |
| karpov | Anatoly Karpov | prophylaxis, restriction, positional pressure, conversion |
| capablanca | José Raúl Capablanca | coordination, simplification, technique, endgames |
| alekhine | Alexander Alekhine | combinations, piece activity, multi-move calculation |
| anand | Viswanathan Anand | rapid calculation, opening flexibility, dynamic transitions |
| carlsen | Magnus Carlsen | practical pressure, endgame technique, sustained decision quality |
| polgar | Judit Polgár | initiative, direct attacks, tactical play |

Style descriptions are design hypotheses, not claims that a player always used one style. They must be validated against game samples and remain adjustable.

## Data pipeline
- Store source PGNs as separate, versioned data assets; never silently scrape or depend on a live network at runtime.
- Normalize tags, player names, event/date/round, result, ECO/opening, and move sequence.
- Validate every PGN by parsing it through the bundled chess rules library; reject illegal or malformed games and report counts.
- Keep source URL, retrieval date, attribution, licence/permission, checksum, and transformation notes in a per-dataset manifest.
- Do not redistribute a PGN collection in the offline installer until its redistribution terms are verified. A free download page is not itself a redistribution licence.
- Prefer explicitly licensed/public-domain game records or written permission. If permission is not available, provide an optional user-import workflow for PGN files and do not bundle the restricted corpus.
- Select a curated set of historically significant games per player as well as a broader corpus when licensing permits. Curated game metadata must identify opponent, event, date, and source.

## Imitation opponent design
This is not blind move replay and must not be marketed as a perfect recreation of a deceased player's mind.
- Build a local opening/position index from validated historical PGNs.
- At each turn, find historical positions with legal move candidates, using exact position keys first and carefully bounded structural similarity second.
- Score candidate moves using historical frequency/recency, player colour, phase of game, opening repertoire, recurring tactical/positional motifs, and the player's validated style profile.
- Use the local Stockfish 19 worker to reject blunders and evaluate candidate continuations. A configurable "historical authenticity ↔ playing strength" slider can trade strict imitation for stronger practical play.
- If there is no relevant historical evidence, use Stockfish with the selected style weights and clearly indicate that the move is style-inspired rather than directly found in the archive.
- Do not label ordinary Stockfish moves as historical imitation.
- Record provenance for each move: exact historical match, similar historical position, or style-weighted engine choice.

## Learning and replay UX
For each champion detail page add:
- **Play the master** (new game; choose user's colour and imitation strength).
- **Historical games** (search/filter by year, event, opponent, opening, result).
- **Learn by imitation** (guided decision points and comparison).
- **Replay a classic** (move list, board navigation, annotations when available).

During guided play show:
- historical move and the player's chosen move;
- whether the choice matches the master's game;
- engine evaluation before/after, with no misleading certainty;
- a short explanation based on the actual position and available annotations;
- a "continue as the master" option.

All experiences must work offline after their data assets have been legitimately included or imported. Keep the existing standard game mode and the Angry Robot unchanged.

## Data-source candidate
PGN Mentor's player index lists PGN collections for Fischer, Kasparov, Tal, Karpov, Capablanca, Alekhine, Anand, Carlsen and Judit Polgár:
https://www.pgnmentor.com/files.html
The page describes downloads as free, but does not state a clear blanket redistribution licence for all player PGNs. Treat it as a research/download candidate only until terms or permission are confirmed.

## Acceptance criteria
- Every one of the nine profiles has the three experiences above.
- Each replay is a legal, verifiable historical game with complete source metadata.
- Every imitation move reports its evidence class; no fabricated historic provenance.
- Exact historical-position hits reproduce the recorded move when "strict historical" mode is selected.
- Style mode can choose a different legal move, but its decision is engine-checked and traceable to profile weights/candidate evidence.
- PGN import and all features work without internet.
- Existing regular play, Bluetooth play, analysis, Academy, and offline Stockfish continue to pass regression tests.
- Automated tests cover PGN parsing, position indexing, exact-match retrieval, fallback behaviour, move legality, and offline asset precaching.
