/* ROYAL CHESS — compatibility worker loader for the locally bundled Stockfish.js 19.0.2 Full Single build.
   The production app currently creates the worker directly from engine/runtime/stockfish.js;
   this wrapper is retained for compatibility and also resolves its matching local WASM file. */
'use strict';
const ENGINE_BASE = new URL('./runtime/', self.location.href).toString();
self.Module = self.Module || {};
self.Module.locateFile = function (path) {
  if (String(path).endsWith('.wasm')) return new URL('stockfish.wasm', ENGINE_BASE).toString();
  return new URL(path, ENGINE_BASE).toString();
};
importScripts(ENGINE_BASE + 'stockfish.js');
