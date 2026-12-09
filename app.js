/* ROYAL CHESS — Stockfish 19 integration */
(() => {
  const boardEl=document.getElementById('board'), message=document.getElementById('gameMessage');
  const turnLabel=document.getElementById('turnLabel'), engineStatus=document.getElementById('engineStatus');
  const glyph={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
  let game=null, selected=null, legal=[], flipped=false, lastMove=null, soundOn=false;
  let engine=null, engineReady=false, engineThinking=false, enginePending=false, gameEpoch=0, searchEpoch=-1;
  const files='abcdefgh';
  function setEngineStatus(text,ok=false){if(engineStatus){engineStatus.textContent=text;engineStatus.dataset.ready=ok?'true':'false';}}
  function initEngine(){
    if(!('Worker' in window)){setEngineStatus('مرورگر از موتور پشتیبانی نمی‌کند');return;}
    try{
      engine=new Worker('./engine/stockfish-loader.js');
      engine.onmessage=(event)=>{
        const line=String(event.data||'').trim();
        if(line==='uciok'){
          engine.postMessage('setoption name Threads value 1');
          engine.postMessage('setoption name Hash value 32');
          engine.postMessage('setoption name Skill Level value 8');
          engine.postMessage('isready');
          return;
        }
        if(line==='readyok'){
          engineReady=true;setEngineStatus('Stockfish 19 · آماده',true);
          if(enginePending){enginePending=false;requestEngineMove();}
          return;
        }
        if(line.startsWith('info ')){
          const depth=line.match(/\bdepth (\d+)/), score=line.match(/\bscore (cp|mate) (-?\d+)/);
          if(depth&&engineThinking)setEngineStatus('Stockfish 19 · تحلیل عمق '+depth[1],true);
          if(score&&engineThinking){
            const value=score[1]==='mate'?'مات در '+score[2]:((Number(score[2])/100).toFixed(2));
            if(engineStatus)engineStatus.title='ارزیابی موتور: '+value;
          }
          return;
        }
        if(line.startsWith('bestmove ')){
          engineThinking=false;
          if(searchEpoch!==gameEpoch)return;
          const uci=line.split(/\s+/)[1];
          if(!uci||uci==='(none)'){render();return;}
          const result=game.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});
          if(result){lastMove={from:result.from,to:result.to};selected=null;legal=[];render();message.textContent='حرکت حریف انجام شد. نوبت شماست.';}
          else{message.textContent='موتور حرکتی برنگرداند؛ بازی را تازه کنید.';}
          return;
        }
      };
      engine.onerror=()=>{engineReady=false;engineThinking=false;setEngineStatus('خطا در بارگذاری موتور');message.textContent='موتور شطرنج بارگذاری نشد. اتصال اینترنت و بارگذاری فایل‌های Stockfish را بررسی کنید.';};
      engine.postMessage('uci');
      setEngineStatus('در حال بارگذاری Stockfish 19…');
    }catch(error){setEngineStatus('موتور در دسترس نیست');}
  }
  function requestEngineMove(){
    if(!game||game.turn()!=='b'||game.game_over())return;
    if(!engine||!engineReady){enginePending=true;setEngineStatus('در انتظار آماده‌شدن موتور…');return;}
    engineThinking=true;searchEpoch=gameEpoch;
    setEngineStatus('Stockfish 19 · در حال فکرکردن',true);
    engine.postMessage('position fen '+game.fen());
    engine.postMessage('go movetime 900');
  }
  function init(){if(window.Chess){game=new Chess();}else{message.textContent='کتابخانه قوانین شطرنج بارگذاری نشد؛ اتصال اینترنت را بررسی کنید.';return;}render();initEngine();}
  function squareName(r,c){return files[c]+(8-r);}
  function render(){
    boardEl.innerHTML='';const rows=Array.from({length:8},(_,i)=>i),cols=Array.from({length:8},(_,i)=>i);
    if(flipped){rows.reverse();cols.reverse();}
    const matrix=game.board();
    rows.forEach(r=>cols.forEach(c=>{const sq=document.createElement('button');sq.type='button';sq.className='square '+((r+c)%2?'dark':'light');sq.setAttribute('role','gridcell');sq.setAttribute('aria-label',squareName(r,c));sq.dataset.square=squareName(r,c);
      if(lastMove&&(lastMove.from===sq.dataset.square||lastMove.to===sq.dataset.square))sq.classList.add('last-move');
      if(selected===sq.dataset.square)sq.classList.add('selected');
      if(legal.some(m=>m.to===sq.dataset.square))sq.classList.add(game.get(sq.dataset.square)?'capture':'legal');
      const p=matrix[r][c];if(p){const span=document.createElement('span');span.className='piece '+(p.color==='w'?'white':'black');span.textContent=glyph[p.color+p.type];sq.appendChild(span);}
      sq.addEventListener('click',()=>onSquare(sq.dataset.square));boardEl.appendChild(sq);
    }));
    turnLabel.textContent=game.turn()==='w'?'نوبت سفید':'نوبت سیاه';
    document.querySelector('.turn-indicator').style.background=game.turn()==='w'?'#eee8d8':'#7b9b89';
    if(game.in_checkmate())message.textContent='کیش‌ومات! بازی به پایان رسید.';
    else if(game.in_draw())message.textContent='بازی مساوی شد.';
    else if(game.in_check())message.textContent='کیش! شاه در معرض تهدید است.';
  }
  function onSquare(sq){
    if(engineThinking&&game.turn()==='b'){message.textContent='حریف در حال محاسبه حرکت است.';return;}
    if(selected&&legal.some(m=>m.to===sq)){
      const piece=game.get(sq);let promotion='q';
      if(piece&&piece.type==='p'&&(sq.endsWith('8')||sq.endsWith('1'))){const choice=prompt('ترفیع پیاده: q وزیر، r رخ، b فیل، n اسب','q');if(choice&&'qrbn'.includes(choice.toLowerCase()))promotion=choice.toLowerCase();}
      const result=game.move({from:selected,to:sq,promotion});
      if(result){lastMove={from:result.from,to:result.to};selected=null;legal=[];render();if(!game.game_over())requestEngineMove();return;}
    }
    const p=game.get(sq);
    if(p&&p.color===game.turn()&&game.turn()==='w'){selected=sq;legal=game.moves({square:sq,verbose:true});message.textContent=legal.length?'حرکت‌های مجاز نمایش داده شدند.':'برای این مهره حرکت مجازی وجود ندارد.';}
    else{selected=null;legal=[];message.textContent=game.turn()==='b'?'نوبت حریف هوشمند است.':'مهره‌ای از رنگ نوبت را انتخاب کنید.';}
    render();
  }
  document.getElementById('newGame').addEventListener('click',()=>{
    gameEpoch++;enginePending=false;engineThinking=false;if(engine){engine.postMessage('stop');engine.postMessage('ucinewgame');}
    game.reset();selected=null;legal=[];lastMove=null;message.textContent='بازی تازه آغاز شد. شما با مهره سفید بازی می‌کنید.';render();
  });
  document.getElementById('undoMove').addEventListener('click',()=>{
    if(engineThinking&&engine){engine.postMessage('stop');engineThinking=false;}
    let undone=game.undo();if(undone&&game.turn()==='b')game.undo();
    if(undone){gameEpoch++;enginePending=false;selected=null;legal=[];lastMove=null;if(engine)engine.postMessage('ucinewgame');message.textContent='حرکت آخر بازگردانده شد.';render();}
    else message.textContent='حرکتی برای بازگشت وجود ندارد.';
  });
  document.getElementById('flipBoard').addEventListener('click',()=>{flipped=!flipped;render();});
  document.getElementById('soundToggle').addEventListener('click',e=>{soundOn=!soundOn;e.currentTarget.style.background=soundOn?'#284535':'transparent';message.textContent=soundOn?'صدای بازی در نسخه بعدی فعال می‌شود.':'صدا خاموش است.';});
  document.getElementById('journeyBtn').addEventListener('click',()=>message.textContent='مسیر ۱۰۰ مرحله‌ای در مرحله توسعه قرار دارد.');
  if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
  init();
})();