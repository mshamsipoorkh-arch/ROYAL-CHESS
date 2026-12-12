/* ROYAL CHESS — mobile-first chess arena */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const boardEl=$('board'),message=$('gameMessage'),turnLabel=$('turnLabel'),engineStatus=$('engineStatus'),engineDepth=$('engineDepth'),evaluationText=$('evaluationText'),evaluationFill=$('evaluationFill'),bestLine=$('bestLine'),positionStatus=$('positionStatus'),moveHistoryEl=$('moveHistory'),moveCountEl=$('moveCount');
  const glyph={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
  const files='abcdefgh';
  let game=null,selected=null,legal=[],flipped=false,lastMove=null;
  let engine=null,engineReady=false,engineThinking=false,enginePending=false,gameEpoch=0,searchEpoch=-1,engineJobKind='idle';
  let reviewPosition=null,reviewMoves=[],reviewIndex=0,analysisQueue=[],analysisRunning=false,analysisCurrent=null,analysisResults=[],analysisTimer=null;
  let skill=Number(localStorage.getItem('royal.level')||(localStorage.getItem('royal.skill')?((Number(localStorage.getItem('royal.skill'))-1)*5+1):1));if(!Number.isInteger(skill)||skill<1||skill>100)skill=36;let savePrefs=localStorage.getItem('royal.save')!=='false';
  function readSavedSkill(){const value=Number(localStorage.getItem('royal.level'));return Number.isInteger(value)&&value>=1&&value<=100?value:null;}
  let deferredInstall=null;
  const difficultyName={1:'تازه‌کار',2:'مبتدی',3:'مبتدی',4:'آموزشی',5:'آموزشی',6:'نوآموز',7:'نوآموز',8:'متوسط',9:'متوسط',10:'متوسط',11:'باتجربه',12:'باتجربه',13:'پیشرفته',14:'پیشرفته',15:'حرفه‌ای',16:'حرفه‌ای',17:'استاد',18:'استاد',19:'بزرگ‌استاد',20:'بزرگ‌استاد'};
  // Keep all 100 selector values meaningful; the labels form 20 named bands.
  function difficultyTier(value=skill){return Math.max(1,Math.min(20,Math.ceil(Math.max(1,Math.min(100,value))/5)));}
  function engineSkill(){return Math.round((Math.max(1,Math.min(100,skill))-1)*20/99);}
  function engineElo(){return Math.round(1320+(Math.max(41,Math.min(100,skill))-41)*(3190-1320)/59);}
  function weakMoveChance(){return skill>=41?0:Math.max(.04,.88-((skill-1)/39)*.84);}
  function engineThinkTime(){return Math.round(220+skill*14);}
  function applyEngineDifficulty(){
    if(!engine)return;
    engine.postMessage('setoption name Skill Level value '+engineSkill());
    engine.postMessage('setoption name UCI_LimitStrength value '+(skill>=41?'true':'false'));
    if(skill>=41)engine.postMessage('setoption name UCI_Elo value '+engineElo());
    engine.postMessage('setoption name MultiPV value 1');
  }
  function levelTitle(n){const band=Math.min(20,Math.ceil(n/5));return difficultyName[band]||'پیشرفته';}
  function status(text,ok=false){engineStatus.textContent=text;engineStatus.dataset.ready=ok?'true':'false';}
  function initEngine(){
    if(!('Worker'in window)){status('مرورگر از موتور پشتیبانی نمی‌کند');return;}
    try{
      engine=new Worker(new URL('./engine/stockfish-loader.js',document.baseURI),{type:'classic'});
      engine.onmessage=e=>{
        const line=String(e.data||'').trim();
        if(line==='uciok'){engine.postMessage('setoption name Threads value 1');engine.postMessage('setoption name Hash value 32');applyEngineDifficulty();engine.postMessage('isready');return;}
        if(line==='readyok'){engineReady=true;status('Stockfish 18 · آماده',true);if(enginePending){enginePending=false;requestEngineMove();}if($('analysisModal')&&!$('analysisModal').hidden&&!analysisRunning)startEngineReview();return;}
        if(line.startsWith('info ')){
          const depth=line.match(/\bdepth (\d+)/),cp=line.match(/\bscore cp (-?\d+)/),mate=line.match(/\bscore mate (-?\d+)/);
          if(depth&&engineThinking){status('Stockfish 18 · عمق '+depth[1],true);engineDepth.textContent='عمق '+depth[1];}
          if(cp||mate){const scoreSign=game.turn()==='w'?1:-1;const numeric=cp?Number(cp[1])/100*scoreSign:(Number(mate[1])>0?10*scoreSign:-10*scoreSign);evaluationText.textContent=mate?'#'+mate[1]:(numeric>0?'+':'')+numeric.toFixed(2);evaluationFill.style.width=(Math.max(3,Math.min(97,50+numeric*5)))+'%';}
          if(analysisRunning&&analysisCurrent&&(cp||mate)){analysisCurrent.score=cp?Number(cp[1])/100:Number(mate[1])>0?99:-99;}
          const pvMatch=line.match(/\bpv (.*)$/);
          if(pvMatch){const pvFen=analysisCurrent&&analysisRunning?analysisCurrent.before:game.fen();const probe=new Chess(pvFen),moves=[];for(const u of pvMatch[1].split(/\s+/).slice(0,5)){const m=probe.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});if(!m)break;moves.push(m.san);}if(moves.length)bestLine.textContent=moves.join(' · ');}
          return;
        }
        if(line.startsWith('bestmove ')){
          const uci=line.split(/\s+/)[1],completedJob=engineJobKind;
          engineJobKind='idle';
          if(completedJob==='cancelled'){if(enginePending&&engineReady){enginePending=false;requestEngineMove();}return;}
          if(completedJob==='analysis'){
            if(analysisRunning&&analysisCurrent){analysisCurrent.best=uci&&uci!=='(none)'?uci:'';analysisResults.push(analysisCurrent);analysisCurrent=null;}
            runNextAnalysisPosition();return;
          }
          if(completedJob!=='move'||searchEpoch!==gameEpoch)return;
          playEngineMove(uci);
        }
      };
      engine.onerror=e=>{engineReady=false;engineThinking=false;enginePending=false;engineJobKind='idle';status('خطا در اجرای Stockfish');message.textContent='بارگذاری موتور ناموفق بود: '+(e&&e.message?e.message:'خطای Worker یا WASM');};
      engine.onmessageerror=()=>{engineReady=false;engineThinking=false;enginePending=false;engineJobKind='idle';status('پاسخ موتور قابل خواندن نیست');message.textContent='ارتباط با موتور شطرنج قطع شد.';};
      engine.postMessage('uci');status('در حال بارگذاری مستقیم Stockfish 18…');
      window.setTimeout(()=>{if(!engineReady){status('موتور پاسخ نمی‌دهد');message.textContent='Stockfish در مهلت مقرر آماده نشد؛ فایل موتور یا WASM بارگذاری نشده است.';}},20000);
    }catch(e){status('موتور در دسترس نیست');}
  }
  function buildReviewMoves(pgn){
    const replay=new Chess();if(!replay.load_pgn(pgn))return [];
    const moves=replay.history({verbose:true}),cursor=new Chess(),items=[];
    moves.forEach((m,index)=>{const before=cursor.fen();const played=cursor.move({from:m.from,to:m.to,promotion:m.promotion||'q'});if(!played)return;items.push({before,after:cursor.fen(),from:m.from,to:m.to,san:m.san,color:m.color,number:Math.floor(index/2)+1,uci:m.from+m.to+(m.promotion||'')});});
    return items;
  }
  function drawAnalysisArrow(from,to,bestFrom='',bestTo=''){
    const file=s=>s.charCodeAt(0)-97,rank=s=>8-Number(s[1]),cx=s=>(file(s)+.5)*100,cy=s=>(rank(s)+.5)*100;
    let lines='<defs><marker id="moveArrowHead" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z"/></marker><marker id="bestArrowHead" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z"/></marker></defs>';
    lines+='<line x1="'+cx(from)+'" y1="'+cy(from)+'" x2="'+cx(to)+'" y2="'+cy(to)+'" marker-end="url(#moveArrowHead)"/>';
    if(bestFrom&&bestTo&&(bestFrom!==from||bestTo!==to))lines+='<line class="best-arrow" x1="'+cx(bestFrom)+'" y1="'+cy(bestFrom)+'" x2="'+cx(bestTo)+'" y2="'+cy(bestTo)+'" marker-end="url(#bestArrowHead)"/>';
    $('analysisArrows').innerHTML=lines;
  }
  function showReviewPosition(){
    if(!reviewMoves.length)return;
    const item=reviewMoves[reviewIndex],snapshot=new Chess(item.after),board=$('analysisBoard');
    const matrix=snapshot.board();board.innerHTML='';
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){const sq=document.createElement('div');sq.className='square '+((r+c)%2?'dark':'light');const p=matrix[r][c];if(p){const span=document.createElement('span');span.className='piece '+(p.color==='w'?'white':'black');span.textContent=glyph[p.color+p.type];sq.appendChild(span);}board.appendChild(sq);}
    const result=analysisResults.find(x=>x.index===reviewIndex);$('analysisArrows').innerHTML='';drawAnalysisArrow(item.from,item.to,result&&result.best?result.best.slice(0,2):'',result&&result.best?result.best.slice(2,4):'');
    const who=item.color==='w'?'سفید':'سیاه';
    const good=result&&result.best===item.uci;
    $('analysisTitle').textContent='تحلیل حرکت '+item.number+' · '+who;
    $('analysisComment').textContent=result&&result.best?(good?'آفرین! این حرکت با انتخاب اول Stockfish 18 مطابقت دارد.':'این حرکت با انتخاب اول موتور تفاوت دارد؛ فلش سبز مسیر حرکت انجام‌شده را نشان می‌دهد.'):'حرکت ثبت‌شده در حال مرور است؛ موتور پیشنهاد خود را محاسبه می‌کند.';
    $('analysisMoveMeta').textContent='حرکت '+item.san+' · '+(good?'انتخاب اول موتور':'مرور حرکت')+' · '+(reviewIndex+1)+' از '+reviewMoves.length;
    $('analysisBest').textContent=result&&result.best?'پیشنهاد Stockfish 18: '+result.best.slice(0,2)+' به '+result.best.slice(2,4)+(result.score!=null?' · ارزیابی: '+(result.score>0?'+':'')+result.score.toFixed(2):''):'پیشنهاد موتور در حال محاسبه است.';
    $('analysisStatus').textContent='بازبینی گام‌به‌گام بازی؛ فلش سبز حرکت واقعی را نشان می‌دهد.';
  }
  function runNextAnalysisPosition(){
    if(!analysisRunning)return;
    if(!analysisQueue.length){analysisRunning=false;analysisCurrent=null;showReviewPosition();$('analysisStatus').textContent='تحلیل موقعیت‌ها تکمیل شد.';if(enginePending&&engineReady){enginePending=false;requestEngineMove();}return;}
    if(engineJobKind!=='idle')return;
    analysisCurrent=analysisQueue.shift();analysisCurrent.score=null;
    engineJobKind='analysis';
    engine.postMessage('position fen '+analysisCurrent.before);engine.postMessage('go depth 9');
  }
  function startEngineReview(){
    if(!engine||!engineReady){$('analysisStatus').textContent='موتور هنوز آماده نیست؛ مرور حرکات در دسترس است و تحلیل موتور پس از آماده‌شدن اجرا می‌شود.';return;}
    if(analysisRunning)return;
    analysisResults=[];analysisQueue=reviewMoves.map((m,i)=>({...m,index:i}));analysisRunning=true;runNextAnalysisPosition();
  }
  function openPostGameAnalysis(){
    if(!game)return;
    if(engineThinking){message.textContent='ابتدا منتظر پایان محاسبه حرکت هوش مصنوعی بمانید.';return;}
    reviewMoves=buildReviewMoves(game.pgn());reviewIndex=Math.max(0,reviewMoves.length-1);$('analysisModal').hidden=false;
    $('analysisTitle').textContent=game.game_over()?'تحلیل بازی پایان‌یافته':'تحلیل زنده بازی';
    if(!reviewMoves.length){$('analysisComment').textContent='هنوز حرکتی برای مرور ثبت نشده است.';$('analysisStatus').textContent='پس از انجام چند حرکت، تحلیل در دسترس خواهد بود.';return;}
    showReviewPosition();startEngineReview();
  }
  $('openAnalysis').addEventListener('click',openPostGameAnalysis);
  $('analysisClose').addEventListener('click',()=>{$('analysisModal').hidden=true;if(analysisTimer){clearInterval(analysisTimer);analysisTimer=null;}if(analysisRunning){analysisRunning=false;analysisQueue=[];analysisCurrent=null;if(engineJobKind==='analysis'&&engine){engineJobKind='cancelled';engine.postMessage('stop');}}});
  $('analysisPrev').addEventListener('click',()=>{reviewIndex=Math.max(0,reviewIndex-1);showReviewPosition();});
  $('analysisNext').addEventListener('click',()=>{reviewIndex=Math.min(reviewMoves.length-1,reviewIndex+1);showReviewPosition();});
  $('analysisPlay').addEventListener('click',()=>{if(analysisTimer){clearInterval(analysisTimer);analysisTimer=null;$('analysisPlay').textContent='▶ پخش خودکار';return;}$('analysisPlay').textContent='Ⅱ توقف';analysisTimer=setInterval(()=>{if(reviewIndex>=reviewMoves.length-1){clearInterval(analysisTimer);analysisTimer=null;$('analysisPlay').textContent='▶ پخش خودکار';return;}reviewIndex++;showReviewPosition();},1400);});
  function readGameRecords(){try{return JSON.parse(localStorage.getItem('royal.records')||'[]');}catch(_){return[];}}
  let recordedEpoch=-1;
  function saveFinishedGame(){
    if(!game||!game.game_over()||recordedEpoch===gameEpoch)return;
    recordedEpoch=gameEpoch;
    const records=readGameRecords();
    const outcome=game.in_checkmate()?(game.turn()==='w'?'loss':'win'):'draw';
    records.unshift({date:new Date().toISOString(),outcome,pgn:game.pgn(),moves:game.history().length,level:skill});
    localStorage.setItem('royal.records',JSON.stringify(records.slice(0,100)));
    $('openAnalysis').disabled=false;
  }
  function showFeature(title,description){$('featureTitle').textContent=title;$('featureText').textContent=description;$('featureModal').hidden=false;}
  function closeFeature(){$('featureModal').hidden=true;}
  function showProfile(){
    const records=readGameRecords(),wins=records.filter(x=>x.outcome==='win').length,losses=records.filter(x=>x.outcome==='loss').length,draws=records.filter(x=>x.outcome==='draw').length,total=records.length;
    $('profileStats').innerHTML=[[''+total,'کل بازی‌ها'],[''+wins,'پیروزی'],[''+losses,'شکست'],[''+draws,'مساوی'],[(total?Math.round(wins/total*100):0)+'٪','درصد پیروزی'],[''+(records.reduce((m,x)=>Math.max(m,x.moves||0),0)),'بیشترین تعداد حرکت']].map(x=>'<div class="profile-stat"><b>'+x[0]+'</b><small>'+x[1]+'</small></div>').join('');
    const badges=[['♛','اولین پیروزی',wins>=1],['⚔','ده پیروزی',wins>=10],['🔥','سه برد پیاپی',false],['🧠','استاد معماها',false],['🏆','قهرمان تورنمنت',false],['♜','صد بازی',total>=100]];
    $('achievementGrid').innerHTML=badges.map(x=>'<div class="achievement '+(x[2]?'':'locked')+'"><b>'+x[0]+'</b>'+x[1]+'</div>').join('');
    $('profileRecent').innerHTML=records.slice(0,8).map(x=>'<div class="recent-game"><span>'+({win:'پیروزی',loss:'شکست',draw:'مساوی'}[x.outcome])+' · سطح '+x.level+'</span><span>'+new Date(x.date).toLocaleDateString('fa-IR')+'</span></div>').join('')||'<p class="muted">هنوز بازی پایان‌یافته‌ای ثبت نشده است.</p>';
    $('profileModal').hidden=false;
  }
  function showHistory(){
    const records=readGameRecords(),list=$('historyList'),summary=$('historySummary');
    list.replaceChildren();
    summary.textContent=records.length+' بازی ثبت‌شده روی این دستگاه';
    if(!records.length){const empty=document.createElement('p');empty.className='muted';empty.textContent='هنوز بازی پایان‌یافته‌ای ثبت نشده است.';list.appendChild(empty);}
    records.forEach((record,index)=>{
      const item=document.createElement('article');item.className='history-record';
      const title=document.createElement('b');
      title.textContent=(index+1).toLocaleString('fa-IR')+' · '+({win:'پیروزی',loss:'شکست',draw:'مساوی'}[record.outcome]||'بازی ثبت‌شده');
      const detail=document.createElement('span');
      const date=record.date?new Date(record.date).toLocaleString('fa-IR'):'تاریخ نامشخص';
      detail.textContent=date+' · سطح '+Number(record.level||1)+' · '+Number(record.moves||0)+' حرکت';
      item.append(title,detail);list.appendChild(item);
    });
    $('historyModal').hidden=false;
  }
  function closeHistory(){$('historyModal').hidden=true;}
  function persistGame(){if(!game)return;if(savePrefs&&game.history().length)localStorage.setItem('royal.pgn',game.pgn());else localStorage.removeItem('royal.pgn');}
  function playEngineMove(uci){
    engineThinking=false;engineDepth.textContent='حرکت انجام شد';
    if(!uci||uci==='(none)'){render();return;}
    const result=game.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});
    if(result){lastMove={from:result.from,to:result.to,color:result.color,san:result.san};persistGame();saveFinishedGame();selected=null;legal=[];render();announcePosition(result.san);}
    else message.textContent='موتور حرکتی معتبر برنگرداند؛ بازی را تازه کنید.';
  }
  function requestEngineMove(){
    if(!game||game.turn()!=='b'||game.game_over())return;
    if(engineJobKind!=='idle'){enginePending=true;status('در انتظار پایان درخواست قبلی موتور…');return;}
    searchEpoch=gameEpoch;
    // Beginner tiers deliberately make legal but imperfect moves. This prevents
    // the Stockfish floor Elo (1320) from making the first levels feel expert.
    const chance=weakMoveChance();
    if(chance>0&&Math.random()<chance){
      const candidates=game.moves({verbose:true});
      if(candidates.length){const chosen=candidates[Math.floor(Math.random()*candidates.length)];playEngineMove(chosen.from+chosen.to+(chosen.promotion||''));status('حریف آموزشی · سطح '+skill+' از ۱۰۰',true);return;}
    }
    if(!engine||!engineReady){enginePending=true;status('در انتظار آماده‌شدن موتور…');return;}
    applyEngineDifficulty();
    engineThinking=true;engineJobKind='move';status('Stockfish 18 · در حال فکرکردن',true);
    engine.postMessage('position fen '+game.fen());engine.postMessage('go movetime '+engineThinkTime());
  }
  function init(){if(!window.Chess){message.textContent='کتابخانه قوانین شطرنج بارگذاری نشد؛ اتصال اینترنت را بررسی کنید.';status('کتابخانه شطرنج در دسترس نیست');return;}game=new Chess();const saved=localStorage.getItem('royal.pgn');if(saved){try{if(game.load_pgn(saved)){const history=game.history({verbose:true});if(history.length){const last=history[history.length-1];lastMove={from:last.from,to:last.to,color:last.color,san:last.san};}}}catch(e){localStorage.removeItem('royal.pgn');}}$('difficulty').value=String(skill);$('difficultyLabel').textContent='سطح '+skill+' از ۱۰۰ · '+levelTitle(skill);render();initEngine();}
  function squareName(r,c){return files[c]+(8-r);}
  function renderMoveHistory(){
    if(!moveHistoryEl||!game)return;
    const moves=game.history({verbose:true});
    moveCountEl.textContent=moves.length.toLocaleString('fa-IR')+' حرکت';
    if(!moves.length){moveHistoryEl.innerHTML='<span class="empty-moves">حرکتی ثبت نشده است.</span>';return;}
    const pairs=[];
    for(let i=0;i<moves.length;i+=2){
      const white=moves[i],black=moves[i+1],number=Math.floor(i/2)+1;
      pairs.push('<div class="move-pair"><span class="move-no">'+number+'.</span><span class="white-move '+(i===moves.length-1?'latest-move':'')+'">'+white.san+'</span><span class="black-move '+(i+1===moves.length-1?'latest-move':'')+'">'+(black?black.san:'—')+'</span></div>');
    }
    moveHistoryEl.innerHTML=pairs.join('');
    moveHistoryEl.scrollTop=moveHistoryEl.scrollHeight;
  }
  function announcePosition(lastSan=''){
    const panel=$('positionStatus')?.parentElement;
    if(game.in_checkmate()){
      const winner=game.turn()==='w'?'سیاه':'سفید';
      positionStatus.textContent='کیش‌ومات! '+winner+' برنده شد';
      message.textContent=lastSan?'حرکت پایانی: '+lastSan:'بازی به پایان رسید.';
      panel.classList.add('is-mate');panel.classList.remove('is-check');
    }else if(game.in_draw()){
      positionStatus.textContent='بازی مساوی شد';
      message.textContent='وضعیت پایان بازی ثبت شد.';
      panel.classList.remove('is-mate','is-check');
    }else if(game.in_check()){
      positionStatus.textContent='کیش! شاه در معرض تهدید است';
      message.textContent=(game.turn()==='w'?'نوبت سفید':'نوبت سیاه')+(lastSan?' · '+lastSan:'');
      panel.classList.add('is-check');panel.classList.remove('is-mate');
    }else{
      positionStatus.textContent=game.turn()==='w'?'نوبت سفید':'نوبت سیاه';
      message.textContent=lastSan?'آخرین حرکت: '+lastSan:'وضعیت عادی · بدون کیش';
      panel.classList.remove('is-mate','is-check');
    }
    renderMoveHistory();
  }
  function render(){
    const displayGame=reviewPosition||game;
    boardEl.innerHTML='';const rows=[0,1,2,3,4,5,6,7],cols=[0,1,2,3,4,5,6,7];if(flipped){rows.reverse();cols.reverse();}
    const matrix=displayGame.board();
    rows.forEach(r=>cols.forEach(c=>{const name=squareName(r,c),sq=document.createElement('button');sq.type='button';sq.className='square '+((r+c)%2?'dark':'light');sq.setAttribute('role','gridcell');sq.setAttribute('aria-label',name);sq.dataset.square=name;
      if(lastMove&&(lastMove.from===name||lastMove.to===name)){sq.classList.add('last-move','last-move-'+(lastMove.color==='w'?'white':'black'));sq.classList.add(lastMove.from===name?'last-move-from':'last-move-to');}
      if(selected===name)sq.classList.add('selected');
      if(legal.some(m=>m.to===name))sq.classList.add(game.get(name)?'capture':'legal');
      const p=matrix[r][c];if(p){const span=document.createElement('span');span.className='piece '+(p.color==='w'?'white':'black');span.setAttribute('aria-hidden','true');const set=window.ChessmenPieceSets&&window.ChessmenPieceSets['classic-staunton'];const art=set&&set.pieces[(p.color==='w'?'w':'b')+p.type.toUpperCase()];if(art){span.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+art.viewBox+'" role="presentation" focusable="false">'+art.body+'</svg>';}else{span.textContent=glyph[p.color+p.type];}sq.appendChild(span);}
      sq.addEventListener('click',()=>onSquare(name));boardEl.appendChild(sq);
    }));
    turnLabel.textContent=displayGame.turn()==='w'?'نوبت سفید':'نوبت سیاه';document.querySelector('.turn-indicator').style.background=displayGame.turn()==='w'?'#eee8d8':'#7b9b89';
    if(!reviewPosition){announcePosition();}
    if(typeof applyVisualPrefs==='function')applyVisualPrefs();
  }
  function choosePromotionPiece(){
    const modal=$('promotionModal');
    return new Promise(resolve=>{
      let settled=false;
      const finish=value=>{
        if(settled)return;settled=true;modal.hidden=true;
        modal.querySelectorAll('[data-promotion]').forEach(button=>button.removeEventListener('click',onChoice));
        $('promotionCancel')?.removeEventListener('click',onCancel);
        resolve(value);
      };
      const onChoice=event=>{event.preventDefault();finish(event.currentTarget.dataset.promotion);};
      const onCancel=event=>{event.preventDefault();finish(null);};
      modal.querySelectorAll('[data-promotion]').forEach(button=>button.addEventListener('click',onChoice,{once:true}));
      $('promotionCancel')?.addEventListener('click',onCancel,{once:true});
      modal.hidden=false;
      window.RoyalChessCancelPromotion=()=>{if(modal.hidden)return false;$('promotionCancel')?.click();return true;};
    });
  }
  async function onSquare(sq){
    if(game.game_over())return;if(engineThinking&&game.turn()==='b'){message.textContent='حریف در حال محاسبه حرکت است.';return;}
    if(selected&&legal.some(m=>m.to===sq)){
      const piece=game.get(selected);let promotion='q';
      if(piece&&piece.type==='p'&&(sq.endsWith('8')||sq.endsWith('1'))){const choice=await choosePromotionPiece();if(!choice)return;promotion=choice;}
      const result=game.move({from:selected,to:sq,promotion});if(result){lastMove={from:result.from,to:result.to,color:result.color,san:result.san};bestLine.textContent='در انتظار ارزیابی موقعیت…';engineDepth.textContent='در حال تحلیل';persistGame();saveFinishedGame();selected=null;legal=[];render();if(!game.game_over())requestEngineMove();return;}
    }
    const p=game.get(sq);if(p&&p.color===game.turn()&&game.turn()==='w'){selected=sq;legal=game.moves({square:sq,verbose:true});message.textContent=legal.length?'حرکت‌های مجاز روشن شدند.':'برای این مهره حرکت مجازی وجود ندارد.';}
    else{selected=null;legal=[];message.textContent=game.turn()==='b'?'نوبت حریف هوشمند است.':'مهره‌ای از رنگ نوبت را انتخاب کنید.';}render();
  }
  function fresh(){engineDepth.textContent='آماده‌به‌کار';evaluationText.textContent='۰٫۰';evaluationFill.style.width='50%';bestLine.textContent='پس از آغاز بازی نمایش داده می‌شود';gameEpoch++;enginePending=false;engineThinking=false;analysisRunning=false;analysisQueue=[];analysisCurrent=null;if(engine&&engineJobKind!=='idle'){engineJobKind='cancelled';engine.postMessage('stop');}else engineJobKind='idle';if(engine){engine.postMessage('ucinewgame');applyEngineDifficulty();}game.reset();selected=null;legal=[];lastMove=null;$('difficulty').value=String(skill);$('difficultyLabel').textContent='سطح '+skill+' از ۱۰۰ · '+levelTitle(skill);persistGame();render();message.textContent='بازی تازه آغاز شد؛ قدرت حریف روی سطح '+skill+' از ۱۰۰ تنظیم است.';}
  $('newGame').addEventListener('click',fresh);
  $('undoMove').addEventListener('click',()=>{if(engineThinking&&engine){engine.postMessage('stop');engineThinking=false;engineJobKind='cancelled';}let undone=game.undo();if(undone&&game.turn()==='b')game.undo();if(undone){gameEpoch++;enginePending=false;selected=null;legal=[];lastMove=null;if(engine)engine.postMessage('ucinewgame');persistGame();render();message.textContent='آخرین نوبت بازگردانده شد.';}else message.textContent='حرکتی برای بازگشت وجود ندارد.';});
  $('flipBoard').addEventListener('click',()=>{flipped=!flipped;render();});
  // The journey/map button is not part of this build; do not bind to a missing DOM node.
  const modal=$('settingsModal');
  function openSettings(){modal.hidden=false;modal.setAttribute('aria-hidden','false');$('difficulty').value=String(skill);$('saveSettings').checked=savePrefs;requestAnimationFrame(()=>$('difficulty').focus());}
  function closeSettings(){modal.hidden=true;modal.setAttribute('aria-hidden','true');}
  $('settingsOpen').addEventListener('click',openSettings);
  $('languageFa').addEventListener('click',()=>{localStorage.setItem('royal.language','fa');$('languageSelect').value='fa';window.RoyalChessI18n?.apply?.('fa');$('languageFa').classList.add('is-active');$('languageEn').classList.remove('is-active');});
  $('languageEn').addEventListener('click',()=>{localStorage.setItem('royal.language','en');$('languageSelect').value='en';window.RoyalChessI18n?.apply?.('en');$('languageEn').classList.add('is-active');$('languageFa').classList.remove('is-active');});
  $('musicToggle').addEventListener('click',()=>{const enabled=!$('musicEnabled').checked;$('musicEnabled').checked=enabled;localStorage.setItem('royal.music',String(enabled));$('musicToggle').setAttribute('aria-pressed',String(enabled));$('musicToggle').style.opacity=enabled?'1':'.65';});

  $('arenaSettings').addEventListener('click',openSettings);
  $('settingsClose').addEventListener('click',closeSettings);
  modal.addEventListener('click',e=>{if(e.target===modal)closeSettings();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)closeSettings();});
  $('settingsSave').addEventListener('click',()=>{const chosen=Number($('difficulty').value);if(!Number.isInteger(chosen)||chosen<1||chosen>100){message.textContent='سطح انتخاب‌شده معتبر نیست.';return;}skill=chosen;savePrefs=$('saveSettings').checked;if(savePrefs){localStorage.setItem('royal.level',String(skill));localStorage.setItem('royal.save','true');}else{localStorage.removeItem('royal.level');localStorage.removeItem('royal.skill');localStorage.removeItem('royal.pgn');localStorage.setItem('royal.save','false');} $('difficulty').value=String(skill);$('difficultyLabel').textContent='سطح '+skill+' از ۱۰۰ · '+levelTitle(skill);if(engine){if(engineThinking){engine.postMessage('stop');engineThinking=false;engineJobKind='cancelled';}applyEngineDifficulty();}closeSettings();message.textContent='تنظیمات ذخیره شد؛ سطح '+skill+' از ۱۰۰ از بازی بعدی اعمال می‌شود.';});
  $('settingsOpenTile').addEventListener('click',openSettings);
  $('difficulty').addEventListener('change',()=>{const chosen=Number($('difficulty').value);if(!Number.isInteger(chosen)||chosen<1||chosen>100)return;skill=chosen;$('difficultyLabel').textContent='سطح '+skill+' از ۱۰۰ · '+levelTitle(skill);if(savePrefs){localStorage.setItem('royal.level',String(skill));localStorage.setItem('royal.save','true');}if(engine&&engineReady)applyEngineDifficulty();});
  $('openEngineUpdates')?.addEventListener('click',()=>{openSettings();requestAnimationFrame(()=>{$('engineUpdatePanel')?.scrollIntoView({behavior:'smooth',block:'center'});});});
  $('openOnline').addEventListener('click',()=>showFeature('بازی آنلاین','بخش بازی آنلاین در طراحی قرار گرفته است؛ اتصال سرور و ساخت اتاق مسابقه در مرحلهٔ بعد پیاده‌سازی می‌شود.'));
  $('openBluetooth').addEventListener('click',()=>showFeature('دوئل بلوتوث','برای بازی دونفرهٔ واقعی باید کشف دستگاه، جفت‌سازی و تبادل حرکت‌ها پیاده‌سازی و روی دو گوشی آزمایش شود.'));
  $('openTournament').addEventListener('click',()=>showFeature('تورنمنت','زیرساخت مسابقات و سرور در مرحلهٔ بعد اضافه می‌شود. هیچ مسابقهٔ آنلاین فعالی در این نسخه ادعا نمی‌شود.'));
  const openPuzzles=$('openPuzzles');if(openPuzzles)openPuzzles.addEventListener('click',()=>showFeature('۱۰۰۰ معمای شطرنجی','بخش معما در این نسخه از صفحهٔ اصلی فعال نیست.'));
  $('openHistory').addEventListener('click',showHistory);
  $('openProfile').addEventListener('click',showProfile);
  $('featureClose').addEventListener('click',closeFeature);$('featureOk').addEventListener('click',closeFeature);
  $('featureModal').addEventListener('click',e=>{if(e.target===$('featureModal'))closeFeature();});
  $('profileClose').addEventListener('click',()=>$('profileModal').hidden=true);
  $('profileModal').addEventListener('click',e=>{if(e.target===$('profileModal'))$('profileModal').hidden=true;});
  $('historyClose').addEventListener('click',closeHistory);
  $('historyModal').addEventListener('click',e=>{if(e.target===$('historyModal'))closeHistory();});
  $('boardStyle').value=localStorage.getItem('royal.boardStyle')||'classic';$('pieceStyle').value=localStorage.getItem('royal.pieceStyle')||'classic';$('darkMode').checked=localStorage.getItem('royal.dark')==='true';$('musicEnabled').checked=localStorage.getItem('royal.music')==='true';$('languageSelect').value=localStorage.getItem('royal.language')||'fa';
  document.body.classList.toggle('royal-dark',$('darkMode').checked);
  function applyVisualPrefs(){
    const board=$('board');if(board){board.classList.remove('theme-emerald','theme-midnight');if($('boardStyle').value!=='classic')board.classList.add('theme-'+$('boardStyle').value);}
    document.body.classList.toggle('royal-dark',$('darkMode').checked);
    document.querySelectorAll('.piece').forEach(p=>{p.classList.remove('style-soft','style-dramatic');if($('pieceStyle').value!=='classic')p.classList.add('style-'+$('pieceStyle').value);});
  }
  $('boardStyle').addEventListener('change',()=>{localStorage.setItem('royal.boardStyle',$('boardStyle').value);applyVisualPrefs();});
  $('pieceStyle').addEventListener('change',()=>{localStorage.setItem('royal.pieceStyle',$('pieceStyle').value);applyVisualPrefs();});
  $('darkMode').addEventListener('change',()=>{localStorage.setItem('royal.dark',String($('darkMode').checked));applyVisualPrefs();});
  $('musicEnabled').addEventListener('change',()=>localStorage.setItem('royal.music',String($('musicEnabled').checked)));
  $('languageSelect').addEventListener('change',()=>{localStorage.setItem('royal.language',$('languageSelect').value);window.RoyalChessI18n?.apply?.($('languageSelect').value);});
  const installButton=$('installApp');
  if(installButton){
    window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;installButton.hidden=false;});
    installButton.addEventListener('click',async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;installButton.hidden=true;});
  }
  if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
  // Independent welcome screen and dedicated arena navigation.
  const landingScreen=$('landingScreen'),gameScreen=$('gameScreen');
  let arenaHistoryActive=false;
  async function enterArena(){
    // Explicitly switch between two independent application screens.
    landingScreen.hidden=true;landingScreen.style.display='none';landingScreen.setAttribute('aria-hidden','true');
    gameScreen.hidden=false;gameScreen.style.display='flex';gameScreen.setAttribute('aria-hidden','false');
    if(savePrefs){const storedSkill=readSavedSkill();if(storedSkill!==null)skill=storedSkill;}
    $('difficulty').value=String(skill);$('difficultyLabel').textContent='سطح '+skill+' از ۱۰۰ · '+levelTitle(skill);
    if(engine&&engineReady)applyEngineDifficulty();
    document.body.classList.add('arena-active');
    window.scrollTo({top:0,behavior:'instant'});
    message.textContent='میدان آماده است؛ شما با مهره‌های سفید بازی می‌کنید.';
    if(!history.state?.royalChessArena){history.pushState({royalChessArena:true},'',location.pathname+location.search+'#arena');arenaHistoryActive=true;}
    try{if(document.documentElement.requestFullscreen&&!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'});}catch(_){/* Fullscreen is optional; all overlays remain inside the document root. */}
  }
  async function leaveArena(fromPop=false){
    if(gameScreen.hidden)return;
    gameScreen.hidden=true;gameScreen.style.display='none';gameScreen.setAttribute('aria-hidden','true');
    landingScreen.hidden=false;landingScreen.style.display='flex';landingScreen.setAttribute('aria-hidden','false');document.body.classList.remove('arena-active');
    if(document.fullscreenElement&&document.exitFullscreen){try{await document.exitFullscreen();}catch(_){}}
    window.scrollTo({top:0,behavior:'instant'});
    const shouldRestore=arenaHistoryActive&&!fromPop;arenaHistoryActive=false;
    if(shouldRestore&&history.state?.royalChessArena)history.back();
  }
  function closeArenaOverlay(){
    const actions={promotionModal:()=>window.RoyalChessCancelPromotion?.(),settingsModal:()=>closeSettings(),analysisModal:()=>document.getElementById('analysisClose')?.click(),puzzleModal:()=>document.getElementById('puzzleClose')?.click(),featureModal:()=>document.getElementById('featureClose')?.click(),profileModal:()=>document.getElementById('profileClose')?.click(),historyModal:()=>document.getElementById('historyClose')?.click()};
    for(const id of Object.keys(actions)){const node=document.getElementById(id);if(node&&!node.hidden){actions[id]();return true;}}
    return false;
  }
  window.RoyalChessHandleBack=()=>{if(closeArenaOverlay())return true;if(!gameScreen.hidden){leaveArena();return true;}return false;};
  window.addEventListener('popstate',()=>{
    if(gameScreen.hidden)return;
    if(closeArenaOverlay()){history.pushState({royalChessArena:true},'',location.pathname+location.search+'#arena');arenaHistoryActive=true;return;}
    leaveArena(true);
  });
  let edgeTouch=null;
  document.addEventListener('touchstart',e=>{
    if(gameScreen.hidden||!e.touches?.length)return;
    const t=e.touches[0],x=t.clientX;
    if(x<=26||x>=window.innerWidth-26)edgeTouch={x,y:t.clientY,side:x<=26?'left':'right'};
  },{passive:true});
  document.addEventListener('touchend',e=>{
    if(!edgeTouch||gameScreen.hidden||!e.changedTouches?.length){edgeTouch=null;return;}
    const t=e.changedTouches[0],dx=t.clientX-edgeTouch.x,dy=t.clientY-edgeTouch.y,side=edgeTouch.side;
    edgeTouch=null;
    if(Math.abs(dx)>95&&Math.abs(dy)<Math.abs(dx)*.75&&((side==='left'&&dx>0)||(side==='right'&&dx<0))){
      if(!closeArenaOverlay())leaveArena();
    }
  },{passive:true});
  const capacitorApp=window.Capacitor?.Plugins?.App;
  capacitorApp?.addListener?.('backButton',()=>{if(!closeArenaOverlay())leaveArena();});

  // Guard home navigation against touch/capture handlers and stale delegated listeners.
  // These explicit capture routes always win before any nested/legacy click handler.
  document.addEventListener('click',event=>{
    const button=event.target.closest('#openOnline,#openBluetooth,#openTournament,#openHistory,#openProfile,#settingsOpenTile,#openEngineUpdates');
    if(!button)return;
    event.preventDefault();
    event.stopImmediatePropagation();
    switch(button.id){
      case 'openOnline': showFeature('بازی آنلاین','بخش بازی آنلاین در طراحی قرار گرفته است؛ اتصال سرور و ساخت اتاق مسابقه در مرحلهٔ بعد پیاده‌سازی می‌شود.'); break;
      case 'openBluetooth': showFeature('دوئل بلوتوث','برای بازی دونفرهٔ واقعی باید کشف دستگاه، جفت‌سازی و تبادل حرکت‌ها پیاده‌سازی و روی دو گوشی آزمایش شود.'); break;
      case 'openTournament': showFeature('تورنمنت','زیرساخت مسابقات و سرور در مرحلهٔ بعد اضافه می‌شود. هیچ مسابقهٔ آنلاین فعالی در این نسخه ادعا نمی‌شود.'); break;
      case 'openHistory': showHistory(); break;
      case 'openProfile': showProfile(); break;
      case 'settingsOpenTile': openSettings(); break;
      case 'openEngineUpdates': openSettings(); requestAnimationFrame(()=>document.getElementById('engineUpdatePanel')?.scrollIntoView({behavior:'smooth',block:'center'})); break;
    }
  },true);

  // Save the exact selected level at the document capture phase, before any
  // legacy or translated button handler can reset or redirect the click.
  document.addEventListener('click',event=>{
    const button=event.target.closest('#settingsSave');
    if(!button)return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const chosen=Number($('difficulty').value);
    if(!Number.isInteger(chosen)||chosen<1||chosen>100){message.textContent='سطح انتخاب‌شده معتبر نیست.';return;}
    skill=chosen;
    savePrefs=$('saveSettings').checked;
    if(savePrefs){
      localStorage.setItem('royal.level',String(skill));
      localStorage.setItem('royal.save','true');
    }else{
      localStorage.removeItem('royal.level');
      localStorage.removeItem('royal.skill');
      localStorage.setItem('royal.save','false');
    }
    $('difficulty').value=String(skill);
    $('difficultyLabel').textContent='سطح '+skill+' از ۱۰۰ · '+levelTitle(skill);
    if(engine){
      if(engineThinking){engine.postMessage('stop');engineThinking=false;engineJobKind='cancelled';}
      applyEngineDifficulty();
      engine.postMessage('isready');
    }
    closeSettings();
    message.textContent='تنظیمات ذخیره شد؛ سطح '+skill+' از ۱۰۰ برای بازی اعمال شد.';
  },true);

  $('enterArena').addEventListener('click',enterArena);
  $('backToHome').addEventListener('click',leaveArena);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.fullscreenElement){/* Settings and arena remain inside the document fullscreen root. */}});
  // Public read-only hook for the independent review module.
  window.RoyalChess=window.RoyalChess||{};
  window.RoyalChess.getPGN=()=>game?game.pgn():'';
  init();
})();