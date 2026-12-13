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
 strategist:{name:'آرمان',role:'استاد استراتژی و طرح‌ریزی',icon:'♜',tag:'نگاه راهبردی',home:'خوش آمدی. قبل از هر حرکت، اول نقشهٔ صفحه را بخوان: تهدیدها، خانه‌های ضعیف و بدترین مهره‌ات کدام‌اند؟',start:'من آرمانم. عجله نکن؛ اول ببین حریف چه تهدیدی ساخته و کدام مهره‌ات کم‌کار است. بعد نامزدهای حرکت را مقایسه می‌کنیم.',correct:'خوب بود. حالا فقط به خود حرکت نگاه نکن؛ ببین بعد از آن کدام مهره فعال‌تر شد و چه خانه‌ای را کنترل کردی.',wrong:'این حرکت قانونی بود، اما نقشه‌ات را جلو نمی‌برد. یک لحظه مکث کن: تهدید فوری حریف چیست و کدام مهره‌ات هنوز بازی نمی‌کند؟',finish:'آفرین. یک تصمیم خوب وقتی ارزشمند است که دلیلش را هم بفهمی. همین ایده را در بازی بعدی آگاهانه جست‌وجو کن.',hint:'برای پیدا کردن نامزدها، از تهدیدهای حریف شروع کن؛ بعد حرکت‌هایی را بررسی کن که چند مهره را هم‌زمان فعال می‌کنند.'},
 tactician:{name:'آذر',role:'استاد تاکتیک و محاسبه',icon:'⚔',tag:'میز محاسبه',home:'من آذرم؛ اینجا حدس نمی‌زنیم. کیش‌ها، گرفتن‌ها و تهدیدها را به ترتیب بررسی می‌کنیم و خط را تا انتها می‌بینیم.',start:'صفحه را مثل یک معما بخوان: اول کیش‌ها، بعد گرفتن‌ها، بعد تهدیدهای مستقیم. هر شاخه‌ای که انتخاب می‌کنی باید پاسخ حریف را هم داشته باشد.',correct:'دقیق! حالا پاسخ اجباری حریف را هم حساب کن. یک حرکت خوب بدون دیدن جواب طرف مقابل، هنوز محاسبهٔ کامل نیست.',wrong:'این شاخه به جواب اصلی نمی‌رسد. از خودت بپرس: آیا کیش یا گرفتن قوی‌تری وجود دارد؟ پاسخ حریف به حرکتت چیست؟',finish:'ترکیب را کامل دیدی! نکتهٔ مهم این است که حرکت اول را تنها نبینی؛ ارزش تاکتیک در کل خط اجباری آن است.',hint:'از بررسی اجباری‌ها شروع کن: کیش، گرفتن، تهدید. سپس پاسخ‌های حریف را یکی‌یکی حذف کن.'},
 endgame:{name:'رادمان',role:'استاد آخر‌بازی و تکنیک',icon:'♔',tag:'تکنیک و دقت',home:'من رادمانم. می‌خواهم یاد بگیری برتری کوچک را حفظ کنی، شاه را فعال کنی و آخر‌بازی را با صبر ببری.',start:'حتی در یک ترکیب تاکتیکی، پایان خط مهم است. بعد از هر تبادل، ارزش مهره‌ها، امنیت شاه و پیادهٔ آزاد را دوباره بسنج.',correct:'حرکت خوبی بود. حالا نتیجهٔ نهایی را ارزیابی کن: چه چیزی باقی می‌ماند و آیا برتری‌ات قابل تبدیل به پیروزی است؟',wrong:'به نتیجهٔ نهایی خط فکر کن. شاید حرکت فعلی جذاب باشد، اما آیا پس از تبادل‌ها وضعیت بهتری خواهی داشت؟',finish:'تبریک. شطرنج فقط پیدا کردن ضربه نیست؛ تبدیل برتری به نتیجه هم هنر می‌خواهد. این صبر را حفظ کن.',hint:'یک قدم جلوتر از حرکتت را ببین: بعد از پاسخ حریف چه مهره‌هایی می‌مانند و شاه کجا باید فعال شود؟'}
};
let activeMentor='strategist';
function mentorLine(kind){
 const m=MENTORS[activeMentor]||MENTORS.strategist,p=puzzles[index];
 const motif=p&&Array.isArray(p.motifsFa)&&p.motifsFa.length?p.motifsFa.slice(0,2).join(' و '):'الگوی تاکتیکی';
 if(kind==='start'&&pack?.id==='legend')return m.start+' در این موقعیت، ایده‌های '+motif+' را هم زیر نظر بگیر.';
 if(kind==='correct'&&pack?.id==='legend')return m.correct+' ترکیب چندایده‌ای '+motif+' را تا پایان دنبال کن.';
 return m[kind]||m.start;
}
function setMentor(id,kind='start'){
 if(!MENTORS[id])return;activeMentor=id;const m=MENTORS[id];
 document.querySelectorAll('[data-mentor]').forEach(b=>{const on=b.dataset.mentor===id;b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',String(on));});
 const avatar=$('lessonCoachAvatar'),name=$('lessonCoachName'),role=$('lessonCoachRole'),speech=$('mentorSpeech'),tag=$('mentorTag');
 if(avatar)avatar.textContent=m.icon;if(name)name.textContent=m.name;if(role)role.textContent=m.role;if(tag)tag.textContent='گفت‌وگوی '+m.name+' · '+m.tag;
 if(speech)speech.textContent=mentorLine(kind);
 const homeIcon=$('homeMentorIcon'),homeName=$('homeMentorName'),homeLine=$('homeMentorLine');
 if(homeIcon)homeIcon.textContent=m.icon;if(homeName)homeName.textContent=m.name+' · '+m.role;if(homeLine)homeLine.textContent=m.home;
}
function speakMentor(){
 const inLesson=!$('lessonView')?.hidden;const text=inLesson?($('mentorSpeech')?.textContent||''):($('homeMentorLine')?.textContent||'');if(!text)return;
 if(!('speechSynthesis'in window)||!('SpeechSynthesisUtterance'in window)){feedback('خواندن صوتی در این دستگاه در دسترس نیست؛ گفت‌وگوی نوشتاری فعال است.','');return;}
 window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='fa-IR';utterance.rate=.92;utterance.pitch=1;window.speechSynthesis.speak(utterance);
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
 $('legendStatus').textContent=!contentReady?'بستهٔ چالش‌های لجند در نسخهٔ توسعه بارگذاری نشده است؛ نسخهٔ کامل هنگام ساخت برنامه دریافت و به‌صورت آفلاین بسته‌بندی می‌شود.':gate.unlocked?'شایستگی ورود تأیید شد؛ '+data.legendPuzzles.length+' چالش چندایده‌ای آماده است.':'برای ورود، دست‌کم ۸۰٪ هر فصل تاکتیکی را در تلاش اول و بدون راهنما حل کن.';
 button.disabled=!gate.unlocked||!contentReady;button.innerHTML=!contentReady?'بستهٔ لجند آماده نیست <span>♜</span>':gate.unlocked?'ورود به آکادمی لجند <span>♜</span>':'دروازه هنوز بسته است <span>♜</span>';
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderHome(){
 $('homeView').hidden=false;$('lessonView').hidden=true;
 $('totalCount').textContent=data.puzzles.length+' معمای پایه · '+(Array.isArray(data.legendPuzzles)?data.legendPuzzles.length:0)+' چالش لجند';
 $('packGrid').innerHTML=data.packs.map(p=>{const list=data.puzzles.filter(x=>x.pack===p.id),done=list.filter(x=>solved.has(x.id)).length,ratio=list.length?done/list.length*100:0;
 return '<button class="pack-card" data-pack="'+p.id+'"><span class="pack-icon">'+p.icon+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.subtitle)+'</p><div class="pack-foot"><span>'+list.length+' معما در نمونه</span><b>'+done+' حل‌شده</b></div><div class="pack-progress"><i style="width:'+ratio+'%"></i></div></button>'}).join('');
 document.querySelectorAll('[data-pack]').forEach(b=>b.addEventListener('click',()=>openPack(b.dataset.pack)));
 renderLegendGate();
}
function openPack(id){pack=data.packs.find(p=>p.id===id);puzzles=data.puzzles.filter(p=>p.pack===id);index=0;$('homeView').hidden=true;$('lessonView').hidden=false;$('lessonKicker').textContent='مسیر یادگیری · '+pack.tone;$('lessonTitle').textContent=pack.title;$('lessonDesc').textContent=pack.description;openPuzzle();setMentor(activeMentor,'start')}
function openLegend(){
 const candidates=Array.isArray(data.legendPuzzles)?data.legendPuzzles:[];
 if(!legendGate().unlocked||candidates.length<30)return;
 pack={id:'legend',title:'آکادمی لجند',tone:'محاسبهٔ چندمرحله‌ای',description:'در این چالش‌ها باید خط اصلی را چند حرکت جلوتر ببینی. پس از هر حرکت، پاسخ اجباری حریف را روی صفحه دنبال کن و ایدهٔ ترکیب را تا پایان محاسبه کن.'};
 puzzles=candidates;index=0;$('homeView').hidden=true;$('lessonView').hidden=false;$('lessonKicker').textContent='مرحلهٔ نخبگان · LEGEND TRIAL';$('lessonTitle').textContent=pack.title;$('lessonDesc').textContent=pack.description;openPuzzle();setMentor(activeMentor,'start');
}
function openPuzzle(preserveEvidence=false){
 if(!puzzles.length)return;
 const p=puzzles[index];game=new Chess(p.fen);selected=null;expectedIndex=0;if(!preserveEvidence){hintStage=0;showingSolution=false;attempts=0;mistakes=0;currentAttemptId='academy-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);recordAttemptEvent('started');}else recordAttemptEvent('reset');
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
 let move=null;try{move=game.move({from,to:sq,promotion:'q'})}catch{}
 if(!move){mistakes++;recordAttemptEvent('illegal_move',{from,to:sq});draw();feedback('این حرکت قانونی نیست. مسیر مهره را دوباره بررسی کن.','bad');return}
 const uci=move.from+move.to+(move.promotion||'');const expected=puzzles[index].solution[expectedIndex];
 if(uci!==expected){mistakes++;recordAttemptEvent('wrong_move',{uci,expectedIndex});game.undo();draw();feedback('حرکت قانونی است، اما بهترین ادامه نیست. تهدید حریف و خانه‌های حساس را دوباره بررسی کن.','bad');return}
 recordAttemptEvent('correct_move',{uci,ply:expectedIndex+1});expectedIndex++;draw();
 if(expectedIndex>=puzzles[index].solution.length){finish();return}
 const reply=puzzles[index].solution[expectedIndex];const replyMove=applyUci(reply);
 if(!replyMove){feedback('خط پاسخ این معما نیاز به بازبینی دارد. این مورد را گزارش کن.','bad');return}
 expectedIndex++;draw();
 if(expectedIndex>=puzzles[index].solution.length){finish();return}
 feedback('خوب دیدی. حریف پاسخ داد: '+replyMove.san+'؛ حالا ادامه را محاسبه کن.','');$('mentorSpeech').textContent=mentorLine('correct');
}
function feedback(msg,type){$('feedback').className='feedback '+(type||'');$('feedback').textContent=msg};const mentorKind=type==='good'?'correct':type==='bad'?'wrong':'correct';$('mentorSpeech').textContent=mentorLine(mentorKind)
function finish(){
 const clean=mistakes===0&&hintStage===0&&!showingSolution;recordAttemptEvent('completed',{clean,solutionPlies:puzzles[index].solution.length});
 solved.add(puzzles[index].id);if(clean)cleanSolved.add(puzzles[index].id);save();$('lessonProgress').textContent=puzzles.filter(x=>solved.has(x.id)).length+' / '+puzzles.length;
 $('streakLabel').textContent='پیشرفت این فصل: '+Math.round(puzzles.filter(x=>solved.has(x.id)).length/puzzles.length*100)+'٪';
 feedback('آفرین! خط اصلی را درست پیدا کردی. حالا دلیل تاکتیکی حرکت را به خاطر بسپار.','good');$('mentorSpeech').textContent=mentorLine('finish');
 $('explainBox').hidden=false;$('explainBox').textContent=pack.id==='legend'?'این خط چندمرحله‌ای را دوباره مرور کن. برچسب‌های ثبت‌شده برای این موقعیت: '+(Array.isArray(puzzles[index].motifsFa)?puzzles[index].motifsFa.join('، '):'ترکیب چندایده‌ای')+'. درجهٔ منبع: '+puzzles[index].rating+'.':'این الگوی تاکتیکی را در موقعیت‌های تازه هم جست‌وجو کن: '+pack.description;
 $('nextBtn').disabled=false;draw();
}
function hint(){
 const line=puzzles[index].solution;if(expectedIndex>=line.length)return;
 hintStage=Math.min(2,hintStage+1);recordAttemptEvent('hint_used',{stage:hintStage});$('mentorSpeech').textContent=mentorLine('hint');const current=line[expectedIndex],from=current.slice(0,2),to=current.slice(2,4);
 $('hintBox').hidden=false;$('hintBox').textContent=hintStage===1?'راهنمایی اول: مهرهٔ درست را پیدا کن؛ از خانهٔ '+from+' شروع می‌شود.':'راهنمایی دوم: مهره را از '+from+' به '+to+' ببر.';
 draw(hintStage===1?[from]:[from,to]);
}
function solution(){
 showingSolution=true;recordAttemptEvent('solution_revealed');
 const line=puzzles[index].solution;while(expectedIndex<line.length){const m=applyUci(line[expectedIndex]);if(!m){feedback('راه‌حل این موقعیت نیاز به بازبینی دارد.','bad');return}expectedIndex++}
 draw();feedback('راه‌حل کامل نمایش داده شد. این معما را به‌عنوان پاسخ مستقل ثبت نمی‌کنیم.','');$('hintBox').hidden=false;$('hintBox').textContent='پس از دیدن راه‌حل، بهتر است این معما را بعداً دوباره از ابتدا حل کنی.';$('nextBtn').disabled=false;
}
function reset(){openPuzzle(true)}
function next(){if(index>=puzzles.length-1){renderHome();return}index++;openPuzzle();}
document.querySelectorAll('[data-mentor]').forEach(b=>b.addEventListener('click',()=>setMentor(b.dataset.mentor,'start')));$('homeMentorSpeak')?.addEventListener('click',speakMentor);$('lessonMentorSpeak')?.addEventListener('click',speakMentor);$('enterLegend').addEventListener('click',openLegend);$('backHome').addEventListener('click',renderHome);$('resetBtn').addEventListener('click',reset);$('hintBtn').addEventListener('click',hint);$('solutionBtn').addEventListener('click',solution);$('nextBtn').addEventListener('click',next);
loadProgress();renderHome();
})();