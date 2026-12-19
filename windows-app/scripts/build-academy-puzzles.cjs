'use strict';
const fs=require('node:fs'),path=require('node:path');
const {Chess}=require('chess.js');
const input=process.argv[2]||path.resolve('lichess_db_puzzle.csv');
const output=process.argv[3]||path.resolve('src/assets/academy/puzzles.json');
const LIMIT=1000,PER_THEME=100;
const themes=[['fork','چنگال'],['pin','آچمز'],['skewer','سیخ‌کبابی'],['discoveredAttack','حملهٔ کشف‌شده'],['doubleCheck','کیش دوگانه'],['deflection','منحرف‌سازی'],['sacrifice','قربانی'],['backRankMate','مات ردیف آخر'],['clearance','تخلیهٔ خانه'],['intermezzo','حرکت بینابینی']];
const counts=Object.fromEntries(themes.map(x=>[x[0],0])),selected=new Map();
function accept(row){
 const c=row.split(',');if(c.length<10)return;
 const [id,fen,movesText,ratingText,rdText,popText,playsText,tagsText,gameUrl]=c;
 const rating=Number(ratingText),pop=Number(popText),plays=Number(playsText);
 if(!id||!fen||!movesText||rating<650||rating>2500||pop<55||plays<20)return;
 const tags=tagsText.split(' ').filter(Boolean),theme=themes.find(x=>tags.includes(x[0]));
 if(!theme||counts[theme[0]]>=PER_THEME||selected.has(id))return;
 const uci=movesText.trim().split(/\s+/);if(uci.length<2)return;
 try{
  const game=new Chess(fen),first=uci.shift();
  if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(first))return;
  if(!game.move({from:first.slice(0,2),to:first.slice(2,4),promotion:first[4]||'q'}))throw Error('illegal opponent move');
  const puzzleFen=game.fen(),solution=[];
  for(const u of uci){if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u))throw Error('uci');if(!game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}))throw Error('illegal solution move');solution.push(u);}
  if(!solution.length)return;
  selected.set(id,{id,fen:puzzleFen,moves:solution,rating,themes:tags,category:theme[0],categoryFa:theme[1],source:gameUrl||'https://lichess.org/training/'+id});
  counts[theme[0]]++;
 }catch{}
}
if(!fs.existsSync(input)){console.error('CSV missing:',input);process.exit(2);}
const stream=fs.createReadStream(input,{encoding:'utf8'});let carry='',header=true,finished=false;
function finish(){if(finished)return;finished=true;const puzzles=[...selected.values()];if(puzzles.length<LIMIT){console.error('Only '+puzzles.length+' validated puzzles found',counts);process.exitCode=3;return;}const result={schema:1,source:'Lichess Open Puzzle Database (CC0 1.0)',generatedAt:new Date().toISOString(),count:LIMIT,themeCounts:counts,puzzles:puzzles.slice(0,LIMIT)};fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(result));console.log('Wrote '+LIMIT+' validated puzzles',counts);}
stream.on('data',chunk=>{carry+=chunk;const rows=carry.split(/\r?\n/);carry=rows.pop();for(const row of rows){if(header){header=false;continue;}accept(row);if(selected.size>=LIMIT&&Object.values(counts).every(n=>n>=PER_THEME)){stream.destroy();break;}}});
stream.on('end',finish);stream.on('close',finish);
