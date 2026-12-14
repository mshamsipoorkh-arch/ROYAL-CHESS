/* ROYAL CHESS ACADEMY — isolated Stockfish 18.0.8 Lite Single worker.
   This worker has its own UCI process and never shares the arena worker's state.
   It deliberately reuses the exact pinned local JS/WASM pair; no network is needed. */
'use strict';

const ENGINE_BASE = new URL('../../engine/vendor/', self.location.href).toString();
self.Module = self.Module || {};
self.Module.locateFile = function (path) {
  if (String(path).endsWith('.wasm')) {
    return new URL('stockfish-18-lite-single.wasm', ENGINE_BASE).toString();
  }
  return new URL(path, ENGINE_BASE).toString();
};

importScripts(ENGINE_BASE + 'stockfish-18-lite-single.js');
