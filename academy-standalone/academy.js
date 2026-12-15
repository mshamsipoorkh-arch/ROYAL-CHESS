(()=>{'use strict';
const $=id=>document.getElementById(id),data=window.ROYAL_ACADEMY_DATA;
const STORE='royal.academy.standalone.v1';
const GLYPH={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
let pack=null,puzzles=[],index=0,game=null,selected=null,expectedIndex=0,hintStage=0,solved=new Set(),attempts=0,showingSolution=false,solverColor='w',puzzleError=false;
function read(){try{const value=JSON.parse(localStorage.getItem(STORE)||'{}');return value&&typeof value==='object'?value:{}}catch{return{}}}
function save(){try{localStorage.setItem(STORE,JSON.stringify({solved:[...solved]}))}catch{}}
function loadProgress(){const raw=read().solved;const valid=new Set(data.puzzles.map(p=>p.id));solved=new Set(Array.isArray(raw)?raw.filter(id=>typeof id==='string'&&valid.has(id)):[])}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderHome(){
 $('homeView').hidden=false;$('lessonView').hidden=true;
 $('totalCount').textContent=data.puzzles.length+' معمای معتبر';
 $('packGrid').innerHTML=data.packs.map(p=>{const list=data.puzzles.filter(x=>x.pack===p.id),done=list.filter(x=>solved.has(x.id)).length,ratio=list.length?done/list.length*100:0;
 return '<button class="pack-card" data-pack="'+p.id+'"><span class="pack-icon">'+p.icon+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.subtitle)+'</p><div class="pack-foot"><span>'+list.length+' معما در نمونه</span><b>'+done+' حل‌شده</b></div><div class="pack-progress"><i style="width:'+ratio+'%"></i></div></button>'}).join('');
 document.querySelectorAll('[data-pack]').forEach(b=>b.addEventListener('click',()=>openPack(b.dataset.pack)));
}
function openPack(id){pack=data.packs.find(p=>p.id===id);puzzles=data.puzzles.filter(p=>p.pack===id);index=0;$('homeView').hidden=true;$('lessonView').hidden=false;$('lessonKicker').textContent='مسیر یادگیری · '+pack.tone;$('lessonTitle').textContent=pack.title;$('lessonDesc').textContent=pack.description;openPuzzle()}
function openPuzzle(){
 if(!puzzles.length){feedback('در این فصل هنوز معمای قابل‌نمایشی وجود ندارد.','bad');return}
 const p=puzzles[index];let setupMove=null;selected=null;expectedIndex=0;hintStage=0;showingSolution=false;attempts=0;puzzleError=false;
 try{
  game=new Chess(p.fen);
  if(!game||typeof game.move!=='function')throw new Error('Chess position could not be initialized');
  setupMove=applyUci(p.setupMove);
  if(!setupMove)throw new Error('Invalid forced setup move: '+p.id);
  solverColor=game.turn();
 }catch(error){
  puzzleError=true;game=null;
  $('puzzleNumber').textContent='معمای '+(index+1)+' از '+puzzles.length;
  $('difficulty').textContent=p.difficulty||'—';
  $('questionTitle').textContent='این معما نیاز به بازبینی دارد';
  $('questionText').textContent='موقعیت یا حرکت آغازین این تمرین معتبر نیست؛ برای جلوگیری از آموزش پاسخ نادرست، این معما اجرا نمی‌شود.';
  $('feedback').className='feedback bad';$('feedback').textContent='شناسهٔ معما: '+p.id;
  $('hintBox').hidden=true;$('explainBox').hidden=true;$('nextBtn').disabled=false;
  $('nextBtn').textContent=index===puzzles.length-1?'بازگشت به فصل‌ها':'عبور از معما ←';
  $('chessBoard').innerHTML='';return;
 }
 $('puzzleNumber').textContent='معمای '+(index+1)+' از '+puzzles.length;
 $('difficulty').textContent=p.difficulty;$('ratingLabel').textContent='درجهٔ معما '+p.rating;
 $('turnLabel').textContent=game.turn()==='w'?'نوبت سفید':'نوبت سیاه';
 $('questionTitle').textContent=pack.title+'؛ حرکت دقیق را پیدا کن';
 $('questionText').textContent='حریف حرکت '+san(setupMove)+' را انجام داده است. حالا نوبت توست. بهترین ادامه را روی صفحه پیدا کن.';
 $('feedback').className='feedback';$('feedback').textContent='مهره را انتخاب کن و سپس خانهٔ مقصد را لمس کن.';
 $('hintBox').hidden=true;$('explainBox').hidden=true;$('nextBtn').disabled=true;$('nextBtn').textContent=index===puzzles.length-1?'بازگشت به فصل‌ها':'معمای بعدی ←';
 const source=validSource(p.source);$('sourceLink').href=source||'#';$('sourceLink').hidden=!source;
 $('lessonProgress').textContent=puzzles.filter(x=>solved.has(x.id)).length+' / '+puzzles.length;
 $('streakLabel').textContent='پیشرفت این فصل: '+Math.round(puzzles.filter(x=>solved.has(x.id)).length/puzzles.length*100)+'٪';
 draw();
}
function validSource(value){try{const url=new URL(value);return url.protocol==='https:'&&url.hostname==='lichess.org'?url.href:''}catch{return''}}
function applyUci(uci){if(typeof uci!=='string'||! /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)||!game)return null;const m={from:uci.slice(0,2),to:uci.slice(2,4)};if(uci.length>4)m.promotion=uci[4];try{return game.move(m)}catch{return null}}
function san(m){return m?m.san:''}
function coords(square){return{file:square.charCodeAt(0)-97,rank:Number(square[1])-1}}
function draw(highlight=[]){
 const board=$('chessBoard');board.innerHTML='';if(!game)return;const matrix=game.board(),black=solverColor==='b';
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){
  const row=black?7-r:r,col=black?7-c:c,sq=String.fromCharCode(97+col)+(8-row),piece=matrix[row][col],btn=document.createElement('button');
  btn.type='button';btn.className='square '+((row+col)%2?'dark':'light');btn.dataset.square=sq;
  if(selected===sq)btn.classList.add('selected');if(highlight.includes(sq))btn.classList.add('hint-from');
  if(piece){const span=document.createElement('span');span.className='piece '+(piece.color==='w'?'white':'black');span.textContent=GLYPH[piece.color+piece.type];btn.appendChild(span)}
  if(col===0){const n=document.createElement('small');n.className='coord rank';n.textContent=String(8-row);btn.appendChild(n)}
  if(row===7){const f=document.createElement('small');f.className='coord file';f.textContent=String.fromCharCode(97+col);btn.appendChild(f)}
  btn.addEventListener('click',()=>tap(sq));board.appendChild(btn)
 }
}
function tap(sq){
 if(puzzleError||!game||$('nextBtn').disabled===false)return;
 const piece=game.get(sq);
 if(!selected){if(piece&&piece.color===game.turn()){selected=sq;draw(game.moves({square:sq,verbose:true}).map(m=>m.to));}return}
 if(piece&&piece.color===game.turn()){selected=sq;draw(game.moves({square:sq,verbose:true}).map(m=>m.to));return}
 const from=selected;selected=null;attempts++;
 const expected=puzzles[index].solution[expectedIndex];const promotion=expected&&expected.length>4?expected[4]:'q';
 let move=null;try{move=game.move({from,to:sq,promotion})}catch{}
 if(!move){draw();feedback('این حرکت قانونی نیست. مسیر مهره را دوباره بررسی کن.','bad');return}
 const uci=move.from+move.to+(move.promotion||'');const expected=puzzles[index].solution[expectedIndex];
 if(uci!==expected){game.undo();draw();feedback('حرکت قانونی است، اما بهترین ادامه نیست. تهدید حریف و خانه‌های حساس را دوباره بررسی کن.','bad');return}
 expectedIndex++;draw();
 if(expectedIndex>=puzzles[index].solution.length){finish();return}
 const reply=puzzles[index].solution[expectedIndex];const replyMove=applyUci(reply);
 if(!replyMove){feedback('خط پاسخ این معما نیاز به بازبینی دارد. این مورد را گزارش کن.','bad');return}
 expectedIndex++;draw();
 if(expectedIndex>=puzzles[index].solution.length){finish();return}
 feedback('خوب دیدی. حریف پاسخ داد: '+replyMove.san+'؛ حالا ادامه را محاسبه کن.','');
}
function feedback(msg,type){$('feedback').className='feedback '+(type||'');$('feedback').textContent=msg}
function finish(){
 if(puzzleError||!puzzles[index])return;
 const wasSolved=solved.has(puzzles[index].id);solved.add(puzzles[index].id);if(!wasSolved)save();$('lessonProgress').textContent=puzzles.filter(x=>solved.has(x.id)).length+' / '+puzzles.length;
 $('streakLabel').textContent='پیشرفت این فصل: '+Math.round(puzzles.filter(x=>solved.has(x.id)).length/puzzles.length*100)+'٪';
 feedback('آفرین! خط اصلی را درست پیدا کردی. حالا دلیل تاکتیکی حرکت را به خاطر بسپار.','good');
 $('explainBox').hidden=false;$('explainBox').textContent=pack.description;
 $('nextBtn').disabled=false;draw();
}
function hint(){
 if(puzzleError||!game)return;
 const line=puzzles[index].solution;if(expectedIndex>=line.length)return;
 hintStage=Math.min(2,hintStage+1);const current=line[expectedIndex],from=current.slice(0,2),to=current.slice(2,4);
 $('hintBox').hidden=false;$('hintBox').textContent=hintStage===1?'راهنمایی اول: مهرهٔ درست را پیدا کن؛ از خانهٔ '+from+' شروع می‌شود.':'راهنمایی دوم: مهره را از '+from+' به '+to+' ببر.';
 draw(hintStage===1?[from]:[from,to]);
}
function solution(){
 if(puzzleError||!game)return;
 const line=puzzles[index].solution;const checkpoint=game.fen(),checkpointIndex=expectedIndex;while(expectedIndex<line.length){const m=applyUci(line[expectedIndex]);if(!m){game=new Chess(checkpoint);expectedIndex=checkpointIndex;draw();feedback('راه‌حل این موقعیت نیاز به بازبینی دارد؛ صفحه به وضعیت قبلی برگشت.','bad');return}expectedIndex++}
 draw();feedback('راه‌حل کامل نمایش داده شد. این معما را به‌عنوان پاسخ مستقل ثبت نمی‌کنیم.','');$('hintBox').hidden=false;$('hintBox').textContent='پس از دیدن راه‌حل، بهتر است این معما را بعداً دوباره از ابتدا حل کنی.';$('nextBtn').disabled=false;
}
function reset(){openPuzzle()}
function next(){if(index>=puzzles.length-1){renderHome();return}index++;openPuzzle()}
$('backHome').addEventListener('click',renderHome);$('resetBtn').addEventListener('click',reset);$('hintBtn').addEventListener('click',hint);$('solutionBtn').addEventListener('click',solution);$('nextBtn').addEventListener('click',next);
loadProgress();renderHome();
})();