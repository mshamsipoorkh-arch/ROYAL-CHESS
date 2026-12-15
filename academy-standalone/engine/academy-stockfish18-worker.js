/* Academy-only Stockfish.js 18.0.8 Lite Single. Never used by the main arena. */
'use strict';
const ENGINE_BASE=new URL('./',self.location.href).toString();
self.Module=self.Module||{};
self.Module.locateFile=function(path){
 if(String(path).endsWith('.wasm'))return new URL('stockfish-18-lite-single.wasm',ENGINE_BASE).toString();
 return new URL(path,ENGINE_BASE).toString();
};
importScripts(ENGINE_BASE+'stockfish-18-lite-single.js');
