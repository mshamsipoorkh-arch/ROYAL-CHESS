/* ROYAL CHESS — worker entry for the currently selected Stockfish.js Lite Single.
   The service worker serves a verified GitHub release from its update cache when present,
   otherwise these stable runtime paths fall back to the bundled Stockfish 18.0.8 files. */
'use strict';
const ENGINE_BASE = new URL('./runtime/', self.location.href).toString();
self.Module = self.Module || {};
self.Module.locateFile = function (path) {
  if (String(path).endsWith('.wasm')) return new URL('stockfish.wasm', ENGINE_BASE).toString();
  return new URL(path, ENGINE_BASE).toString();
};
importScripts(ENGINE_BASE + 'stockfish.js');
