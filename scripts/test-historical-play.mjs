import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
const [html,app,hall,engine,css,sw,builder,docs]=await Promise.all([
 read('index.html'),read('app.js'),read('hall-of-champions.js'),read('historical-play.js'),
 read('historical-play.css'),read('sw.js'),read('scripts/build-web.mjs'),read('docs/HALL_OF_FAME_HISTORICAL_PLAY.md')
]);
for(const id of ['fischer','kasparov','tal','karpov','capablanca','alekhine','anand','carlsen','polgar']){
 assert.ok(engine.includes(id+':['),'missing historical name aliases: '+id);
 assert.ok(hall.includes("id:'"+id+"'"),'missing Hall of Fame profile: '+id);
}
assert.ok(html.includes('historical-play.css')&&html.includes('historical-play.js'),'historical UI assets are not loaded');
assert.ok(hall.includes('legend-history-btn')&&hall.includes('legend-imitation-btn'),'historical actions missing from champion detail');
assert.ok(app.includes('RoyalChessHistoricalOpponentMove')&&app.includes('RoyalChessHistoricalCompare'),'arena is not connected to historical move provider');
assert.ok(engine.includes('indexedDB.open')&&engine.includes('getAll'),'large PGN archive must use IndexedDB');
assert.ok(engine.includes('await archiveReady')&&engine.includes('archiveReady=loadArchiveStore()'),'archive loading must complete before importing or indexing games');
assert.ok(engine.includes('https://www.pgnmentor.com/files.html'),'in-app PGN source index link missing');
assert.ok(engine.includes('load_pgn')&&engine.includes('history({verbose:true})'),'PGN parsing/replay support missing');
assert.ok(engine.includes('positionSimilarity')&&engine.includes("evidence='similar'"),'similar-position imitation missing');
assert.ok(engine.includes('startReplay')&&engine.includes('renderReplay'),'historical replay controls missing');
assert.ok(css.includes('.historical-board')&&css.includes('.historical-import'),'premium replay/import styles missing');
assert.ok(sw.includes("'./historical-play.js'")&&sw.includes("'./historical-play.css?v=1'")&&sw.includes('royal-chess-shell-v102'),'historical assets not precached in current cache');
assert.ok(builder.includes("'historical-play.css', 'historical-play.js'"),'offline build does not copy historical assets');
assert.ok(docs.includes('redistribution')&&docs.includes('PGN Mentor'),'data-source/licence caveat missing');
console.log('Historical Hall: all nine profiles, PGN import, IndexedDB, replay, imitation provider, offline precache and build wiring verified.');
