/* ROYAL CHESS — self-hosted Stockfish 19.0.1 Lite Single.
   The matching JS and WASM files live together in engine/vendor/.
   No third-party CDN or network access is required at runtime. */
'use strict';

const VENDOR_BASE = new URL('./vendor/', self.location.href).toString();
self.Module = self.Module || {};
self.Module.locateFile = function (path) {
  // The upstream generated worker requests the generic name "stockfish.wasm".
  // Map it to the version-pinned Lite Single binary stored in this folder.
  if (String(path).endsWith('.wasm')) {
    return new URL('stockfish-19-lite-single.wasm', VENDOR_BASE).toString();
  }
  return new URL(path, VENDOR_BASE).toString();
};

importScripts(VENDOR_BASE + 'stockfish-19-lite-single.js');
