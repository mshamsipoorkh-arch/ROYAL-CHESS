/* ROYAL CHESS — mobile-first chess arena */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const boardEl=$('board'),message=$('gameMessage'),turnLabel=$('turnLabel'),engineStatus=$('engineStatus'),engineDepth=$('engineDepth'),evaluationText=$('evaluationText'),evaluationFill=$('evaluationFill'),bestLine=$('bestLine'),positionStatus=$('positionStatus'),moveHistoryEl=$('moveHistory'),moveCountEl=$('moveCount');
  const glyph={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
  const files='abcdefgh';
  let game=null,selected=null,legal=[],flipped=false,lastMove=null;
  let playerColor=localStorage.getItem('royal.color')==='b'?'b':'w';
  let engine=null,engineReady=false,engineThinking=false,enginePending=false,gameEpoch=0,searchEpoch=-1,engineJobKind='idle',engineSearchTimer=null,engineInitTimer=null,engineRecoveryAttempts=0,engineAwaitingSearchReady=false,queuedEngineFen=null,configuredEngineSkill=null,engineOptionsDirty=false;
  let engineCandidates=[],engineCandidateDepth=0,mindMirrorCurrent=null,mindMirrorTimer=null;
  let reviewPosition=null,reviewMoves=[],reviewIndex=0,analysisQueue=[],analysisRunning=false,analysisCurrent=null,analysisResults=[],analysisTimer=null;
  let skill=Number(localStorage.getItem('royal.level')||(localStorage.getItem('royal.skill')?((Number(localStorage.getItem('royal.skill'))-1)*5+1):1));if(!Number.isInteger(skill)||skill<1||skill>100)skill=36;let savePrefs=localStorage.getItem('royal.save')!=='false';
  function readSavedSkill(){const value=Number(localStorage.getItem('royal.level'));return Number.isInteger(value)&&value>=1&&value<=100?value:null;}
  let deferredInstall=null,activeLegendProfile=null;
  const difficultyName={1:'تازه‌کار',2:'مبتدی',3:'مبتدی',4:'آموزشی',5:'آموزشی',6:'نوآموز',7:'نوآموز',8:'متوسط',9:'متوسط',10:'متوسط',11:'باتجربه',12:'باتجربه',13:'پیشرفته',14:'پیشرفته',15:'حرفه‌ای',16:'حرفه‌ای',17:'استاد',18:'استاد',19:'بزرگ‌استاد',20:'بزرگ‌استاد'};
  // Keep all 100 selector values meaningful; the labels form 20 named bands.
  function difficultyTier(value=skill){return Math.max(1,Math.min(20,Math.ceil(Math.max(1,Math.min(100,value))/5)));}
  function engineSkill(){return Math.round((Math.max(1,Math.min(100,skill))-1)*20/99);}
  function engineElo(){return Math.round(1320+(Math.max(41,Math.min(100,skill))-41)*(3190-1320)/59);}
  function weakMoveChance(){return skill>=41?0:Math.max(.04,.88-((skill-1)/39)*.84);}
  function engineThinkTime(){return Math.round(220+skill*14);}
  function applyEngineDifficulty(){
    if(!engine||configuredEngineSkill===skill||engineJobKind==='mindmirror')return;
    engine.postMessage('setoption name Skill Level value '+engineSkill());
    engine.postMessage('setoption name UCI_LimitStrength value '+(skill>=41?'true':'false'));
    if(skill>=41)engine.postMessage('setoption name UCI_Elo value '+engineElo());
    engine.postMessage('setoption name MultiPV value 1');
    configuredEngineSkill=skill;
    engineOptionsDirty=true;
  }
  function levelTitle(n){const band=Math.min(20,Math.ceil(n/5));return difficultyName[band]||'پیشرفته';}
  function status(text,ok=false){engineStatus.textContent=text;engineStatus.dataset.ready=ok?'true':'false';}
  function initEngine(){
    if(!('Worker'in window)){status('این دستگاه امکان اجرای هوش مصنوعی شطرنج را ندارد');return;}
    try{
      if(engineInitTimer){clearTimeout(engineInitTimer);engineInitTimer=null;}
      const initializingEngine=engine=new Worker(new URL('./engine/runtime/stockfish.js',document.baseURI),{type:'classic'});
      engine.onmessage=e=>{
        const line=String(e.data||'').trim();
        if(line==='uciok'){engine.postMessage('setoption name Threads value 1');engine.postMessage('setoption name Hash value 32');configuredEngineSkill=null;applyEngineDifficulty();engine.postMessage('isready');return;}
        if(line==='readyok'){engineOptionsDirty=false;if(engineInitTimer){clearTimeout(engineInitTimer);engineInitTimer=null;}engineReady=true;status('هوش مصنوعی آماده است',true);if(engineAwaitingSearchReady){engineAwaitingSearchReady=false;startQueuedEngineSearch();return;}if(enginePending){enginePending=false;requestEngineMove();}else if(duelActive&&window.RoyalChessIntelligence?.hasPendingEvaluation?.()){startMindMirrorEvaluation();}else if(game&&game.game_over()&&window.RoyalChessIntelligence?.hasPendingEvaluation?.()){startMindMirrorEvaluation();}else if(game&&game.history().length&&game.turn()!==playerColor&&!game.game_over()){requestEngineMove();}if($('analysisModal')&&!$('analysisModal').hidden&&!analysisRunning)startEngineReview();return;}
        if(line.startsWith('info ')){
          if(engineJobKind==='mindmirror'&&mindMirrorCurrent){
            const cp=line.match(/\bscore cp (-?\d+)/),mate=line.match(/\bscore mate (-?\d+)/),depth=line.match(/\bdepth (\d+)/);
            if(cp||mate)mindMirrorCurrent.phaseScore=cp?Number(cp[1])/100:(Number(mate[1])>0?100:-100);
            if(depth)mindMirrorCurrent.depth=Math.max(mindMirrorCurrent.depth,Number(depth[1]));
          }
          if(engineJobKind==='move'){
            const d=line.match(/\bdepth (\d+)/),mp=line.match(/\bmultipv (\d+)/);
            const cpScore=line.match(/\bscore cp (-?\d+)/),mateScore=line.match(/\bscore mate (-?\d+)/);
            const pvLine=line.match(/\bpv ([a-h][1-8][a-h][1-8][qrbn]?)/);
            if(d&&mp&&(cpScore||mateScore)&&pvLine){
              const depthValue=Number(d[1]),index=Number(mp[1]);
              if(depthValue>engineCandidateDepth){engineCandidateDepth=depthValue;engineCandidates=[];}
              if(depthValue===engineCandidateDepth&&index>=1&&index<=3){
                const score=cpScore?Number(cpScore[1]):Math.sign(Number(mateScore[1]))*10000;
                engineCandidates[index-1]={uci:pvLine[1],score,depth:depthValue};
              }
            }
          }
          const depth=line.match(/\bdepth (\d+)/),cp=line.match(/\bscore cp (-?\d+)/),mate=line.match(/\bscore mate (-?\d+)/);
          if(depth&&engineThinking){status('هوش مصنوعی در حال فکر · عمق '+depth[1],true);engineDepth.textContent='عمق '+depth[1];}
          if((cp||mate)&&engineJobKind!=='mindmirror'){const scoreSign=game.turn()==='w'?1:-1;const numeric=cp?Number(cp[1])/100*scoreSign:(Number(mate[1])>0?10*scoreSign:-10*scoreSign);evaluationText.textContent=mate?'#'+mate[1]:(numeric>0?'+':'')+numeric.toFixed(2);evaluationFill.style.width=(Math.max(3,Math.min(97,50+numeric*5)))+'%';}
          if(analysisRunning&&analysisCurrent&&(cp||mate)){analysisCurrent.phaseScore=cp?Number(cp[1])/100:(Number(mate[1])>0?20:-20);}
          const pvMatch=line.match(/\bpv (.*)$/);
          if(pvMatch){if(analysisRunning&&analysisCurrent&&analysisCurrent.phase==='before')analysisCurrent.pv=pvMatch[1].split(/\s+/).slice(0,8);const pvFen=analysisCurrent&&analysisRunning?analysisCurrent.before:game.fen();const probe=new Chess(pvFen),moves=[];for(const u of pvMatch[1].split(/\s+/).slice(0,5)){const m=probe.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});if(!m)break;moves.push(m.san);}if(moves.length)bestLine.textContent=moves.join(' · ');}
          return;
        }
        if(line.startsWith('bestmove ')){
          let uci=line.split(/\s+/)[1];const completedJob=engineJobKind;
          if(completedJob==='move'&&engineCandidates.length&&window.RoyalChessIntelligence?.selectMove){
            uci=window.RoyalChessIntelligence.selectMove(engineCandidates.filter(Boolean),game)||uci;
          }
          clearEngineSearchTimer();engineRecoveryAttempts=0;engineAwaitingSearchReady=false;queuedEngineFen=null;engineJobKind='idle';
          if(completedJob==='cancelled'){if(mindMirrorTimer){clearTimeout(mindMirrorTimer);mindMirrorTimer=null;}mindMirrorCurrent=null;engineThinking=false;applyEngineDifficulty();if(duelActive&&window.RoyalChessIntelligence?.hasPendingEvaluation?.())startMindMirrorEvaluation();else if(enginePending&&engineReady){enginePending=false;requestEngineMove();}return;}
          if(completedJob==='analysis'){
            if(!analysisRunning||!analysisCurrent){runNextAnalysisPosition();return;}
            if(analysisCurrent.phase==='before'){
              analysisCurrent.best=uci&&uci!=='(none)'?uci:'';
              analysisCurrent.beforeScore=analysisCurrent.phaseScore;
              analysisCurrent.phase='after';analysisCurrent.phaseScore=null;
              engineJobKind='analysis';
              engine.postMessage('position fen '+analysisCurrent.after);
              engine.postMessage('go depth 11');
              return;
            }
            analysisCurrent.afterScore=analysisCurrent.phaseScore;
            const before=analysisCurrent.beforeScore,after=analysisCurrent.afterScore;
            const loss=Number.isFinite(before)&&Number.isFinite(after)?Math.max(0,before+after):null;
            analysisCurrent.loss=loss;
            analysisCurrent.grade=loss===null?'بررسی‌شده':(loss<=0.25?'عالی':loss<=0.55?'خوب':loss<=1.1?'قابل‌قبول':loss<=2.2?'نادقیق':loss<=4?'اشتباه':'اشتباه فاحش');
            analysisResults.push(analysisCurrent);analysisCurrent=null;
            runNextAnalysisPosition();return;
          }
          if(completedJob==='mindmirror'){
            if(!mindMirrorCurrent)return;
            if(mindMirrorCurrent.phase==='before'){
              mindMirrorCurrent.beforeScore=mindMirrorCurrent.phaseScore;mindMirrorCurrent.bestMove=uci&&uci!=='(none)'?uci:'';mindMirrorCurrent.phase='after';mindMirrorCurrent.phaseScore=null;
              engineJobKind='mindmirror';engine.postMessage('position fen '+mindMirrorCurrent.task.afterFen);engine.postMessage('go depth 9');return;
            }
            const afterScore=mindMirrorCurrent.phaseScore;
            const lossCp=Number.isFinite(mindMirrorCurrent.beforeScore)&&Number.isFinite(afterScore)?Math.max(0,Math.round((mindMirrorCurrent.beforeScore+afterScore)*100)):null;
            const result={moveId:mindMirrorCurrent.task.moveId,lossCp,depth:mindMirrorCurrent.depth,bestMove:mindMirrorCurrent.bestMove};
            if(mindMirrorTimer){clearTimeout(mindMirrorTimer);mindMirrorTimer=null;}
            const mode=mindMirrorCurrent.task.mode;window.RoyalChessIntelligence?.completeEvaluation(result);mindMirrorCurrent=null;engineThinking=false;engineJobKind='idle';configuredEngineSkill=null;applyEngineDifficulty();if(window.RoyalChessIntelligence?.hasPendingEvaluation?.()&&(mode==='bluetooth'||game?.game_over()))startMindMirrorEvaluation();else if(mode!=='bluetooth')requestEngineMove();return;
          }
          if(completedJob!=='move'||searchEpoch!==gameEpoch)return;
          playEngineMove(uci);
        }
      };
      engine.onerror=e=>{if(engineInitTimer){clearTimeout(engineInitTimer);engineInitTimer=null;}clearEngineSearchTimer();engineReady=false;engineThinking=false;enginePending=false;engineAwaitingSearchReady=false;queuedEngineFen=null;engineJobKind='idle';status('در اجرای هوش مصنوعی خطایی رخ داد');message.textContent='آماده‌سازی هوش مصنوعی ناموفق بود: '+(e&&e.message?e.message:'خطای Worker یا WASM');};
      engine.onmessageerror=()=>{if(engineInitTimer){clearTimeout(engineInitTimer);engineInitTimer=null;}clearEngineSearchTimer();engineReady=false;engineThinking=false;enginePending=false;engineAwaitingSearchReady=false;queuedEngineFen=null;engineJobKind='idle';status('پاسخ هوش مصنوعی قابل خواندن نیست');message.textContent='ارتباط با هوش مصنوعی شطرنج قطع شد.';};
      engine.postMessage('uci');status('در حال آماده‌سازی هوش مصنوعی…');
      engineInitTimer=window.setTimeout(()=>{if(engine===initializingEngine&&!engineReady){status('هوش مصنوعی پاسخ نمی‌دهد');message.textContent='هوش مصنوعی آماده نشد؛ لطفاً بازی را ببند و دوباره باز کن.';}},45000);
    }catch(e){status('هوش مصنوعی در دسترس نیست');}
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
  function analysisSummary(){
    const done=analysisResults.length,total=reviewMoves.length;
    const counts={'عالی':0,'خوب':0,'قابل‌قبول':0,'نادقیق':0,'اشتباه':0,'اشتباه فاحش':0};
    analysisResults.forEach(r=>{if(counts[r.grade]!==undefined)counts[r.grade]++;});
    const loss=analysisResults.filter(r=>Number.isFinite(r.loss)).map(r=>r.loss);
    const avg=loss.length?loss.reduce((a,b)=>a+b,0)/loss.length:null;
    let node=$('analysisSummary');
    if(!node){node=document.createElement('section');node.id='analysisSummary';node.className='analysis-summary';$('analysisStatus').insertAdjacentElement('afterend',node);}
    node.textContent=done+' از '+total+' حرکت بررسی شد'+(avg===null?'':' · میانگین افت ارزیابی: '+avg.toFixed(2)+' پیاده');
    const details=document.createElement('div');details.className='analysis-summary-counts';
    Object.entries(counts).forEach(([label,count])=>{if(!count)return;const chip=document.createElement('span');chip.textContent=label+' '+count;details.appendChild(chip);});
    node.appendChild(details);
  }
  function showReviewPosition(){
    if(!reviewMoves.length)return;
    const item=reviewMoves[reviewIndex],snapshot=new Chess(item.after),board=$('analysisBoard');
    const matrix=snapshot.board();board.innerHTML='';
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){const sq=document.createElement('div');sq.className='square '+((r+c)%2?'dark':'light');const p=matrix[r][c];if(p){const span=document.createElement('span');span.className='piece '+(p.color==='w'?'white':'black');span.textContent=glyph[p.color+p.type];sq.appendChild(span);}board.appendChild(sq);}
    const result=analysisResults.find(x=>x.index===reviewIndex);
    $('analysisArrows').innerHTML='';
    drawAnalysisArrow(item.from,item.to,result&&result.best?result.best.slice(0,2):'',result&&result.best?result.best.slice(2,4):'');
    const who=item.color==='w'?'سفید':'سیاه';
    const ready=!!(result&&result.best);
    const chosen=result&&result.best===item.uci;
    const grade=result&&result.grade?result.grade:'در صف بررسی';
    $('analysisTitle').textContent='حرکت '+item.number+' · '+who;
    const baseComment=!ready?'دارم این حرکت را بررسی می‌کنم؛ کمی صبر کن تا نتیجه دقیق‌تر آماده شود.':
      (chosen?'آفرین! این حرکت بهترین انتخابِ بررسی‌شده‌ی هوش مصنوعی بوده است. ':
      (grade==='اشتباه فاحش'?'این حرکت برتری مهمی را از دست داده یا خطر جدی ایجاد کرده است.':
      grade==='اشتباه'?'اینجا انتخاب بهتری وجود داشته؛ با هم آن را مرور کنیم.':
      grade==='نادقیق'?'حرکت قابل‌بازی بود، اما گزینه دقیق‌تری هم وجود داشت.':
      grade==='عالی'?'حرکت بسیار دقیقی بود؛ موقعیت را خوب خواندی.':
      grade==='خوب'?'حرکت خوبی بود و وضعیت را تا حد زیادی حفظ کرد.':'حرکت قابل‌قبولی بود.'));
    const pvProbe=new Chess(item.before),pvSan=[];
    for(const uci of (result&&Array.isArray(result.pv)?result.pv:[]).slice(0,6)){const move=pvProbe.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});if(!move)break;pvSan.push(move.san);}
    $('analysisComment').textContent=baseComment+(pvSan.length?' خط محاسبه‌شدهٔ هوش مصنوعی: '+pvSan.join('، ')+'.':'');
    $('analysisMoveMeta').textContent='حرکت '+item.san+' · '+grade+' · '+(reviewIndex+1)+' از '+reviewMoves.length;
    $('analysisBest').textContent=ready?'پیشنهاد هوش مصنوعی: '+result.best.slice(0,2)+' به '+result.best.slice(2,4)+
      (result.loss!=null?' · تغییر ارزیابی: '+result.loss.toFixed(2)+' پیاده':'')+
      (chosen?' · همان حرکت برتر را انتخاب کردی.':''):'پیشنهاد هوش مصنوعی پس از بررسی این موقعیت نمایش داده می‌شود.';
    $('analysisStatus').textContent=analysisRunning?'هوش مصنوعی در حال بررسی حرکت‌هاست؛ نتیجه‌ها به‌تدریج کامل می‌شوند.':'بررسی این بازی کامل شد. برای دیدن هر حرکت از دکمه‌های قبلی و بعدی استفاده کن.';
    analysisSummary();
  }
  function readAnalysisReports(){try{const reports=JSON.parse(localStorage.getItem('royal.analysis.reports')||'[]');return Array.isArray(reports)?reports:[];}catch(_){return[];}}
  function saveAnalysisReport(){
    if(!game||!analysisResults.length||analysisResults.length!==reviewMoves.length)return;
    const pgn=game.pgn(),results=analysisResults.map(r=>{
      const best=r.best||'',same=!!best&&best===r.uci,grade=r.grade||'بررسی‌شده';
      const bestSquares=best?best.slice(0,2)+' به '+best.slice(2,4):'';
      const probe=new Chess(r.before),pvSan=[];
      for(const uci of (Array.isArray(r.pv)?r.pv:[]).slice(0,6)){const move=probe.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});if(!move)break;pvSan.push(move.san);}
      const lineNote=pvSan.length?' خط محاسبه‌شده: '+pvSan.join('، ')+'.':'';
      const note=same?'حرکت انتخابی با بهترین حرکت بررسی‌شدهٔ هوش مصنوعی یکسان است.'+lineNote:
        (best?'هوش مصنوعی ادامهٔ دقیق‌تری را پیشنهاد می‌دهد: '+bestSquares+'. این پیشنهاد بر پایهٔ تحلیل محلی همین موقعیت است.'+lineNote:'برای این حرکت هنوز پیشنهاد قطعی ثبت نشده است.');
      return{index:r.index,san:r.san,uci:r.uci,color:r.color,best,pv:Array.isArray(r.pv)?r.pv.slice(0,8):[],pvSan,grade,loss:Number.isFinite(r.loss)?r.loss:null,beforeScore:Number.isFinite(r.beforeScore)?r.beforeScore:null,afterScore:Number.isFinite(r.afterScore)?r.afterScore:null,coachNote:note};
    });
    const report={pgn,playerColor,updatedAt:new Date().toISOString(),moveCount:reviewMoves.length,results};
    const reports=readAnalysisReports().filter(item=>item.pgn!==pgn);
    reports.unshift(report);
    try{localStorage.setItem('royal.analysis.reports',JSON.stringify(reports.slice(0,100)));}catch(error){console.warn('Analysis report could not be saved',error);}
  }
  function runNextAnalysisPosition(){
    if(!analysisRunning)return;
    if(!analysisQueue.length){
      saveAnalysisReport();
      analysisRunning=false;analysisCurrent=null;showReviewPosition();
      $('analysisStatus').textContent='بررسی بازی کامل شد؛ همه حرکت‌ها ارزیابی شدند.';
      if(enginePending&&engineReady){enginePending=false;requestEngineMove();}
      return;
    }
    if(engineJobKind!=='idle')return;
    analysisCurrent=analysisQueue.shift();
    analysisCurrent.phase='before';analysisCurrent.phaseScore=null;analysisCurrent.beforeScore=null;
    engineJobKind='analysis';
    engine.postMessage('position fen '+analysisCurrent.before);
    engine.postMessage('go depth 11');
    showReviewPosition();
  }
  function startEngineReview(){
    if(!engine||!engineReady){$('analysisStatus').textContent='هوش مصنوعی هنوز آماده نیست؛ به‌محض آماده‌شدن، بررسی بازی را آغاز می‌کند.';return;}
    if(analysisRunning)return;
    analysisResults=[];analysisQueue=reviewMoves.map((m,i)=>({...m,index:i}));analysisRunning=true;
    engine.postMessage('setoption name UCI_LimitStrength value false');engine.postMessage('setoption name Skill Level value 20');engine.postMessage('setoption name MultiPV value 1');
    analysisSummary();runNextAnalysisPosition();
  }
  function openPostGameAnalysis(){
    if(!game)return;
    if(engineThinking){message.textContent='ابتدا منتظر پایان محاسبه حرکت هوش مصنوعی بمانید.';return;}
    reviewMoves=buildReviewMoves(game.pgn());reviewIndex=0;$('analysisModal').hidden=false;
    $('analysisTitle').textContent=game.game_over()?'تحلیل بازی پایان‌یافته':'تحلیل زنده بازی';
    if(!reviewMoves.length){$('analysisComment').textContent='هنوز حرکتی برای مرور ثبت نشده است.';$('analysisStatus').textContent='پس از انجام چند حرکت، تحلیل در دسترس خواهد بود.';return;}
    showReviewPosition();startEngineReview();
  }
  $('openAnalysis').addEventListener('click',openPostGameAnalysis);
  $('analysisClose').addEventListener('click',()=>{$('analysisModal').hidden=true;if(analysisTimer){clearInterval(analysisTimer);analysisTimer=null;}if(analysisRunning){analysisRunning=false;analysisQueue=[];analysisCurrent=null;if(engineJobKind==='analysis'&&engine){engineJobKind='cancelled';engine.postMessage('stop');}if(engine&&engineReady)applyEngineDifficulty();}});
  $('analysisPrev').addEventListener('click',()=>{reviewIndex=Math.max(0,reviewIndex-1);showReviewPosition();});
  $('analysisNext').addEventListener('click',()=>{reviewIndex=Math.min(reviewMoves.length-1,reviewIndex+1);showReviewPosition();});
  $('analysisPlay').addEventListener('click',()=>{if(analysisTimer){clearInterval(analysisTimer);analysisTimer=null;$('analysisPlay').textContent='▶ پخش خودکار';return;}if(reviewIndex>=reviewMoves.length-1){reviewIndex=0;showReviewPosition();}$('analysisPlay').textContent='Ⅱ توقف';analysisTimer=setInterval(()=>{if(reviewIndex>=reviewMoves.length-1){clearInterval(analysisTimer);analysisTimer=null;$('analysisPlay').textContent='▶ پخش خودکار';return;}reviewIndex++;showReviewPosition();},1400);});
  function readGameRecords(){try{return JSON.parse(localStorage.getItem('royal.records')||'[]');}catch(_){return[];}}
  let recordedEpoch=-1;
  function saveFinishedGame(){
    if(!game||!game.game_over()||recordedEpoch===gameEpoch)return;
    recordedEpoch=gameEpoch;
    const records=readGameRecords();
    const winner=game.turn()==='w'?'b':'w';const matchPlayerColor=duelActive?duelColor:playerColor;const outcome=game.in_checkmate()?(winner===matchPlayerColor?'win':'loss'):'draw';
    records.unshift({date:new Date().toISOString(),outcome,pgn:game.pgn(),moves:game.history().length,level:skill});
    localStorage.setItem('royal.records',JSON.stringify(records.slice(0,100)));
    $('openAnalysis').disabled=false;
  }
  function showFeature(title,description){$('featureTitle').textContent=title;$('featureText').textContent=description;$('featureModal').hidden=false;}
  function closeFeature(){$('featureModal').hidden=true;}
  function readAcademyProgress(){
    let progress={};
    try{progress=JSON.parse(localStorage.getItem('royal.academy.standalone.v2')||localStorage.getItem('royal.academy.standalone.v1')||'{}');}catch(_){progress={};}
    const solved=new Set(Array.isArray(progress.solved)?progress.solved:[]);
    const cleanSolved=new Set(Array.isArray(progress.cleanSolved)?progress.cleanSolved:[]);
    let events=[];try{const stored=JSON.parse(localStorage.getItem('royal.academy.attempts.v1')||'[]');if(Array.isArray(stored))events=stored;}catch(_){}
    const skillNames={fork:'چنگال',pin:'آچمزی',skewer:'سیخ‌کشی',deflection:'منحرف‌سازی',attraction:'کشاندن مهره',clearance:'تخلیه خانه یا مسیر',discoveredAttack:'حملهٔ کشف‌شده',discoveredCheck:'کیش کشف‌شده',doubleCheck:'کیش دوگانه',sacrifice:'فداکاری',interference:'اخلال در ارتباط مهره‌ها',hangingPiece:'مهرهٔ بدون دفاع',trappedPiece:'مهرهٔ محبوس',overloadedPiece:'مهرهٔ بیش‌بار',xRayAttack:'حملهٔ اشعه ایکس',underPromotion:'ترفیع ویژه',capturingDefender:'حذف مدافع',intermezzo:'حرکت بینابینی',backRankMate:'مات عرض آخر',mate:'الگوهای مات'};
    const skills=Object.keys(skillNames).map(tag=>{
      const related=events.filter(e=>Array.isArray(e.themes)&&e.themes.includes(tag));
      const attempts=new Set(related.filter(e=>e.event==='started').map(e=>e.attemptId).filter(Boolean));
      const completedEvents=related.filter(e=>e.event==='completed'&&e.attemptId);
      const completed=[...new Map(completedEvents.map(e=>[e.attemptId,e])).values()];
      const clean=completed.filter(e=>e.clean===true).length;
      const errors=related.filter(e=>e.event==='wrong_move'||e.event==='illegal_move').length;
      const hints=related.filter(e=>e.event==='hint_used').length;
      const reveals=related.filter(e=>e.event==='solution_revealed').length;
      return{id:tag,title:skillNames[tag],attempts:attempts.size,completed:completed.length,clean,errors,hints,reveals,confidence:completed.length>=3?'شواهد اولیه کافی':'شواهد در حال جمع‌آوری',rate:completed.length?clean/completed.length:null};
    }).filter(s=>s.attempts>0).sort((a,b)=>(a.rate??-1)-(b.rate??-1));
    let data=null;
    try{const frame=$('academyFrame');data=frame&&frame.contentWindow&&frame.contentWindow.ROYAL_ACADEMY_DATA||null;}catch(_){data=null;}
    if(!data||!Array.isArray(data.packs)||!Array.isArray(data.puzzles))return{available:false,solved:solved.size,clean:cleanSolved.size,packs:[],skills,events:events.length};
    const packs=data.packs.map(pack=>{
      const items=data.puzzles.filter(p=>p.pack===pack.id);
      const ids=new Set(items.map(p=>p.id));
      const solvedCount=[...solved].filter(id=>ids.has(id)).length;
      const cleanCount=[...cleanSolved].filter(id=>ids.has(id)).length;
      return{id:pack.id,title:pack.title,total:items.length,solved:solvedCount,clean:cleanCount,required:Math.ceil(items.length*.8)};
    });
    if(Array.isArray(data.legendPuzzles)&&data.legendPuzzles.length){
      const ids=new Set(data.legendPuzzles.map(p=>p.id));
      packs.push({id:'legend',title:'آکادمی لجند',total:ids.size,solved:[...solved].filter(id=>ids.has(id)).length,clean:[...cleanSolved].filter(id=>ids.has(id)).length,required:Math.ceil(ids.size*.8)});
    }
    return{available:true,solved:packs.reduce((n,p)=>n+p.solved,0),clean:packs.reduce((n,p)=>n+p.clean,0),packs,skills,events:events.length};
  }
  function showProfile(){
    const records=readGameRecords(),wins=records.filter(x=>x.outcome==='win').length,losses=records.filter(x=>x.outcome==='loss').length,draws=records.filter(x=>x.outcome==='draw').length,total=records.length;
    const academy=readAcademyProgress(),reports=readAnalysisReports();
    const reviewedMoves=reports.reduce((sum,report)=>sum+(Array.isArray(report.results)?report.results.length:0),0);
    const reviewFlags=reports.reduce((sum,report)=>sum+(Array.isArray(report.results)?report.results.filter(item=>item.color===report.playerColor&&['نادقیق','اشتباه','اشتباه فاحش'].includes(item.grade)).length:0),0);
    $('profileStats').innerHTML=[[''+total,'کل بازی‌ها'],[''+wins,'پیروزی'],[''+losses,'شکست'],[''+draws,'مساوی'],[(total?Math.round(wins/total*100):0)+'٪','درصد پیروزی'],[''+academy.solved,'معمای حل‌شده'],[''+academy.clean,'حل مستقل بدون راهنما'],[''+reports.length,'گزارش تحلیل ذخیره‌شده'],[''+reviewFlags,'حرکت نیازمند بازبینی'],[''+(records.reduce((m,x)=>Math.max(m,x.moves||0),0)),'بیشترین تعداد حرکت']].map(x=>'<div class="profile-stat"><b>'+x[0]+'</b><small>'+x[1]+'</small></div>').join('');
    const core=academy.packs.filter(p=>['fork','pin','skewer'].includes(p.id));
    const badgeRows=[
      ['♛','اولین پیروزی',wins>=1],
      ['⚔','ده پیروزی',wins>=10],
      ['♞','نخستین معمای تاکتیکی',academy.solved>=1],
      ['♝','آچمزی بی‌راهنما',!!core.find(p=>p.id==='pin'&&p.total>0&&p.clean>=p.required)],
      ['👑','سه‌گانه تاکتیکی',core.length===3&&core.every(p=>p.total>0&&p.clean>=p.required)],
      ['♜','صد بازی',total>=100]
    ];
    $('achievementGrid').innerHTML=badgeRows.map(x=>'<div class="achievement '+(x[2]?'':'locked')+'"><b>'+x[0]+'</b>'+x[1]+'</div>').join('');
    const academyHost=$('profileAcademy');academyHost.replaceChildren();
    if(!academy.available){
      const unavailable=document.createElement('p');unavailable.className='muted';unavailable.textContent='برای نمایش جزئیات فصل‌ها، یک‌بار آکادمی را باز کن تا داده‌های آموزشی بارگذاری شوند.';academyHost.appendChild(unavailable);
      $('profileAcademyNote').textContent='پیشرفت ذخیره‌شده حفظ شده است؛ جزئیات فصل‌ها هنوز در دسترس نیست.';
    }else{
      academy.packs.forEach(pack=>{
        const card=document.createElement('div');card.className='profile-skill';
        const top=document.createElement('div');top.className='profile-skill-head';
        const title=document.createElement('b');title.textContent=pack.title;
        const count=document.createElement('span');count.textContent=pack.solved+' از '+pack.total+' · مستقل: '+pack.clean;
        top.append(title,count);
        const track=document.createElement('div');track.className='profile-skill-track';
        const fill=document.createElement('i');fill.style.width=(pack.total?Math.min(100,Math.round(pack.solved/pack.total*100)):0)+'%';track.appendChild(fill);
        const foot=document.createElement('small');foot.textContent='برای احراز تسلط مستقل: '+pack.required+' حل بدون راهنما و خطا';
        card.append(top,track,foot);academyHost.appendChild(card);
      });
      const skillTitle=document.createElement('h4');skillTitle.className='profile-skill-section-title';skillTitle.textContent='مهارت‌های تاکتیکی بر اساس تلاش‌های ثبت‌شده';academyHost.appendChild(skillTitle);
      if(academy.skills.length){
        academy.skills.forEach(skill=>{
          const card=document.createElement('div');card.className='profile-skill profile-skill-evidence';
          const top=document.createElement('div');top.className='profile-skill-head';
          const title=document.createElement('b');title.textContent=skill.title;
          const count=document.createElement('span');count.textContent=skill.completed+' تکمیل · '+skill.clean+' مستقل';
          top.append(title,count);
          const track=document.createElement('div');track.className='profile-skill-track';
          const fill=document.createElement('i');fill.style.width=(skill.rate===null?0:Math.round(skill.rate*100))+'%';track.appendChild(fill);
          const foot=document.createElement('small');foot.textContent=skill.confidence+' · خطا: '+skill.errors+' · راهنما: '+skill.hints+' · نمایش پاسخ: '+skill.reveals;
          card.append(top,track,foot);academyHost.appendChild(card);
        });
      }else{
        const empty=document.createElement('p');empty.className='muted';empty.textContent='پس از ثبت چند تلاش در معماها، نقشهٔ مهارت‌ها با شواهد واقعی شکل می‌گیرد.';academyHost.appendChild(empty);
      }
      const focus=academy.skills.find(s=>s.completed>=3);
      $('profileAcademyNote').textContent=focus?'اولویت تمرین پیشنهادی: «'+focus.title+'»؛ نسبت حل مستقل در '+focus.completed+' تلاش تکمیل‌شده، '+Math.round(focus.rate*100)+'٪ است. این شاخص آموزشی است و رتبه قدرت بازی محسوب نمی‌شود.':'هنوز برای پیشنهاد ضعف تاکتیکی، نمونهٔ کافی نداریم. دست‌کم سه تلاش تکمیل‌شده در یک مهارت لازم است؛ راهنما و نمایش پاسخ نیز به‌عنوان شواهد مستقل شمرده نمی‌شوند.';
    }
    const latest=reports[0],latestFlags=latest&&Array.isArray(latest.results)?latest.results.filter(item=>item.color===latest.playerColor&&['نادقیق','اشتباه','اشتباه فاحش'].includes(item.grade)).length:0;
    $('profileCoachNote').textContent=latest?'آخرین گزارش مربی: '+latest.moveCount+' حرکت بررسی شده و '+latestFlags+' حرکت برای بازبینی آموزشی علامت‌گذاری شده است. این گزارش از تحلیل محلی ذخیره‌شده می‌آید؛ برای دیدن شاخه‌ها و توضیح هر حرکت، تحلیل همان بازی را باز کن.':'هنوز گزارش تحلیل کاملی ذخیره نشده است. پس از پایان یک بازی، از بخش «تحلیل بازی» بررسی همه حرکت‌ها را تا پایان اجرا کن تا گزارش مربی در اینجا ثبت شود.';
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
  function openAbout(){const english=document.documentElement.lang==='en';$('aboutContentFa').hidden=english;$('aboutContentEn').hidden=!english;$('aboutModal').hidden=false;}
  function closeAbout(){$('aboutModal').hidden=true;}
  function persistGame(){if(!game)return;if(duelActive){localStorage.removeItem('royal.pgn');return;}if(savePrefs&&game.history().length)localStorage.setItem('royal.pgn',game.pgn());else localStorage.removeItem('royal.pgn');}
  function playEngineMove(uci){
    engineThinking=false;engineDepth.textContent='حرکت انجام شد';
    if(!uci||uci==='(none)'){render();return;}
    const beforeFen=game.fen();
    const result=game.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});
    if(result){lastMove={from:result.from,to:result.to,color:result.color,san:result.san};persistGame();saveFinishedGame();selected=null;legal=[];render();window.RoyalChessIntelligence?.onMove({actor:'opponent',color:result.color,san:result.san,from:result.from,to:result.to,piece:result.piece,capture:!!result.captured,promotion:result.promotion||'',beforeFen,afterFen:game.fen(),gameOver:game.game_over(),outcome:game.game_over()?(game.in_checkmate()?(game.turn()===playerColor?'loss':'win'):'draw'):'',pgn:game.pgn()});announcePosition(result.san);}
    else message.textContent='ربات خشمگین نتوانست حرکت معتبری پیدا کند؛ یک بار بازی را تازه کن.';
  }
  function clearEngineSearchTimer(){
    if(engineSearchTimer){clearTimeout(engineSearchTimer);engineSearchTimer=null;}
  }
  function armEngineSearchWatchdog(expectedEpoch){
    clearEngineSearchTimer();
    engineSearchTimer=window.setTimeout(()=>{
      if(engineJobKind!=='move'||searchEpoch!==expectedEpoch)return;
      clearEngineSearchTimer();engineThinking=false;engineAwaitingSearchReady=false;
      if(engineRecoveryAttempts>=1){
        enginePending=false;engineJobKind='idle';
        const unresponsiveEngine=engine;engine=null;engineReady=false;
        try{unresponsiveEngine&&unresponsiveEngine.terminate();}catch(_){}
        status('ربات خشمگین پاسخ نداد؛ بازی متوقف شد');
        message.textContent='ربات خشمگین پس از تلاش دوباره هم پاسخ نداد. برای جلوگیری از قفل‌شدن بازی، فعلاً متوقفش کردم.';
        return;
      }
      engineRecoveryAttempts++;enginePending=true;engineJobKind='idle';
      const failedEngine=engine;engine=null;engineReady=false;
      try{failedEngine&&failedEngine.terminate();}catch(_){}
      status('پاسخ ربات خشمگین کمی طول کشید؛ دوباره آماده‌اش می‌کنم…');
      initEngine();
    },12000);
  }
  function startQueuedEngineSearch(){
    if(!engine||!queuedEngineFen||engineJobKind!=='move')return;
    const fen=queuedEngineFen;queuedEngineFen=null;
    engine.postMessage('position fen '+fen);
    engine.postMessage('go movetime '+engineThinkTime());
    armEngineSearchWatchdog(searchEpoch);
  }
  function startMindMirrorEvaluation(){
    const intelligence=window.RoyalChessIntelligence;if(!intelligence?.hasPendingEvaluation?.()||!engine||!engineReady||engineJobKind!=='idle')return false;
    const task=intelligence.takePendingEvaluation();if(!task)return false;
    mindMirrorCurrent={task,phase:'before',phaseScore:null,beforeScore:null,bestMove:'',depth:0};engineJobKind='mindmirror';engineThinking=true;engineDepth.textContent='تحلیل حرکت تو';status('در حال تحلیل کیفیت حرکت تو با Stockfish…',true);
    engine.postMessage('setoption name UCI_LimitStrength value false');engine.postMessage('setoption name Skill Level value 20');engine.postMessage('setoption name MultiPV value 1');
    engine.postMessage('position fen '+task.beforeFen);engine.postMessage('go depth 9');
    if(mindMirrorTimer)clearTimeout(mindMirrorTimer);
    mindMirrorTimer=window.setTimeout(()=>{if(engineJobKind!=='mindmirror'||!mindMirrorCurrent)return;engine.postMessage('stop');engineJobKind='idle';engineThinking=false;const mode=mindMirrorCurrent.task.mode;window.RoyalChessIntelligence?.completeEvaluation({moveId:mindMirrorCurrent.task.moveId,lossCp:null,depth:mindMirrorCurrent.depth,bestMove:mindMirrorCurrent.bestMove});mindMirrorCurrent=null;mindMirrorTimer=null;configuredEngineSkill=null;applyEngineDifficulty();if(window.RoyalChessIntelligence?.hasPendingEvaluation?.()&&(mode==='bluetooth'||game?.game_over()))startMindMirrorEvaluation();else if(mode!=='bluetooth')requestEngineMove();},18000);
    return true;
  }
  function requestEngineMove(){
    if(duelActive||!game||game.turn()===playerColor||game.game_over())return;
    if(window.RoyalChessIntelligence?.hasPendingEvaluation?.()){
      if(engine&&engineReady&&engineJobKind==='idle'&&startMindMirrorEvaluation())return;
      if(engine){enginePending=true;status('حرکت تو در صف تحلیل Stockfish است…');return;}
      window.RoyalChessIntelligence.takePendingEvaluation();
    }
    if(activeLegendProfile?.historicalMode&&typeof window.RoyalChessHistoricalOpponentMove==='function'){const historic=window.RoyalChessHistoricalOpponentMove(game.fen(),activeLegendProfile.id);if(historic){status((window.RoyalChessHistoricalLastEvidence==='exact'?'حرکت مستند تاریخی · ':'الگوبرداری از موقعیت مشابه · ')+activeLegendProfile.fa,true);engineDepth.textContent=window.RoyalChessHistoricalLastEvidence==='exact'?'حرکت از بازی ثبت‌شده':'حرکت مشابه تاریخی';playEngineMove(historic);return;}}
    if(engineJobKind!=='idle'){enginePending=true;status('در انتظار پایان فکر قبلی هوش مصنوعی…');return;}
    searchEpoch=gameEpoch;
    const chance=weakMoveChance();
    if(chance>0&&Math.random()<chance){
      const candidates=game.moves({verbose:true});
      if(candidates.length){const chosen=candidates[Math.floor(Math.random()*candidates.length)];playEngineMove(chosen.from+chosen.to+(chosen.promotion||''));status('حریف آموزشی · سطح '+skill+' از ۱۰۰',true);return;}
    }
    if(!engine||!engineReady){enginePending=true;status('در انتظار آماده‌شدن هوش مصنوعی…');return;}
    applyEngineDifficulty();
    engineCandidates=[];engineCandidateDepth=0;
    engine.postMessage('setoption name MultiPV value 3');engineOptionsDirty=true;
    engineThinking=true;engineJobKind='move';queuedEngineFen=game.fen();
    status('ربات خشمگین در حال فکرکردن',true);
    // UCI options need a readiness barrier only when the selected difficulty changes.
    // Reusing the already-configured worker avoids an unnecessary round trip on every turn.
    if(engineOptionsDirty){engineAwaitingSearchReady=true;engine.postMessage('isready');armEngineSearchWatchdog(searchEpoch);}
    else{engineAwaitingSearchReady=false;startQueuedEngineSearch();}
  }
  function init(){if(!window.Chess){message.textContent='کتابخانه قوانین شطرنج بارگذاری نشد؛ اتصال اینترنت را بررسی کنید.';status('کتابخانه شطرنج در دسترس نیست');return;}game=new Chess();const saved=localStorage.getItem('royal.pgn');if(saved){try{if(game.load_pgn(saved)){const history=game.history({verbose:true});if(history.length){const last=history[history.length-1];lastMove={from:last.from,to:last.to,color:last.color,san:last.san};}}}catch(e){localStorage.removeItem('royal.pgn');}}$('difficulty').value=String(skill);$('difficultyLabel').textContent='سطح '+skill+' از ۱۰۰ · '+levelTitle(skill);render();window.RoyalChessIntelligence?.resume(playerColor);}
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
      const p=matrix[r][c];if(p){const span=document.createElement('span');const activePieceStyle=$('pieceStyle')?.value||localStorage.getItem('royal.pieceStyle')||'classic-staunton';span.className='piece '+(p.color==='w'?'white':'black')+' style-'+activePieceStyle;span.setAttribute('aria-hidden','true');const set=window.ChessmenPieceSets&&(window.ChessmenPieceSets[activePieceStyle]||window.ChessmenPieceSets['classic-staunton']);const art=set&&set.pieces[(p.color==='w'?'w':'b')+p.type.toUpperCase()];if(activePieceStyle!=='unicode'&&art){span.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+art.viewBox+'" role="presentation" focusable="false">'+art.body+'</svg>';}else{span.textContent=glyph[p.color+p.type];}sq.appendChild(span);}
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
    if(game.game_over())return;if(engineThinking&&game.turn()==='b'&&!duelActive){message.textContent='حریف در حال محاسبه حرکت است.';return;}
    if(duelActive&&game.turn()!==duelColor){message.textContent='در انتظار حرکت بازیکن مقابل هستیم.';return;}
    if(selected&&legal.some(m=>m.to===sq)){
      const piece=game.get(selected);let promotion='q';
      if(piece&&piece.type==='p'&&(sq.endsWith('8')||sq.endsWith('1'))){const choice=await choosePromotionPiece();if(!choice)return;promotion=choice;}
      const before=game.fen();const result=game.move({from:selected,to:sq,promotion});if(result){
        if(duelActive){try{const seq=duelSeq+1;await duelSend({type:'move',session:duelSession,seq,uci:result.from+result.to+(result.promotion||''),before,after:game.fen()});duelSeq=seq;}catch(e){game.undo();message.textContent='حرکت ارسال نشد؛ آن را برگرداندم تا دو صفحه ناهماهنگ نشوند. '+e.message;selected=null;legal=[];render();return;}}
        lastMove={from:result.from,to:result.to,color:result.color,san:result.san};bestLine.textContent=duelActive?'بازی دونفرهٔ آفلاین':'در انتظار ارزیابی موقعیت…';engineDepth.textContent=duelActive?'بلوتوث متصل':'در حال تحلیل';persistGame();saveFinishedGame();selected=null;legal=[];render();window.RoyalChessIntelligence?.onMove({actor:'player',color:result.color,san:result.san,from:result.from,to:result.to,piece:result.piece,capture:!!result.captured,promotion:result.promotion||'',beforeFen:before,afterFen:game.fen(),gameOver:game.game_over(),outcome:game.game_over()?(game.in_checkmate()?(game.turn()===(duelActive?duelColor:playerColor)?'loss':'win'):'draw'):'',pgn:game.pgn()});if(!duelActive&&activeLegendProfile?.historicalMode&&typeof window.RoyalChessHistoricalCompare==='function'){const comparison=window.RoyalChessHistoricalCompare(before,activeLegendProfile.id,result.from+result.to+(result.promotion||''));if(comparison.kind==='match')message.textContent='آفرین! این حرکت در یکی از بازی‌های ثبت‌شدهٔ '+activeLegendProfile.fa+' هم انجام شده است.';else if(comparison.kind==='different')message.textContent='در این موقعیت، حرکت تاریخی '+activeLegendProfile.fa+' برابر «'+comparison.master+'» بوده است؛ حالا بازی را ادامه بده.';else message.textContent='این موقعیت در آرشیو واردشده پیدا نشد؛ بازی با هوش مصنوعی ادامه می‌یابد.';}if(duelActive)startMindMirrorEvaluation();else if(!game.game_over())requestEngineMove();else startMindMirrorEvaluation();return;}
    }
    const p=game.get(sq);if(p&&p.color===game.turn()&&(duelActive?p.color===duelColor:p.color===playerColor)){selected=sq;legal=game.moves({square:sq,verbose:true});message.textContent=legal.length?'حرکت‌های مجاز روشن شدند.':'برای این مهره حرکت مجازی وجود ندارد.';}
    else{selected=null;legal=[];message.textContent=duelActive?'در انتظار نوبت شماست.':(game.turn()!==playerColor?'نوبت حریف هوشمند است.':'مهره‌ای از رنگ نوبت را انتخاب کنید.');}render();
  }
  function fresh(){if(duelActive){message.textContent='برای شروع بازی تازه، ابتدا دوئل بلوتوث را قطع کنید.';return;}const wasAwaitingSearchReady=engineAwaitingSearchReady;clearEngineSearchTimer();engineAwaitingSearchReady=false;queuedEngineFen=null;engineDepth.textContent='آماده‌به‌کار';evaluationText.textContent='۰٫۰';evaluationFill.style.width='50%';bestLine.textContent='پس از آغاز بازی نمایش داده می‌شود';gameEpoch++;enginePending=false;engineThinking=false;analysisRunning=false;analysisQueue=[];analysisCurrent=null;if(engine&&engineJobKind!=='idle'){if(wasAwaitingSearchReady){engineJobKind='idle';}else{engineJobKind='cancelled';engine.postMessage('stop');}}else engineJobKind='idle';if(engine){engine.postMessage('ucinewgame');applyEngineDifficulty();}game.reset();window.RoyalChessIntelligence?.onNewGame(playerColor);selected=null;legal=[];lastMove=null;$('difficulty').value=String(skill);$('difficultyLabel').textContent='سطح '+skill+' از ۱۰۰ · '+levelTitle(skill);persistGame();flipped=playerColor==='b';render();const colorName=playerColor==='w'?'سفید':'سیاه';message.textContent=activeLegendProfile?.historicalMode?('بازی تقلیدی مقابل '+activeLegendProfile.fa+' آغاز شد؛ حرکات مستند از آرشیو واردشده انتخاب می‌شوند و در موقعیت‌های بدون سابقه، هوش مصنوعی عادی ادامه می‌دهد.'):activeLegendProfile?.challengeMode?('چالش اختصاصی مقابل '+activeLegendProfile.fa+' آغاز شد؛ شما '+colorName+' هستید · سطح '+skill+' از ۱۰۰.'):'بازی تازه آغاز شد؛ شما '+colorName+' هستید · سطح '+skill+' از ۱۰۰.';const userName=$('.user-strip .player-info b'),opponentName=$('.opponent-strip .player-info b');if(userName)userName.textContent='شما · '+colorName;if(opponentName)opponentName.textContent=(activeLegendProfile?'حریف · '+activeLegendProfile.fa:'هوش مصنوعی رویال')+' · '+(playerColor==='w'?'سیاه':'سفید');if(playerColor==='b')requestEngineMove();}
  $('newGame').addEventListener('click',fresh);
  $('undoMove').addEventListener('click',()=>{if(duelActive){message.textContent='بازگشت حرکت در دوئل غیرفعال است تا صفحه‌ها هماهنگ بمانند.';return;}if(engineThinking&&engine){engine.postMessage('stop');engineThinking=false;engineJobKind='cancelled';}let undone=game.undo();if(undone&&game.turn()!==playerColor)game.undo();if(undone){gameEpoch++;enginePending=false;selected=null;legal=[];lastMove=null;if(engine)engine.postMessage('ucinewgame');persistGame();window.RoyalChessIntelligence?.undoLastPlayerMove();render();message.textContent='آخرین نوبت بازگردانده شد.';}else message.textContent='حرکتی برای بازگشت وجود ندارد.';});
  $('flipBoard').addEventListener('click',()=>{flipped=!flipped;render();});
  // The journey/map button is not part of this build; do not bind to a missing DOM node.
  const modal=$('settingsModal');
  function openSettings(){modal.hidden=false;modal.setAttribute('aria-hidden','false');$('difficulty').value=String(skill);$('playerColor').value=playerColor;$('saveSettings').checked=savePrefs;requestAnimationFrame(()=>$('difficulty').focus());}
  function closeSettings(){modal.hidden=true;modal.setAttribute('aria-hidden','true');}
  $('settingsOpen').addEventListener('click',openSettings);
  $('languageFa').addEventListener('click',()=>{localStorage.setItem('royal.language','fa');$('languageSelect').value='fa';window.RoyalChessI18n?.apply?.('fa');$('languageFa').classList.add('is-active');$('languageEn').classList.remove('is-active');});
  $('languageEn').addEventListener('click',()=>{localStorage.setItem('royal.language','en');$('languageSelect').value='en';window.RoyalChessI18n?.apply?.('en');$('languageEn').classList.add('is-active');$('languageFa').classList.remove('is-active');});
  $('musicToggle').addEventListener('click',()=>{const enabled=!$('musicEnabled').checked;$('musicEnabled').checked=enabled;$('musicEnabled').dispatchEvent(new Event('change',{bubbles:true}));localStorage.setItem('royal.music',String(enabled));$('musicToggle').setAttribute('aria-pressed',String(enabled));$('musicToggle').style.opacity=enabled?'1':'.65';});

  $('arenaSettings').addEventListener('click',openSettings);
  $('settingsClose').addEventListener('click',closeSettings);
  modal.addEventListener('click',e=>{if(e.target===modal)closeSettings();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)closeSettings();});
  $('settingsOpenTile').addEventListener('click',openSettings);
  $('difficulty').addEventListener('change',()=>{const chosen=Number($('difficulty').value);if(!Number.isInteger(chosen)||chosen<1||chosen>100)return;skill=chosen;savePrefs=$('saveSettings').checked;playerColor=$('playerColor').value==='b'?'b':'w';localStorage.setItem('royal.color',playerColor);if(savePrefs){localStorage.setItem('royal.level',String(skill));localStorage.setItem('royal.save','true');}else{localStorage.removeItem('royal.level');localStorage.removeItem('royal.skill');localStorage.setItem('royal.save','false');}$('difficultyLabel').textContent='سطح '+skill+' از ۱۰۰ · '+levelTitle(skill);closeSettings();if(gameScreen.hidden)enterArena();else fresh();});
  $('playerColor').addEventListener('change',()=>{playerColor=$('playerColor').value==='b'?'b':'w';localStorage.setItem('royal.color',playerColor);});
  $('openHistory').addEventListener('click',showHistory);
  $('featureClose').addEventListener('click',closeFeature);$('featureOk').addEventListener('click',closeFeature);
  $('featureModal').addEventListener('click',e=>{if(e.target===$('featureModal'))closeFeature();});
  $('historyClose').addEventListener('click',closeHistory);
  $('openAbout').addEventListener('click',openAbout);
  $('aboutClose').addEventListener('click',closeAbout);
  $('historyModal').addEventListener('click',e=>{if(e.target===$('historyModal'))closeHistory();});
  const boardThemeIds=['classic','emerald','midnight','walnut','marble','sapphire','ruby','amethyst','obsidian'];
  const pieceThemeIds=['classic-staunton','neo-classic','royal-ornate','unicode','royal-gold','ivory-marble','obsidian','neon','glass'];
  const defaultBoardTheme=document.documentElement.dataset.platform==='windows'?'emerald':'classic';
  $('boardStyle').value=boardThemeIds.includes(localStorage.getItem('royal.boardStyle'))?(localStorage.getItem('royal.boardStyle')||defaultBoardTheme):defaultBoardTheme;
  const storedPieceStyle=localStorage.getItem('royal.pieceStyle')||'classic-staunton';
  const pieceStyleAliases={classic:'classic-staunton',soft:'classic-staunton',dramatic:'classic-staunton','royal-gold':'classic-staunton','ivory-marble':'classic-staunton',obsidian:'classic-staunton',neon:'classic-staunton',glass:'classic-staunton'};
  $('pieceStyle').value=pieceThemeIds.includes(storedPieceStyle)?storedPieceStyle:(pieceStyleAliases[storedPieceStyle]||'classic-staunton');
  $('darkMode').checked=localStorage.getItem('royal.dark')==='true';$('musicEnabled').checked=localStorage.getItem('royal.music')==='true';$('languageSelect').value=localStorage.getItem('royal.language')||'fa';
  document.body.classList.toggle('royal-dark',$('darkMode').checked);
  function applyVisualPrefs(){
    const board=$('board'),boardStyle=$('boardStyle').value,pieceStyle=$('pieceStyle').value;
    if(board){boardThemeIds.forEach(theme=>board.classList.remove('theme-'+theme));board.classList.add('theme-'+boardStyle);board.dataset.pieceStyle=pieceStyle;}
    document.body.classList.toggle('royal-dark',$('darkMode').checked);
    document.querySelectorAll('#board .piece').forEach(p=>{pieceThemeIds.forEach(style=>p.classList.remove('style-'+style));p.classList.add('style-'+pieceStyle);const square=p.parentElement?.dataset.square,piece=square&&game?.get(square),set=window.ChessmenPieceSets&&(window.ChessmenPieceSets[pieceStyle]||window.ChessmenPieceSets['classic-staunton']),art=piece&&set&&set.pieces[(piece.color==='w'?'w':'b')+piece.type.toUpperCase()];if(pieceStyle!=='unicode'&&art){p.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+art.viewBox+'" role="presentation" focusable="false">'+art.body+'</svg>';}else if(piece){p.textContent=glyph[piece.color+piece.type];}});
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
  const landingScreen=$('landingScreen'),gameScreen=$('gameScreen'),academyScreen=$('academyScreen');
  function openAcademy(){
    if(!academyScreen)return;
    landingScreen.hidden=true;landingScreen.style.display='none';landingScreen.setAttribute('aria-hidden','true');
    gameScreen.hidden=true;gameScreen.style.display='none';gameScreen.setAttribute('aria-hidden','true');
    academyScreen.hidden=false;academyScreen.style.display='flex';academyScreen.setAttribute('aria-hidden','false');
    document.body.classList.add('academy-active');window.scrollTo({top:0,behavior:'instant'});
  }
  function closeAcademy(){
    if(!academyScreen||academyScreen.hidden)return;
    academyScreen.hidden=true;academyScreen.style.display='none';academyScreen.setAttribute('aria-hidden','true');
    landingScreen.hidden=false;landingScreen.style.display='flex';landingScreen.setAttribute('aria-hidden','false');
    document.body.classList.remove('academy-active');window.scrollTo({top:0,behavior:'instant'});
  }
  let arenaHistoryActive=false;
  async function enterArena(){
    // Phone game sessions use forced landscape for a full-width chessboard.
    window.RoyalChessNative?.setLandscape?.(true);
    // Explicitly switch between two independent application screens.
    landingScreen.hidden=true;landingScreen.style.display='none';landingScreen.setAttribute('aria-hidden','true');
    gameScreen.hidden=false;gameScreen.style.display='flex';gameScreen.setAttribute('aria-hidden','false');
    if(savePrefs){const storedSkill=readSavedSkill();if(storedSkill!==null&&!activeLegendProfile)skill=storedSkill;}if(activeLegendProfile)skill=Math.max(1,Math.min(100,Number(activeLegendProfile.level)||100));
    $('difficulty').value=String(skill);$('playerColor').value=playerColor;$('difficultyLabel').textContent='سطح '+skill+' از ۱۰۰ · '+levelTitle(skill);
    if(engine&&engineReady)applyEngineDifficulty();
    else if(!engine&&!engineInitTimer)initEngine();
    document.body.classList.add('arena-active');
    window.scrollTo({top:0,behavior:'instant'});
    fresh();
    if(!history.state?.royalChessArena){history.pushState({royalChessArena:true},'',location.pathname+location.search+'#arena');arenaHistoryActive=true;}
    try{if(document.documentElement.requestFullscreen&&!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'});}catch(_){/* Fullscreen is optional; all overlays remain inside the document root. */}
  }
  window.RoyalChessStartLegend=async profile=>{if(!profile||!profile.id)return;activeLegendProfile={id:String(profile.id),fa:String(profile.fa||'قهرمان'),level:Math.max(1,Math.min(100,Number(profile.level)||100)),challengeMode:!!profile.challengeMode,historicalMode:!!profile.historicalMode,challenge:String(profile.challenge||'')};skill=activeLegendProfile.level;await enterArena();};
  async function leaveArena(fromPop=false){
    if(gameScreen.hidden)return;
    window.RoyalChessNative?.setLandscape?.(false);
    if(duelActive)await duelDisconnect(false);
    gameScreen.hidden=true;gameScreen.style.display='none';gameScreen.setAttribute('aria-hidden','true');
    landingScreen.hidden=false;landingScreen.style.display='flex';landingScreen.setAttribute('aria-hidden','false');document.body.classList.remove('arena-active');
    if(document.fullscreenElement&&document.exitFullscreen){try{await document.exitFullscreen();}catch(_){}}
    window.scrollTo({top:0,behavior:'instant'});
    const shouldRestore=arenaHistoryActive&&!fromPop;arenaHistoryActive=false;
    if(shouldRestore&&history.state?.royalChessArena)history.back();
  }
  function closeArenaOverlay(){
    const actions={promotionModal:()=>window.RoyalChessCancelPromotion?.(),settingsModal:()=>closeSettings(),analysisModal:()=>document.getElementById('analysisClose')?.click(),puzzleModal:()=>document.getElementById('puzzleClose')?.click(),featureModal:()=>document.getElementById('featureClose')?.click(),profileModal:()=>document.getElementById('profileClose')?.click(),historyModal:()=>document.getElementById('historyClose')?.click(),aboutModal:()=>document.getElementById('aboutClose')?.click()};
    for(const id of Object.keys(actions)){const node=document.getElementById(id);if(node&&!node.hidden){actions[id]();return true;}}
    return false;
  }
  let lastBackDispatchAt=0;
  window.RoyalChessHandleBack=()=>{
    // Native Android and Capacitor can report the same completed edge gesture.
    // Debounce duplicate delivery so one physical gesture can never navigate twice.
    const now=Date.now();
    if(now-lastBackDispatchAt<500)return true;
    lastBackDispatchAt=now;
    if(closeArenaOverlay())return true;
    if(!gameScreen.hidden){leaveArena();return true;}
    if(academyScreen&&!academyScreen.hidden){
      try{if($('academyFrame')?.contentWindow?.RoyalAcademyHandleBack?.()===true)return true;}catch(_){}
      closeAcademy();return true;
    }
    const homeActions=[
      ['bluetoothModal',()=>$('bluetoothCancel')?.click()],
      ['settingsModal',closeSettings],
      ['historyModal',closeHistory],
      ['featureModal',closeFeature],
      ['profileModal',()=> $('profileClose')?.click()]
    ];
    for(const [id,action] of homeActions){const node=$(id);if(node&&!node.hidden){action();return true;}}
    return false;
  };
  window.addEventListener('popstate',()=>{
    if(!gameScreen.hidden){
      if(closeArenaOverlay()){history.pushState({royalChessArena:true},'',location.pathname+location.search+'#arena');arenaHistoryActive=true;return;}
      leaveArena(true);
    }
  });
  // Side-edge navigation is owned only by Android's native back dispatcher.
  // Do not synthesize a second back action from WebView touch events.
  const capacitorApp=window.Capacitor?.Plugins?.App;
  capacitorApp?.addListener?.('backButton',()=>window.RoyalChessHandleBack());

  // Navigation is intentionally limited to AI play, settings and game history.

  // Save the exact selected level at the document capture phase, before any
  // legacy or translated button handler can reset or redirect the click.
  document.addEventListener('click',event=>{
    const button=event.target.closest('#settingsSave');
    if(!button)return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const chosen=Number($('difficulty').value);
    if(!Number.isInteger(chosen)||chosen<1||chosen>100){message.textContent='سطح انتخاب‌شده معتبر نیست.';return;}
    const closeUnfinishedMatch=!!(game&&!game.game_over()&&game.history().length>0);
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
    if(engine&&!closeUnfinishedMatch){
      applyEngineDifficulty();
      engine.postMessage('isready');
    }
    closeSettings();
    if(closeUnfinishedMatch){fresh();leaveArena();message.textContent='سطح جدید ذخیره شد؛ بازی نیمه‌تمام بسته شد. برای شروع، بازی با هوش مصنوعی را انتخاب کنید.';}
    else message.textContent='تنظیمات ذخیره شد؛ سطح '+skill+' از ۱۰۰ برای بازی بعدی اعمال می‌شود.';
  },true);


  // Bluetooth Classic duel: all moves are validated locally before being applied.
  let duelActive=false,duelRole='none',duelColor='w',duelSession='',duelSeq=0,duelPlugin=null,duelListeners=[];
  const duelSend=async payload=>{if(!duelPlugin)throw new Error('بلوتوث اندروید در دسترس نیست');await duelPlugin.send({data:JSON.stringify(payload)});};
  function duelStatus(text){const n=$('bluetoothStatus');if(n)n.textContent=text;}
  function duelOpen(){ $('bluetoothModal').hidden=false;duelStatus('دو گوشی را از تنظیمات اندروید با بلوتوث جفت کنید؛ سپس یکی میزبان شود.'); }
  async function duelDisconnect(close=true){try{if(duelPlugin)await duelPlugin.disconnect();}catch(_){}duelActive=false;$('newGame').disabled=false;$('undoMove').disabled=false;const opponent=$('.opponent-strip .player-info b'),you=$('.user-strip .player-info b');if(opponent)opponent.textContent='هوش مصنوعی رویال';if(you)you.textContent='بازیکن سفید';duelRole='none';duelSession='';duelSeq=0;duelColor='w';if(close)$('bluetoothModal').hidden=true;}
  function duelStart(color,fen){if(engineAwaitingSearchReady){engineAwaitingSearchReady=false;queuedEngineFen=null;engineJobKind='idle';}else if(engine&&engineJobKind!=='idle'){engine.postMessage('stop');engineJobKind='cancelled';}analysisRunning=false;analysisQueue=[];analysisCurrent=null;game=new Chess(fen||undefined);duelActive=true;$('newGame').disabled=true;$('undoMove').disabled=true;const opponent=$('.opponent-strip .player-info b'),you=$('.user-strip .player-info b');if(opponent)opponent.textContent='بازیکن مقابل';if(you)you.textContent='شما · '+(color==='w'?'سفید':'سیاه');duelColor=color;duelSeq=0;gameEpoch++;selected=null;legal=[];lastMove=null;engineThinking=false;enginePending=false;engineDepth.textContent='بازی دونفره';bestLine.textContent='بازی آفلاین با بلوتوث کلاسیک';$('openAnalysis').disabled=true;flipped=color==='b';persistGame();window.RoyalChessIntelligence?.onNewGame(color,'bluetooth');render();$('bluetoothModal').hidden=true;status('دوئل بلوتوث · '+(color==='w'?'مهره سفید':'مهره سیاه'),true);message.textContent='اتصال امن برقرار شد؛ نوبت شما با رنگ '+(color==='w'?'سفید':'سیاه')+' است.';enterArena();}
  async function duelOnData(raw){let m;try{m=JSON.parse(raw);}catch(_){return;}if(!m||typeof m.type!=='string')return;
    if(m.type==='hello'&&duelRole==='guest'&&m.v===1&&typeof m.session==='string'){duelSession=m.session;await duelSend({type:'welcome',v:1,session:duelSession});return;}
    if(m.type==='welcome'&&duelRole==='host'&&m.v===1&&m.session===duelSession){await duelSend({type:'start',v:1,session:duelSession,fen:new Chess().fen()});duelStart('w');return;}
    if(m.type==='start'&&duelRole==='guest'&&m.v===1&&m.session===duelSession&&typeof m.fen==='string'){const probe=new Chess();if(!probe.load(m.fen)||probe.history().length!==0)return;duelStart('b',m.fen);return;}
    if(m.session!==duelSession||!duelActive)return;
    if(m.type==='move'){
      if(!Number.isInteger(m.seq)||m.seq!==duelSeq+1||typeof m.uci!=='string'||m.uci.length<4||m.uci.length>5||m.before!==game.fen())return;
      const color=game.turn();if(color===duelColor)return;
      const move=game.move({from:m.uci.slice(0,2),to:m.uci.slice(2,4),promotion:m.uci[4]||'q'});if(!move){duelStatus('حرکت نامعتبر از دستگاه مقابل دریافت شد؛ بازی متوقف شد.');return;}
      if(game.fen()!==m.after){game.undo();duelStatus('وضعیت دو صفحه یکسان نیست؛ برای جلوگیری از اختلاف، حرکت رد شد.');return;}
      duelSeq=m.seq;lastMove={from:move.from,to:move.to,color:move.color,san:move.san};selected=null;legal=[];persistGame();saveFinishedGame();render();window.RoyalChessIntelligence?.onMove({actor:'opponent',color:move.color,san:move.san,from:move.from,to:move.to,piece:move.piece,capture:!!move.captured,promotion:move.promotion||'',beforeFen:m.before,afterFen:game.fen(),gameOver:game.game_over(),outcome:game.game_over()?(game.in_checkmate()?(game.turn()===duelColor?'loss':'win'):'draw'):'',pgn:game.pgn()});message.textContent='حرکت حریف: '+move.san;return;
    }
    if(m.type==='resign'){message.textContent='بازیکن مقابل تسلیم شد.';duelActive=false;return;}
  }
  async function duelInit(){
    duelPlugin=window.Capacitor?.Plugins?.RoyalBluetooth||window.Capacitor?.registerPlugin?.('RoyalBluetooth');
    if(!duelPlugin){duelStatus('این نسخهٔ برنامه روی اندروید با پشتیبانی بلوتوث نصب شود.');return false;}
    try{if(!duelListeners.length){duelListeners.push(await duelPlugin.addListener('connection',async e=>{if(e.state==='connected'){duelStatus('اتصال برقرار شد؛ در حال هماهنگ‌سازی بازی…');if(duelRole==='host'){duelSession=(Date.now().toString(36)+Math.random().toString(36).slice(2,10));await duelSend({type:'hello',v:1,session:duelSession});}}else if(e.state==='disconnected'||e.state==='error'){duelActive=false;duelStatus('ارتباط بلوتوث قطع شد. بازی متوقف ماند؛ صفحه‌ها را دوباره هماهنگ کنید.');message.textContent='ارتباط بلوتوث قطع شد؛ برای جلوگیری از اختلاف صفحه، بازی ادامه پیدا نمی‌کند.';}}));duelListeners.push(await duelPlugin.addListener('data',e=>{duelOnData(e.data).catch(err=>duelStatus('خطا در پیام بلوتوث: '+err.message));}));}return true;}catch(e){duelStatus('راه‌اندازی بلوتوث ناموفق بود: '+e.message);return false;}
  }
  $('openBluetoothDuel')?.addEventListener('click',async()=>{duelOpen();await duelInit();});
  $('bluetoothClose')?.addEventListener('click',()=>duelDisconnect(true));
  $('bluetoothCancel')?.addEventListener('click',()=>duelDisconnect(true));
  $('bluetoothModal')?.addEventListener('click',e=>{if(e.target===$('bluetoothModal'))duelDisconnect(true);});
  $('bluetoothRefresh')?.addEventListener('click',async()=>{if(!await duelInit())return;try{const r=await duelPlugin.listPairedDevices();const select=$('bluetoothDevices');select.replaceChildren();(r.devices||[]).forEach(d=>{const o=document.createElement('option');o.value=d.address;o.textContent=d.name+' · '+d.address;select.appendChild(o);});if(!select.options.length){const o=document.createElement('option');o.value='';o.textContent='هیچ گوشی جفت‌شده‌ای پیدا نشد';select.appendChild(o);}duelStatus('فهرست دستگاه‌های جفت‌شده به‌روز شد.');}catch(e){duelStatus('دریافت فهرست دستگاه‌ها ناموفق بود: '+e.message);}});
  $('bluetoothHost')?.addEventListener('click',async()=>{if(!await duelInit())return;duelRole='host';duelStatus('درخواست قابل‌مشاهده‌شدن گوشی را تأیید کنید؛ منتظر اتصال بازیکن دوم هستیم…');try{await duelPlugin.startServer();}catch(e){duelRole='none';duelStatus('میزبانی شروع نشد: '+e.message);}});
  $('bluetoothJoin')?.addEventListener('click',async()=>{if(!await duelInit())return;const address=$('bluetoothDevices').value;if(!address){duelStatus('ابتدا دو گوشی را در تنظیمات اندروید جفت و فهرست را تازه‌سازی کنید.');return;}duelRole='guest';duelStatus('در حال اتصال به گوشی انتخاب‌شده…');try{await duelPlugin.connect({address});}catch(e){duelRole='none';duelStatus('اتصال برقرار نشد: '+e.message);}});

  $('enterArena').addEventListener('click',()=>{activeLegendProfile=null;enterArena();});
  $('openAcademy')?.addEventListener('click',openAcademy);
  $('academyBack')?.addEventListener('click',closeAcademy);
  $('backToHome').addEventListener('click',leaveArena);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.fullscreenElement){/* Settings and arena remain inside the document fullscreen root. */}});
  // Public read-only hook for the independent review module.
  window.RoyalChess=window.RoyalChess||{};
  window.RoyalChess.getPGN=()=>game?game.pgn():'';
  init();
})();