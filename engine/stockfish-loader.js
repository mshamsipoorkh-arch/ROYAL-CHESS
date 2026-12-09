/* Stockfish.js 19.0.1 lite single-threaded worker.
   Both the JavaScript worker and WASM binary are bundled locally for offline use. */
'use strict';
self.Module = self.Module || {};
self.Module.locateFile = function (path) {
  return new URL('./vendor/' + path, self.location.href).toString();
};
importScripts('./vendor/stockfish-19-lite-single.js');
