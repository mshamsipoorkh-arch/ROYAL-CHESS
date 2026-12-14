/* ROYAL CHESS — TACTICAL ACADEMY, phase 1
 * Offline-first lesson player. Chess legality is delegated to the app's existing chess.js library.
 * This module does not create a second Stockfish worker.
 */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const STORE='royal.academy.v2';
const GLYPH={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
let lessons=[],progress=readProgress(),activeLesson=null,phase='teach',exerciseIndex=0,game=null,selected=null,hintUsed=false,firstTry=true,lessonStartedAt=0,exerciseAttempts=0,totalHints=0,totalAttempts=0,remediationShown=false,academyEngine=null,engineBusy=false;
function readProgress(){try{const p=JSON.parse(localStorage.getItem(STORE)||'{}');return{completed:p.completed&&typeof p.completed==='object'?p.completed:{},skills:p.skills&&typeof p.skills==='object'?p.skills:{},events:Array.isArray(p.events)?p.events:[]};}catch{return{completed:{},skills:{},events:[]};}}
function save(){try{localStorage.setItem(STORE,JSON.stringify(progress));}catch(e){console.warn('Academy progress could not be saved',e);}}
function today(){return new Date().toISOString().slice(0,10);}
function dateLabel(value){if(!value)return'—';return new Intl.DateTimeFormat('fa-IR',{year:'numeric',month:'long',day:'numeric'}).format(new Date(value));}
function open(){ $('academyScreen').hidden=false;$('landingScreen').hidden=true;$('gameScreen').hidden=true;loadLessons();window.scrollTo(0,0);}
function home(){ $('academyScreen').hidden=true;$('landingScreen').hidden=false;window.scrollTo(0,0);}
async function loadLessons(){
 if(lessons.length){renderMap();return;}
 $('academyProgress').textContent='در حال آماده‌سازی محتوای آموزشی…';
 try{
  const response=await fetch('./academy/lessons.json',{cache:'no-store'});
  if(!response.ok)throw new Error('HTTP '+response.status);
  const data=await response.json();
  if(data.schemaVersion!==1||!Array.isArray(data.lessons)||!data.lessons.length)throw new Error('Invalid academy content schema');
  lessons=data.lessons;
  renderMap();
 }catch(error){$('academyProgress').textContent='بارگذاری درس‌ها ممکن نشد. اگر آفلاین هستی، یک‌بار برنامه را هنگام اتصال باز کن تا محتوا ذخیره شود.';console.error('Academy content load failed',error);}
}
function renderMap(){
 const done=Object.keys(progress.completed).length;
 $('academyProgress').textContent=done+' از '+lessons.length+' درس آغازین تکمیل شده · '+progress.events.length+' رویداد یادگیری ثبت شده';
 $('academyGrid').innerHTML=lessons.map((lesson,index)=>{
  const record=progress.completed[lesson.id],due=record&&record.dueAt&&record.dueAt<=Date.now();
  const status=due?'زمان مرور':record?(record.clean?'تمرین مستقل':'نیازمند تثبیت'):'شروع درس';
  return '<button class="academy-lesson-card '+(record?'is-complete':'')+'" data-lesson="'+escapeAttr(lesson.id)+'"><span class="academy-card-index">درس '+(index+1)+'</span><b>'+escapeHtml(lesson.title)+'</b><span>'+escapeHtml(lesson.subtitle)+'</span><small>'+(record?'✓ ':'')+status+' · '+lesson.estimatedMinutes+' دقیقه</small></button>';
 }).join('');
 $('academyGrid').querySelectorAll('[data-lesson]').forEach(button=>button.addEventListener('click',()=>startLesson(button.dataset.lesson)));
 $('academyMap').hidden=false;$('academyLesson').hidden=true;
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function escapeAttr(value){return escapeHtml(value);}
function startLesson(id){
 activeLesson=lessons.find(x=>x.id===id);if(!activeLesson)return;
 phase='teach';exerciseIndex=0;hintUsed=false;firstTry=true;exerciseAttempts=0;totalHints=0;totalAttempts=0;remediationShown=false;lessonStartedAt=Date.now();
 $('academyMap').hidden=true;$('academyLesson').hidden=false;
 $('academyChapter').textContent=activeLesson.chapter+' · '+activeLesson.skill.toUpperCase();
 $('academyStageTitle').textContent=activeLesson.title;
 $('academyLessonSubtitle').textContent=activeLesson.subtitle;
 renderPhase();
}
function currentExercise(){const main=activeLesson.exercises[0];return exerciseIndex===0?main:main.transfer;}
function setTrack(){const steps=['آموزش','تمرین','انتقال'];$('academyStepTrack').innerHTML=steps.map((s,i)=>'<span class="'+(i<=(phase==='teach'?0:phase==='exercise'?1:2)?'active':'')+'">'+s+'</span>').join('');}
function renderPhase(){
 $('academyLesson').dataset.phase=phase;
 setTrack();selected=null;
 if(phase==='teach'){
  const t=activeLesson.teach;game=new Chess(t.fen);
  $('academyPhaseLabel').textContent='۱ · آموزش مفهومی';
  $('academyQuestion').textContent=t.title;
  $('academyExplanation').textContent=t.body;
  $('academyFeedback').textContent=t.note;
  $('academyBoardTitle').textContent='نمایش مفهوم';
  $('academyBoardTurn').textContent='موقعیت آموزشی';
  $('academyBoardLegend').textContent='به ارتباط مهره‌ها و خانه‌های هدف توجه کن.';
  $('academyHint').hidden=true;$('academyEngineHint').hidden=true;$('academyHintArea').hidden=true;
  $('academyComprehension').hidden=false;$('academyUnderstood').hidden=false;$('academyNotYet').hidden=false;$('academyNotYet').textContent='هنوز نه؛ دوباره توضیح بده';
  $('academyNext').hidden=true;$('academyNext').textContent='شروع تمرین';
  $('academyResult').hidden=true;
  drawBoard(t.fen,t.focus||[],false);
 }else{
  const ex=currentExercise();game=new Chess(ex.fen);hintUsed=false;exerciseAttempts=0;
  $('academyComprehension').hidden=true;
  $('academyPhaseLabel').textContent=phase==='exercise'?'۲ · تمرین روی تخته':'۳ · آزمون انتقال';
  $('academyQuestion').textContent=ex.prompt;
  $('academyExplanation').textContent=phase==='exercise'?'حرکت یا خانهٔ درست را روی صفحه انتخاب کن. اگر لازم شد می‌توانی راهنمایی بگیری.':'همان مفهوم را در موقعیتی تازه به کار ببر؛ پاسخ تمرین قبلی را حفظ نکن.';
  $('academyFeedback').textContent='هنوز پاسخی ثبت نشده است. با دقت محاسبه کن.';
  $('academyBoardTitle').textContent=ex.boardTitle;
  $('academyBoardTurn').textContent=ex.kind==='move'?'نوبت سفید · حرکت با لمس':'یک مهره را انتخاب کن';
  $('academyBoardLegend').textContent=ex.kind==='move'?'مهره را لمس کن و سپس خانهٔ مقصد را انتخاب کن.':'مهرهٔ آچم‌شده را لمس کن.';
  $('academyHint').hidden=false;$('academyEngineHint').hidden=false;$('academyEngineHint').disabled=false;$('academyEngineHint').textContent='تحلیل با موتور آکادمی';$('academyHint').textContent='راهنمایی';
  $('academyHintArea').hidden=true;$('academyNext').textContent='ادامه';
  $('academyNext').disabled=true;$('academyNext').hidden=true;
  drawBoard(ex.fen,[],true);
 }
}
function drawBoard(fen,focus=[],interactive=false){
 const board=$('academyBoard');board.innerHTML='';
 const matrix=new Chess(fen).board();
 for(let row=0;row<8;row++)for(let col=0;col<8;col++){
  const square=String.fromCharCode(97+col)+(8-row),piece=matrix[row][col];
  const cell=document.createElement('button');cell.type='button';cell.className='academy-square '+((row+col)%2?'dark':'light');cell.dataset.square=square;
  if(focus.includes(square))cell.classList.add('is-focus');
  if(piece){const span=document.createElement('span');span.className='academy-piece '+(piece.color==='w'?'white':'black');span.textContent=GLYPH[piece.color+piece.type];cell.appendChild(span);}
  if(col===0){const rank=document.createElement('small');rank.className='academy-coordinate rank';rank.textContent=String(8-row);cell.appendChild(rank);}
  if(row===7){const file=document.createElement('small');file.className='academy-coordinate file';file.textContent=String.fromCharCode(97+col);cell.appendChild(file);}
  cell.disabled=!interactive;
  if(interactive)cell.addEventListener('click',()=>onSquare(square));
  board.appendChild(cell);
 }
}
function refreshInteractiveBoard(){const ex=currentExercise();drawBoard(game.fen(),[],true);if(selected){const cell=$('academyBoard').querySelector('[data-square="'+selected+'"]');if(cell)cell.classList.add('is-selected');}}
function onSquare(square){
 if(phase==='exercise'||phase==='transfer'){
  const ex=currentExercise();
  if(ex.kind==='select'){
   exerciseAttempts++;
   totalAttempts++;if(square===ex.targetSquare){successExercise();}else{firstTry=false;$('academyFeedback').textContent='این مهره آچم نیست. خط حمله را از مهرهٔ مهاجم تا شاه دنبال کن.';firstTry=false;}
   return;
  }
  const piece=game.get(square);
  if(!selected){
   if(piece&&piece.color===game.turn()){selected=square;refreshInteractiveBoard();const legal=game.moves({square,verbose:true});legal.forEach(m=>{const cell=$('academyBoard').querySelector('[data-square="'+m.to+'"]');if(cell)cell.classList.add('is-legal');});}
   return;
  }
  if(piece&&piece.color===game.turn()){selected=square;refreshInteractiveBoard();const legal=game.moves({square,verbose:true});legal.forEach(m=>{const cell=$('academyBoard').querySelector('[data-square="'+m.to+'"]');if(cell)cell.classList.add('is-legal');});return;}
  const from=selected;selected=null;totalAttempts++;
  let move=null;try{move=game.move({from,to:square,promotion:'q'});}catch{}
  if(!move){firstTry=false;refreshInteractiveBoard();$('academyFeedback').textContent='این حرکت قانونی نیست؛ مسیر مهره را دوباره بررسی کن.';return;}
  const uci=move.from+move.to+(move.promotion||'');
  if(ex.accepted.includes(uci)){successExercise();}else{game.undo();refreshInteractiveBoard();firstTry=false;$('academyFeedback').textContent='این حرکت قانونی است، اما تاکتیک موردنظر را اجرا نمی‌کند. تهدیدهای هم‌زمان را دوباره بررسی کن.';}
 }
}
function showHint(){
 const ex=currentExercise();hintUsed=true;totalHints++;firstTry=false;
 $('academyHintArea').hidden=false;$('academyHintArea').textContent=ex.hint;
 $('academyHint').textContent='راهنما نمایش داده شد';
}
async function showEngineHint(){
 if(engineBusy)return;
 const ex=currentExercise();
 if(!window.RoyalAcademyEngine){$('academyFeedback').textContent='موتور تحلیلی آکادمی در این نسخه بارگذاری نشده است؛ راهنمای متنی همچنان در دسترس است.';return;}
 engineBusy=true;$('academyEngineHint').disabled=true;$('academyEngineHint').textContent='در حال تحلیل…';
 try{
  if(!academyEngine)academyEngine=window.RoyalAcademyEngine.create();
  await academyEngine.ready();await academyEngine.setSkill(7);await academyEngine.newGame();
  const result=await academyEngine.search(ex.fen,{depth:12});
  if(!result.bestmove)throw new Error('برای این موقعیت حرکت پیشنهادی پیدا نشد.');
  const uci=result.bestmove,from=uci.slice(0,2),to=uci.slice(2,4);
  const moveText='حرکت پیشنهادی موتور: '+from+' ← '+to+(uci.length>4?' (ترفیع مهره)':'')+'. ';
  $('academyHintArea').hidden=false;
  $('academyHintArea').textContent=moveText+'این تحلیل برای درک بهتر موقعیت است؛ ثبت پاسخ درست همچنان بر اساس معیار آموزشی همین درس انجام می‌شود.';
  hintUsed=true;firstTry=false;totalHints++;
  $('academyFeedback').textContent='تحلیل مستقل آکادمی آماده شد؛ حالا حرکت را با هدف تاکتیکی درس مقایسه کن.';
 }catch(error){$('academyFeedback').textContent='تحلیل موتور انجام نشد: '+(error&&error.message?error.message:'خطای ناشناخته')+'؛ می‌توانی از راهنمای متنی استفاده کنی.';}
 finally{engineBusy=false;$('academyEngineHint').disabled=false;$('academyEngineHint').textContent='تحلیل با موتور آکادمی';}
}
function successExercise(){
 const ex=currentExercise();
 $('academyFeedback').textContent=ex.success;
 $('academyBoardLegend').textContent='پاسخ درست ثبت شد.';
 $('academyHint').hidden=true;
 $('academyNext').hidden=false;$('academyNext').disabled=false;
 $('academyNext').textContent=phase==='exercise'?'رفتن به آزمون انتقال':'تکمیل درس';
 if(ex.kind==='move')drawBoard(game.fen(),[],false);
 else drawBoard(ex.fen,[ex.targetSquare],false);
}
function handleComprehension(understood){
 if(phase!=='teach')return;
 const t=activeLesson.teach;
 if(understood||remediationShown){
  $('academyComprehension').hidden=true;$('academyNext').hidden=false;
  $('academyFeedback').textContent=remediationShown?'خوب شد؛ حالا مفهوم را در یک تمرین واقعی امتحان می‌کنیم.':'عالی؛ حالا یادگیری را با یک موقعیت عملی می‌سنجیم.';
  return;
 }
 remediationShown=true;
 $('academyExplanation').textContent=t.remediation||('بیایید ساده‌تر نگاه کنیم: '+t.body);
 $('academyFeedback').textContent='اشکالی ندارد؛ یادگیری با پرسیدن و دوباره دیدن شکل می‌گیرد. این بار به ارتباط مهره‌ها و خانه‌های هدف دقت کن.';
 $('academyBoardLegend').textContent='توضیح دوباره: خطوط حمله و خانه‌های هدف را با هم دنبال کن.';
 $('academyNotYet').hidden=true;$('academyUnderstood').textContent='حالا متوجه شدم؛ شروع تمرین';
}
function nextPhase(){
 if(phase==='teach'){phase='exercise';renderPhase();return;}
 if(phase==='exercise'){phase='transfer';renderPhase();return;}
 finishLesson();
}
function finishLesson(){
 const clean=firstTry&&!hintUsed;
 const now=Date.now(),interval=clean?3:1;
 const record={completedAt:now,dueAt:now+interval*86400000,clean,firstTry:clean,hints:totalHints,attempts:totalAttempts,reviewInterval:interval};
 progress.completed[activeLesson.id]=record;
 const skill=progress.skills[activeLesson.skill]||{attempts:0,cleanSuccesses:0,lastSeen:null};
 skill.attempts+=1;if(clean)skill.cleanSuccesses+=1;skill.lastSeen=now;progress.skills[activeLesson.skill]=skill;
 progress.events.push({lessonId:activeLesson.id,skill:activeLesson.skill,source:'academy',outcome:clean?'independent-success':'success-with-support',hints:record.hints,at:now});
 if(progress.events.length>500)progress.events=progress.events.slice(-500);
 save();
 $('academyResult').hidden=false;
 $('academyResult').innerHTML='<b>درس به پایان رسید</b><p>هر دو تمرین را پشت سر گذاشتی. '+(clean?'هر دو مرحله را بدون راهنمایی حل کردی؛':'برای تثبیت مفهوم، مرور کوتاه‌تری در نظر گرفته شد.')+'</p><span>مرور پیشنهادی: '+dateLabel(record.dueAt)+'</span><p class="academy-result-note">این موفقیت، یادگیری اولیه را ثبت می‌کند؛ تسلط پایدار پس از مرورهای مستقل و موقعیت‌های بیشتر سنجیده می‌شود.</p><button id="academyReturn" class="primary-btn">بازگشت به مسیر آموزشی</button>';
 $('academyReturn').addEventListener('click',renderMap);
 $('academyNext').hidden=true;$('academyHint').hidden=true;$('academyBoardLegend').textContent='درس تکمیل شد.';
}
window.RoyalChessAcademy=Object.freeze({open,home});
$('openAcademy').addEventListener('click',open);
$('academyHome').addEventListener('click',home);
$('academyMapBack').addEventListener('click',home);
$('academyLessonBack').addEventListener('click',renderMap);
$('academyNext').addEventListener('click',nextPhase);
$('academyHint').addEventListener('click',showHint);
$('academyEngineHint').addEventListener('click',showEngineHint);
$('academyUnderstood').addEventListener('click',()=>handleComprehension(true));
$('academyNotYet').addEventListener('click',()=>handleComprehension(false));
})();