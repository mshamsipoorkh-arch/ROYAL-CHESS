/* ROYAL CHESS — Historical Master Play, Replay & Imitation Learning
 * Historical PGN files are imported by the user. No third-party game database is redistributed.
 */
(() => {
'use strict';
const KEY='royal.historical.pgn.v1';
const aliases={
 fischer:['bobby fischer','robert james fischer','fischer, bobby'],
 kasparov:['garry kasparov','gary kasparov','kasparov, garry'],
 tal:['mikhail tal','mihail tal','tal, mikhail'],
 karpov:['anatoly karpov','anatoli karpov','karpov, anatoly'],
 capablanca:['jose raul capablanca','josé raúl capablanca','capablanca, jose raul'],
 alekhine:['alexander alekhine','aleksandr alekhin','alekhine, alexander'],
 anand:['viswanathan anand','vishwanathan anand','anand, viswanathan'],
 carlsen:['magnus carlsen','carlsen, magnus'],
 polgar:['judit polgar','polgar, judit']
};
const style={
 fischer:{capture:1.12,check:1.08,center:1.14,quiet:1.1},
 kasparov:{capture:1.2,check:1.3,center:1.18,quiet:1},
 tal:{capture:1.32,check:1.38,center:1.08,quiet:.92},
 karpov:{capture:.94,check:.94,center:1.08,quiet:1.24},
 capablanca:{capture:.96,check:.95,center:1.12,quiet:1.2},
 alekhine:{capture:1.25,check:1.2,center:1.12,quiet:1},
 anand:{capture:1.12,check:1.12,center:1.12,quiet:1.04},
 carlsen:{capture:1.04,check:1.02,center:1.14,quiet:1.18},
 polgar:{capture:1.2,check:1.28,center:1.12,quiet:.98}
};
const glyph={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
const $=id=>document.getElementById(id);
let overlay=null,replay=null,replayIndex=0,replayGame=null,replayMoves=[],activeProfile=null,positionIndex=new Map(),similarIndex=new Map(),indexedGames=[],archiveStore={},archiveReady=Promise.resolve();
let archiveDbPromise=null;
function archiveDb(){if(!('indexedDB'in window))return Promise.reject(new Error('IndexedDB unavailable'));if(!archiveDbPromise)archiveDbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open('royal-historical-archive',1);req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains('archives'))db.createObjectStore('archives',{keyPath:'id'});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});return archiveDbPromise;}
async function loadArchiveStore(){try{const db=await archiveDb();const rows=await new Promise((resolve,reject)=>{const tx=db.transaction('archives','readonly'),req=tx.objectStore('archives').getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error);});rows.forEach(row=>archiveStore[row.id]=row.pgn||'');}catch(e){console.warn('Historical archive storage unavailable',e);}}
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const fenKey=fen=>String(fen).split(/\s+/).slice(0,4).join(' ');
function boardCells(fen){const out=[];String(fen).split(/\s+/)[0].split('/').forEach(row=>{for(const ch of row){if(/[1-8]/.test(ch)){for(let i=0;i<Number(ch);i++)out.push('.');}else out.push(ch);}});return out;}
function materialKey(fen){const cells=boardCells(fen),counts={};cells.forEach(p=>{if(p!=='.')counts[p]=(counts[p]||0)+1;});return String(fen).split(/\s+/)[1]+'|'+Object.keys(counts).sort().map(k=>k+counts[k]).join('')+'|'+(String(fen).split(/\s+/)[2]||'-');}
function positionSimilarity(a,b){const x=boardCells(a),y=boardCells(b);if(x.length!==64||y.length!==64)return 0;let same=0,total=0;for(let i=0;i<64;i++){if(x[i]!=='.'||y[i]!=='.')total++;if(x[i]===y[i]&&x[i]!=='.')same++;}return total?same/total:0;}
function readStore(){return archiveStore;}
async function writeStore(data){try{const db=await archiveDb();await new Promise((resolve,reject)=>{const tx=db.transaction('archives','readwrite'),store=tx.objectStore('archives');Object.keys(data).forEach(id=>store.put({id,pgn:data[id]}));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});return true;}catch(e){console.error('Could not save historical PGN archive',e);return false;}}
function splitPgn(text){
 const clean=String(text||'').replace(/^\uFEFF/,'').trim();
 if(!clean)return [];
 return clean.split(/(?=^\s*\[Event\s)/m).map(s=>s.trim()).filter(s=>/\[White\s/.test(s)&&/\[Black\s/.test(s)&&/\d+\./.test(s));
}
function headersOf(game){try{return game.header?game.header():{};}catch(_){return {};}}
function playerSide(headers,id){
 const white=normalize(headers.White),black=normalize(headers.Black),list=aliases[id]||[];
 const matches=(name)=>list.some(a=>name===normalize(a)||name.includes(normalize(a)));
 if(matches(white))return 'w';if(matches(black))return 'b';return null;
}
function buildIndex(){
 positionIndex=new Map();similarIndex=new Map();indexedGames=[];
 const store=readStore();
 Object.keys(aliases).forEach(id=>{
  splitPgn(store[id]||'').forEach((pgn,n)=>{
   const game=new Chess();let ok=false;try{ok=game.load_pgn(pgn);}catch(_){}
   if(!ok)return;
   const h=headersOf(game),side=playerSide(h,id);if(!side)return;
   const moves=game.history({verbose:true});if(!moves.length)return;
   const cursor=new Chess(),items=[];
   moves.forEach((m,ply)=>{
    const before=cursor.fen();
    if(m.color===side){
     const item={id,side,uci:m.from+m.to+(m.promotion||''),san:m.san,fen:before,material:materialKey(before),gameIndex:indexedGames.length,ply};
     const key=fenKey(before);if(!positionIndex.has(key))positionIndex.set(key,[]);
     positionIndex.get(key).push(item);if(!similarIndex.has(item.material))similarIndex.set(item.material,[]);similarIndex.get(item.material).push(item);items.push(item);
    }
    cursor.move({from:m.from,to:m.to,promotion:m.promotion||'q'});
   });
   indexedGames.push({id,pgn,headers:h,moves,masterSide:side,masterMoves:items});
  });
 });
}
function profileLabel(id){const names={fischer:'بابی فیشر',kasparov:'گری کاسپاروف',tal:'میخائیل تال',karpov:'آناتولی کارپف',capablanca:'کاپابلانکا',alekhine:'آلخین',anand:'آناند',carlsen:'کارلسن',polgar:'یودیت پولگار'};return names[id]||id;}
function getCandidates(fen,id){
 const list=positionIndex.get(fenKey(fen))||[];
 return list.filter(x=>x.id===id);
}
function chooseHistoricalMove(fen,id){
 let candidates=getCandidates(fen,id),evidence='exact';
 if(!candidates.length){
  const pool=(similarIndex.get(materialKey(fen))||[]).filter(c=>c.id===id);
  const current=new Chess(fen);
  candidates=pool.map(c=>{const similarity=positionSimilarity(fen,c.fen);if(similarity<.78)return null;const probe=new Chess(fen),legal=probe.move({from:c.uci.slice(0,2),to:c.uci.slice(2,4),promotion:c.uci[4]||'q'});return legal?{...c,similarity}:null;}).filter(Boolean);
  if(!candidates.length){window.RoyalChessHistoricalLastEvidence='engine-fallback';return null;}
  evidence='similar';
 }
 const weights=style[id]||style.fischer;
 const ranked=candidates.map(c=>{
  const san=c.san||'',capture=san.includes('x'),check=/[+#]/.test(san),center=/[cdef][34]|[cdef][56]/.test(c.uci);
  let score=1;
  if(capture)score*=weights.capture;if(check)score*=weights.check;if(center)score*=weights.center;
  if(!capture&&!check)score*=weights.quiet;
  if(c.similarity)score*=c.similarity;
  return {c,score};
 });
 ranked.sort((a,b)=>b.score-a.score);
 const best=ranked[0].score,top=ranked.filter(x=>x.score>=best*.94);
 window.RoyalChessHistoricalLastEvidence=evidence;
 return top[Math.floor(Math.random()*top.length)].c.uci;
}
function compareMove(fen,id,uci){
 const candidates=getCandidates(fen,id);
 if(!candidates.length)return {kind:'unknown',count:0};
 return {kind:candidates.some(c=>c.uci===uci)?'match':'different',count:candidates.length,master:candidates[0].san};
}
window.RoyalChessHistoricalOpponentMove=(fen,id)=>chooseHistoricalMove(fen,id);
window.RoyalChessHistoricalCompare=(fen,id,uci)=>compareMove(fen,id,uci);
function ensureOverlay(){
 if(overlay)return overlay;
 overlay=document.createElement('div');overlay.className='historical-overlay';overlay.id='historicalPlayOverlay';overlay.hidden=true;
 overlay.innerHTML='<section class="historical-panel" role="dialog" aria-modal="true" aria-labelledby="historicalTitle"><button class="historical-close" type="button" aria-label="بستن">×</button><div class="historical-eyebrow">ROYAL CHESS · ARCHIVE OF MASTERS</div><h2 id="historicalTitle">بازی‌های تاریخی</h2><p class="historical-intro"></p><div class="historical-stats"></div><div class="historical-import"><label>افزودن فایل PGN از دستگاه <input id="historicalFile" type="file" accept=".pgn,.txt,text/plain" multiple></label><textarea id="historicalPaste" rows="4" placeholder="یا متن PGN یک یا چند بازی را اینجا جای‌گذاری کن…"></textarea><button type="button" id="historicalImportBtn">افزودن بازی‌ها به آرشیو آفلاین</button><small>فایل‌ها فقط در همین دستگاه ذخیره می‌شوند و به سرور ارسال نمی‌شوند.</small></div><div class="historical-list" id="historicalList"></div><div class="historical-footnote">حرکت تقلیدی فقط زمانی «تاریخی» نامیده می‌شود که برای همان موقعیت، بازی ثبت‌شده‌ای از استاد در آرشیو واردشده وجود داشته باشد. در غیر این صورت بازی عادی با هوش مصنوعی ادامه می‌یابد.</div></section>';
 document.body.appendChild(overlay);
 overlay.querySelector('.historical-close').addEventListener('click',()=>overlay.hidden=true);
 overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.hidden=true;});
 $('historicalImportBtn').addEventListener('click',importPgn);
 $('historicalFile').addEventListener('change',async e=>{
  const files=Array.from(e.target.files||[]);let text='';
  for(const f of files){try{text+='\n'+await f.text();}catch(_){}}
  $('historicalPaste').value=text.trim();
 });
 return overlay;
}
async function importPgn(){
 await archiveReady;
 const chunks=splitPgn($('historicalPaste').value);
 if(!chunks.length){alert('PGN معتبر پیدا نشد. فایل باید شامل نام بازیکنان و حرکات بازی باشد.');return;}
 const store=readStore(),id=activeProfile.id,existing=splitPgn(store[id]||'');
 const known=new Set(existing);
 const fresh=chunks.filter(x=>!known.has(x));
 store[id]=[...existing,...fresh].join('\n\n');
 if(!await writeStore(store)){alert('ذخیرهٔ آرشیو آفلاین ناموفق بود. فضای دستگاه یا دسترسی ذخیره‌سازی را بررسی کن.');return;}
 Object.keys(store).forEach(key=>archiveStore[key]=store[key]);
 $('historicalPaste').value='';$('historicalFile').value='';
 buildIndex();renderArchive();
}
function renderArchive(){
 const id=activeProfile.id,store=readStore(),gameCount=splitPgn(store[id]||'').length;
 const games=indexedGames.filter(g=>g.id===id);
 overlay.querySelector('.historical-intro').innerHTML='آرشیو اختصاصی '+profileLabel(id)+' · بازی‌های واقعی و قابل بازبینی · <a href="https://www.pgnmentor.com/files.html" target="_blank" rel="noopener noreferrer">دریافت مجموعه‌های PGN</a>';
 overlay.querySelector('.historical-stats').innerHTML='<span>'+gameCount+' بازی واردشده</span><span>'+games.length+' بازی شناسایی‌شده</span><span>'+games.reduce((n,g)=>n+g.masterMoves.length,0)+' موقعیت تصمیم استاد</span>';
 const list=$('historicalList');list.replaceChildren();
 if(!games.length){const empty=document.createElement('p');empty.className='historical-empty';empty.textContent='هنوز بازی‌ای برای این استاد وارد نشده است. از فهرست بازی‌های PGN Mentor یا یک منبع دارای مجوز، فایل PGN را دریافت و در همین پنجره وارد کن.';list.appendChild(empty);return;}
 games.forEach((g,i)=>{
  const row=document.createElement('article');row.className='historical-game-row';
  const h=g.headers,white=h.White||'سفید',black=h.Black||'سیاه';
  const title=document.createElement('b');title.textContent=white+' — '+black;
  const meta=document.createElement('small');meta.textContent=[h.Event,h.Site,h.Date,h.Result].filter(Boolean).join(' · ');
  const replayBtn=document.createElement('button');replayBtn.type='button';replayBtn.textContent='بازپخش و یادگیری';replayBtn.addEventListener('click',()=>startReplay(g));
  row.append(title,meta,replayBtn);list.appendChild(row);
 });
}
async function openArchive(profile){
 activeProfile=profile;ensureOverlay();await archiveReady;buildIndex();renderArchive();overlay.hidden=false;
}
function boardHtml(fen){
 const parts=fen.split(' '),rows=parts[0].split('/');let html='';
 rows.forEach((row,r)=>{let c=0;for(const ch of row){if(/[1-8]/.test(ch)){for(let n=0;n<Number(ch);n++,c++)html+='<span class="historical-square '+((r+c)%2?'dark':'light')+'"></span>';}else{const color=ch===ch.toUpperCase()?'w':'b',type=ch.toLowerCase();html+='<span class="historical-square '+((r+c)%2?'dark':'light')+'"><i class="'+(color==='w'?'white-piece':'black-piece')+'">'+(glyph[color+type]||'')+'</i></span>';c++;}}});
 return html;
}
function startReplay(g){
 replayGame=new Chess();try{replayGame.load_pgn(g.pgn);}catch(_){return;}
 replayMoves=replayGame.history({verbose:true});replayIndex=0;
 const start=new Chess();replayGame=start;
 if(!replay){replay=document.createElement('div');replay.className='historical-replay-overlay';replay.innerHTML='<section class="historical-replay-panel" role="dialog" aria-modal="true"><button class="historical-close" type="button">×</button><h3></h3><div class="historical-board"></div><div class="historical-move-label"></div><div class="historical-replay-controls"><button data-step="-1">حرکت قبل</button><button data-step="1">حرکت بعد</button><button data-step="end">پایان بازی</button></div><div class="historical-san-list"></div></section>';document.body.appendChild(replay);
  replay.querySelector('.historical-close').addEventListener('click',()=>replay.hidden=true);
  replay.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>{const v=b.dataset.step;if(v==='end')replayIndex=replayMoves.length;else replayIndex=Math.max(0,Math.min(replayMoves.length,replayIndex+Number(v)));renderReplay();}));
 }
 replay.querySelector('h3').textContent=(g.headers.White||'سفید')+' — '+(g.headers.Black||'سیاه')+' · '+(g.headers.Event||'بازی تاریخی');
 replay.hidden=false;renderReplay();
}
function renderReplay(){
 const cursor=new Chess();for(let i=0;i<replayIndex;i++){const m=replayMoves[i];cursor.move({from:m.from,to:m.to,promotion:m.promotion||'q'});}
 replay.querySelector('.historical-board').innerHTML=boardHtml(cursor.fen());
 replay.querySelector('.historical-move-label').textContent='حرکت '+replayIndex+' از '+replayMoves.length+' · '+(replayIndex?replayMoves[replayIndex-1].san:'وضعیت آغازین');
 const san=replayMoves.map((m,i)=>(i%2===0?Math.floor(i/2)+1+'. ':'')+m.san).join('  ');
 replay.querySelector('.historical-san-list').textContent=san;
}
window.RoyalChessOpenHistoricalArchive=openArchive;
window.RoyalChessHistoricalImportAvailable=true;
archiveReady=loadArchiveStore().then(()=>{buildIndex();if(overlay&&!overlay.hidden&&activeProfile)renderArchive();});
})();
