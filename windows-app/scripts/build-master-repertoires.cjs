'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {Chess}=require('chess.js');
const root=path.join(__dirname,'..','src','assets','historical-games');
const source=path.join(root,'source');
const ids=['tal','karpov','capablanca','anand','polgar','fischer','kasparov','alekhine','carlsen','yifan'];
const aliases={tal:'tal',karpov:'karpov',capablanca:'capablanca',anand:'anand',polgar:'polgar',fischer:'fischer',kasparov:'kasparov',alekhine:'alekhine',carlsen:'carlsen',yifan:'houyifan'};
const normalize=s=>String(s||'').toLowerCase().replace(/[^a-z]/g,'');
const files={tal:'Tal.pgn',karpov:'Karpov.pgn',capablanca:'Capablanca.pgn',anand:'Anand.pgn',polgar:'PolgarJ.pgn',fischer:'Fischer.pgn',kasparov:'Kasparov.pgn',alekhine:'Alekhine.pgn',carlsen:'Carlsen.pgn',yifan:'Hou.pgn'};
const out={schema:1,source:'PGN Mentor player collections; move-only extraction; comments and annotations are not retained.',generatedAt:new Date().toISOString(),masters:{}};
function parseGames(text){return text.replace(/^\uFEFF/,'').replace(/\r/g,'').split(/(?=^\[Event\s)/m).filter(x=>/^\[Event\s/m.test(x));}
for(const id of ids){
 const file=path.join(source,files[id]);
 if(!fs.existsSync(file)){out.masters[id]={positions:{},games:[],available:false};continue;}
 const raw=fs.readFileSync(file,'utf8');
 const blocks=parseGames(raw).slice(0,500);
 const positions=new Map(),games=[];
 let parsed=0;
 for(const block of blocks){
  try{
   const chess=new Chess();
   chess.loadPgn(block,{strict:false});
   const headers=chess.getHeaders();
   const moves=chess.history({verbose:true});
   if(!moves.length)continue;
   const alias=normalize(aliases[id]);
   const white=normalize(headers.White),black=normalize(headers.Black);
   const masterColor=white.includes(alias)?'w':black.includes(alias)?'b':null;
   if(!masterColor)continue;
   parsed++;
   const sans=moves.map(m=>m.san);
   games.push({event:headers.Event||'',site:headers.Site||'',date:headers.Date||'',round:headers.Round||'',white:headers.White||'',black:headers.Black||'',masterColor,result:headers.Result||'*',sans});
   for(const m of moves){
    if(m.color!==masterColor)continue;
    const fen=m.before.split(' ').slice(0,4).join(' ');
    const uci=m.from+m.to+(m.promotion||'');
    const old=positions.get(fen)||new Map();
    old.set(uci,(old.get(uci)||0)+1);positions.set(fen,old);
   }
  }catch{}
 }
 const compact={};
 for(const [fen,counts] of positions){
  const ranked=[...counts.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  compact[fen]={move:ranked[0][0],count:ranked[0][1],alternatives:ranked.length};
 }
 out.masters[id]={available:parsed>0,parsedGames:parsed,positions:compact,games:games.slice(0,80)};
}
fs.mkdirSync(root,{recursive:true});
const target=path.join(root,'repertoires.json');
fs.writeFileSync(target,JSON.stringify(out));
const available=ids.filter(id=>out.masters[id].available);
if(available.length<8)throw new Error('Insufficient historical PGN collections parsed: '+available.join(','));
console.log('Historical repertoire built for '+available.length+' masters; '+ids.reduce((n,id)=>n+Object.keys(out.masters[id].positions).length,0)+' positions.');
