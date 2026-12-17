# Historical Grandmaster Policy Training

## Product objective

Train a compact move-preference policy from each grandmaster's own recorded games, then use it to rank **only legal candidate moves supplied by Stockfish 19**. Competitive strength takes priority over stylistic imitation.

The learned policy is not allowed to invent a move, override a forced mate, or select a move outside the engine candidate set. The default reranking window is conservative (35 centipawns); style influence is independently adjustable and defaults to 0.25. These are initial engineering guardrails, not calibrated strengths. They must be validated by match testing before release.

## Current implementation status

- [x] Profile manifest and target objective defined.
- [x] PGN ingestion / legal replay / per-player move extraction pipeline.
- [x] Dataset provenance and SHA-256 manifest generation.
- [ ] Curated, license-checked historical PGN corpus for Bobby Fischer.
- [ ] Position evaluation labels from Stockfish 19 at fixed settings.
- [ ] Train/validation/test split grouped by whole game (never split positions from one game across sets).
- [ ] Train and calibrate a compact policy model.
- [ ] Export and benchmark offline inference on Android.
- [ ] A/B tests against plain Stockfish 19 and current heuristic personality layer.

No historical model weights are shipped yet. The current in-game personality selector remains heuristic until a trained model passes the evaluation gates below.

## Data layout

Put PGN files in `training/data/incoming/fischer/`. Do not commit raw game collections unless their source license explicitly permits redistribution. Keep source URLs, license, retrieval date, attribution and a SHA-256 checksum in `training/data/sources.json`.

Run:

```bash
node scripts/prepare-legend-training-data.mjs --profile fischer --input training/data/incoming/fischer --output training/data/processed/fischer.jsonl
```

The output is one JSON object per position, and includes the FEN before the move, the player's UCI move, side to move, ply, game metadata and source-file hash. Only positions where the named grandmaster was to move are included. Invalid PGNs and games without a move by the target player are reported and skipped.

## Training and evaluation protocol

1. Deduplicate exact game records and flag duplicate/near-duplicate games.
2. Keep all positions from a game in the same split. Prefer chronological holdout where dates are reliable.
3. Analyse every position with the pinned Stockfish 19 build, fixed node/time budget and consistent options. Record best move, score, principal variation and tactical status.
4. Train a policy to predict the historical move, with a strength-aware objective. Avoid teaching blunders as preferences: down-weight moves that are materially inferior to the engine's best move, while retaining historically characteristic sound alternatives.
5. At run time, request MultiPV candidates from Stockfish. Score each candidate with the policy, but reject candidates outside the configured centipawn window. Always preserve forced wins/mates and only-legal-move situations.
6. Measure top-1/top-k historical move agreement, average centipawn loss, blunder rate, win/draw/loss against fixed-strength opponents, and latency / memory on the target Android tablet.
7. Compare against (a) plain Stockfish 19 and (b) the current heuristic personality. Release only if strength loss stays within the agreed budget and the style signal is measurable on held-out games.

## Data rights and integrity

Use public game scores only from sources whose terms permit the intended use. A game score may be factual data, but database compilation, annotations, commentary, and site terms can have separate rights. Do not scrape or redistribute paid databases or annotated books. Store provenance for every source and retain original source attribution.

## Pilot acceptance gates

- At least 1,000 verified Fischer games or a documented smaller corpus with a clear coverage limitation.
- No malformed or illegal move sequences in accepted games.
- Game-level train/validation/test separation.
- Held-out style metrics reported separately from engine strength.
- No more than 35 cp median loss against the engine's selected move in the candidate reranking stage; this is a preliminary threshold to be calibrated.
- Zero illegal moves and no forced-mate overrides in automated tests.
- Android offline benchmark completed before enabling the model by default.
