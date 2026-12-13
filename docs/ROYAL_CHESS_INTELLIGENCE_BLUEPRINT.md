# ROYAL CHESS INTELLIGENCE BLUEPRINT
## Product, learning, coaching, player profile, and connectivity architecture

Status: approved product direction; architecture specification committed before runtime implementation.
Product promise: a Persian-first chess companion that teaches, analyzes, remembers demonstrated learning evidence, and recommends the next useful step.

## 1. Product principles

1. **Learning over feature count.** Every feature must improve playing, understanding, practice, or measurable progress.
2. **Offline-first, not offline-at-all-costs.** Core play, lessons, puzzles, local Stockfish analysis, coaching rules, profile, history, and progress must work without a network after installation. Use the network when it materially improves a feature, such as optional cloud language generation, backup/sync, online play, tournaments, or fresh licensed content. Never silently replace a genuinely better online capability with a knowingly inferior offline imitation.
3. **Honest capability labels.** Distinguish deterministic feedback, engine-grounded coaching, and optional generative conversation. Do not call static text an AI coach. Do not show aspirational puzzle counts as existing content.
4. **One chess truth.** Reuse the app's existing chess.js rules and shared Stockfish worker/controller. Do not create a second rules implementation or competing engine worker.
5. **Evidence before claims.** Mastery, ratings, badges, and recommendations must be traceable to real attempts, games, positions, and validated engine output.
6. **Persian-first and accessible.** Natural Persian, correct RTL, readable board-side feedback, touch-first layouts, accessible labels, reduced-motion support, and a consistent emerald/antique-gold visual language.
7. **Private by default.** Player history and skill evidence remain on the device unless the player explicitly enables backup, sync, or sharing.

## 2. Three integrated product pillars

### 2.1 Tactical Academy

The academy is a structured school, not a pile of disconnected puzzles.

**Curriculum**
- Foundations: rules, check/mate/stalemate, piece activity, king safety, development, center, castling, basic plans.
- Core tactics: fork, pin, skewer, discovered attack/check, double check, deflection, decoy, attraction, clearance, removing the defender, overload, interference, back-rank patterns, mating nets.
- Advanced calculation: candidate moves, forcing-move order, quiet moves, zwischenzug, defensive resources, calculation trees, tactical-to-positional transitions.
- Strategy: pawn structures, open files, weak squares, good/bad pieces, space, prophylaxis, exchanges, plans and maneuvering.
- Endgames: king and pawn, opposition, passed pawns, rook endings, minor-piece endings, conversion technique.
- Legend: true multi-motif combinations, sound sacrifices, long forcing lines, quiet intermediate moves, defensive counter-combinations, and practical positions where the first move is not obvious.

**Lesson contract**
Each lesson contains: stable ID and version; Persian title and objective; prerequisite skills; concise explanation; one or more demonstrated positions; FEN and side to move; complete legal move/variation tree; primary and secondary motifs; source and license/provenance; reviewed Persian annotations; difficulty rationale; hint ladder; transfer exercise; and explicit accepted-alternative policy.

**Practice modes**
1. Guided lesson: demonstrate the concept with arrows/highlights and narrated move sequence.
2. Direct drill: learner knows the motif and solves the position.
3. Mixed recognition: motif is not disclosed.
4. Defensive drill: find the saving move, counterattack, perpetual, fortress, or simplification.
5. Calculation workspace: write/select candidate moves, calculate opponent replies, and compare branches.
6. Transfer drill: same idea in a different position.
7. Review: revisit missed and due concepts without revealing the motif first.

**Hint ladder**
- Hint 1: strategic clue / what to inspect.
- Hint 2: relevant piece, line, target, or candidate set.
- Hint 3: move-specific clue.
- Then reveal and explain the verified line.
Every hint, wrong move, reset, and solution reveal is recorded. Resetting the board never erases attempt evidence.

**Legend gate**
Retain the existing evidence-based gate until fresh learner data justifies changing it. Keep per-pack denominators truthful. A clean solve requires independent completion without hints, mistakes, or solution reveal. A long forced line alone is not automatically a multi-motif combination. A Legend item must contain at least two genuinely distinct annotated tactical ideas or a clearly justified advanced calculation objective.

**Content quality**
- Start from the existing CC0/Lichess starter data and preserve attribution/provenance.
- Build a reviewed bank of at least 30 real multi-motif positions before advertising a 30+ Legend collection.
- Validate every FEN, setup move, main line, variation, and accepted alternative with chess.js.
- Validate tactical soundness and motif labels with the pinned Stockfish build plus human review. Legality alone does not prove a tactic is correct.
- Keep content separate from learner progress and version both schemas.
- Do not copy proprietary lesson text, assets, or puzzle collections.

### 2.2 Coach and analysis system

The coach has three distinct experiences, which may share the same verified analysis data:

- **Friendly Coach / مربی مهربان:** patient, beginner-friendly explanations and graduated hints.
- **Angry Robot / ربات خشمگین:** the playing opponent; its game strength and persona remain separate from coaching.
- **Grandmaster Review / استاد بزرگ:** deeper post-game analysis, candidate lines, critical moments, and strategic explanations.

These are product modes, not claims that Stockfish itself has natural-language understanding.

**Analysis pipeline**
1. Capture a stable game snapshot (FEN, move history, side to move, clock context if available).
2. Ask the existing shared Stockfish controller for bounded analysis. Interactive game searches have priority over background review.
3. Parse UCI score, mate score, depth, principal variation, best move, and MultiPV alternatives. Record engine build/version, depth/time, and relevant options.
4. Replay candidate and played moves through chess.js. Reject stale or illegal engine output.
5. Compare the played move with the best line using before/after position analysis; classify only when the evidence and threshold support it.
6. Generate a Persian explanation from verified position facts, legal variations, curated annotations, and explicit rules.
7. Store the analysis with the game and expose a replayable critical-moment timeline.

**Move labels**
Use a transparent scale such as brilliant, excellent, good, inaccuracy, mistake, and blunder only when the evaluation evidence supports it. Mate transitions, forced moves, tactical necessity, and game phase must be handled separately. Do not classify a move from a single centipawn threshold without checking position context. Show uncertainty when analysis is shallow or interrupted.

**Coach explanation template**
- What was the opponent threatening?
- What changed after the played move?
- Which king, piece, square, or pawn structure became vulnerable?
- What was the best candidate and the strongest reply?
- What is the tactical motif or strategic consequence?
- Why does the tempting alternative fail?
- What short lesson or drill can transfer this idea?

**Language safety**
The coach must never invent a threat, best move, tactical motif, variation, or reason. Separate objective engine facts from educational interpretation. If analysis is unavailable, shallow, or contradictory, say so plainly and offer a deeper analysis rather than bluffing.

**Recurring tendency detection**
Cluster verified mistakes across games (for example: missed forks, loose pieces, king exposure, premature pawn moves, time trouble, poor conversion). Every tendency stores sample count, examples, date range, confidence, and a counterexample check. Avoid diagnosing a stable weakness from one game.

**Optional generative coach**
A network-backed language model may be used for richer dialogue, but only with explicit user choice and clear disclosure. Send only the minimum position/analysis context needed; never upload the player's full history by default. The deterministic Persian coach remains available offline. Online text must be constrained to verified engine facts and must not override legal move or analysis data.

### 2.3 Player Profile and Progress

The profile is the player's private, evidence-based learning record.

**Separate dimensions**
- Competitive performance: results, opponent level, time control, rating estimate where justified.
- Learning knowledge: lesson and motif mastery evidence.
- Calculation/analysis: candidate-move quality, depth of correct calculation, and transfer performance.

Never merge puzzle dataset rating with player playing strength. Do not present an unofficial estimate as an official FIDE or online rating.

**Skill map**
Initial skills: board vision; hanging-piece safety; forks; pins; skewers; discovered attacks; forcing moves; king safety; attack; defence; calculation; opening principles; pawn structure/strategy; endgame technique; time management; conversion and consistency. The skill taxonomy can evolve with the curriculum.

Each skill record stores:
- skill ID and taxonomy version;
- evidence events and source (lesson, drill, game review);
- attempts, first-try successes, later successes, errors, hints, reveals, transfer successes;
- recency and review due date;
- estimate, confidence/sample size, and trend;
- linked games, positions, and lessons.

**Scoring**
Use explainable, bounded estimates with confidence. Do not assign high confidence from sparse data. Keep evidence categories separate; hints and reveals never count as independent mastery. A skill is mastered only after repeated independent success on fresh positions plus a later spaced review/transfer check. Puzzle rating is not player rating.

**Profile screens**
1. Overview: current focus, competitive summary, recent progress, and next recommended task.
2. Skill map: radar/skill cards with confidence and sample count.
3. Game history: results, time controls, replay, and analysis status.
4. Achievements: evidence-based medals and milestones.
5. Training plan: due reviews, weak skills, new content, and estimated time.
6. Privacy/data: export, backup/sync controls, and local-data reset with clear confirmation.

**Achievements**
Award badges for demonstrated capability, not merely logins, volume, or streaks. Examples: Fork Hunter, King Guardian, Endgame Specialist, Calculation Adept, Legend Candidate. Every badge definition must include a verifiable rule and be resistant to repeated farming of the same puzzle.

### 2.4 Adaptive learning loop

After a reviewed game or training session:
1. Extract verified events.
2. Update skill evidence and confidence.
3. Identify recurring errors only when sample size is adequate.
4. Select due reviews first, then sufficiently evidenced weak skills, then new material, then transfer positions.
5. Limit simultaneous focus to a small number of skills (initial target: no more than three).
6. Explain each recommendation in Persian with its evidence.
7. Re-test on fresh positions and update the schedule.

Use an FSRS-style scheduler for recall of positions, concepts, and opening/endgame lines where appropriate. Spaced repetition is a memory/retrieval scheduler, not a complete model of chess strength or strategic understanding. Schedule transfer tasks separately from exact-position recall.

## 3. Shared technical architecture

Keep the current web/PWA + Capacitor Android architecture and existing local chess.js + Stockfish worker. Implement modules behind stable interfaces:

- GameRepository: canonical game records, PGN/FEN, time control, result, timestamps.
- EngineClient: one shared worker, UCI lifecycle, request IDs, cancellation, priority queue, stale-result rejection.
- AnalysisRepository: engine version/options, analysis snapshots, PVs, score perspective, depth/time, classifications.
- AcademyRepository: versioned lesson/puzzle content, source/licensing metadata, variations, annotations.
- AttemptRepository: immutable attempt events (start, move, error, hint, reveal, reset, completion).
- SkillLedger: evidence aggregation, estimates, confidence, review schedule.
- CoachPresenter: deterministic Persian explanation templates grounded in verified facts.
- RecommendationService: due reviews, weak-skill priorities, transfer and new content.
- PlayerProfileRepository: overview, achievements, preferences, export/import.
- SyncAdapter (optional): encrypted/authorized remote backup and cross-device sync; local repositories remain authoritative while offline.

Do not create a parallel engine or second chess rules engine. Academy, post-game review, and live play must use the same validated chess rules and a single engine client with scheduling.

**Suggested local data entities**
- Game(id, startedAt, endedAt, result, timeControl, pgn, source, engineVersion?)
- GameMove(gameId, ply, san, uci, fenBefore, fenAfter, clockMs?)
- AnalysisSnapshot(id, gameId, ply, fen, engineVersion, depth, timeMs, score, scorePerspective, mate, pv, createdAt)
- Lesson(id, version, titleFa, objectiveFa, prerequisites, contentRef, source, license)
- Position(id, fen, sideToMove, setupLine, solutionTree, motifs, difficulty, source, license, reviewStatus)
- Attempt(id, contentId, startedAt, finishedAt, hintsUsed, errors, revealUsed, elapsedMs, outcome)
- AttemptEvent(id, attemptId, eventType, ply, payload, occurredAt) (append-only evidence)
- SkillEvidence(id, skillId, sourceType, sourceId, outcome, weight, occurredAt)
- SkillState(skillId, estimate, confidence, evidenceCount, lastEvidenceAt, dueAt, taxonomyVersion)
- Recommendation(id, skillId, contentId, reasonFa, priority, dueAt, status)
- Achievement(id, definitionVersion, awardedAt, evidenceRefs)
- SyncState(deviceId, lastSyncedAt, schemaVersion) (only when sync is enabled)

Prefer a migration-safe local store. The exact persistence technology must follow the existing app constraints after inspecting current storage; do not introduce a new database dependency without a measured need. Migrations must be versioned, reversible where practical, and tested against existing progress.

## 4. Connectivity policy: use the network when it genuinely improves quality

| Capability | Default | Network behavior |
|---|---|---|
| Play vs local AI | Offline | No network required after bundled engine installation |
| Bluetooth duel | Offline/local | Bluetooth permission and nearby device connection only |
| Academy lessons and installed puzzles | Offline | New curated packs may be downloaded optionally |
| Stockfish analysis | Offline | Local worker/WASM; no cloud dependency |
| Persian rule-based coach | Offline | Uses verified local analysis |
| Rich open-ended AI conversation | Optional online | Use a reputable model only with explicit opt-in; offline coach remains |
| Player profile and progress | Local-first | Optional encrypted backup/sync |
| Game history and replay | Offline | Sync optional |
| Online play and tournaments | Online | Server connection is essential; reconnect and offline practice fallback |
| Leaderboards | Online | Clearly label last update and network status |
| License/source updates | Network during development/release | Bundle required runtime files and notices in shipped app |

Do not force cloud connectivity for chess calculation or local analysis when the bundled engine can do it. Conversely, do not pretend real-time multiplayer, remote sync, or high-quality open-ended cloud dialogue can be delivered fully offline. For those features, use a transparent online mode and preserve local play when disconnected.

Build-time network access to retrieve dependencies or optional content is distinct from runtime connectivity. Release builds must pin dependencies and include all required core runtime assets. The app must not make a hidden runtime CDN request for a feature advertised as offline.

## 5. Privacy, reliability, and performance

- Local player data is private by default.
- Cloud services receive no history unless the player explicitly enables the relevant feature.
- Provide export/import and a clear local backup/restore flow.
- Never store API keys in the app binary. Any cloud AI integration must use a secure backend and abuse/cost controls.
- Avoid blocking the UI during analysis; show progress and allow cancellation.
- Interactive play takes priority over background analysis.
- Bound engine time/depth and memory based on device capability.
- Support reduced motion and preserve touch targets.
- Handle app pause/resume, process death, low storage, corrupt progress, and engine startup failure.
- If an optional online service fails, show a clear offline fallback without losing local progress.

## 6. Delivery plan and exit criteria

### Phase A — Architecture and regression baseline
- Preserve the existing working app, Bluetooth, music/settings, piece themes, Stockfish, and Academy entry points.
- Audit current persistence and worker ownership before coding.
- Add a documented data contract and regression tests.
- Exit: existing test suite passes; no duplicate engine or data store is introduced.

### Phase B — Academy quality and Legend content
- Audit every existing puzzle and lesson.
- Add the reviewed 30+ multi-motif Legend set with provenance and Persian annotations.
- Add variation tree, candidate-move workspace, hint ladder, transfer positions, and defensive drills.
- Exit: all branches legal; motifs and explanations reviewed; no fake counts; Android offline bundle includes all academy assets.

### Phase C — Shared analysis and Coach v1
- Expose the existing Stockfish worker through a stable shared EngineClient.
- Add request priority, cancellation, analysis snapshots, and stale-result checks.
- Add engine-grounded move classifications and deterministic Persian commentary.
- Exit: known-position tests match expected legal PVs; coach statements cite verified board facts; live play remains responsive.

### Phase D — Player profile and skill ledger
- Add versioned local records and migration from existing academy progress.
- Track attempts and game-derived skill evidence separately.
- Add profile, skill map, history, confidence/sample count, and evidence-based achievements.
- Exit: persistence survives app restart/update; migration tests preserve old progress without falsely upgrading mastery.

### Phase E — Adaptive learning
- Add explainable recommendation selection and due-review scheduling.
- Connect recurring game mistakes to fresh academy drills.
- Add transfer checks and mastery confidence.
- Exit: every recommendation has a Persian reason and evidence reference; no single game or repeated same puzzle grants mastery.

### Phase F — Optional online capabilities
- Evaluate secure sync/backup, cloud conversation, online play, and tournaments independently.
- Add only when privacy, backend, reliability, and operating costs are acceptable.
- Exit: explicit consent, secure transport, server-side secrets, reconnect behavior, data export, and useful offline fallback.

### Phase G — Release hardening
- Run all repository CI, web build, Android build, engine tests, academy tests, profile migration tests, and offline asset checks.
- Test on actual Android hardware with network disabled and enabled.
- Test low-memory behavior, interruption/resume, and long sessions.
- Exit: successful CI and actual device validation. Never claim device-tested based only on GitHub Actions.

## 7. Definition of done

The three pillars are complete only when:
- Academy content is broad, accurate, validated, and genuinely teaches transfer.
- Coach explanations are grounded in verified analysis and readable Persian.
- Player profile reflects evidence with confidence and privacy controls.
- A game can create a meaningful lesson recommendation and a later review can demonstrate improvement.
- Core features work offline after installation, while genuinely network-dependent features use transparent online flows.
- Existing app capabilities pass regression tests and the Android app passes real-device testing.

## 8. Current implementation boundary (do not overstate)

The repository contains an integrated full-screen Academy module, a Legend gateway with evidence-based prerequisites, a CC0 foundation set, a shared Stockfish Web Worker, and automated build/test workflows. The Academy records append-only attempt events (start, correct/wrong move, hint, reveal, completion, reset); the profile aggregates these events by explicit puzzle themes, separates independent solves from assisted attempts, and withholds weakness recommendations until at least three completed examples exist for a skill. Complete engine reviews are stored locally with the human player's color, best move, evaluation change, principal variation in SAN, and a concise Persian note grounded in the local engine result; the same verified line is shown in the move-review panel. The Legend release build now generates 50 unique-source, multi-motif candidates from 129 eligible rows in a revision-pinned CC0 Lichess-derived benchmark; every FEN, setup move, and complete solution line is validated with chess.js, and the generated file is precached for offline use. These are source-tagged candidates, not yet individually Stockfish-audited or human-annotated combinations. The full engine-grounded Persian coaching explanation layer, variation-tree workspace, engine/human review of Legend combinations, cross-game skill inference, spaced review, and optional online sync remain future implementation work until their code and tests exist.
