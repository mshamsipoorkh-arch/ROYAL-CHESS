import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require=createRequire(import.meta.url);
const {Chess}=require('chess.js');
const root=process.cwd();
const sourceUrl='https://huggingface.co/datasets/manoletre/chess-puzzles-1k/resolve/c8f425f60c58476cf20121932721b8250e598535/benchmark.csv';
const response=await fetch(sourceUrl,{signal:AbortSignal.timeout(45000)});
if(!response.ok)throw new Error('Legend Academy source download failed: HTTP '+response.status);
const csv=await response.text();
const lines=csv.trim().split(/\r?\n/);
if(lines.length!==1001||!lines[0].startsWith('PuzzleId,FEN,Moves,Rating,'))throw new Error('Legend source is not the expected pinned 1,000-row CC0 Lichess benchmark.');
await writeFile(root+'/puzzles/lichess-balanced-1000.csv',csv,'utf8');
const baseSource=await readFile(root+'/academy-standalone/puzzles.js','utf8');
const baseIds=new Set([...baseSource.matchAll(/"id": "([^"]+)"/g)].map(m=>m[1]));
const motifTags=new Set(['fork','pin','skewer','deflection','attraction','clearance','discoveredAttack','discoveredCheck','doubleCheck','sacrifice','interference','hangingPiece','trappedPiece','overloadedPiece','xRayAttack','underPromotion','capturingDefender','intermezzo']);
const motifFa={fork:'چنگال',pin:'آچمزی',skewer:'سیخ‌کشی',deflection:'منحرف‌سازی',attraction:'کشاندن مهره',clearance:'تخلیه مسیر',discoveredAttack:'حمله کشف‌شده',discoveredCheck:'کیش کشف‌شده',doubleCheck:'کیش دوگانه',sacrifice:'فداکاری',interference:'اخلال در ارتباط مهره‌ها',hangingPiece:'مهره بدون دفاع',trappedPiece:'مهره محبوس',overloadedPiece:'مهره بیش‌بار',xRayAttack:'حمله اشعه ایکس',underPromotion:'ترفیع ویژه',capturingDefender:'حذف مدافع',intermezzo:'حرکت بینابینی'};
const candidates=[];
for(const [rowIndex,line] of lines.slice(1).entries()){
 const c=line.split(',');
 if(c.length!==13)throw new Error('Unexpected CSV columns at row '+(rowIndex+2));
 const [id,fen,movesText,ratingText,,popularityText,,themesText,gameUrl,openingTags,canonicalTheme,,sourceGameId]=c;
 const rating=Number(ratingText),moves=movesText.split(/\s+/).filter(Boolean),themes=themesText.split(/\s+/).filter(Boolean);
 const motifs=[...new Set(themes.filter(tag=>motifTags.has(tag)))];
 if(baseIds.has(id)||rating<1000||moves.length<5||moves.length%2!==0||motifs.length<2||!sourceGameId||!gameUrl)continue;
 const game=new Chess(fen);
 for(const uci of moves){
  const move=game.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});
  if(!move)throw new Error('Illegal source line '+id+' at '+uci);
 }
 candidates.push({id:'legend-'+id,sourcePuzzleId:id,pack:'legend',title:'ترکیب چندایده‌ای · '+id,fen,setupMove:moves[0],solution:moves.slice(1),rating,popularity:Number(popularityText),themes,motifs,motifsFa:motifs.map(tag=>motifFa[tag]),canonicalTheme,openingTags,source:gameUrl,sourceGameId,license:'CC0',difficulty:rating<1600?'متوسط':rating<2100?'سخت':'بسیار سخت'});
}
const byGame=new Map();
for(const puzzle of candidates){if(!byGame.has(puzzle.sourceGameId))byGame.set(puzzle.sourceGameId,puzzle);}
const unique=[...byGame.values()].sort((a,b)=>a.rating-b.rating||b.popularity-a.popularity);
if(unique.length<30)throw new Error('Only '+unique.length+' unique multi-motif positions passed curation; refusing to ship a fake 30+ Legend curriculum.');
const selected=unique.slice(0,50);
const output='/* Generated at build time from the CC0 Lichess-derived 1k benchmark. Do not edit by hand. */\nwindow.ROYAL_ACADEMY_DATA.legendPuzzles = '+JSON.stringify(selected,null,2)+';\nwindow.ROYAL_ACADEMY_DATA.legendSource = {name:"manoletre/chess-puzzles-1k",license:"CC0",url:"https://huggingface.co/datasets/manoletre/chess-puzzles-1k"};\n';
await writeFile(root+'/academy-standalone/legend-puzzles.js',output,'utf8');
console.log('Curated '+selected.length+' unique multi-motif Legend positions from '+unique.length+' validated CC0 candidates; all FENs and full UCI lines are legal.');
