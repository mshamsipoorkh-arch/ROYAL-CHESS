/* ROYAL CHESS — pinned Stockfish.js 19.0.1 worker bootstrap.
   The worker entry stays same-origin; the pinned JS/WASM payload is fetched from jsDelivr.
   Capacitor builds replace these CDN dependencies with local copies in www/engine/vendor. */
'use strict';
const ENGINE_BASE = 'https://cdn.jsdelivr.net/npm/stockfish@19.0.1/bin/';
self.Module = self.Module || {};
self.Module.locateFile = function (path) {
  return new URL(path, ENGINE_BASE).toString();
};
importScripts(ENGINE_BASE + 'stockfish-19-lite-single.js');
