# Academy Feature Synthesis

Date: 2026-12-11

## Decision

Build one original, Persian-first TACTICAL ACADEMY inside ROYAL CHESS. Select proven learning patterns from the reviewed chess projects, but do not transplant their code, lesson text, puzzle collections, assets, or branding. This is a product/architecture decision, not an implementation claim.

The academy replaces the old repetitive quiz/puzzle section. It is not a second training app embedded beside it.

## Best contribution selected from each project

| Reference | Best contribution to adopt | ROYAL CHESS adaptation |
|---|---|---|
| Torre | Data-driven interactive lessons; board demonstrations; branching opponent replies; graduated hint ladder; lesson recap; replay of missed steps | Versioned JSON lesson schema with explain, play, choose, replay, and drill; validate every FEN and move line; accept all objectively sound legal alternatives |
| Mainline | Evidence-aware adaptive training; skill estimates with uncertainty/sample size; FSRS review scheduling; explainable adaptation decisions | A local skill ledger and transparent recommendation reasons; use FSRS for recall/review items, not as a claim to model all chess skill |
| Open Chess (jupiutrera) | Offline-first Android/browser architecture; full game review; tactical explanations; retrying real mistakes; broad training coverage | Reuse the existing ROYAL CHESS chess.js + Stockfish worker; add mistake-to-lesson links and offline persistence without introducing a second engine |
| OpenChess (caydenchapple) | A lightweight deterministic coach; converts repeated mistakes into personal lessons and drills; daily practice selected around an attainable challenge level | Rule-based Persian coach grounded only in verified game/engine facts; every explanation links to a position, move, or measurable pattern |
| KnightSchool | Importable annotated studies; mixed drill pools; clear queue priority; weekly plan that adapts to incomplete work | Optional PGN/Lichess study import later; failed and overdue work outranks recently mastered material; flexible weekly plan, not a rigid obligation |
| Chess Coach | Cross-game leak analytics; recurring tendency clusters; foresight-style explanations; background analysis that yields to interactive engine requests | Profile recurring weaknesses across games; explain the opponent's threat and the user's defensive plan; background analysis must never starve live play |
| Lucas Chess | Breadth and depth of structured training modes: calculation, tactics, openings, endgames, and game databases | Use as a curriculum coverage checklist so the academy does not become tactics-only; do not copy its content or desktop architecture |
| ChessTempo | Rated tactical exercises and specialised endgame/opening training with review history | Use calibrated exercise difficulty and separate tactical, endgame, and opening progress; avoid treating puzzle rating as the player's full chess strength |
| Lichess Studies | Multi-chapter annotated positions, variations, arrows, comments, and replay | Adopt a chapter-based study viewer and variation navigation for curated master games and user-imported PGNs |
| Chessable | MoveTrainer-style active recall of prepared lines with spaced repetition | Apply recall-based rehearsal to openings and endgame theoretical lines, not to every kind of strategic skill |
| Listudy | Simple spaced-repetition workflows for opening lines and study material | Offer a lightweight repertoire/line review queue with due dates and mistake priority, integrated into the same academy profile |

## Product experience

1. Learn: introduce one concept in Persian with a real position, arrows/highlights, concise explanation, and a move-by-move demonstration.
2. Check understanding: ask the learner to identify the key idea or candidate move.
3. Play: let the learner make the move on the board. Validate legality and evaluate alternatives with the existing engine.
4. Explain feedback: explain why the move works or fails, show the opponent's strongest reply, and identify the tactical/strategic consequence.
5. Remediate: use a gentle hint ladder. After repeated errors, offer a simpler example and re-teach the concept rather than merely revealing the answer.
6. Transfer: give a fresh position that tests the same idea in a different arrangement.
7. Review: schedule the concept or missed position for later retrieval practice.
8. Connect to real games: turn verified recurring mistakes into a recommended lesson and a short drill.
9. Reflect: show what improved, what remains uncertain, and why the next task was selected.

## Adaptation rules

- Track distinct skills, not only a single global rating: board vision, hanging-piece safety, forks, pins, skewers, discovered attacks, forcing moves, king safety, calculation, defence, opening plans, and endgames.
- Each skill estimate records evidence count, confidence/uncertainty, recency, and source (lesson, drill, reviewed game).
- Do not award mastery from one correct answer. Require repeated independent success, including transfer to a fresh position.
- A hint, reveal, or repeated attempt is recorded separately from a first-try solve.
- Select a mix of due reviews, weak skills, and new material. Keep active focus to at most three skills at once.
- Aim for a challenging but sustainable success band (initial working target around 70–85%); tune from observed user outcomes and do not present this as a chess-specific scientific law.
- FSRS-style scheduling applies to remembering positions, concepts, and lines. It must not be treated as a complete model of strategic playing strength.
- Explain recommendations in plain language: “This lesson is next because your last three games contained two missed knight forks.”

## Coach and game-review rules

- Use the engine's verified principal variation, score, legal moves, and position facts as the source of truth.
- Never invent a threat, tactical motif, best move, or explanation unsupported by the position.
- Separate objective engine evaluation from human-friendly coaching language.
- Group recurring errors into meaningful tendency clusters, with counts and examples.
- Phrase feedback constructively and prospectively: what the opponent threatens, what is at risk, and what plan can address it.
- Any warning-before-a-blunder feature must be based on a real position scan and must not interrupt or mislead during play.
- Background analysis is lower priority than live moves and must yield to interactive engine requests.

## Architecture constraints

- Keep the existing chess.js rules layer and Stockfish worker as the single source of chess legality and engine analysis.
- Do not create a parallel engine or duplicate board state.
- Keep lessons and curriculum data separate from player progress.
- Use a versioned, validated content schema. Invalid FENs, illegal moves, missing step fields, and broken branches fail automated checks.
- Persist progress locally and offline-first, following ROYAL CHESS's current storage conventions. Cloud sync is a separate future decision.
- Keep analytics and adaptation deterministic and testable without launching Stockfish; isolate engine calls behind the existing adapter.
- Design for Android touch first, with desktop support and low-memory devices in mind.

## Suggested delivery order

### Phase 0 — foundation
- Inspect and document the current Stockfish worker API and game-history format.
- Define lesson schema, skill taxonomy, event format, and validation tests.
- Define compatibility and migration behavior for existing local progress.

### Phase 1 — prove the lesson engine
- Implement one complete knight-fork lesson with teaching, playable board, hints, branches, remediation, transfer drill, recap, and persistence.
- Implement a second pin lesson using the same player to prove the schema is reusable.
- Test legal alternatives, wrong moves, retry, reload, offline mode, and Android touch.

### Phase 2 — personal training
- Add skill evidence ledger and due-review queue.
- Generate a daily/weekly plan from review due dates, skill uncertainty, and real-game mistakes.
- Add a transparent explanation for every recommendation.

### Phase 3 — game-to-learning loop
- Convert verified mistakes from reviewed games into personal drills.
- Detect recurring tendencies across multiple games.
- Link each tendency to a lesson, fresh transfer positions, and later review.

### Phase 4 — polish and expansion
- Add curated studies, opening/endgame pathways, optional narration, accessibility, and progress visualizations.
- Expand the curriculum only after content validation and learner testing.

## Licensing and reuse boundary

The reviewed repositories declare these licenses on their current default branches:
- Torre: GPL-3.0
- Mainline: AGPL-3.0
- Open Chess (jupiutrera): GPL-3.0
- OpenChess (caydenchapple): GPL-3.0
- KnightSchool: MIT
- Chess Coach: MIT

For this project, the safe default is to adopt general product ideas and independently implement them. Do not copy GPL/AGPL code or lesson/puzzle content into ROYAL CHESS unless the project deliberately accepts the corresponding obligations after a license review. MIT code is not automatically copied either: any later reuse needs a specific file-level review, preservation of notices, dependency review, and compatibility approval. Third-party puzzle databases, opening data, sound, fonts, and images require their own provenance and license checks.

## Explicit non-goals

- Do not ship a huge undifferentiated puzzle dump as a substitute for teaching.
- Do not reward volume or streaks at the expense of learning quality.
- Do not claim a precise rating gain or mastery from limited evidence.
- Do not require cloud accounts, paid subscriptions, ads, or external AI APIs for core academy functionality.
- Do not add a second Stockfish instance or block live games with background training analysis.

## Approval and implementation status

The product direction in this document is approved as the ongoing ROYAL CHESS academy direction: combine the strongest learning capabilities from the reviewed references into one original, Persian-first Tactical Academy, replacing the former repetitive multiple-choice quiz flow.

Phase 1 implementation has begun in the repository:
- Replaced the old 100-stage repeated-question UI with an interactive lesson map and lesson player.
- Added two original Persian lessons: knight fork and absolute pin.
- Each lesson includes a concept explanation, interactive board exercise, hint, feedback, and a fresh transfer position.
- Progress records attempts, hint use, skill evidence, completion, and a suggested review date locally.
- Reuses the existing chess.js rules library; no second Stockfish worker has been added. Live engine-backed coaching remains a later integration task because the current Stockfish worker is private to the game controller.
- Added curriculum validation to CI and included lesson content in the offline web/Android bundle.

This is the first functional foundation, not the finished academy. Adaptive scheduling, broader curriculum, real-game mistake-to-lesson recommendations, and deeper engine-backed explanations remain planned work.


## Phase 1.1 — comprehension check and remediation

A learner-facing comprehension checkpoint now sits between concept presentation and the board exercise:
- The learner can confirm understanding or explicitly ask for another explanation.
- Choosing “not yet” reveals an independently authored, simpler explanation for the same board position; it does not penalize the learner.
- The learner then confirms readiness before entering the exercise.
- This is a lightweight pedagogical checkpoint, not a claim of verified mastery. Mastery still requires repeated independent evidence across later reviews and positions.
- Existing chess legality, progress storage, and offline lesson loading remain unchanged.
