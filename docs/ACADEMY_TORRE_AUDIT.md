# ROYAL CHESS — Torre technical audit and Tactical Academy integration plan

Audit date: 2026-12-11

## Executive decision

Use **Torre as the primary product and learning-architecture reference**, not as a drop-in application or an unreviewed code import.

Torre is a substantial chess-learning system: lesson content is data-driven; lessons combine explanations, board demonstrations, user-played lines, quizzes, replayable drills and scored recaps; the wider system analyzes games with Stockfish, identifies recurring tactical motifs, tracks skill evidence, and schedules review drills.

However, Torre is not technically a plug-in for ROYAL CHESS. Torre is a Python 3.11+ application with a React 19 / Vite frontend and server API. ROYAL CHESS is a static/offline-first web app packaged with Capacitor for Android, using chess.js 0.10.3 and a locally bundled Stockfish 18.0.8 Lite single-threaded WebAssembly worker. Importing the complete Torre application would introduce a second runtime, server/API, frontend stack, storage model and release pipeline.

**Recommendation:** build a native ROYAL CHESS Tactical Academy inspired by the verified learning methods and product capabilities in Torre. Reuse only independently verified, license-compatible resources. Do not copy Torre source code or lesson content into ROYAL CHESS unless the project owner explicitly accepts the GPL-3.0 obligations or obtains separate written permission.

## 1. Torre repository verified

- Repository: https://github.com/jhd3197/Torre
- Product: https://torre.sh/
- Default branch inspected: main
- Repository license metadata: GPL-3.0; pyproject.toml specifies GPL-3.0-only.
- Repository is active; GitHub reported a push on 2026-12-11.
- Public product description reports 104 lessons, 8,000+ puzzles in 36 themes, 470+ bots, 26 famous games and Stockfish game review. These are Torre's published figures, not a claim that all material is suitable for direct import.

### Important Torre subsystems inspected

| Subsystem | Verified implementation | Value to ROYAL CHESS |
|---|---|---|
| Lesson content | JSON lesson files with validated FENs, step IDs, prerequisites, categories and levels | Strong data-driven lesson format |
| Lesson player | React lesson views for explain, card, play, choose, reel, guess and generated piece drills | Teachable, varied interactions instead of quiz-only content |
| Board teaching | FEN positions, square marks/arrows, legal move lines, opponent replies, hints and success explanations | Directly relevant to the requested interactive Persian lessons |
| Lesson review | Rule-based recap, scored steps, replay of missed/hinted/revealed material | Measures understanding rather than just completion |
| Game analysis | Stockfish-based per-move analysis, classifications and motif detection | Evidence from real games |
| Skill model | Shared skill vocabulary connecting game motifs, lessons, puzzles, drills and endgames | One consistent player-skill profile |
| Coach ledger | Weighted evidence, confidence, recency decay and trend per skill | Avoids judging mastery from one lucky answer |
| Adaptive focus | Up to three active skills, focus duration, graduation thresholds and evidence from fresh activity | Personalized learning path |
| Review drills | Mistakes from analyzed games become drills; FSRS scheduling; completed lesson play steps can join review | Long-term retention and remediation |

Relevant Torre source files reviewed:
- `torre/content/lessons/README.md`
- `torre/content/lessons/knight-fork.json`
- `torre/learning/lessons.py`
- `web/src/pages/LessonsPage/LessonView.tsx`
- `web/src/pages/LessonsPage/kinds.tsx`
- `web/src/lib/drills.ts`
- `torre/analysis/analyze.py`
- `torre/coaching/skills.py`
- `torre/coaching/coach_ledger.py`
- `torre/coaching/coach_focus.py`
- `torre/learning/drills.py`
- `torre/server/routes.py`

## 2. Legal and asset-provenance gate

### Torre source and content

Torre is marked GPL-3.0-only. Copying or adapting its code and distributing a combined derivative can trigger GPL obligations, including providing the corresponding source under GPL terms. GPL does not prohibit commercial distribution, but it is incompatible with a closed-source distribution of a covered derivative.

The repository-wide license and the lesson-content documentation were inspected. The JSON lessons are shipped as repository content; do not assume that lesson wording, narration, art or other content is separately licensed merely because it is JSON.

**Decision:** no Torre source code, lesson text, narration, mascot artwork, CSS or bundled assets are to be copied into ROYAL CHESS in this phase. If direct code reuse is later desired, stop for a separate license and distribution decision first.

### Third-party resources

Torre documents Lichess puzzle/opening data as CC0, Stockfish as GPL-3.0, and several art/piece/sound sets under their own distinct licenses. Each resource must be checked at its actual source and version. Do not treat the whole Torre repository license as the license of every bundled third-party asset.

ROYAL CHESS already bundles Stockfish 18.0.8 Lite and chess.js and has its own third-party notices and engine licensing documentation. The Academy must preserve and verify those obligations; adding Torre does not remove or simplify them.

## 3. ROYAL CHESS baseline verified

Repository: https://github.com/mshamsipoorkh-arch/ROYAL-CHESS

Current implementation facts:
- Static web app packaged through Capacitor for Android.
- `academy.js` currently contains a small set of 20 multiple-choice questions repeated across a 100-stage map.
- The current Academy lesson view asks a text question and displays answer buttons; it does not yet teach tactics on a playable chessboard.
- Progress is currently stored in localStorage under `royal.academy`.
- Home navigation already points to `openAcademy` and labels the section «آکادمی تاکتیک‌ها».
- Engine baseline is Stockfish 18.0.8 Lite, single-thread WASM, running in a Web Worker.
- Legal move/game state baseline is chess.js 0.10.3.
- The build script copies the Academy and engine into the offline web bundle.

### Compatibility conclusion

| Torre capability | Direct import into current app | Native implementation path |
|---|---|---|
| Python server/API | No, not without a second backend/runtime | Local browser modules and IndexedDB; optional server only if later justified |
| React lesson UI | No, not without replacing/embedding a second frontend stack | Implement lesson player in the existing app architecture |
| JSON lesson concept | Yes, as a format idea; do not copy copyrighted lesson files | Create a ROYAL CHESS lesson schema and validate it |
| Interactive chess board | Yes in concept | Use current chess.js board/rules layer |
| Stockfish analysis | Already have a compatible local engine baseline | Reuse existing worker through a safe Academy engine adapter |
| Skill ledger/adaptive focus | Not as drop-in Python modules | Implement a small JS domain model backed by local player evidence |
| FSRS review | Not as a Python dependency in the static app | Evaluate a JS implementation and its license, or implement a transparent review scheduler |
| Torre art/audio | Not cleared for reuse | Commission/create ROYAL CHESS-native assets and Persian narration |

## 4. Target Academy experience

The Academy is the primary learning product of ROYAL CHESS. It must not be a renamed puzzle list or a repeated multiple-choice quiz.

### A. Academy home — «باغ جاودانگان»

- A premium emerald-and-gold visual identity consistent with the main ROYAL CHESS home.
- A clear learning journey with chapters, gates, mastery status and prerequisites.
- Separate visual states for new, in-progress, mastered, needs-review and locked lessons.
- Progress shown by skill mastery, not just stage count or XP.
- Every lesson card communicates the skill, estimated duration, difficulty and learning objective.
- The Academy remains mobile-first and usable offline.

### B. TACTICAL ACADEMY lesson flow

1. **Observe:** show a real chess position on the interactive 2D board.
2. **Understand:** explain the idea in natural Persian, with arrows, highlights, animated moves and optional narration.
3. **Demonstrate:** play the teaching line move by move; explain why candidate moves work or fail.
4. **Teach-back:** ask «یاد گرفتی؟» with «بله» and «هنوز نه».
5. **Remediate:** if «هنوز نه», replay the concept more slowly, add a simpler example and expose the hidden threat/defender relationship.
6. **Apply:** if «بله», present a related two-move exercise. The opponent's reply is played automatically only when the line requires it.
7. **Evaluate:** accept all validated correct continuations, not just one hard-coded SAN string; explain errors using the actual board position.
8. **Reflect:** let the player replay the solution, retry and inspect the key idea.
9. **Retain:** schedule a later review based on whether the player solved independently, needed a hint or failed.

### C. Lesson step types

Create a versioned, validated JSON content format with at least:
- `explain`: FEN, Persian explanation, square marks, arrows, optional demo line.
- `play`: FEN, player side, goal, acceptable line/branches, opponent reply policy, hints, success/failure explanations.
- `choose`: concept check with optional board and explanation for every choice.
- `guess`: replay a real game and pause at a critical decision.
- `replay`: revisit a previous lesson's key line.
- `drill`: generated practice with a defined objective and validated solvability.

Every step needs a stable ID, skill ID, difficulty, prerequisite metadata and scoring rubric. All FENs and move sequences must be validated before release.

## 5. Adaptive learning model

Start with a transparent, deterministic model; do not depend on a cloud LLM for core correctness.

### Unified skill taxonomy

Initial skill families:
- Board vision and piece safety
- Forks, pins, skewers and discovered attacks
- Double attacks, deflection, decoy, interference and removing the defender
- Checks, mating nets and forced sequences
- Defensive resources and threat prevention
- Calculation and candidate-move selection
- Pawn structures and positional planning
- Basic and advanced endgames

Each skill connects four evidence sources:
1. Lesson performance
2. Academy exercises and hint usage
3. ROYAL CHESS game records and post-game analysis
4. Scheduled review results

A player's mastery must combine accuracy, independent success, hint dependence, response time, recency and sample confidence. Never declare mastery from one correct answer. Keep an explicit “not enough evidence” state.

### Adaptive focus

- Recommend at most three active skills at once to avoid overwhelming the learner.
- Keep a skill in focus long enough for meaningful practice.
- Promote a skill only after fresh, repeated independent successes.
- If the player repeatedly fails, return to a simpler explanation and prerequisite lesson.
- Generate practice positions from validated content and the player's own analyzed mistakes.
- Use spaced review; missed items return sooner, consistently solved items return later.
- Explain why each lesson is recommended.

## 6. Proposed implementation architecture

Keep ROYAL CHESS as the host application.

Suggested modules (names are proposals, not existing files):
- `academy/academy-app.js`: navigation and Academy screen lifecycle.
- `academy/lesson-player.js`: step state machine and lesson flow.
- `academy/board-adapter.js`: chess.js board operations and move validation.
- `academy/engine-adapter.js`: safe requests to the existing Stockfish worker; cancellation and time/depth budgets.
- `academy/content-loader.js`: versioned lesson JSON loading and schema validation.
- `academy/progress-store.js`: IndexedDB persistence, migration and export/backup.
- `academy/skill-ledger.js`: weighted evidence and mastery confidence.
- `academy/review-scheduler.js`: spaced review queue.
- `academy/recommendations.js`: deterministic next-best lesson selection.
- `academy/analytics.js`: privacy-respecting local metrics and diagnostics.
- `academy/content/fa/...`: original Persian lesson content, authored and validated for ROYAL CHESS.

Do not create a second chess rules engine. The Academy should call the same chess.js authority and the same Stockfish worker as the game. It must not launch simultaneous unbounded engine searches or block the UI thread.

Keep all player learning data local by default. Any future account/cloud sync must be an explicit, separately designed feature.

## 7. Delivery roadmap and quality gates

### Phase 0 — foundation
- Freeze this architecture and licensing decision.
- Inspect existing app event wiring, engine worker lifecycle, game history format and profile storage.
- Define JSON schema, skill taxonomy, progress model and migration strategy.
- Add automated validation for every lesson FEN, legal move and expected result.

### Phase 1 — lesson engine
- Replace the repeated multiple-choice experience with a real interactive board lesson player.
- Implement explain/play/choose/teach-back/remediation/retry/replay.
- Validate on Android touch, desktop mouse and offline mode.
- Preserve the existing 100-stage progression as the Academy journey, but make stages contain real learning objectives and content.

### Phase 2 — authored curriculum
- Write original Persian lessons from beginner to advanced.
- Start with safety and board vision, then forks, pins, skewers, discovered attacks, deflection, removal of defender, mating patterns and defensive resources.
- Include historical positions only after verifying their game score and teaching point.
- Have every line checked by chess.js and critical tactical claims checked with Stockfish plus human review.

### Phase 3 — skill evidence
- Record independent solve, hints, retries, time, wrong move class and lesson completion.
- Connect the Academy to ROYAL CHESS game analysis when reliable game records are available.
- Show a player-facing skill map with confidence and evidence.

### Phase 4 — adaptive coach and retention
- Add recommendations and review scheduling.
- Generate focused exercises from the player's recurring mistakes.
- Add a weekly learning report and explainable next steps.

### Phase 5 — premium experience
- Commission/create original board animations, diagrams, chapter art, sound and Persian narration.
- Add accessibility, reduced-motion support, readable Persian typography and responsive layouts.
- Add chapter milestones, skill medals and non-intrusive achievements.

### Release gates
A release is not “done” until:
- Every lesson's FEN is valid.
- Every authored line is legal and its goal is verified.
- Wrong moves, hints, retry and remediation work.
- Progress survives refresh, app restart and offline use.
- Android touch interactions are tested on a real device.
- No existing game, tournament, profile or home navigation regression is introduced.
- Performance is measured on low-memory Android devices.
- Third-party notices and data provenance are complete.

## 8. Immediate next engineering tasks

1. Inspect and document the current ROYAL CHESS game-history format and Stockfish worker API before wiring Academy analysis.
2. Add a versioned Academy content schema and a validator test script.
3. Build one complete, polished Persian pilot lesson on the knight fork using an interactive board, demonstration arrows, teach-back, remediation and a two-move exercise.
4. Build a second lesson on pins to test that the lesson engine is reusable rather than hard-coded for one tactic.
5. Only after those pass, expand the curriculum and connect adaptive skill tracking.

## Sources

- Torre repository: https://github.com/jhd3197/Torre
- Torre product overview: https://torre.sh/
- Torre license: https://github.com/jhd3197/Torre/blob/main/LICENSE
- Torre lesson format: https://github.com/jhd3197/Torre/blob/main/torre/content/lessons/README.md
- ROYAL CHESS repository: https://github.com/mshamsipoorkh-arch/ROYAL-CHESS
- ROYAL CHESS engine integration notes: `docs/ENGINE_INTEGRATION.md` and `docs/STOCKFISH_INTEGRATION.md`

---
This document is an architecture and due-diligence record. It does not claim that Torre code, assets or lesson content have been imported, and it does not claim that the Academy features described above are already implemented.
