/* ROYAL CHESS — first playable foundation */
(() => {
  const boardEl=document.getElementById('board'), message=document.getElementById('gameMessage');
  const turnLabel=document.getElementById('turnLabel');
  const glyph={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
  let game=null, selected=null, legal=[], flipped=false, lastMove=null, soundOn=false;
  const files='abcdefgh';
  const fallback=()=>({board:()=>Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>{const row=[['r','n','b','q','k','b','n','r'],['p','p','p','p','p','p','p','p'],[],[],[],[],['P','P','P','P','P','P','P','P'],['R','N','B','Q','K','B','N','R']][r];const p=row[c];return p?{type:p.toLowerCase(),color:p===p.toUpperCase()?'w':'b'}:null})),turn:()=> 'w',moves:()=>[],move:()=>null,undo:()=>null,reset:()=>{},fen:()=>'',in_checkmate:()=>false,in_draw:()=>false,in_check:()=>false});
  function init(){if(window.Chess){game=new Chess();}else{game=fallback();message.textContent='برای فعال شدن قوانین کامل، اتصال کتابخانه شطرنج لازم است.';}render();}
  function squareName(r,c){return files[c]+(8-r);}
  function render(){
    boardEl.innerHTML='';const rows=Array.from({length:8},(_,i)=>i),cols=Array.from({length:8},(_,i)=>i);
    if(flipped){rows.reverse();cols.reverse();}
    const matrix=game.board();
    rows.forEach(r=>cols.forEach(c=>{const sq=document.createElement('button');sq.type='button';sq.className='square '+((r+c)%2?'dark':'light');sq.setAttribute('role','gridcell');sq.setAttribute('aria-label',squareName(r,c));sq.dataset.square=squareName(r,c);
      if(lastMove&&(lastMove.from===sq.dataset.square||lastMove.to===sq.dataset.square))sq.classList.add('last-move');
      if(selected===sq.dataset.square)sq.classList.add('selected');
      if(legal.some(m=>m.to===sq.dataset.square))sq.classList.add(game.get&&game.get(sq.dataset.square)?'capture':'legal');
      const p=matrix[r][c];if(p){const span=document.createElement('span');span.className='piece '+(p.color==='w'?'white':'black');span.textContent=glyph[p.color+p.type];sq.appendChild(span);}
      sq.addEventListener('click',()=>onSquare(sq.dataset.square));boardEl.appendChild(sq);
    }));
    turnLabel.textContent=game.turn()==='w'?'نوبت سفید':'نوبت سیاه';
    document.querySelector('.turn-indicator').style.background=game.turn()==='w'?'#eee8d8':'#7b9b89';
    if(game.in_checkmate&&game.in_checkmate())message.textContent='کیش‌ومات! بازی به پایان رسید.';
    else if(game.in_draw&&game.in_draw())message.textContent='بازی مساوی شد.';
    else if(game.in_check&&game.in_check())message.textContent='کیش! شاه در معرض تهدید است.';
  }
  function onSquare(sq){
    if(!game.move){message.textContent='موتور قوانین در دسترس نیست.';return;}
    if(selected&&legal.some(m=>m.to===sq)){
      const piece=game.get(sq);let promotion='q';
      if(piece&&piece.type==='p'&&(sq.endsWith('8')||sq.endsWith('1'))){const choice=prompt('ترفیع پیاده: q وزیر، r رخ، b فیل، n اسب','q');if(choice&&'qrbn'.includes(choice.toLowerCase()))promotion=choice.toLowerCase();}
      const result=game.move({from:selected,to:sq,promotion});if(result){lastMove={from:result.from,to:result.to};selected=null;legal=[];render();return;}
    }
    const p=game.get(sq);
    if(p&&p.color===game.turn()){selected=sq;legal=game.moves({square:sq,verbose:true});message.textContent=legal.length?'حرکت‌های مجاز نمایش داده شدند.':'برای این مهره حرکت مجازی وجود ندارد.';}
    else{selected=null;legal=[];message.textContent='مهره‌ای از رنگ نوبت را انتخاب کنید.';}
    render();
  }
  document.getElementById('newGame').addEventListener('click',()=>{if(game.reset)game.reset();selected=null;legal=[];lastMove=null;message.textContent='بازی تازه آغاز شد. سفید حرکت می‌کند.';render();});
  document.getElementById('undoMove').addEventListener('click',()=>{if(game.undo&&game.undo()){selected=null;legal=[];lastMove=null;message.textContent='آخرین حرکت بازگردانده شد.';render();}else message.textContent='حرکتی برای بازگشت وجود ندارد.';});
  document.getElementById('flipBoard').addEventListener('click',()=>{flipped=!flipped;render();});
  document.getElementById('soundToggle').addEventListener('click',e=>{soundOn=!soundOn;e.currentTarget.style.background=soundOn?'#284535':'transparent';message.textContent=soundOn?'صدای بازی در نسخه بعدی فعال می‌شود.':'صدا خاموش است.';});
  document.getElementById('journeyBtn').addEventListener('click',()=>message.textContent='مسیر ۱۰۰ مرحله‌ای در حال طراحی است؛ پیشرفت شما در نسخه‌های بعد ذخیره خواهد شد.');
  if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
  init();
})();