/* ROYAL CHESS — Stockfish 19.0.1 worker bootstrap.
   Try two public npm CDNs so a single CDN outage does not freeze the game.
   The matching WASM is resolved from the CDN that successfully served the JS. */
'use strict';
const ENGINE_BASES = [
  'https://cdn.jsdelivr.net/npm/stockfish@19.0.1/bin/',
  'https://unpkg.com/stockfish@19.0.1/bin/'
];
let loaded = false;
let lastError = null;
for (const base of ENGINE_BASES) {
  try {
    self.Module = self.Module || {};
    self.Module.locateFile = function (path) {
      return new URL(path, base).toString();
    };
    importScripts(base + 'stockfish-19-lite-single.js');
    loaded = true;
    break;
  } catch (error) {
    lastError = error;
  }
}
if (!loaded) {
  throw new Error('Stockfish 19 could not be loaded from either CDN: ' + String(lastError || 'unknown error'));
}
