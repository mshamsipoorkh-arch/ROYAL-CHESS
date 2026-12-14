# Academy Stockfish 18 Lite engine

The Academy owns a **separate Web Worker and UCI session** from the main chess arena.

- Engine: Stockfish.js 18.0.8 Lite Single.
- Runtime files: reuses the already pinned local pair in `engine/vendor/`; the JS/WASM binaries are not duplicated.
- Worker entry: `academy-stockfish-loader.js`.
- Main-thread API: `academy-engine.js`, exposed as `window.RoyalAcademyEngine`.
- Offline: both controller and worker entry are precached by the service worker; the engine binaries are already part of the offline shell.
- Resource policy: one thread, 16 MB hash, one active search per Academy worker. Create the worker when Academy opens and call `dispose()` when leaving the Academy.

Example:

```js
const academyEngine = window.RoyalAcademyEngine.create({
  onInfo: info => console.log(info)
});
await academyEngine.ready();
const result = await academyEngine.search(
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  { depth: 10 }
);
console.log(result.bestmove);
await academyEngine.dispose();
```

This module is intentionally dormant until the Academy UI calls it. It does not replace, reconfigure, or share the main arena's Worker. Puzzle answer validation remains a separate Academy responsibility; Stockfish is an analysis assistant, not the sole source of truth for lesson correctness.

**Version note:** the current `main` branch's arena loader also points to Stockfish 18.0.8 Lite. The requested Stockfish 19 main-engine asset was not present in the inspected stable branch. Keep the two engine paths separate when the verified Stockfish 19 pair is introduced.
