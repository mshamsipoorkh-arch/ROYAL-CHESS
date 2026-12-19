import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
const [moduleSource,app,css,workflow]=await Promise.all([
 readFile(new URL('../royal-intelligence.js',import.meta.url),'utf8'),
 readFile(new URL('../app.js',import.meta.url),'utf8'),
 readFile(new URL('../royal-intelligence.css',import.meta.url),'utf8'),
 readFile(new URL('../.github/workflows/windows-desktop.yml',import.meta.url),'utf8')
]);
for(const [key,label] of [['accuracy','decision accuracy'],['speed','decision speed'],['planning','planning'],['planningPower','planning strength'],['analysis','analysis/problem solving'],['purpose','purposefulness'],['foresight','foresight'],['risk','risk management'],['adaptability','adaptability'],['consistency','consistency/pattern recognition']])
 assert.ok(moduleSource.includes("['"+key+"'")||moduleSource.includes(key+':'),'MIND MIRROR metric missing: '+label);
assert.ok(moduleSource.includes("const KEY='royal.mindmirror.v1'"),'dedicated local data key');
assert.ok(moduleSource.includes('localStorage.setItem(KEY,JSON.stringify(store))'),'incremental local persistence');
assert.ok(moduleSource.includes('pending.push(')&&moduleSource.includes('pending.shift()'),'all provisional moves are queued and analyzed in order');
assert.ok(moduleSource.includes("if(move.actor!=='player'"),'only player-owned moves enter scoring');
assert.ok(moduleSource.includes("if(move.actor==='opponent')"),'opponent moves use a separate path');
assert.ok(moduleSource.includes('entry.accuracy=scoreLoss(entry.lossCp)'),'accuracy derives from engine centipawn loss');
assert.ok(moduleSource.includes('provisional:entry.accuracy===null'),'unanalysed moves remain provisional');
assert.ok(moduleSource.includes('function resume(color='),'interrupted sessions can resume');
assert.ok(moduleSource.includes('function undoLastPlayerMove()'),'undo removes the player move from the report');
assert.ok(moduleSource.includes("session?.mode==='bluetooth'"),'Bluetooth games are stored as a separate match type');
assert.ok(app.includes('undoLastPlayerMove()'),'board undo updates the MIND MIRROR move log');
assert.ok(app.includes("if(duelActive){localStorage.removeItem('royal.pgn');return;}"),'Bluetooth PGNs are not resumed as AI matches');
assert.ok(app.includes("onNewGame(color,'bluetooth')"),'Bluetooth starts its own MIND MIRROR session');
assert.ok(app.includes("window.RoyalChessIntelligence?.onMove({actor:'player'")&&app.includes("window.RoyalChessIntelligence?.onMove({actor:'opponent'"),'Bluetooth events identify local player and remote opponent separately');
assert.ok(app.includes("if(duelActive)startMindMirrorEvaluation()"),'local Bluetooth moves are analyzed without triggering an AI reply');
assert.ok(moduleSource.includes('rcMmChart')&&moduleSource.includes('rcMmMoves'),'trend and move-by-move report');
assert.ok(moduleSource.includes('rcMmLiveMetrics')&&moduleSource.includes('METRICS.map'),'all ten indicators are displayed during the match');
assert.ok(moduleSource.includes('cumulativeMetrics')&&moduleSource.includes('cumulativeAccuracy'),'cumulative metric snapshots are stored per move');
assert.ok(app.includes("engineJobKind='mindmirror'")&&app.includes("engine.postMessage('go depth 9')"),'Stockfish analyzes player moves');
assert.ok(app.includes('mindMirrorCurrent.beforeScore+afterScore'),'centipawn loss compares both positions');
assert.ok(app.includes("actor:'player'")&&app.includes("actor:'opponent'"),'events carry explicit ownership');
assert.ok(app.includes("if(duelActive)startMindMirrorEvaluation()"),'Bluetooth local-player moves receive their own analysis');
assert.ok(app.includes("window.RoyalChessIntelligence?.resume(playerColor)"),'session restores after startup');
assert.ok(css.includes('.rc-mm-modal')&&css.includes('.rc-mm-metric'),'dashboard visuals styled');
assert.ok(workflow.includes('npm run test:mind-mirror'),'Windows CI runs MIND MIRROR tests');
assert.ok(workflow.includes('npm run test:academy-move-ownership'),'Windows CI runs Academy actor-isolation tests');

function createHarness(storage){
 const document={readyState:'loading',addEventListener(){},querySelector(){return null;},getElementById(){return null;}};
 const window={};
 const localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,String(value)),removeItem:key=>storage.delete(key)};
 class MutationObserver{observe(){}}
 runInNewContext(moduleSource,{window,document,localStorage,MutationObserver,console,Date,Math,JSON,Map,Number,String,Array,Object,Set});
 return {api:window.RoyalChessIntelligence,storage};
}
const memory=new Map(),h=createHarness(memory),api=h.api;
const before='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const after='rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
api.onNewGame('w','ai');
api.onMove({actor:'player',color:'w',san:'e4',from:'e2',to:'e4',piece:'p',beforeFen:before,afterFen:after});
let saved=JSON.parse(memory.get('royal.mindmirror.v1'));
assert.equal(saved.current.moves.length,1,'player move is persisted immediately');
assert.equal(saved.current.moves[0].provisional,true,'move stays provisional until engine analysis');
api.onMove({actor:'opponent',color:'b',san:'e5',from:'e7',to:'e5',piece:'p',beforeFen:after,afterFen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'});
saved=JSON.parse(memory.get('royal.mindmirror.v1'));
assert.equal(saved.current.moves.length,1,'opponent move never increases the player score count');
api.completeEvaluation({moveId:1,lossCp:25,depth:9,bestMove:'e2e4'});
saved=JSON.parse(memory.get('royal.mindmirror.v1'));
assert.ok(saved.current.moves[0].accuracy>=0&&saved.current.moves[0].accuracy<=100,'engine analysis produces a bounded accuracy score');
assert.equal(saved.current.moves[0].provisional,false,'analyzed move is no longer provisional');
assert.ok(saved.current.moves[0].cumulativeMetrics&&Number.isFinite(saved.current.moves[0].cumulativeAccuracy),'cumulative scores are stored with the move');
api.undoLastPlayerMove();
saved=JSON.parse(memory.get('royal.mindmirror.v1'));
assert.equal(saved.current.moves.length,0,'undo removes the corresponding player move');

api.onNewGame('w','ai');
api.onMove({actor:'player',color:'w',san:'e4',from:'e2',to:'e4',piece:'p',beforeFen:before,afterFen:after});
const restarted=createHarness(memory).api;
assert.equal(restarted.hasPendingEvaluation(),true,'unanalysed player move is recovered after reload');
assert.equal(restarted.takePendingEvaluation().moveId,1,'recovered move is queued for analysis');

api.onNewGame('w','bluetooth');
api.onMove({actor:'opponent',color:'b',san:'e5',from:'e7',to:'e5',piece:'p',beforeFen:after,afterFen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'});
api.onMove({actor:'player',color:'w',san:'Nf3',from:'g1',to:'f3',piece:'n',beforeFen:before,afterFen:after});
saved=JSON.parse(memory.get('royal.mindmirror.v1'));
assert.equal(saved.current.mode,'bluetooth','Bluetooth report remains a distinct match type');
assert.equal(saved.current.moves.length,1,'only the local Bluetooth player move is scored');

console.log('PASS MIND MIRROR: player-only scoring, offline persistence, Stockfish analysis, provisional state, resume and dashboard.');
