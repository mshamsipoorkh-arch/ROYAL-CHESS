const CACHE='royal-chess-shell-v103';
const FILES=['./','./index.html','./desktop/windows.css','./styles.css?v=emerald-scene-02','./royal-emerald-reference.css?v=emerald-layout-09','./royal-premium-board.css?v=1','./royal-emerald-design-upgrade.css?v=1','./royal-customization-gallery.css?v=1','./royal-ux-polish.css?v=1','./hall-of-champions.css','./royal-mobile-interface.css?v=palace-scene-03','./hall-sovereign-mobile.css?v=sovereign-01','./hall-of-champions.js','./historical-play.js','./historical-play.css?v=1','./royal-intelligence.css?v=1','./royal-intelligence.js','./legend-personality.css','./legend-personality.js','./assets/legend-portraits.svg','./assets/hall-of-fame/fischer.jpg','./assets/hall-of-fame/kasparov.jpg','./assets/hall-of-fame/tal.jpg','./assets/hall-of-fame/karpov.jpg','./assets/hall-of-fame/capablanca.jpg','./assets/hall-of-fame/alekhine.jpg','./assets/hall-of-fame/anand.jpg','./assets/hall-of-fame/carlsen.jpg','./assets/hall-of-fame/polgar.jpg','./app.js','./royal-enhancements.js','./academy.js','./puzzles/lichess-starter-300.csv','./academy/lessons.json','./manifest.json','./assets/icon.svg','./assets/app-icon.jpg','./assets/royal-emerald-scene.svg','./engine/runtime/stockfish.js','./engine/runtime/stockfish.wasm','./vendor/chess.js','./assets/royal-chess/classic-staunton.js','./assets/royal-chess/piece-families.js','./academy-standalone/index.html','./academy-standalone/academy.css','./academy-standalone/academy.js','./academy-standalone/mentor-assets.js','./academy-standalone/story-mode.js','./academy-standalone/island-chronicles.js','./academy-standalone/engine/academy-stockfish18-worker.js','./academy-standalone/engine/stockfish-18-lite-single.js','./academy-standalone/engine/stockfish-18-lite-single.wasm','./academy-standalone/puzzles.js','./academy-standalone/legend-puzzles.js','./academy-standalone/vendor/chess.js'];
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
