const CACHE='royal-chess-shell-v49';
const ENGINE_UPDATES='royal-chess-engine-updates';
const FILES=['./','./index.html','./styles.css?v=emerald-scene-02','./royal-emerald-reference.css?v=emerald-layout-08','./royal-premium-board.css?v=1','./app.js','./royal-enhancements.js','./academy.js','./puzzles/lichess-starter-300.csv','./academy/lessons.json','./manifest.json','./assets/icon.svg','./engine/stockfish-loader.js','./engine/vendor/stockfish-18-lite-single.js','./engine/vendor/stockfish-18-lite-single.wasm','./engine/runtime/stockfish.js','./engine/runtime/stockfish.wasm','./vendor/chess.js','./assets/royal-chess/classic-staunton.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('royal-chess-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const path=new URL(event.request.url).pathname;
  if(path.endsWith('/engine/runtime/stockfish.js')||path.endsWith('/engine/runtime/stockfish.wasm')){
    event.respondWith((async()=>{
      const updates=await caches.open(ENGINE_UPDATES);
      const replacement=await updates.match(event.request);
      if(replacement)return replacement;
      const shell=await caches.open(CACHE);
      const bundled=await shell.match(event.request);
      if(bundled)return bundled;
      return fetch(event.request);
    })());
    return;
  }
  event.respondWith(caches.match(event.request,{ignoreSearch:true}).then(cached=>{
    if(cached)return cached;
    return fetch(event.request).then(response=>{
      if(response&&response.ok&&(response.type==='basic'||response.type==='cors')){
        const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));
      }
      return response;
    }).catch(()=>{
      if(event.request.mode==='navigate')return caches.match('./index.html');
      return new Response('Offline resource unavailable',{status:503,statusText:'Offline'});
    });
  }));
});
