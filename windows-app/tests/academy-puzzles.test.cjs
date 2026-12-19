'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {Chess}=require('chess.js'),file=path.resolve(__dirname,'../src/assets/academy/puzzles.json');
test('academy pack has 1000 unique puzzles with legal complete solutions',t=>{
 if(!fs.existsSync(file)){t.skip('Generated from CC0 Lichess database in Windows packaging workflow');return;}
 const data=JSON.parse(fs.readFileSync(file,'utf8'));assert.equal(data.count,1000);assert.equal(data.puzzles.length,1000);assert.equal(new Set(data.puzzles.map(p=>p.id)).size,1000);
 for(const p of data.puzzles){const game=new Chess(p.fen);assert.ok(p.moves.length>0,p.id);for(const u of p.moves){const m=game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});assert.ok(m,p.id+' illegal '+u);}}
});

test('licensed SVG collection contains twelve complete piece sets when packaged',t=>{
 const root=path.resolve(__dirname,'../src/assets/pieces');
 if(!fs.existsSync(root)){t.skip('Piece assets are downloaded by the Windows packaging workflow');return;}
 const sets=['cburnett','celtic','chessnut','fantasy','firi','flat-cc0','font-awesome','kiwen-suwi','livius','material-design','rhosgfx','spatial'];
 for(const set of sets){const dir=path.join(root,set);assert.ok(fs.existsSync(dir),'missing '+set);const files=fs.readdirSync(dir).filter(x=>x.endsWith('.svg'));assert.equal(files.length,12,set+' should have 12 SVG pieces');}
});

test('SVG piece source carries attribution and license texts',t=>{
 const credits=path.resolve(__dirname,'../licenses/CHESS-PIECE-ATTRIBUTION.txt');
 const licenses=path.resolve(__dirname,'../licenses/CHESS-PIECE-LICENSES');
 if(!fs.existsSync(credits)||!fs.existsSync(licenses)){t.skip('License payload is copied by the Windows packaging workflow');return;}
 assert.ok(fs.statSync(credits).size>100);assert.ok(fs.readdirSync(licenses).length>0);
});
