/* Pinned Stockfish.js 19.0.1 lite, single-threaded WebAssembly loader.
   The engine files are fetched from the version-pinned npm distribution.
   The matching WASM URL is explicit so it resolves correctly inside this worker. */
'use strict';
const STOCKFISH_BASE='https://cdn.jsdelivr.net/npm/stockfish@19.0.1/bin/';
self.Module=self.Module||{};
self.Module.locateFile=function(path){return STOCKFISH_BASE+path;};
importScripts(STOCKFISH_BASE+'stockfish-19-lite-single.js');
