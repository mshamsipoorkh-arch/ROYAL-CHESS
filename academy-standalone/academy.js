(()=>{'use strict';
const $=id=>document.getElementById(id),data=window.ROYAL_ACADEMY_DATA;
const STORE='royal.academy.standalone.v2';
const LEGACY_STORE='royal.academy.standalone.v1';
const ATTEMPT_STORE='royal.academy.attempts.v1';
let currentAttemptId=null;
function readAttemptEvents(){try{const events=JSON.parse(localStorage.getItem(ATTEMPT_STORE)||'[]');return Array.isArray(events)?events:[]}catch{return[]}}
function recordAttemptEvent(type,extra={}){
 const p=puzzles[index];if(!p)return;
 const events=readAttemptEvents();
 events.push({attemptId:currentAttemptId,puzzleId:p.id,pack:p.pack,themes:Array.isArray(p.themes)?p.themes:[],event:type,at:new Date().toISOString(),hintStage,mistakes,...extra});
 try{localStorage.setItem(ATTEMPT_STORE,JSON.stringify(events.slice(-5000)))}catch(error){console.warn('Academy evidence could not be saved',error)}
}
const CORE_PACKS=['fork','pin','skewer'];
const GLYPH={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
let pack=null,puzzles=[],index=0,game=null,selected=null,expectedIndex=0,hintStage=0,solved=new Set(),cleanSolved=new Set(),attempts=0,showingSolution=false,mistakes=0,solverColor='w';
const MENTORS={
 strategist:{name:'آرمان',role:'استاد استراتژی و طرح‌ریزی',icon:'♜',tag:'اتاق طرح‌ریزی',home:'من آرمانم. اینجا قرار نیست فقط حرکت خوب پیدا کنیم؛ می‌خواهم یاد بگیری پیش از هر تصمیم، تصویر کامل‌تری از صفحه بسازی.',start:'بیا اول شلوغی صفحه را کنار بزنیم. کدام مهره‌ات از همه کم‌کارتر است؟ حریف چه تهدیدی دارد؟ از همین دو پرسش، نقشه‌ات را می‌سازیم.',correct:'خوب دیدی. حالا یک لحظه از صفحه فاصله بگیر: این حرکت چه خانه‌ای را در اختیار تو گذاشت و کدام مهره‌ات حالا نفس می‌کشد؟',wrong:'این بار نقشه به مقصد نرسید؛ اشکالی ندارد. به‌جای عوض‌کردن فوری حرکت، ببین حریف بعد از انتخاب تو چه امکانی پیدا می‌کند.',finish:'این یکی را با فکر خودت به پایان رساندی. چیزی که می‌خواهم با خودت ببری، فقط جواب معما نیست؛ عادتِ دیدنِ نقشه پیش از حرکت است.',hint:'از مهره‌ای شروع کن که کمترین نقش را دارد. گاهی بهترین نقشه، فعال‌کردن یک مهرهٔ خاموش است.'},
 tactician:{name:'آذر',role:'استاد تاکتیک و محاسبه',icon:'⚔',tag:'میز محاسبه',home:'من آذرم. در میز من هیچ حرکت درخشانی بدون محاسبه پذیرفته نیست؛ اول گزینه‌ها را پیدا می‌کنیم، بعد پاسخ حریف را تا آخر می‌سنجیم.',start:'خب، بریم سراغ اصل ماجرا. اول کیش‌ها، بعد گرفتن‌ها، بعد تهدیدها. هر خطی که در ذهنت باز می‌کنی، جواب حریف را هم کنارش بنویس؛ من منتظر حدس نیستم!',correct:'آفرین؛ اما هنوز جشن نگیر! حرکت حریف را هم در ذهنت اجرا کن. اگر پاسخ اجباری بعدی را ندیده باشی، ترکیب هنوز کامل نشده.',wrong:'نه، این خط یک جای کار می‌لنگد. برگرد یک حرکت عقب‌تر؛ آیا گزینه‌ای هست که حریف را مجبور به پاسخ کند؟',finish:'این بار خط را تا انتها بستی؛ دقیقاً همین را می‌خواستم. قدرت تاکتیک در حرکت اول نیست، در دیدنِ پاسخ‌هایی است که بعد از آن می‌آیند.',hint:'سه در را به همین ترتیب باز کن: کیش، گرفتن، تهدید. هر شاخه‌ای که پاسخ قانع‌کننده‌ای ندارد، کنار بگذار.'},
 endgame:{name:'رادمان',role:'استاد آخر‌بازی و تکنیک',icon:'♔',tag:'کارگاه تبدیل برتری',home:'من رادمانم. شطرنج را تا آخرین خانه دنبال می‌کنم؛ برتری وقتی ارزش دارد که بتوانی آن را حفظ کنی و به نتیجه برسانی.',start:'آرام‌تر. هنوز پایان این داستان را ندیده‌ایم. بعد از هر تبادل، از خودت بپرس چه چیزی روی صفحه می‌ماند و شاهت در کجای ماجراست.',correct:'حرکت به‌جا بود. حالا پایان خط را تصور کن: بعد از پاسخ حریف، چه مهره‌هایی باقی می‌مانند؟ برتری باید قابل نگهداری باشد، نه فقط زیبا به نظر برسد.',wrong:'این انتخاب شاید وسوسه‌کننده باشد، اما من به نتیجه نگاه می‌کنم. یک بار دیگر پایان خط را بسنج؛ چه چیزی از دست می‌دهی و چه چیزی به دست می‌آوری؟',finish:'خوب تمامش کردی. یادت بماند: پیروزی فقط با ضربهٔ زیبا ساخته نمی‌شود؛ با دقتی ساخته می‌شود که تا آخرین حرکت دوام بیاورد.',hint:'به آخر خط نگاه کن، نه فقط به حرکت بعدی. جای شاه، پیاده‌های آزاد و مهره‌های باقی‌مانده را در نظر بگیر.'}
};
let activeMentor='strategist',activeStoryStage=null;

const MENTOR_MOODS={start:'calm',correct:'focused',wrong:'reflective',hint:'thinking',finish:'victory'};
function mentorPortrait(id,mood='calm'){
 const names={strategist:'آرمان',tactician:'آذر',endgame:'رادمان'};
 const key=names[id]?id:'strategist';
 const assetKey={strategist:'arman',tactician:'azar',endgame:'radman'}[key]||'arman';
 return window.royalMentorFace?window.royalMentorFace(assetKey,mood,'mentor-face mood-'+mood,'پرترهٔ '+names[key]):'<span class="mentor-face mood-'+mood+'" role="img" aria-label="پرترهٔ '+names[key]+'"></span>';
}
function paintMentorMood(kind,moodOverride){
 const mood=moodOverride||MENTOR_MOODS[kind]||'calm';
 document.querySelectorAll('.mentor-portrait,.mentor-welcome-icon,.coach-avatar').forEach(el=>{el.dataset.mood=mood;const card=el.closest('.mentor-card');const id=card?.dataset.mentor||activeMentor;el.innerHTML=mentorPortrait(id,mood)});
}

function mentorLine(kind){
 const m=MENTORS[activeMentor]||MENTORS.strategist,p=puzzles[index];
 const motifs=p&&Array.isArray(p.motifsFa)&&p.motifsFa.length?p.motifsFa.slice(0,2).join(' و '):'ایدهٔ اصلی این موقعیت';
 const moveCount=game&&Array.isArray(game.history())?game.history().length:0;
 const remaining=game?game.board().flat().filter(Boolean).length:0;
 const progress=solved.size;
 if(kind==='start'){
  const opening=m.start;
  if(pack?.id==='legend')return opening+' در این جایگاه، '+motifs+' را هم زیر نظر بگیر؛ تا پایان خط عجله نکن.';
  if(progress>0)return opening+' تا امروز '+progress+' معما را حل کرده‌ای؛ از همین تجربه برای دیدن جزئیات تازه استفاده کن.';
  return opening;
 }
 if(kind==='correct'){
  if(activeMentor==='strategist')return m.correct+' اکنون '+remaining+' مهره روی صفحه مانده؛ ببین کدام‌یک از آن‌ها در ادامه نقش تعیین‌کننده دارد.';
  if(activeMentor==='tactician')return m.correct+' تا اینجا '+moveCount+' نیم‌حرکت در خط ثبت شده؛ پاسخ بعدی را هم با همان دقت دنبال کن.';
  return m.correct+' حالا با '+remaining+' مهرهٔ باقی‌مانده، ارزش موقعیت نهایی را دوباره بسنج.';
 }
 if(kind==='wrong'){
  if(mistakes>1)return activeMentor==='tactician'?'دو بار به بن‌بست خوردیم؛ این بار فقط حرکت‌های اجباری را فهرست کن و شاخه‌های بی‌پاسخ را کنار بگذار.':activeMentor==='endgame'?'اشتباه تکرار شد، اما هنوز فرصت داری. این بار نتیجهٔ نهایی را پیش از انتخاب حرکت تصور کن.':'دو بار نقشه را امتحان کردیم؛ حالا از دید حریف نگاه کن و ببین کدام تهدید را نادیده گرفته‌ای.';
  return m.wrong;
 }
 if(kind==='hint'){
  if(activeMentor==='strategist')return m.hint+' در این موقعیت به '+motifs+' هم توجه کن.';
  if(activeMentor==='tactician')return m.hint+' نشانهٔ این تمرین: '+motifs+'.';
  return m.hint+' بعد از تبادل‌ها، تعداد مهره‌های باقی‌مانده را دوباره ارزیابی کن.';
 }
 if(kind==='finish'){
  if(mistakes===0&&hintStage===0)return m.finish+' این بار بدون راهنما و بدون خطا پیش رفتی؛ این یک نشانهٔ ارزشمند از درک مستقل توست.';
  return m.finish+' این تمرین را با کمک و اصلاح مسیر به پایان رساندی؛ مهم این است که حالا دلیل راه‌حل را می‌شناسی.';
 }
 return m.start;
}
function setMentor(id,kind='start'){
 if(!MENTORS[id])return;activeMentor=id;const m=MENTORS[id];
 document.querySelectorAll('[data-mentor]').forEach(b=>{const on=b.dataset.mentor===id;b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',String(on));});
 const avatar=$('lessonCoachAvatar'),name=$('lessonCoachName'),role=$('lessonCoachRole'),speech=$('mentorSpeech'),tag=$('mentorTag');
 if(avatar)avatar.innerHTML=mentorPortrait(id,MENTOR_MOODS[kind]||'calm');if(name)name.textContent=m.name;if(role)role.textContent=m.role;if(tag)tag.textContent='گفت‌وگوی '+m.name+' · '+m.tag;
 if(speech)speech.textContent=mentorLine(kind);paintMentorMood(kind);
 const homeIcon=$('homeMentorIcon'),homeName=$('homeMentorName'),homeLine=$('homeMentorLine');
 if(homeIcon)homeIcon.innerHTML=mentorPortrait(id,MENTOR_MOODS[kind]||'calm');if(homeName)homeName.textContent=m.name+' · '+m.role;if(homeLine)homeLine.textContent=m.home;
}
function read(){try{return JSON.parse(localStorage.getItem(STORE)||localStorage.getItem(LEGACY_STORE)||'{}')}catch{return{}}}
function save(){try{localStorage.setItem(STORE,JSON.stringify({schemaVersion:2,solved:[...solved],cleanSolved:[...cleanSolved]}))}catch{}}
function loadProgress(){const p=read();solved=new Set(Array.isArray(p.solved)?p.solved:[]);cleanSolved=new Set(Array.isArray(p.cleanSolved)?p.cleanSolved:[])}
function legendGate(){
 const rows=CORE_PACKS.map(id=>{const list=data.puzzles.filter(p=>p.pack===id);const clean=list.filter(p=>cleanSolved.has(p.id)).length;return{id,total:list.length,clean,required:Math.ceil(list.length*.8)}});
 return{rows,unlocked:rows.every(r=>r.total>0&&r.clean>=r.required)};
}
function renderLegendGate(){
 const gate=legendGate(),host=$('legendProgress'),button=$('enterLegend');
 host.innerHTML=gate.rows.map(r=>{const title=data.packs.find(p=>p.id===r.id)?.title||r.id;const pct=r.total?Math.min(100,Math.round(r.clean/r.required*100)):0;return '<div class="legend-skill"><div><span>'+esc(title)+'</span><b>'+r.clean+' / '+r.required+'</b></div><div class="legend-meter"><i style="width:'+pct+'%"></i></div></div>'}).join('');
 const contentReady=Array.isArray(data.legendPuzzles)&&data.legendPuzzles.length>=30;
 $('legendStatus').textContent=!contentReady?'بستهٔ چالش‌های لجند در این نسخه موجود نیست.':gate.unlocked?'دورهٔ کامل باز است؛ '+data.legendPuzzles.length+' چالش چندایده‌ای آماده است.':'بازدید و سه چالش نمونه آزاد است. برای باز شدن دورهٔ کامل، مهارت تاکتیکی‌ات را در فصل‌های پایه ثابت کن.';
 button.disabled=!contentReady;
 button.innerHTML=contentReady?'بازدید آزاد از آکادمی لجند <span>♜</span>':'محتوای لجند آماده نیست <span>♜</span>';
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderHome(){
 $('homeView').hidden=false;$('lessonView').hidden=true;$('legendView').hidden=true;
 $('totalCount').textContent=data.puzzles.length+' معمای پایه · '+(Array.isArray(data.legendPuzzles)?data.legendPuzzles.length:0)+' چالش لجند';
 $('packGrid').innerHTML=data.packs.map(p=>{const list=data.puzzles.filter(x=>x.pack===p.id),done=list.filter(x=>solved.has(x.id)).length,ratio=list.length?done/list.length*100:0;
 return '<button class="pack-card" data-pack="'+p.id+'"><span class="pack-icon">'+p.icon+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.subtitle)+'</p><div class="pack-foot"><span>'+list.length+' معما در نمونه</span><b>'+done+' حل‌شده</b></div><div class="pack-progress"><i style="width:'+ratio+'%"></i></div></button>'}).join('');
 document.querySelectorAll('[data-pack]').forEach(b=>b.addEventListener('click',()=>openPack(b.dataset.pack)));
 document.querySelectorAll('.mentor-card').forEach(card=>{const portrait=card.querySelector('.mentor-portrait');if(portrait)portrait.innerHTML=mentorPortrait(card.dataset.mentor,card.classList.contains('is-active')?'calm':'calm')});
 renderLegendGate();
}
function openPack(id){pack=data.packs.find(p=>p.id===id);puzzles=data.puzzles.filter(p=>p.pack===id);index=0;$('homeView').hidden=true;$('lessonView').hidden=false;$('lessonKicker').textContent='مسیر یادگیری · '+pack.tone;$('lessonTitle').textContent=pack.title;$('lessonDesc').textContent=pack.description;openPuzzle();setMentor(activeMentor,'start')}
function showLegendHall(){
 const candidates=Array.isArray(data.legendPuzzles)?data.legendPuzzles:[];
 if(candidates.length<30)return;
 $('homeView').hidden=true;$('lessonView').hidden=true;$('legendView').hidden=false;
 $('legendHallCount').textContent=candidates.length+' موقعیت ترکیبی در بستهٔ فعلی';
 const guide=MENTORS.endgame;$('legendGuideName').textContent=guide.name+' · راهنمای تالار';$('legendGuideLine').textContent='اینجا هر حرکت باید دلیل داشته باشد. چند ایده را هم‌زمان ببین، پاسخ حریف را محاسبه کن و تا پایان خط پیش برو.';$('legendGuideAvatar').innerHTML=mentorPortrait('endgame','focused');
 }
 function openLegend(){
 const candidates=Array.isArray(data.legendPuzzles)?data.legendPuzzles:[];
 if(candidates.length<30)return;
 const fullCourse=legendGate().unlocked;
 puzzles=fullCourse?candidates:candidates.slice(0,3);
 pack={id:'legend',title:fullCourse?'آکادمی لجند':'آکادمی لجند · پیش‌نمایش',tone:'محاسبهٔ چندمرحله‌ای',description:fullCourse?'در این چالش‌ها باید خط اصلی را چند حرکت جلوتر ببینی. پس از هر حرکت، پاسخ اجباری حریف را روی صفحه دنبال کن و ایدهٔ ترکیب را تا پایان محاسبه کن.':'این سه موقعیت نمونه برای آشنایی با سطح و شیوهٔ تمرین آکادمی لجند آزادند. برای دسترسی به مجموعهٔ کامل، مسیر مهارتی فصل‌های پایه را تکمیل کن.'};
 index=0;$('homeView').hidden=true;$('legendView').hidden=true;$('lessonView').hidden=false;$('lessonKicker').textContent='مرحلهٔ نخبگان · LEGEND TRIAL';$('lessonTitle').textContent=pack.title;$('lessonDesc').textContent=pack.description;openPuzzle();setMentor(activeMentor,'start');
}
function openPuzzle(preserveEvidence=false){
 if(!puzzles.length)return;
 const p=puzzles[index];game=new Chess(p.fen);selected=null;expectedIndex=0;
 if(preserveEvidence){
  recordAttemptEvent('reset');
  hintStage=0;showingSolution=false;attempts=0;mistakes=0;
  currentAttemptId='academy-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
  recordAttemptEvent('started',{restarted:true});
 }else{
  hintStage=0;showingSolution=false;attempts=0;mistakes=0;
  currentAttemptId='academy-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
  recordAttemptEvent('started');
 }
 const setup=applyUci(p.setupMove);if(!setup)throw new Error('Invalid forced setup move: '+p.id);solverColor=game.turn();
 const playerColor=solverColor==='w'?'سفید':'سیاه';
 const playerMoves=Math.ceil(p.solution.length/2);
 $('playerColorLabel').textContent='مهره‌های شما: '+playerColor;
 $('turnLabel').textContent='شروع: نوبت '+playerColor;
 $('questionText').textContent='حریف حرکت '+san(setup)+' را انجام داده است. حالا با مهره‌های '+playerColor+' بازی می‌کنی؛ خط حل این تمرین '+playerMoves+' حرکتِ توست. بهترین ادامه را روی صفحه پیدا کن.';
 $('puzzleNumber').textContent='معمای '+(index+1)+' از '+puzzles.length;
 $('difficulty').textContent=p.difficulty;$('ratingLabel').textContent='درجهٔ معما '+p.rating;
 $('turnLabel').textContent='نوبت فعلی: '+(game.turn()==='w'?'سفید':'سیاه');
 $('questionTitle').textContent=pack.id==='legend'?'ترکیب را تا پایان محاسبه کن':pack.title+'؛ حرکت دقیق را پیدا کن';
 $('questionText').textContent='حریف حرکت '+san(setup)+' را انجام داده است. حالا با مهره‌های '+playerColor+' بازی می‌کنی؛ خط حل این تمرین '+playerMoves+' حرکتِ توست. بهترین ادامه را روی صفحه پیدا کن.';
 $('feedback').className='feedback';$('feedback').textContent='مهره را انتخاب کن و سپس خانهٔ مقصد را لمس کن.';
 $('hintBox').hidden=true;$('explainBox').hidden=true;$('nextBtn').disabled=true;$('nextBtn').textContent=index===puzzles.length-1?'بازگشت به فصل‌ها':'معمای بعدی ←';
 $('sourceLink').href=p.source;$('lessonProgress').textContent=puzzles.filter(x=>solved.has(x.id)).length+' / '+puzzles.length;
 $('streakLabel').textContent='پیشرفت این فصل: '+Math.round(puzzles.filter(x=>solved.has(x.id)).length/puzzles.length*100)+'٪';
 draw();
}
function applyUci(uci){const m={from:uci.slice(0,2),to:uci.slice(2,4)};if(uci.length>4)m.promotion=uci[4];try{return game.move(m)}catch{return null}}
function san(m){return m?m.san:''}
function coords(square){return{file:square.charCodeAt(0)-97,rank:Number(square[1])-1}}
function draw(highlight=[]){
 const board=$('chessBoard');board.innerHTML='';const matrix=game.board(),black=solverColor==='b';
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
 if($('nextBtn').disabled===false)return;
 const piece=game.get(sq);
 if(!selected){if(piece&&piece.color===game.turn()){selected=sq;draw(game.moves({square:sq,verbose:true}).map(m=>m.to));}return}
 if(piece&&piece.color===game.turn()){selected=sq;draw(game.moves({square:sq,verbose:true}).map(m=>m.to));return}
 const from=selected;selected=null;attempts++;
 const expected=puzzles[index].solution[expectedIndex];
 const promotion=expected&&expected.slice(0,4)===from+sq?(expected[4]||'q'):'q';
 let move=null;try{move=game.move({from,to:sq,promotion})}catch{}
 if(!move){mistakes++;recordAttemptEvent('illegal_move',{from,to:sq});draw();feedback('این حرکت قانونی نیست. مسیر مهره را دوباره بررسی کن.','bad');return}
 const uci=move.from+move.to+(move.promotion||'');
 if(uci!==expected){mistakes++;recordAttemptEvent('wrong_move',{uci,expectedIndex});game.undo();draw();feedback('حرکت قانونی است، اما بهترین ادامه نیست. تهدید حریف و خانه‌های حساس را دوباره بررسی کن.','bad');return}
 recordAttemptEvent('correct_move',{uci,ply:expectedIndex+1});expectedIndex++;draw();
 if(expectedIndex>=puzzles[index].solution.length){finish();return}
 const reply=puzzles[index].solution[expectedIndex];const replyMove=applyUci(reply);
 if(!replyMove){feedback('خط پاسخ این معما نیاز به بازبینی دارد. این مورد را گزارش کن.','bad');return}
 expectedIndex++;draw();
 if(expectedIndex>=puzzles[index].solution.length){finish();return}
 feedback('خوب دیدی. حریف پاسخ داد: '+replyMove.san+'؛ حالا ادامه را محاسبه کن.','');$('mentorSpeech').textContent=mentorLine('correct');paintMentorMood('correct');
}
function feedback(msg,type){$('feedback').className='feedback '+(type||'');$('feedback').textContent=msg;const mentorKind=type==='good'?'correct':type==='bad'?'wrong':'correct';$('mentorSpeech').textContent=mentorLine(mentorKind);const mood=type==='bad'?(mistakes>1?'reflective':'surprised'):MENTOR_MOODS[mentorKind];paintMentorMood(mentorKind,mood);if(window.ROYAL_MENTOR_REACTION){const reactionKind=type==='bad'?'wrong':type==='good'?'finish':'correct';window.ROYAL_MENTOR_REACTION(activeMentor,reactionKind,$('mentorSpeech').textContent,mood)}}
function finish(){
 const clean=mistakes===0&&hintStage===0&&!showingSolution;recordAttemptEvent('completed',{clean,solutionPlies:puzzles[index].solution.length});if(pack?.id==='arman-story'&&window.ROYAL_ACADEMY_STORY_COMPLETE)window.ROYAL_ACADEMY_STORY_COMPLETE();
 solved.add(puzzles[index].id);if(clean)cleanSolved.add(puzzles[index].id);save();$('lessonProgress').textContent=puzzles.filter(x=>solved.has(x.id)).length+' / '+puzzles.length;
 $('streakLabel').textContent='پیشرفت این فصل: '+Math.round(puzzles.filter(x=>solved.has(x.id)).length/puzzles.length*100)+'٪';
 feedback('آفرین! خط اصلی را درست پیدا کردی. حالا دلیل تاکتیکی حرکت را به خاطر بسپار.','good');$('mentorSpeech').textContent=mentorLine('finish');paintMentorMood('finish');if(window.ROYAL_MENTOR_REACTION)window.ROYAL_MENTOR_REACTION(activeMentor,'finish',$('mentorSpeech').textContent,'victory');
 $('explainBox').hidden=false;$('explainBox').textContent=pack.id==='arman-story'?'پایان مرحلهٔ '+activeStoryStage.id+' · '+activeStoryStage.title+'\n\n'+(activeStoryStage.id===20?'آرمان جام قهرمانی را به محل کارش می‌برد. مدیر و همکارانش در شادی او شریک‌اند؛ انتخابی که روزی عجیب به نظر می‌رسید، حالا به افتخار جمعی تبدیل شده است.':'این گام از مسیر آرمان پشت سر گذاشته شد. از نقشهٔ شطرنجی امروزت برای مرحلهٔ بعد استفاده کن.')+'\n\nموقعیت این تمرین از بانک عمومی Lichess با مجوز CC0 انتخاب شده است.':pack.id==='legend'?'این خط چندمرحله‌ای را دوباره مرور کن. برچسب‌های ثبت‌شده برای این موقعیت: '+(Array.isArray(puzzles[index].motifsFa)?puzzles[index].motifsFa.join('، '):'ترکیب چندایده‌ای')+'. درجهٔ منبع: '+puzzles[index].rating+'.':'این الگوی تاکتیکی را در موقعیت‌های تازه هم جست‌وجو کن: '+pack.description;
 if(pack.id==='arman-story'){$('feedback').textContent=activeStoryStage.id===20?'قهرمانی مبارک؛ آرمان این جام را با همکارانش تقسیم می‌کند.':'مرحله با موفقیت به پایان رسید؛ مسیر بعدی در نقشه باز می‌شود.';$('nextBtn').textContent='بازگشت به مسیر آرمان ←'}$('nextBtn').disabled=false;draw();
}
function hint(){
 const line=puzzles[index].solution;if(expectedIndex>=line.length)return;
 hintStage=Math.min(2,hintStage+1);recordAttemptEvent('hint_used',{stage:hintStage});$('mentorSpeech').textContent=mentorLine('hint');paintMentorMood('hint');if(window.ROYAL_MENTOR_REACTION)window.ROYAL_MENTOR_REACTION(activeMentor,'hint',$('mentorSpeech').textContent,'thinking');const current=line[expectedIndex],from=current.slice(0,2),to=current.slice(2,4);
 $('hintBox').hidden=false;$('hintBox').textContent=hintStage===1?'راهنمایی اول: مهرهٔ درست را پیدا کن؛ از خانهٔ '+from+' شروع می‌شود.':'راهنمایی دوم: مهره را از '+from+' به '+to+' ببر.';
 draw(hintStage===1?[from]:[from,to]);
}
function solution(){
 showingSolution=true;recordAttemptEvent('solution_revealed');
 const line=puzzles[index].solution;while(expectedIndex<line.length){const m=applyUci(line[expectedIndex]);if(!m){feedback('راه‌حل این موقعیت نیاز به بازبینی دارد.','bad');return}expectedIndex++}
 draw();feedback('راه‌حل کامل نمایش داده شد. این معما را به‌عنوان پاسخ مستقل ثبت نمی‌کنیم.','');$('hintBox').hidden=false;$('hintBox').textContent='پس از دیدن راه‌حل، بهتر است این معما را بعداً دوباره از ابتدا حل کنی.';$('nextBtn').disabled=false;
}
function reset(){openPuzzle(true)}
function next(){if(pack?.id==='arman-story'){if(window.renderArmanStoryMap)window.renderArmanStoryMap();return}if(index>=puzzles.length-1){renderHome();return}index++;openPuzzle();setMentor(activeMentor,'start')}
document.querySelectorAll('[data-mentor]').forEach(b=>b.addEventListener('click',()=>setMentor(b.dataset.mentor,'start')));$('enterLegend').addEventListener('click',showLegendHall);$('startLegendTrial').addEventListener('click',openLegend);$('legendBack').addEventListener('click',renderHome);$('backHome').addEventListener('click',renderHome);$('resetBtn').addEventListener('click',reset);$('hintBtn').addEventListener('click',hint);$('solutionBtn').addEventListener('click',solution);$('nextBtn').addEventListener('click',next);
window.ROYAL_ACADEMY_STORY_API={startStage(stage){
 const puzzle=data.puzzles.find(p=>p.id===stage.puzzleId);
 if(!puzzle){alert('موقعیت شطرنج این مرحله در بستهٔ آفلاین پیدا نشد.');return}
 activeStoryStage=stage;pack={id:'arman-story',title:'زندگی افسانه‌ای آرمان',tone:'روایت داستانی و شطرنج',description:stage.mission};
 puzzles=[puzzle];index=0;
 $('homeView').hidden=true;$('legendView').hidden=true;$('armanStoryView').hidden=true;$('lessonView').hidden=false;
 $('lessonKicker').textContent='زندگی افسانه‌ای آرمان · فصل '+stage.chapter;
 $('lessonTitle').textContent='مرحلهٔ '+stage.id+' · '+stage.title;
 $('lessonDesc').textContent=stage.story;
 openPuzzle();
 $('puzzleNumber').textContent='مرحلهٔ '+stage.id+' · چالش شطرنج';
 $('questionTitle').textContent=stage.missionTitle;
 $('questionText').textContent=stage.mission+' '+stage.coachLine;
 $('nextBtn').textContent='بازگشت به مسیر آرمان ←';
 setMentor('strategist','start');
 $('mentorSpeech').textContent=stage.coachLine;
}};
loadProgress();renderHome();setMentor(activeMentor,'start');
})();