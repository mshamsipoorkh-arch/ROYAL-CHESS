import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
const require=createRequire(import.meta.url);
const {Chess}=require('chess.js');
const puzzleSource=await readFile(new URL('../academy-standalone/puzzles.js',import.meta.url),'utf8');
const puzzleContext={window:{}};
runInNewContext(puzzleSource,puzzleContext);
const data=puzzleContext.window.ROYAL_ACADEMY_DATA;
assert.equal(data.schemaVersion,1);
assert.equal(data.packs.length,4);
assert.ok(data.puzzles.length>=25);
const ids=new Set();
for(const pack of data.packs){
 const list=data.puzzles.filter(p=>p.pack===pack.id);
 assert.equal(list.length,pack.available);
 assert.ok(list.length>0,pack.id+' must have playable sample puzzles');
 for(const p of list){
  assert.ok(!ids.has(p.id),'duplicate puzzle id '+p.id);ids.add(p.id);
  assert.ok(p.fen&&p.setupMove&&p.solution.length>=1&&p.source,'puzzle metadata incomplete: '+p.id);
  const game=new Chess(p.fen);
  assert.equal(game.fen(),p.fen,'invalid FEN '+p.id);
  const apply=uci=>{const move={from:uci.slice(0,2),to:uci.slice(2,4)};if(uci.length>4)move.promotion=uci[4];return game.move(move)};
  assert.ok(apply(p.setupMove),'illegal opponent setup move '+p.id+' '+p.setupMove);
  for(const uci of p.solution)assert.ok(apply(uci),'illegal solution move '+p.id+' '+uci);
 }
}
console.log('PASS standalone academy: '+data.packs.length+' packs, '+data.puzzles.length+' puzzles; every FEN, setup move and full solution line is legal.');
