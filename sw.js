const CACHE='royal-chess-shell-v67';
const FILES=['./','./index.html','./styles.css?v=emerald-scene-02','./royal-emerald-reference.css?v=emerald-layout-08','./royal-premium-board.css?v=1','./royal-emerald-design-upgrade.css?v=1','./royal-customization-gallery.css?v=1','./royal-ux-polish.css?v=1','./hall-of-champions.css','./hall-of-champions.js','./legend-personality.css','./legend-personality.js','./assets/legend-portraits/fischer.webp','./assets/legend-portraits/kasparov.webp','./assets/legend-portraits/tal.webp','./assets/legend-portraits/karpov.webp','./assets/legend-portraits/capablanca.webp','./assets/legend-portraits/alekhine.webp','./assets/legend-portraits/anand.webp','./assets/legend-portraits/carlsen.webp','./assets/legend-portraits/polgar.webp','./assets/legend-portraits/angry-robot.webp','./assets/legend-portraits/part-1.txt','./assets/legend-portraits/part-2.txt','./assets/legend-portraits/part-3.txt','./assets/legend-portraits/part-4.txt','./app.js','./royal-enhancements.js','./academy.js','./puzzles/lichess-starter-300.csv','./academy/lessons.json','./manifest.json','./assets/icon.svg','./engine/runtime/stockfish.js','./engine/runtime/stockfish.wasm','./vendor/chess.js','./assets/royal-chess/classic-staunton.js','./assets/royal-chess/piece-families.js','./academy-standalone/index.html','./academy-standalone/academy.css','./academy-standalone/academy.js','./academy-standalone/mentor-assets.js','./academy-standalone/story-mode.js','./academy-standalone/island-chronicles.js','./academy-standalone/engine/academy-stockfish18-worker.js','./academy-standalone/engine/stockfish-18-lite-single.js','./academy-standalone/engine/stockfish-18-lite-single.wasm','./academy-standalone/puzzles.js','./academy-standalone/legend-puzzles.js','./academy-standalone/vendor/chess.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('royal-chess-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const path=new URL(event.request.url).pathname;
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
