import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const {Chess}=require('chess.js');
const data=JSON.parse(await readFile(new URL('../academy/lessons.json',import.meta.url),'utf8'));
assert.equal(data.schemaVersion,1);
assert.ok(Array.isArray(data.lessons)&&data.lessons.length>=2,'academy must ship at least two lessons');
const ids=new Set();
for(const lesson of data.lessons){
  assert.ok(lesson.id&&lesson.title&&lesson.skill,'lesson metadata is required');
  assert.ok(!ids.has(lesson.id),'lesson ids must be unique');ids.add(lesson.id);
  assert.ok(typeof lesson.teach.remediation==='string'&&lesson.teach.remediation.length>=40,'each lesson needs a meaningful remediation explanation');
  const teaching=new Chess(lesson.teach.fen);
  assert.equal(teaching.fen(),lesson.teach.fen,'teaching FEN must load and round-trip');
  assert.ok(Array.isArray(lesson.exercises)&&lesson.exercises.length===1,'phase-one lesson needs one core exercise');
  const main=lesson.exercises[0];
  assert.notEqual(main.fen,lesson.teach.fen,lesson.id+' teaching and exercise boards must be distinct');
  assert.notEqual(main.transfer.fen,main.fen,lesson.id+' exercise and transfer boards must be distinct');
  for(const ex of [main,main.transfer]){
    assert.ok(ex&&ex.id&&ex.fen&&ex.prompt&&ex.explanation&&ex.hint&&ex.success,'exercise fields are required');
    const game=new Chess(ex.fen);
    assert.equal(game.fen(),ex.fen,'exercise FEN must load and round-trip');
    if(ex.kind==='move'){
      if(lesson.skill==='fork'&&ex.id==='fork-main')assert.ok(ex.fen.startsWith('k7/3r4/'),'fork exercise must position the king on a8 and rook on d7');
      assert.ok(Array.isArray(ex.accepted)&&ex.accepted.length,'move exercise needs accepted UCI moves');
      for(const uci of ex.accepted){
        const moves=game.moves({verbose:true});
        const found=moves.find(m=>m.from+m.to+(m.promotion||'')===uci);
        assert.ok(found,lesson.id+' / '+ex.id+' has illegal answer '+uci);
        const after=new Chess(ex.fen);
        after.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});
        assert.ok(after.fen(),'answer must produce a valid position');
        if(lesson.skill==='fork')assert.equal(after.in_check(),true,'fork answer must give check');
      }
    }else if(ex.kind==='select'){
      const piece=game.get(ex.targetSquare);
      assert.ok(piece,'selected target square must contain a piece');
      if(lesson.skill==='pin'&&ex.id==='pin-main'){assert.equal(piece.type,'n');assert.ok(game.fen().startsWith('8/6k1'),'pin exercise must place the king on g7');}
    }else assert.fail('unknown exercise kind: '+ex.kind);
  }
}
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
assert.ok(html.includes('id="academyComprehension"')&&html.includes('id="academyUnderstood"')&&html.includes('id="academyNotYet"'),'comprehension checkpoint controls must exist');
console.log('PASS academy schema v1: '+data.lessons.length+' lessons, distinct teaching/exercise/transfer positions, remediation, legal answers and tactical targets');
