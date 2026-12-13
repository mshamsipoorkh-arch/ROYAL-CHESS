# LEGEND ACADEMY — Product and Engineering Blueprint

Status: foundation prototype implemented; full curriculum and coach remain future phases.

## Product promise

Legend Academy is the capstone of the ROYAL CHESS learning path. It must train calculation and decision-making, not reward guessing or puzzle volume. It is an earned progression, not a paywall and not a cosmetic badge.

The experience remains Persian-first, Android-touch-first, offline-first, ad-free, and usable without an account.

## Learning pathway

1. **Foundation / آکادمی پایه** — individual motifs: fork, pin, skewer, discovered attack, double check, deflection, attraction, clearance, back-rank patterns, mating nets.
2. **Advanced / آکادمی پیشرفته** — mixed motifs, candidate-move selection, forcing-move order, defensive resources, calculation trees, and tactical-to-positional transitions.
3. **Legend / آکادمی لجند** — long forcing lines, multi-motif combinations, sound sacrifices, quiet intermediate moves, defensive counter-combinations, and practical positions where the first move is not obvious.

Do not expose a large locked catalog with fake lesson counts. Show the Legend gateway early, but unlock it only from evidence.

## Current qualification rule

The current prototype uses the three tactical foundation packs already present in the standalone academy: fork, pin, and skewer. A learner qualifies after independently solving at least 80% of the currently available positions in **each** of those packs, without a hint and without an incorrect move.

- The denominator is the real validated number of positions in the installed data. Never display the aspirational target as if those puzzles already exist.
- A correct line may contain several learner moves; it still counts as a clean solve if no mistake or hint occurred.
- Resetting a board must not erase a mistake or hint already used in that attempt.
- A solution reveal never counts as independent mastery.
- Old v1 completion data is retained for ordinary progress, but it is not silently upgraded into clean mastery evidence.

This is a transparent entry gate, not a claim of official chess rating or tournament strength. The threshold can be tuned after learner testing.

## Legend challenge prototype

The first playable Legend trial is selected from existing offline, CC0 Lichess positions that meet both conditions:
- puzzle rating at least 1900;
- solution line at least five plies long.

The present curated starter sample supplies seven positions meeting this filter. Every FEN, forced setup move, and complete solution line is checked by the automated legality test. The UI must show the real count and must never invent missing challenges.

These are multi-ply calculation trials, not yet a complete hand-authored library of multi-motif combinations. A later content phase must curate and annotate true chained combinations before describing the entire Legend curriculum as complete.

## Target Legend curriculum

Each chapter should have a progression from guided discovery to independent calculation:

- **Combination chains:** deflection → clearance → fork; decoy → discovered attack; pin → overload → decisive entry.
- **Sacrifice and compensation:** exchange sacrifice, queen sacrifice, clearance sacrifice, and king-hunt decisions, each with a verified objective continuation.
- **Quiet moves and zwischenzug:** intermediate checks, zwischenzug, prophylaxis, and moves that preserve multiple threats.
- **Defensive calculation:** find the only saving move, counterattack, perpetual check, fortress resource, or forced simplification.
- **Mating nets:** mating patterns, restricted king escapes, mating attacks with accurate defensive replies.
- **Practical master positions:** curated positions from licensed/public-domain or CC0 sources with attribution and source links.

Do not label a puzzle a “combination chain” unless its annotated solution genuinely contains at least two distinct tactical ideas. The chapter's motif labels must be reviewed against the actual position and line.

## Challenge design

Every future authored Legend challenge should include:
- stable ID, source, license/provenance, FEN, side to move, and forced setup move where applicable;
- full legal main line with alternating opponent replies;
- one-sentence objective, primary and secondary motifs, and difficulty rationale;
- a concise Persian explanation of the critical move and why natural alternatives fail;
- at least one transfer position testing the same idea in a different setting;
- optional hint ladder: strategic clue → candidate piece/square → move-specific clue;
- explicit acceptance policy for objectively sound alternative moves, verified with the chess rules and engine before shipping.

A multi-stage challenge is not just a long forced line. It should make the learner identify the plan, calculate candidate moves, anticipate the strongest reply, and verify the resulting position.

## Coaching standard

The coach must never invent tactical facts. It may explain only what is supported by:
1. the validated position and legal move sequence;
2. verified engine principal variations and scores when the shared Stockfish integration is available;
3. curated human-reviewed annotations.

Separate engine facts from coaching interpretation. Explain in natural Persian:
- what the opponent threatens;
- why the candidate move is forcing or quiet;
- what changes after the opponent's best reply;
- what tactical motif or strategic consequence completes the idea;
- why the most tempting alternative fails.

Do not call the existing static feedback an AI coach. The current prototype uses deterministic feedback and does not yet have engine-backed Persian commentary.

## Evidence and progression

Track separate evidence for each skill: first-try solve, solve after an error, hint use, solution reveal, time, and later independent review. Do not collapse these into one score.

A skill should be marked mastered only after repeated independent success on fresh positions and a later review. Puzzle rating is a property of the puzzle dataset, not the learner's playing rating.

A later adaptive plan should prioritize:
1. due review of previously missed motifs;
2. weak skills with sufficient evidence;
3. new material at a sustainable challenge level;
4. transfer positions that test whether the learner can recognize the idea in a new arrangement.

Every recommendation must have a plain-language reason. Core training and progress storage must work offline.

## Visual direction

- Deep emerald surfaces, restrained antique gold, clear contrast, generous board area.
- Distinctive Legend insignia, but no noisy fantasy decoration that competes with the chessboard.
- Progress shown as skill evidence, not only XP, streaks, or medals.
- Mobile layout prioritizes a large touch board and readable Persian explanations.
- Reduced motion and accessible labels for controls.

## Engineering and quality gates

- Reuse the app's existing chess rules and Stockfish integration where possible; do not create a competing engine worker.
- Keep curriculum data separate from learner progress.
- Validate every FEN and every move in every branch automatically.
- Reject duplicate IDs, broken source metadata, missing motifs, invalid branches, and inconsistent puzzle counts.
- Add regression tests for qualification thresholds, reset/hint evidence, solution reveals, multi-move clean solves, and progress migration.
- Run the Android APK workflow after academy asset changes and verify that the offline bundle includes every page, stylesheet, rules library, and challenge file.
- Test on an actual Android device before declaring the feature release-ready.

## Delivery phases

### L0 — gateway and proof of progression (current prototype)
- Premium Legend gateway and visible prerequisites.
- Evidence-based 80% clean-solve gate for fork, pin, and skewer.
- Seven real multi-ply candidate positions from the current CC0 starter set.
- Offline progress persistence and automated legality checks.

### L1 — curated Legend content
- Build a reviewed bank of at least 30 true multi-motif combinations.
- Include short and long lines, sacrifices, quiet moves, defensive resources, and mating nets.
- Have each explanation and motif label reviewed against the board and full line.
- Expand tests to cover every authored branch and accepted alternative.

### L2 — calculation workspace
- Candidate-move notes, variation tree, move-by-move replay, and compare-with-best-line.
- Optional clock and blind calculation mode.
- No hint in exam mode; hints remain available in practice mode and affect evidence.

### L3 — engine-grounded Persian coach
- Connect through the existing shared Stockfish controller.
- Show evaluation and principal variation only when verified and available.
- Explain the key turning point in clear Persian; never fabricate reasons for a move.

### L4 — mastery and transfer
- Skill ledger with confidence and evidence count.
- Scheduled review of missed ideas and fresh transfer positions.
- Final Legend trials and a Hall of Legends profile record based on demonstrated skills.

## Current implementation boundary

Implemented in this branch:
- Legend gateway visual section;
- live prerequisite progress for the three current tactical packs;
- 80% clean-solve unlock logic, including multi-move lines;
- a first Legend trial built from the seven existing positions meeting the declared data filter;
- automated content checks and inclusion of standalone Academy changes in Android build validation.

Not implemented yet:
- a full 30+ authored multi-motif collection;
- a branching variation-tree workspace;
- engine-backed Persian coaching;
- adaptive skill confidence and spaced-repetition scheduling;
- final Legend examination and Hall of Legends award.

Do not describe those future capabilities as finished until their code, content, and tests exist.
