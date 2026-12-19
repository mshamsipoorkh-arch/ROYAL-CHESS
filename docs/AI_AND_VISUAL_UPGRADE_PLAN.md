# ROYAL CHESS — Visual and Gameplay Intelligence Upgrade

## Product decision

ROYAL CHESS is currently a lightweight HTML/CSS/JavaScript application packaged for Windows with Electron. Keep that architecture. Do not introduce Godot, Unity, Unreal, or another full game engine into this edition: doing so would duplicate the existing renderer and chess application, increase package size, and create a costly rewrite without improving the chess rules or move-generation core.

## 1. Visual presentation layer

Use the existing browser rendering stack as the primary visual engine:

- CSS variables and layered gradients for the emerald/royal-gold design system.
- SVG for crisp chess pieces, ornaments, icons, board highlights, and scalable portrait framing.
- CSS transitions and the Web Animations API for piece movement, captures, check/checkmate, menus, and panel transitions.
- Canvas 2D only for optional ambient particles or lightweight background effects.
- Prefer reduced-motion support and a static fallback. Effects must not block input or obscure legal chess information.

Do not add a heavyweight 3D renderer for the chessboard. The target Windows hardware includes low-power integrated graphics; visual quality should come from composition, typography, texture, lighting cues, and precise motion rather than expensive real-time 3D.

## 2. Game-control intelligence

Keep Stockfish as the chess-position evaluator and legal-strength opponent. Add a separate, deterministic JavaScript game-orchestration layer for behavior that Stockfish does not own:

- Opponent personas: calm, aggressive, positional, tactical, and teaching-oriented presentation.
- Adaptive assistance: optional hints based on repeated mistakes, time spent, and the player's recent accuracy.
- Teaching controller: explain a move after the user opts in; never interrupt a timed game.
- Difficulty controller: adjust only within the selected difficulty band and expose the current setting clearly.
- Session director: manage onboarding, game start/end, rematch prompts, and contextual reactions.
- All controls must remain usable offline and without a remote AI service.

A small finite-state machine is the default for the current chess flows. A behavior-tree library is only justified if the game later adds many independent agents or complex multi-step NPC behavior.

## 3. Candidate reusable technology

- Godot Engine: MIT-licensed and capable of 2D lighting, particles, animation, and shaders. It is not selected for the current Windows edition because ROYAL CHESS already runs as a browser-based chess application inside Electron; adopting Godot would be a separate port, not a drop-in visual enhancement.
- LimboAI: MIT-licensed behavior-tree/state-machine addon for Godot 4. Not selected for the current JavaScript/Electron application because it targets Godot.
- Existing browser APIs (CSS, SVG, Web Animations API, Canvas 2D): preferred first because they add no runtime dependency and work offline.

## 4. Licensing and distribution gate

Before adding any third-party runtime, record its exact version, upstream URL, license file, required notices, source offer/availability obligations, and whether bundled binary assets have separate terms. Do not infer redistribution permission from a project being free to download.

## 5. Acceptance criteria

- The Windows build remains fully offline after installation.
- No new mandatory cloud, API key, account, ad, or telemetry dependency.
- Chess legality and Stockfish move selection remain unchanged by visual effects.
- Animations can be disabled and respect reduced-motion preferences.
- AI assistance is opt-in and does not change the selected difficulty silently.
- Added runtime dependencies must demonstrate a measurable benefit over native browser APIs.
- All third-party notices are included in the About / Sources area and in the distribution bundle.

## References

- Godot license: https://godotengine.org/license/
- Godot 2D rendering, lighting, particles, and shaders: https://docs.godotengine.org/en/stable/tutorials/2d/introduction_to_2d.html
- Godot 2D lighting: https://docs.godotengine.org/en/stable/tutorials/2d/2d_lights_and_shadows.html
- LimboAI repository and MIT license: https://github.com/limbonaut/limboai
