(()=>{'use strict';
const $=id=>document.getElementById(id);
const glyph={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
const storeKey='royal.legendary.islands.v1';
const islands=[
{id:'arman',name:'آرمان',title:'جزیرهٔ انتخاب',symbol:'♜',tone:'emerald',role:'از آکادمی اشرافی تا قهرمانی برای یک جمع',summary:'زندگی پسری که میراث آماده را کنار گذاشت، کارمند ساده شد و با ساختن فرصتی برابر، جام را به همکارانش بازگرداند.',stages:[
['درهای آکادمی','آرمان در نخستین آزمون جدی آکادمی شرکت می‌کند. رادمان از دور بازی را می‌بیند.','پیش از نخستین حرکت، باید خودت را از انتظار دیگران جدا کنی.'],
['میزهای بلند','در مهمانی خانواده با شاگردی آشنا می‌شود که ادامهٔ آموزش برایش دشوار است. آرمان پیشنهاد تمرین مشترک می‌دهد.','فرصت برابر از احترام آغاز می‌شود، نه از ترحم.'],
['رقیب تازه','حریفی با سبکی متفاوت الگوهای همیشگی آرمان را به‌هم می‌ریزد. او باید غرورش را کنار بگذارد.','به نقشهٔ قبلی وفادار نمان؛ به موقعیت وفادار بمان.'],
['بیرون از حصار','تمرین در کافه به آرمان یاد می‌دهد کمک‌کردن بدون شنیدن خواستهٔ دیگری کافی نیست.','گاهی بهترین حرکت، جا دادن به انتخاب دیگری است.'],
['دعوت به سفر','سفر شطرنجی او را از سالن آکادمی بیرون می‌برد و جهان تازه‌ای نشانش می‌دهد.','صفحه همان است؛ جهان پشت آن هر بار تازه می‌شود.'],
['اتاق مدیریت','خانواده از او می‌خواهند مدیریت دارایی‌ها را بپذیرد. او برای تصمیمی سنجیده زمان می‌خواهد.','امنیت را با خواستهٔ واقعی خودت اشتباه نگیر.'],
['دو راهی','آذر از او می‌پرسد آیا روزهای بی‌تشویق را هم به اندازهٔ روزهای پیروزی دوست دارد.','علاقه را با روزهای سختش هم بسنج.'],
['خداحافظی','آرمان محترمانه از مدیریت ثروت خانوادگی کناره می‌گیرد و مسیر مستقلش را انتخاب می‌کند.','انتخاب آزاد، مسئولیت پیامدها را هم دارد.'],
['روزهای ساده','خانهٔ کوچک، قبض‌ها و خستگی تمرین، زندگی مستقل را واقعی‌تر از خیال نشان می‌دهد.','استقامت یعنی پس از خستگی دوباره برگشتن.'],
['کارمند تازه','آرمان در شرکتی معمولی استخدام می‌شود و بدون تکیه به نام خانواده کارش را یاد می‌گیرد.','عنوان شغلی چیزی از ارزش اندیشه کم نمی‌کند.'],
['یک صفحه در استراحت','او صفحهٔ شطرنج را به محل کار می‌آورد و یونس نخستین همکار مشتاق می‌شود.','یک دعوت ساده می‌تواند آغاز یک جمع باشد.'],
['همکاران مشتاق','نیروهایی از بخش‌های مختلف کنار صفحه می‌نشینند و فاصله‌ها کمتر می‌شود.','رقابت سالم باید برای تازه‌کارها هم جا داشته باشد.'],
['پیشنهاد تورنمنت','آرمان تورنمنت داخلی پیشنهاد می‌دهد، اما برنامهٔ فشرده‌اش را با نظر همکاران اصلاح می‌کند.','برنامهٔ خوب، به زندگی واقعی آدم‌ها گوش می‌دهد.'],
['مدیر پشت میز','آرمان مدیر مردد را به یک بازی دوستانه دعوت می‌کند، نه به یک حمایت تشریفاتی.','اعتماد با دستور ساخته نمی‌شود.'],
['نمایندهٔ شرکت','پس از چند دور رقابت، همکاران آرمان را به‌عنوان نماینده انتخاب می‌کنند.','نماینده بودن یعنی شادی و فشار را تنها برای خودت ندانی.'],
['ورود به مسابقات','آرمان وارد تورنمنت رسمی می‌شود و باید اضطراب سالن تازه را مهار کند.','به نام حریف نگاه نکن؛ موقعیت را بخوان.'],
['حریف باتجربه','او مقابل بازیکنی باتجربه قرار می‌گیرد و از موضع دشوار دفاع می‌کند.','بازیکن قوی در موقعیت بد هم درست فکر می‌کند.'],
['نیمه‌نهایی','پیام همکاران فشار را بیشتر می‌کند؛ آرمان دوباره به خود بازی برمی‌گردد.','حمایت را حس کن، اما حرکت را خودت انتخاب کن.'],
['بازی پایانی','آرمان فرصتی را از دست می‌دهد و باید به‌جای ماندن در گذشته، موقعیت تازه را بازی کند.','فرصت ازدست‌رفته برنمی‌گردد؛ صفحهٔ فعلی هنوز پیش روی توست.'],
['قهرمانی برای همه','آرمان جام را به شرکت می‌برد. پدرش می‌آید و برای نخستین بار انتخاب پسرش را بهتر می‌فهمد.','این جام برای جمعی است که فرصت بازی را با هم ساختند.']
]},
{id:'azar',name:'آذر',title:'جزیرهٔ بازگشت',symbol:'⚔',tone:'burgundy',role:'شکست، سکوت، بازبینی و بازگشت',summary:'یک سال میان دو فینال؛ از لحظهٔ شکست تا ساختن رابطه‌ای تازه با بازی و پیروزی.',stages:[
['فینال سال نخست','آذر به فینال رسیده است. یک تصمیم نادرست نتیجه را تغییر می‌دهد. او بازی را می‌بازد و نمی‌خواهد کسی شکستش را کوچک جلوه دهد.','این مسابقه را در نقش آذر بازی کن. حریف، قوی‌ترین حالت واقعی موتور است. نتیجه از صفحه به دست می‌آید.'],
['سکوت','آذر چند روز از سالن دور می‌شود. رادمان به دیدنش می‌رود و بدون نصیحت کنارش می‌ماند.','بازگشت را نمی‌شود به کسی بدهکار بود؛ تصمیمش با خود آذر است.'],
['بازبینی','آذر بازی فینال را از حرکت اول مرور می‌کند و می‌فهمد ترس از نتیجه، پیش از اشتباه آخر آغاز شده بود.','این بار به‌جای یک حرکت، کل بازی و تصمیم‌هایت را ببین.'],
['تمرین دوباره','او با تمرین‌های کوتاه، استراحت و پذیرش اشتباه به صفحه برمی‌گردد. آرمان حریف تمرینی است، نه تصمیم‌گیرندهٔ او.','هدف، بی‌اشتباه بودن نیست؛ فکر کردن حتی هنگام تردید است.'],
['فینال سال دوم','یک سال بعد آذر دوباره به فینال رسیده است. این بار از تردید فرار نمی‌کند و نتیجه را خودش می‌سازد.','فینال دوم را در نقش آذر بازی کن؛ این بار موتور با قدرت کامل پاسخ می‌دهد.']
]},
{id:'radman',name:'رادمان',title:'جزیرهٔ آخرین خانه',symbol:'♔',tone:'ivory',role:'استادی که زخم خودش را پنهان نمی‌کند',summary:'زندگی مردی که از شکست قدیمی گریخت، دوباره به صفحه برگشت و یاد گرفت تجربه را به پرسش تبدیل کند.',stages:[
['نخستین صفحه','رادمان جوان در خانواده‌ای معمولی با صفحه‌ای دست‌دوم آشنا می‌شود. شطرنج برایش راهی برای دیدن جهان‌های تازه است.','هر بازی از یک پرسش آغاز می‌شود؛ امروز چه چیزی را می‌خواهی بفهمی؟'],
['استاد جوان','او با پشتکار به مربی‌گری می‌رسد، اما می‌فهمد دانستن پاسخ با توانایی آموزش دادن یکی نیست.','به‌جای نشان دادن جواب، راه دیدنش را پیدا کن.'],
['سال‌های مسابقه','رادمان در رقابت‌های جدی تجربه می‌اندوزد و با برد و باخت، معنای صبر را یاد می‌گیرد.','برتری را فقط زمانی باور کن که بتوانی حفظش کنی.'],
['موقعیت برتر','در یک بازی مهم، رادمان موقعیت برنده‌ای دارد؛ عجله می‌کند و فرصت را از دست می‌دهد.','هیچ موقعیتی پیش از پایان بازی تمام نشده است.'],
['دوری از صفحه','پس از آن شکست، رادمان مدتی از مسابقه فاصله می‌گیرد و به خودش می‌گوید دیگر اشتباه نخواهد کرد.','فرار از صفحه، اشتباه را درمان نمی‌کند.'],
['بازگشت آرام','او بازی قدیمی را نگه می‌دارد و روزی تصمیم می‌گیرد آن را دوباره بررسی کند.','بازی‌های دشوار را هم نگه دار؛ آن‌ها بخشی از تو هستند.'],
['شاگردان تازه','رادمان به‌جای سخنرانی، با پرسش‌های کوتاه به آرمان و آذر کمک می‌کند مسیر خودشان را پیدا کنند.','استاد خوب به‌جای تصمیم گرفتن، دیدن را ممکن می‌کند.'],
['راز ناگفته','آرمان و آذر بازی قدیمی او را می‌بینند. رادمان از اشتباه خود می‌گوید، بی‌آنکه آن را پنهان کند.','تجربه یعنی بتوانی از زخمت حرف بزنی، نه اینکه وانمود کنی زخمی نبوده.']
]}
];
let current=null,stage=null,game=null,worker=null,selected=null,engineReady=false,engineBusy=false,uciBuffer='',engineTimer=null;
function progress(){try{return JSON.parse(localStorage.getItem(storeKey)||'{}')}catch{return{}}}
function saveComplete(){const p=progress();p[current.id]=Array.isArray(p[current.id])?p[current.id]:[];if(!p[current.id].includes(stage.number))p[current.id].push(stage.number);localStorage.setItem(storeKey,JSON.stringify(p))}
function levelFor(island,n){if(island.id==='azar')return n===1||n===5?100:[28,42,60][n-2];return Math.round(20+80*(n-1)/(island.stages.length-1))}
function renderHub(){
 ['homeView','lessonView','legendView','armanStoryView'].forEach(id=>{const el=$(id);if(el)el.hidden=true});
 let host=$('legendaryIslandsView');if(!host){host=document.createElement('section');host.id='legendaryIslandsView';host.className='view legendary-islands-view';$('homeView').parentNode.insertBefore(host,$('homeView').nextSibling)}
 const p=progress();
 host.hidden=false;
 host.innerHTML='<button class="back-btn" id="islandHubBack">→ بازگشت به آکادمی</button><header class="island-hub-hero"><small>ROYAL CHESS · LEGENDARY LIVES</small><h1>سه زندگی؛ سه مسیر؛ یک صفحه</h1><p>هر جزیره روایت کامل یک زندگی است. هر مرحله با یک مسابقهٔ کامل از شروع استاندارد بازی می‌شود؛ نه معمای کوتاه و نه حرکت از پیش تعیین‌شده.</p></header><div class="island-grid">'+islands.map(i=>{const done=(p[i.id]||[]).length;return '<article class="life-island island-'+i.tone+'"><div class="island-art"><span>'+i.symbol+'</span><small>ISLAND '+String(islands.indexOf(i)+1).padStart(2,'0')+'</small></div><div class="island-copy"><small>'+i.role+'</small><h2>'+i.title+'</h2><p>'+i.summary+'</p><div class="island-progress"><span>'+done+' از '+i.stages.length+' مسابقه</span><i><b style="width:'+Math.round(done/i.stages.length*100)+'%"></b></i></div><button data-island="'+i.id+'">ورود به جزیره ←</button></div></article>'}).join('')+'</div>';
 $('islandHubBack').onclick=()=>{host.hidden=true;$('homeView').hidden=false};
 host.querySelectorAll('[data-island]').forEach(b=>b.onclick=()=>renderIsland(islands.find(i=>i.id===b.dataset.island)));
}
function renderIsland(island){
 current=island;const p=progress(),done=p[island.id]||[];
 const host=$('legendaryIslandsView');host.hidden=false;const activeMatch=$('storyMatchView');if(activeMatch)activeMatch.hidden=true;
 host.innerHTML='<button class="back-btn" id="islandBack">→ بازگشت به جزیره‌ها</button><header class="island-detail island-'+island.tone+'"><div class="island-symbol">'+island.symbol+'</div><div><small>'+island.role+'</small><h1>'+island.title+'</h1><p>'+island.summary+'</p><b>'+done.length+' از '+island.stages.length+' مسابقه تکمیل شده</b></div></header><div class="island-stage-map">'+island.stages.map((s,n)=>{const level=levelFor(island,n+1),open=n===0||done.includes(n)||done.includes(n-1);return '<article class="island-stage '+(done.includes(n+1)?'is-complete':'')+'"><span class="stage-node">'+String(n+1).padStart(2,'0')+'</span><div><small>مرحله '+(n+1)+' · قدرت موتور '+level+'/100</small><h3>'+s[0]+'</h3><p>'+s[1]+'</p></div><button data-stage="'+(n+1)+'" '+(!open?'disabled':'')+'>'+(done.includes(n+1)?'بازی دوباره':open?'شروع مسابقه':'قفل‌شده')+'</button></article>'}).join('')+'</div>';
 $('islandBack').onclick=renderHub;
 host.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>beginStory(island,Number(b.dataset.stage)));
}
function beginStory(island,n){current=island;stage={number:n,title:island.stages[n-1][0],story:island.stages[n-1][1],line:island.stages[n-1][2],level:levelFor(island,n)};showScene('intro')}
function showScene(phase,result=''){
 if(phase==='outro'){const activeMatch=$('storyMatchView');if(activeMatch)activeMatch.hidden=true}
 let layer=$('islandStoryDialog');if(!layer){layer=document.createElement('div');layer.id='islandStoryDialog';layer.className='island-dialog';document.body.appendChild(layer)}
 const person=current.name;
 layer.innerHTML='<div class="island-dialog-card"><small>ROYAL CHESS · '+(phase==='intro'?'پیش‌درآمد داستان':'پایان مسابقه')+'</small><h2>'+person+' · '+stage.title+'</h2><p>'+stage.story+'</p><blockquote>'+stage.line+'</blockquote>'+(result?'<p class="match-result">'+result+'</p>':'')+'<button id="islandDialogContinue">'+(phase==='intro'?'ورود به مسابقهٔ کامل':'بازگشت به جزیره')+' ←</button></div>';
 layer.hidden=false;$('islandDialogContinue').onclick=()=>{layer.hidden=true;if(phase==='intro')startMatch();else renderIsland(current)};
}
function matchView(){let v=$('storyMatchView');if(!v){v=document.createElement('section');v.id='storyMatchView';v.className='view story-match-view';$('homeView').parentNode.insertBefore(v,$('homeView').nextSibling)}return v}
function startMatch(){
 if(typeof Chess!=='function'){alert('کتابخانهٔ شطرنج بارگذاری نشده است.');return}
 game=new Chess();selected=null;engineReady=false;engineBusy=false;const v=matchView();
 ['homeView','legendaryIslandsView','armanStoryView','lessonView','legendView'].forEach(id=>{if($(id))$(id).hidden=true});
 v.hidden=false;v.innerHTML='<button id="matchExit" class="back-btn">→ خروج از مسابقه</button><header class="story-match-head"><small>'+current.name+' · '+stage.title+'</small><h1>مسابقهٔ کامل داستانی</h1><p>تو در نقش '+current.name+' بازی می‌کنی · قدرت موتور: <b>'+stage.level+'/100</b> · سفید با توست.</p></header><div class="story-match-layout"><div class="story-board-wrap"><div id="storyBoard" class="story-board"></div><div class="story-match-status" id="storyMatchStatus">در حال راه‌اندازی موتور شطرنج…</div><div class="story-match-controls"><button id="storyResign">تسلیم</button><button id="storyRestart">شروع دوباره</button></div></div><aside class="story-match-coach"><b>'+current.name+' در این مسابقه</b><p>'+stage.line+'</p><small>بازی از وضعیت استاندارد آغاز می‌شود. همهٔ حرکت‌ها آزاد و نتیجه واقعی است.</small><ol id="storyMoveList"></ol></aside></div>';
 $('matchExit').onclick=()=>{stopEngine();v.hidden=true;renderIsland(current)};
 $('storyRestart').onclick=()=>{stopEngine();startMatch()};
 $('storyResign').onclick=()=>finishMatch('با تسلیم بازیکن');
 drawBoard();launchEngine();
}
function drawBoard(){
 const host=$('storyBoard');if(!host||!game)return;host.innerHTML='';
 const board=game.board();
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){
  const sq=String.fromCharCode(97+c)+(8-r),piece=board[r][c],cell=document.createElement('button');
  cell.type='button';cell.className='story-square '+((r+c)%2?'dark':'light')+(selected===sq?' selected':'');cell.dataset.square=sq;
  if(piece){const span=document.createElement('span');span.className='story-piece '+(piece.color==='w'?'white':'black');span.textContent=glyph[piece.color+piece.type];cell.appendChild(span)}
  cell.onclick=()=>humanSquare(sq);host.appendChild(cell);
 }
 const moves=game.history();$('storyMoveList').innerHTML=moves.map((m,i)=>i%2===0?'<li>'+(Math.floor(i/2)+1)+'. '+m+'</li>':null).filter(Boolean).join('');
}
function humanSquare(sq){
 if(!game||game.game_over()||!engineReady||engineBusy||game.turn()!=='w')return;
 const piece=game.get(sq);
 if(selected){let move=game.move({from:selected,to:sq,promotion:'q'});if(move){selected=null;drawBoard();if(game.game_over())return finishMatch();engineTurn();return}}
 if(piece&&piece.color==='w'){selected=sq;drawBoard()}
}
function launchEngine(){
 try{worker=new Worker('../engine/runtime/stockfish.js')}catch(e){$('storyMatchStatus').textContent='موتور محلی اجرا نشد: '+e.message;return}
 worker.onmessage=e=>{const raw=typeof e.data==='string'?e.data:e.data?.toString?.()||'';onEngineLine(raw)};
 worker.onerror=e=>{$('storyMatchStatus').textContent='خطای موتور: '+(e.message||'بارگذاری ناموفق')};
 worker.postMessage('uci');
}
function onEngineLine(raw){
 uciBuffer+=raw+'\n';const lines=uciBuffer.split(/\r?\n/);uciBuffer=lines.pop()||'';
 for(const line of lines){
  if(line==='uciok'){
   worker.postMessage('setoption name Threads value 1');worker.postMessage('setoption name Hash value 64');
   if(stage.level<100){const elo=Math.round(1320+(stage.level-1)*(3190-1320)/99);worker.postMessage('setoption name UCI_LimitStrength value true');worker.postMessage('setoption name UCI_Elo value '+elo)}
   else worker.postMessage('setoption name UCI_LimitStrength value false');
   worker.postMessage('isready');
  }else if(line==='readyok'){engineReady=true;$('storyMatchStatus').textContent='موتور آماده است؛ حرکت نخست را انجام بده.'}
  else if(line.startsWith('bestmove ')){engineBusy=false;clearTimeout(engineTimer);const u=line.split(/\s+/)[1];if(!u||u==='(none)'){finishMatch();continue}const move=game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});if(!move){$('storyMatchStatus').textContent='پاسخ موتور نامعتبر بود؛ مسابقه متوقف شد.';stopEngine();continue}drawBoard();if(game.game_over())finishMatch();else $('storyMatchStatus').textContent='نوبت توست.'}
 }
}
function engineTurn(){
 if(!worker||!engineReady||engineBusy)return;
 engineBusy=true;$('storyMatchStatus').textContent='موتور در حال محاسبه است…';
 worker.postMessage('position fen '+game.fen());
 const ms=stage.level===100?9000:Math.round(900+stage.level*65);
 worker.postMessage('go movetime '+ms);
 engineTimer=setTimeout(()=>{if(engineBusy){$('storyMatchStatus').textContent='موتور بیش از حد منتظر ماند؛ بازی را دوباره راه‌اندازی کن.';engineBusy=false}},Math.max(20000,ms+10000));
}
function stopEngine(){clearTimeout(engineTimer);if(worker){try{worker.postMessage('quit');worker.terminate()}catch{}worker=null}engineReady=false;engineBusy=false}
function finishMatch(extra=''){
 stopEngine();const result=game.in_checkmate()?(game.turn()==='w'?'باخت شخصیت داستانی':'برد شخصیت داستانی'):game.in_draw()?'مساوی':extra||'بازی پایان یافت';
 const pgn=game.pgn();saveComplete();
 const v=matchView();v.innerHTML='<button id="matchResultBack" class="back-btn">→ بازگشت به جزیره</button><div class="match-end-card"><span>♛</span><small>ROYAL CHESS · نتیجهٔ واقعی</small><h1>'+result+'</h1><p>'+current.name+' · '+stage.title+'</p><p>قدرت موتور: '+stage.level+'/100 · حرکت‌ها: '+game.history().length+'</p><pre>'+pgn+'</pre><button id="matchResultContinue">ادامهٔ داستان ←</button></div>';
 $('matchResultBack').onclick=()=>renderIsland(current);$('matchResultContinue').onclick=()=>showScene('outro',result);
}
document.addEventListener('click',e=>{const b=e.target.closest('#openArmanStory');if(!b)return;e.preventDefault();e.stopImmediatePropagation();renderHub()},true);
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement&&e.target.classList.contains('mentor-face')){e.target.hidden=true;const p=e.target.parentElement;if(p)p.classList.add('portrait-fallback')}},true);
window.ROYAL_LEGENDARY_ISLANDS=islands;
window.ROYAL_ACADEMY_STORY_API={startStage(stage){beginStory(islands[0],stage.id)}};
})();
