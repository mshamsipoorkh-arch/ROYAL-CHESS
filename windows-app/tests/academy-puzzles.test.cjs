'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {Chess}=require('chess.js'),file=path.resolve(__dirname,'../src/assets/academy/puzzles.json');
test('academy pack has 1000 unique puzzles with legal complete solutions',t=>{
 if(!fs.existsSync(file)){t.skip('Generated from CC0 Lichess database in Windows packaging workflow');return;}
 const data=JSON.parse(fs.readFileSync(file,'utf8'));assert.equal(data.count,1000);assert.equal(data.puzzles.length,1000);assert.equal(new Set(data.puzzles.map(p=>p.id)).size,1000);
 for(const p of data.puzzles){const game=new Chess(p.fen);assert.ok(p.moves.length>0,p.id);for(const u of p.moves){const m=game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});assert.ok(m,p.id+' illegal '+u);}}
});
