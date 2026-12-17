# ROYAL CHESS — Production architecture
## Target
Android phone APK only; portrait-first, offline-first, no Windows or tablet release target.
## Module boundaries
- index.html: semantic screen shells and stable navigation IDs.
- app.js: chess session, Stockfish lifecycle, settings, records, arena navigation.
- academy.js: Academy behavior; public API window.RoyalChessAcademy.
- hall-of-fame.js: Hall navigation; public API window.RoyalHallOfFame.
- styles.css: shared and chess-board rules.
- royal-emerald-reference.css: royal visual language and screen layouts.
- mobile-shell.css: shared phone touch/viewport behavior.
- sw.js: versioned offline shell.
- scripts/build-web.mjs: clean bundle assembly and source parity checks.
- Android workflow: native build and WebView payload verification.
## Change discipline
1. Keep each screen's behavior in its own module and use exported APIs for cross-screen navigation.
2. Keep DOM IDs stable; update module, tests, build and cache in the same change when they change.
3. Add production assets to build copy and offline precache lists.
4. Bump cache version for shell changes.
5. Run home, Academy, engine and Android build checks before release.
6. Do not label features as available before end-to-end device tests pass.
## Honest implementation boundaries
Bluetooth, online play and tournaments remain unavailable until transport/server code and two-device tests exist. The Hall's remote portraits are not guaranteed offline. The approved castle and Hall reference images are not present in the repository tree yet; current illustrated scene remains a temporary bundled fallback until those exact approved files are added.
