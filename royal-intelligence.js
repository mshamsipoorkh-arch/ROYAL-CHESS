/* ROYAL CHESS — offline opponent behavior and MIND MIRROR performance tracking */
(() => {
  'use strict';
  const KEY='royal.mindmirror.v1';
  const METRICS=[
    ['accuracy','دقت تصمیم‌گیری'],['speed','سرعت تصمیم‌گیری'],['planning','برنامه‌ریزی'],
    ['planningPower','قدرت برنامه‌ریزی'],['analysis','تحلیل و حل مسئله'],['purpose','هدفمندی'],
    ['foresight','پیش‌بینی و آینده‌نگری'],['risk','مدیریت ریسک'],['adaptability','انعطاف‌پذیری و سازگاری'],
    ['consistency','ثبات عملکرد و شناخت الگو']
  ];
  const personas={
    strategist:{label:'استراتژیست',opponent:'حریف آرام و حسابگر',reactions:['حرکتت را دیدم؛ حالا باید پیامدهایش را هم بسنجی.','در شطرنج، صبر گاهی از حمله قدرتمندتر است.','به ساختار مهره‌ها و امنیت شاه توجه کن.']},
    attacker:{label:'تهاجمی',opponent:'حریف تهاجمی',reactions:['فشار را حفظ کن؛ اما قبل از حمله، خانه‌های شاه را بررسی کن.','فرصت حمله را پیدا کردی؛ مراقب ضدحمله هم باش.','تهدید واقعی از تعداد حرکت‌ها مهم‌تر است.']},
    teacher:{label:'مربی',opponent:'مربی همراه',reactions:['بعد از هر حرکت، یک بار از نگاه حریف به صفحه نگاه کن.','پیش از حرکت، سه چیز را بررسی کن: کیش، گرفتن و تهدید.','اگر نقشه‌ای نداری، مهرهٔ ضعیف‌ترت را بهتر کن.']},
    rival:{label:'رقیب رقابتی',opponent:'رقیب سرسخت',reactions:['این موقعیت هنوز باز است؛ تمرکزت را حفظ کن.','یک حرکت خوب کافی نیست؛ باید ادامه‌اش را هم پیدا کنی.','بازی را با عجله واگذار نکن؛ تهدیدهای حریف را بشمار.']}
  };
  const defaults={persona:'strategist',coach:true,animations:true};
  let prefs=readPrefs(),panel=null,statusNode=null,modal=null,moveCounter=0,session=null,pending=[],turnStartedAt=Date.now(),lastOpponentMove=null;
  function readPrefs(){try{return {...defaults,...JSON.parse(localStorage.getItem('royal.intelligence.preferences')||'{}')}}catch(_){return {...defaults}}}
  function savePrefs(){try{localStorage.setItem('royal.intelligence.preferences',JSON.stringify(prefs))}catch(_){}}
  function readStore(){try{const x=JSON.parse(localStorage.getItem(KEY)||'{}');return {current:x.current||null,records:Array.isArray(x.records)?x.records:[]}}catch(_){return {current:null,records:[]}}}
  let store=readStore();
  if(store.current){session=store.current;pending=(session.moves||[]).filter(m=>m.provisional&&!m.analysisAt).map(m=>({gameId:session.id,moveId:m.id,beforeFen:m.beforeFen,afterFen:m.afterFen,uci:m.uci,mode:session.mode||'ai'}));}
  function persist(){try{store.current=session;localStorage.setItem(KEY,JSON.stringify(store));}catch(e){console.warn('MIND MIRROR local save failed',e);}}
  function clamp(n){return Math.max(0,Math.min(100,Math.round(n)));}
  function material(fen){const board=(String(fen||'').split(' ')[0]||'').split('/'),v={p:1,n:3,b:3,r:5,q:9,k:0};let score=0;for(const row of board)for(const ch of row)if(/[pnbrqk]/i.test(ch)){const n=v[ch.toLowerCase()]||0;score+=ch===ch.toUpperCase()?n:-n;}return score;}
  function inCheck(fen){try{if(typeof window.Chess!=='function')return false;const c=new window.Chess();return c.load(fen)&&c.in_check();}catch(_){return false;}}
  function moveFeatures(m){
    const to=String(m.to||''),from=String(m.from||''),file=to.charAt(0),rank=Number(to.charAt(1));
    const center='cdef'.includes(file)&&[3,4,5,6].includes(rank);
    const development=(m.piece==='n'||m.piece==='b')&&((m.color==='w'&&from.endsWith('1'))||(m.color==='b'&&from.endsWith('8')));
    const castle=!!(m.san&&(/O-O/.test(m.san)));
    const check=!!(m.san&&m.san.includes('+')),mate=!!(m.san&&m.san.includes('#'));
    const tactical=!!(m.capture||m.promotion||check||mate);
    const pawnAdvance=m.piece==='p'&&((m.color==='w'&&rank>=4)||(m.color==='b'&&rank<=5));
    const relieved=inCheck(m.beforeFen)&&!inCheck(m.afterFen);
    return {center,development,castle,check,mate,tactical,pawnAdvance,relieved};
  }
  function average(values){const xs=values.filter(Number.isFinite);return xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;}
  function scoreLoss(lossCp){if(!Number.isFinite(lossCp))return null;const p=Math.max(0,lossCp);if(p<=10)return 100;if(p<=30)return 98-(p-10)*.35;if(p<=60)return 91-(p-30)*.43;if(p<=100)return 78-(p-60)*.45;if(p<=200)return 60-(p-100)*.36;if(p<=400)return 24-(p-200)*.12;return 0;}
  function calcMetrics(entry){
    const f=entry.features,quality=entry.accuracy,loss=entry.lossCp;
    const prev=session.moves.filter(x=>x.accuracy!==null&&Number.isFinite(x.accuracy)).map(x=>x.accuracy);
    const motifKeys=session.moves.map(x=>[x.features?.center?'C':'',x.features?.development?'D':'',x.features?.castle?'K':'',x.features?.tactical?'T':'',x.features?.pawnAdvance?'P':'',x.features?.relieved?'R':''].join('')).filter(Boolean);
    const motifCounts=new Map();motifKeys.forEach(k=>motifCounts.set(k,(motifCounts.get(k)||0)+1));
    const repeatedMotifRate=motifKeys.length?motifKeys.filter(k=>(motifCounts.get(k)||0)>1).length/motifKeys.length*100:0;
    const metrics={
      accuracy:quality,
      speed:quality===null?null:clamp(quality*(.72+.28*Math.max(0,1-Math.abs(Math.log2(Math.max(1000,entry.elapsedMs)/15000))/5))),
      planning:clamp(42+(f.center?18:0)+(f.development?16:0)+(f.castle?18:0)+(f.pawnAdvance?6:0)+(f.tactical?5:0)),
      planningPower:entry.depth?clamp(35+Math.min(35,entry.depth*3)+(entry.bestMove===entry.uci?25:0)+(f.center?5:0)):null,
      analysis:quality===null?null:clamp(quality*.72+(f.tactical?16:0)+(f.relieved?10:0)),
      purpose:clamp(40+(f.center?15:0)+(f.development?15:0)+(f.castle?15:0)+(f.tactical?10:0)+(f.pawnAdvance?5:0)),
      foresight:entry.depth?clamp(30+Math.min(40,entry.depth*3)+(entry.bestMove===entry.uci?25:0)+(quality===null?0:quality*.05)):null,
      risk:loss===null?null:clamp(100-Math.min(100,loss/4)-(inCheck(entry.afterFen)?28:0)),
      adaptability:clamp(42+(f.relieved?28:0)+(lastOpponentMove?.check?18:0)+(f.tactical?8:0)+(quality===null?0:quality*.04)),
      consistency:prev.length<2?null:clamp((100-Math.min(100,Math.sqrt(average(prev.map(v=>(v-average(prev))**2)))*2.1))*.75+repeatedMotifRate*.25)
    };
    return metrics;
  }
  function aggregate(){const out={};for(const [key] of METRICS)out[key]=average((session?.moves||[]).map(m=>m.metrics?.[key]));return out;}
  function refreshCumulative(){
    if(!session)return;const values={};for(const [key] of METRICS)values[key]=[];const accuracies=[];
    for(const move of session.moves){move.cumulativeMetrics={};for(const [key] of METRICS){if(Number.isFinite(move.metrics?.[key]))values[key].push(move.metrics[key]);move.cumulativeMetrics[key]=average(values[key]);}if(Number.isFinite(move.accuracy))accuracies.push(move.accuracy);move.cumulativeAccuracy=average(accuracies);}
  }
  function currentGameId(){return session?.id||'';}
  function beginGame(color='w',mode='ai'){
    if(session&&session.moves?.length&&!session.finishedAt){
      session.status='interrupted';session.finishedAt=new Date().toISOString();store.records.unshift(session);store.records=store.records.slice(0,100);
    }
    session={id:'mm-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),startedAt:new Date().toISOString(),playerColor:color,mode,moves:[],status:'in-progress',finishedAt:null};
    pending=[];moveCounter=0;lastOpponentMove=null;turnStartedAt=Date.now();persist();renderPanel();
  }
  function onMove(move){
    if(!move||!move.afterFen)return;
    mount();moveCounter++;
    const arena=document.getElementById('arena'),board=document.getElementById('board');
    if(arena){arena.dataset.rcPersona=prefs.persona;arena.dataset.rcMotion=prefs.animations?'on':'off';}
    if(board&&prefs.animations){
      const square=board.querySelector('[data-square="'+String(move.to||'').replace(/[^a-h1-8]/g,'')+'"]');
      if(square){square.classList.remove('rc-intel-arrival');void square.offsetWidth;square.classList.add('rc-intel-arrival');}
      if(move.capture)board.classList.add('rc-intel-capture');
      if(move.san&&/[+#]/.test(move.san))board.classList.add('rc-intel-threat');
      window.setTimeout(()=>{if(board.isConnected)board.classList.remove('rc-intel-capture','rc-intel-threat');},650);
    }
    if(move.actor==='opponent'){
      lastOpponentMove={check:!!(move.san&&move.san.includes('+')),capture:!!move.capture,san:move.san};
      turnStartedAt=Date.now();
      const persona=personas[prefs.persona]||personas.strategist;
      if(move.san&&move.san.includes('#'))announce('حریف به مات رسید؛ بازی پایان یافت. برای یادگیری، بازی را از تاریخچه مرور کن.');
      else if(moveCounter%2===0)announce(persona.reactions[moveCounter%persona.reactions.length]);
      else announce(persona.opponent+' حرکتش را انجام داد.');
      if(move.gameOver)finishGame(move.outcome||'draw',move.pgn||'');
      return;
    }
    if(move.actor!=='player'||(session&&move.color!==session.playerColor))return;
    if(!session)beginGame(move.color,'ai');
    if(session.playerColor!==move.color)return;
    const elapsedMs=Math.max(0,Math.min(3600000,Date.now()-turnStartedAt));
    const entry={id:session.moves.length+1,ply:session.moves.length+1,actor:'player',color:move.color,san:move.san,from:move.from,to:move.to,uci:move.from+move.to+(move.promotion||''),capture:!!move.capture,promotion:move.promotion||'',beforeFen:move.beforeFen,afterFen:move.afterFen,elapsedMs,features:null,accuracy:null,lossCp:null,depth:null,bestMove:'',metrics:null,provisional:true,createdAt:new Date().toISOString()};
    entry.features=moveFeatures({...move,beforeFen:entry.beforeFen,afterFen:entry.afterFen});
    entry.metrics=calcMetrics(entry);
    session.moves.push(entry);refreshCumulative();pending.push({gameId:session.id,moveId:entry.id,beforeFen:entry.beforeFen,afterFen:entry.afterFen,uci:entry.uci,mode:session.mode||'ai'});
    turnStartedAt=Date.now();persist();renderPanel();
    if(prefs.coach){const note=feedbackFor(move);if(note)announce(note);else if(moveCounter%4===0){const lines=personas[prefs.persona].reactions;announce(lines[moveCounter%lines.length]);}}
    if(move.gameOver)finishGame(move.outcome||'draw',move.pgn||'');
  }
  function feedbackFor(move){
    const delta=material(move.afterFen)-material(move.beforeFen),ownDelta=move.color==='b'?-delta:delta;
    if(move.san&&move.san.includes('#'))return 'مات! پایان درخشانی بود؛ الگوی حمله‌ات را در تاریخچه نگه دار.';
    if(move.san&&move.san.includes('+'))return 'کیش دادی؛ حالا بررسی کن آیا پس از پاسخ شاه، تهدید دیگری هم باقی می‌ماند.';
    if(move.promotion)return 'ترفیع پیاده انجام شد؛ از برتری مهره‌ای تازه‌ات برای ساختن تهدید استفاده کن.';
    if(move.capture){if(ownDelta>0)return 'گرفتن موفقی بود؛ پس از هر تعویض، امنیت شاه و مهره‌های باقی‌مانده را دوباره بررسی کن.';if(ownDelta<0)return 'این تعویض ممکن است از نظر ارزش مهره‌ها به زیانت باشد؛ امکان پس‌گرفتن را بررسی کن.';return 'تعویض انجام شد؛ ببین کدام مهرهٔ تو پس از این مبادله فعال‌تر می‌شود.';}
    const target=(move.to||'')[0],rank=Number((move.to||'')[1]);
    if((target==='d'||target==='e')&&(rank===4||rank===5))return 'خانهٔ مرکزی را کنترل کردی؛ حالا مهره‌هایت را هماهنگ و شاهت را امن نگه دار.';
    if(inCheck(move.afterFen))return 'حرکتت کیش ایجاد کرد؛ قبل از ادامه، همهٔ پاسخ‌های قانونی حریف را در نظر بگیر.';
    return '';
  }
  function hasPendingEvaluation(){return !!(pending.length&&session&&pending[0].gameId===session.id);}
  function takePendingEvaluation(){if(!hasPendingEvaluation())return null;const item={...pending.shift(),mode:session?.mode||'ai'};persist();return item;}
  function completeEvaluation(result){
    if(!session||!result)return;
    const entry=session.moves.find(x=>x.id===result.moveId);if(!entry)return;
    entry.depth=Number(result.depth)||null;entry.bestMove=String(result.bestMove||'');entry.lossCp=Number.isFinite(result.lossCp)?Math.max(0,result.lossCp):null;
    entry.accuracy=scoreLoss(entry.lossCp);entry.provisional=entry.accuracy===null;entry.metrics=calcMetrics(entry);refreshCumulative();
    entry.analysisAt=new Date().toISOString();persist();renderPanel();renderDashboard();
  }
  function undoLastPlayerMove(){
    if(!session||!session.moves?.length)return;
    if(session.finishedAt){store.records=store.records.filter(x=>x.id!==session.id);session.finishedAt=null;session.status='in-progress';delete session.outcome;}
    const removed=session.moves.pop();refreshCumulative();pending=pending.filter(item=>item.moveId!==removed.id);persist();renderPanel();renderDashboard();
  }
  function finishGame(outcome='draw',pgn=''){
    if(!session||session.finishedAt)return;
    session.status='finished';session.outcome=outcome;session.pgn=pgn;session.finishedAt=new Date().toISOString();
    store.records.unshift(session);store.records=store.records.slice(0,100);persist();renderPanel();renderDashboard();
  }
  function announce(message){if(!statusNode||!statusNode.isConnected)mount();if(statusNode)statusNode.textContent=message;}
  function mountDashboard(){
    if(modal&&modal.isConnected)return;
    modal=document.createElement('section');modal.className='rc-mm-modal';modal.hidden=true;modal.innerHTML='<div class="rc-mm-dialog" role="dialog" aria-modal="true" aria-labelledby="rcMmTitle"><button class="rc-mm-close" type="button" aria-label="بستن">×</button><header><span>ROYAL CHESS · MIND MIRROR</span><h2 id="rcMmTitle">سطح و هوش شطرنجی من</h2><p>شاخص‌های عملکرد از حرکت‌های ثبت‌شدهٔ خودت استخراج می‌شوند؛ این اعداد آزمون روان‌شناختی یا سنجش هوش عمومی نیستند.</p></header><div class="rc-mm-summary" id="rcMmSummary"></div><div class="rc-mm-metrics" id="rcMmMetrics"></div><section class="rc-mm-trend"><h3>روند کیفیت حرکت‌ها</h3><div id="rcMmChart"></div></section><section class="rc-mm-moves"><h3>گزارش حرکت‌به‌حرکت</h3><div id="rcMmMoves"></div></section><section class="rc-mm-moves"><h3>بازی‌های ذخیره‌شده</h3><div id="rcMmGames"></div></section></div>';
    document.body.appendChild(modal);modal.querySelector('.rc-mm-close').addEventListener('click',()=>modal.hidden=true);modal.addEventListener('click',e=>{if(e.target===modal)modal.hidden=true;});
  }
  function openDashboard(){mountDashboard();renderDashboard();modal.hidden=false;}
  function renderDashboard(selected=null){
    if(!modal||!modal.isConnected)return;
    const games=[...(session?.moves?.length?[session]:[]),...store.records].filter((g,i,arr)=>g&&g.moves&&arr.findIndex(x=>x.id===g.id)===i);
    const source=selected||((session?.moves?.length)?session:games[0]||null),moves=source?.moves||[],metrics={};for(const [key] of METRICS)metrics[key]=average(moves.map(x=>x.metrics?.[key]));
    const rated=moves.filter(x=>Number.isFinite(x.accuracy)),overall=average(rated.map(x=>x.accuracy));
    const summary=modal.querySelector('#rcMmSummary');summary.innerHTML='<div><b>'+(overall===null?'—':overall.toFixed(0)+'/100')+'</b><span>دقت میانگین تحلیل‌شده</span></div><div><b>'+moves.length.toLocaleString('fa-IR')+'</b><span>حرکت بازیکن</span></div><div><b>'+rated.length.toLocaleString('fa-IR')+'</b><span>حرکت تحلیل‌شده</span></div>';
    const metricNode=modal.querySelector('#rcMmMetrics');metricNode.innerHTML=METRICS.map(([key,label])=>{const value=metrics[key];return '<div class="rc-mm-metric"><span>'+label+'</span><b>'+(value===null?'در انتظار داده':Math.round(value)+'/100')+'</b><i><em style="width:'+(value===null?0:value)+'%"></em></i></div>';}).join('');
    const values=moves.map(x=>x.accuracy).filter(Number.isFinite),chart=modal.querySelector('#rcMmChart');
    if(values.length>1){const w=640,h=110,pts=values.map((v,i)=>(i/(values.length-1)*w)+','+(h-v/100*h)).join(' ');chart.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="روند دقت حرکت‌ها"><polyline points="'+pts+'" fill="none" stroke="#d8b76c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';}else chart.textContent=values.length?'برای رسم روند به حرکت‌های بیشتری نیاز است.':'هنوز حرکت تحلیل‌شده‌ای ثبت نشده است.';
    const list=modal.querySelector('#rcMmMoves');list.innerHTML=moves.length?moves.map(m=>'<div class="rc-mm-move"><span>'+m.id+'. '+m.san+'</span><b>'+(m.accuracy===null?'در انتظار تحلیل':m.accuracy+'/100')+'</b><small>'+(m.cumulativeAccuracy===null||m.cumulativeAccuracy===undefined?'تجمعی —':'تجمعی '+Math.round(m.cumulativeAccuracy)+'/100')+' · '+(m.provisional?'موقت':'عمق '+(m.depth||'—'))+'</small></div>').join(''):'هنوز بازی‌ای ثبت نشده است.';
    const gamesNode=modal.querySelector('#rcMmGames');gamesNode.innerHTML=games.length?games.map((g,i)=>'<button type="button" class="rc-mm-game" data-game-index="'+i+'"><span>'+new Date(g.startedAt||g.finishedAt||Date.now()).toLocaleString('fa-IR')+'</span><b>'+(g.moves?.length||0)+' حرکت</b><small>'+(g.mode==='bluetooth'?'دوئل بلوتوث · ':'بازی با هوش مصنوعی · ')+(g.status==='interrupted'?'ناتمام':g.outcome==='win'?'پیروزی':g.outcome==='loss'?'شکست':g.outcome==='draw'?'مساوی':'در جریان')+'</small></button>').join(''):'هنوز بازی ذخیره‌شده‌ای وجود ندارد.';
    gamesNode.querySelectorAll('[data-game-index]').forEach(button=>button.addEventListener('click',()=>renderDashboard(games[Number(button.dataset.gameIndex)])));
  }
  function renderPanel(){
    if(!panel||!panel.isConnected)return;
    const moves=session?.moves||[],rated=moves.filter(x=>Number.isFinite(x.accuracy));
    panel.querySelector('#rcMmLive').textContent=moves.length+' حرکت تو · '+rated.length+' تحلیل‌شده';
    panel.querySelector('#rcMmAccuracy').textContent=rated.length?Math.round(average(rated.map(x=>x.accuracy)))+'/100':'—';
    const last=moves[moves.length-1];panel.querySelector('#rcMmProgress').textContent=last?'آخرین حرکت '+last.san+' · '+(last.accuracy===null?'موقت / در انتظار تحلیل':last.accuracy+'/100')+' · میانگین تجمعی '+(last.cumulativeAccuracy===null?'—':Math.round(last.cumulativeAccuracy)+'/100'):'پس از نخستین حرکت تو آغاز می‌شود.';
    const live=panel.querySelector('#rcMmLiveMetrics'),scores=aggregate();live.innerHTML=METRICS.map(([key,label])=>'<div><small>'+label+'</small><b>'+(scores[key]===null?'—':Math.round(scores[key]))+'</b></div>').join('');
  }
  function mount(){
    const menu=document.querySelector('.royal-main-menu');
    if(menu&&!document.getElementById('openMindMirror')){const b=document.createElement('button');b.type='button';b.id='openMindMirror';b.className='home-card royal-action';b.innerHTML='<span class="home-card-icon">◈</span><span class="home-card-copy"><b>سطح و هوش شطرنجی من</b><small>گزارش ده شاخص · تحلیل حرکت‌به‌حرکت</small></span><span class="home-card-arrow">‹</span>';b.addEventListener('click',openDashboard);const history=menu.querySelector('#openHistory');menu.insertBefore(b,history||null);}
    if(!panel||!panel.isConnected){
      const arena=document.getElementById('arena'),turn=arena&&arena.querySelector('.turn-row');if(!arena||!turn)return;
      panel=document.createElement('section');panel.className='rc-intel-panel';panel.setAttribute('aria-label','هوش رفتاری و MIND MIRROR');
      panel.innerHTML='<div class="rc-intel-heading"><span class="rc-intel-sigil">✦</span><div><b>هوش رفتاری رویال</b><small>شخصیت حریف و تحلیل عملکرد تو · آفلاین</small></div><span class="rc-intel-live">LOCAL AI</span></div><div class="rc-intel-controls"><label>شخصیت حریف<select id="rcIntelPersona"><option value="strategist">استراتژیست</option><option value="attacker">تهاجمی</option><option value="teacher">مربی</option><option value="rival">رقیب رقابتی</option></select></label><label class="rc-intel-switch"><input id="rcIntelCoach" type="checkbox"><span>راهنمای آموزشی</span></label><label class="rc-intel-switch"><input id="rcIntelMotion" type="checkbox"><span>جلوه‌های حرکتی</span></label></div><p class="rc-intel-feedback" id="rcIntelFeedback" aria-live="polite">حریف و راهنمای بازی کاملاً روی همین دستگاه اجرا می‌شوند.</p><div class="rc-mm-live"><span id="rcMmLive">هنوز حرکتی ثبت نشده</span><b id="rcMmAccuracy">—</b><small id="rcMmProgress">امتیاز فقط برای حرکت‌های تو ثبت می‌شود.</small><button type="button" id="rcMmOpen">گزارش MIND MIRROR</button></div><div class="rc-mm-live-metrics" id="rcMmLiveMetrics" aria-label="ده شاخص زنده"></div>';
      turn.insertAdjacentElement('afterend',panel);
      panel.querySelector('#rcIntelPersona').value=personas[prefs.persona]?prefs.persona:defaults.persona;
      panel.querySelector('#rcIntelCoach').checked=!!prefs.coach;panel.querySelector('#rcIntelMotion').checked=!!prefs.animations;
      statusNode=panel.querySelector('#rcIntelFeedback');
      panel.querySelector('#rcIntelPersona').addEventListener('change',e=>{prefs.persona=e.target.value;savePrefs();announce('شخصیت حریف تغییر کرد: '+personas[prefs.persona].label+'.');});
      panel.querySelector('#rcIntelCoach').addEventListener('change',e=>{prefs.coach=e.target.checked;savePrefs();announce(prefs.coach?'راهنمای آموزشی روشن شد.':'راهنمای آموزشی خاموش شد.');});
      panel.querySelector('#rcIntelMotion').addEventListener('change',e=>{prefs.animations=e.target.checked;savePrefs();announce(prefs.animations?'جلوه‌های حرکتی روشن شد.':'جلوه‌های حرکتی خاموش شد.');});
      panel.querySelector('#rcMmOpen').addEventListener('click',openDashboard);
    }
    renderPanel();
  }
  function selectMove(candidates,game){
    if(!Array.isArray(candidates)||!candidates.length||!game||typeof game.moves!=='function')return '';
    const legal=game.moves({verbose:true}),byUci=new Map(legal.map(move=>[move.from+move.to+(move.promotion||''),move])),persona=personas[prefs.persona]?prefs.persona:'strategist',scored=[];
    for(const candidate of candidates){const move=byUci.get(candidate&&candidate.uci);if(!move||!Number.isFinite(Number(candidate.score)))continue;let bonus=0;const center=['c3','d3','e3','f3','c4','d4','e4','f4','c5','d5','e5','f5','c6','d6','e6','f6'].includes(move.to),castle=move.flags&&(move.flags.includes('k')||move.flags.includes('q')),development=(move.piece==='n'||move.piece==='b')&&((move.color==='w'&&move.from[1]==='1')||(move.color==='b'&&move.from[1]==='8')),probe=new window.Chess(game.fen()),played=probe.move({from:move.from,to:move.to,promotion:move.promotion||'q'}),givesCheck=!!(played&&/[+#]/.test(played.san));
      if(persona==='attacker'){if(givesCheck)bonus+=.48;if(move.captured)bonus+=.16;if(move.promotion)bonus+=.35;if(center)bonus+=.08;}
      else if(persona==='strategist'){if(center)bonus+=.24;if(castle)bonus+=.22;if(development)bonus+=.13;if(move.captured)bonus+=.04;}
      else if(persona==='teacher'){if(center)bonus+=.12;if(castle)bonus+=.12;if(givesCheck)bonus+=.08;if(move.captured)bonus+=.03;}
      else if(persona==='rival'){if(givesCheck)bonus+=.16;if(move.captured)bonus+=.10;if(center)bonus+=.10;bonus+=(Math.random()-.5)*.12;}
      scored.push({uci:candidate.uci,total:Number(candidate.score)/100+bonus});
    }
    if(!scored.length)return '';scored.sort((x,y)=>y.total-x.total);
    if(persona==='rival'){const near=scored.filter(x=>scored[0].total-x.total<=.22);return near[Math.floor(Math.random()*near.length)].uci;}
    return scored[0].uci;
  }
  function onNewGame(color='w',mode='ai'){beginGame(color,mode);announce('بازی تازه آغاز شد؛ '+(personas[prefs.persona]||personas.strategist).opponent+' آماده است.');}
  function resume(color='w'){if(!session||session.status!=='in-progress')beginGame(color,'ai');else{session.playerColor=color;turnStartedAt=Date.now();persist();}mount();}
  function getPreferences(){return {...prefs};}
  const observer=new MutationObserver(()=>{if(!panel||!panel.isConnected)mount();});
  function start(){const color=localStorage.getItem('royal.color')==='b'?'b':'w';if(session&&!session.finishedAt&&(session.mode==='bluetooth'||(session.moves?.length&&!localStorage.getItem('royal.pgn')))){session.status='interrupted';session.finishedAt=new Date().toISOString();store.records.unshift(session);store.records=store.records.slice(0,100);session=null;pending=[];localStorage.removeItem('royal.pgn');persist();}resume(color);mount();const arena=document.getElementById('arena');if(arena)observer.observe(arena,{childList:true,subtree:true});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  window.RoyalChessIntelligence={onMove,onNewGame,resume,selectMove,getPreferences,hasPendingEvaluation,takePendingEvaluation,completeEvaluation,finishGame,undoLastPlayerMove,openDashboard};
})();