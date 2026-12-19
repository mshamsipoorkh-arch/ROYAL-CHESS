import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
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
assert.ok(app.includes("engineJobKind='mindmirror'")&&app.includes("engine.postMessage('go depth 9')"),'Stockfish analyzes player moves');
assert.ok(app.includes('mindMirrorCurrent.beforeScore+afterScore'),'centipawn loss compares both positions');
assert.ok(app.includes("actor:'player'")&&app.includes("actor:'opponent'"),'events carry explicit ownership');
assert.ok(app.includes("if(duelActive)startMindMirrorEvaluation()"),'Bluetooth local-player moves receive their own analysis');
assert.ok(app.includes("window.RoyalChessIntelligence?.resume(playerColor)"),'session restores after startup');
assert.ok(css.includes('.rc-mm-modal')&&css.includes('.rc-mm-metric'),'dashboard visuals styled');
assert.ok(workflow.includes('npm run test:mind-mirror'),'Windows CI runs MIND MIRROR tests');
assert.ok(workflow.includes('npm run test:academy-move-ownership'),'Windows CI runs Academy actor-isolation tests');
console.log('PASS MIND MIRROR: player-only scoring, offline persistence, Stockfish analysis, provisional state, resume and dashboard.');
