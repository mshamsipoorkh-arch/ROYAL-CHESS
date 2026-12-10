/* ROYAL CHESS — reliable analysis, offline tactics and original classical ambience */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const glyph = {wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
  const files = 'abcdefgh';
  const pieces = {p:'پیاده',n:'اسب',b:'فیل',r:'رخ',q:'وزیر',k:'شاه'};
  const safeText = (node, value) => { if (node) node.textContent = value; };

  // Expose only the game data required by the independent analysis module.
  // The live playing engine remains isolated from the review worker.
  // app.js exposes a read-only PGN accessor before this module loads.

  /* -------------------- Music: original, generated piano motif -------------------- */
  const musicToggle = $('musicEnabled');
  const volumeSlider = $('musicVolume');
  let audioContext = null, musicTimer = null, musicStep = 0, masterGain = null;
  const melody = [
    [523.25,659.25,783.99],[493.88,587.33,739.99],[440.00,554.37,659.25],
    [392.00,493.88,587.33],[440.00,554.37,659.25],[523.25,659.25,783.99],
    [587.33,698.46,880.00],[523.25,659.25,783.99]
  ];
  function audioReady() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) { alert('مرورگر این دستگاه از پخش موسیقی پشتیبانی نمی‌کند.'); return false; }
    if (!audioContext) {
      audioContext = new Ctx();
      masterGain = audioContext.createGain();
      masterGain.gain.value = Number(volumeSlider?.value || 22) / 100;
      masterGain.connect(audioContext.destination);
    }
    return true;
  }
  function pianoNote(freq, start, duration, velocity) {
    const partials = [[1,1],[2,0.22],[3,0.08],[4,0.035]];
    partials.forEach(([harmonic, level]) => {
      const osc = audioContext.createOscillator(), gain = audioContext.createGain();
      osc.type = harmonic === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * harmonic, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, velocity * level), start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain); gain.connect(masterGain);
      osc.start(start); osc.stop(start + duration + 0.03);
    });
  }
  function musicTick() {
    if (!audioContext || audioContext.state !== 'running') return;
    const now = audioContext.currentTime + 0.04, chord = melody[musicStep % melody.length];
    chord.forEach((f, i) => pianoNote(f, now + i * 0.055, 1.75, i === 0 ? 0.12 : 0.075));
    pianoNote(chord[0] / 2, now, 2.25, 0.10);
    musicStep++;
    musicTimer = setTimeout(musicTick, 2050);
  }
  function startMusic() {
    if (!audioReady()) { if (musicToggle) musicToggle.checked = false; return; }
    if (musicTimer) return;
    musicStep = 0;
    const begin = () => { if (!musicTimer && musicToggle?.checked) { masterGain.gain.setTargetAtTime(Number(volumeSlider?.value || 22) / 100, audioContext.currentTime, 0.08); musicTick(); } };
    if (audioContext.state === 'running') begin(); else audioContext.resume().then(begin).catch(() => { if (musicToggle) musicToggle.checked = false; });
    localStorage.setItem('royal.music', 'true');
  }
  function stopMusic() {
    if (musicTimer) clearTimeout(musicTimer);
    musicTimer = null;
    if (masterGain && audioContext) masterGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.05);
    localStorage.setItem('royal.music', 'false');
  }
  document.addEventListener('change', e => {
    if (e.target === musicToggle) {
      e.stopImmediatePropagation();
      if (musicToggle.checked) startMusic(); else stopMusic();
    }
    if (e.target === volumeSlider) {
      if (masterGain) masterGain.gain.setTargetAtTime(Number(volumeSlider.value) / 100, audioContext.currentTime, 0.08);
      localStorage.setItem('royal.musicVolume', volumeSlider.value);
    }
  }, true);
  if (volumeSlider) volumeSlider.value = localStorage.getItem('royal.musicVolume') || '22';
  if (musicToggle) musicToggle.checked = localStorage.getItem('royal.music') === 'true';
  // Browsers require a gesture before audio starts. Start on the first explicit tap.
  document.addEventListener('pointerdown', function firstMusicGesture() {
    if (musicToggle?.checked) startMusic();
    document.removeEventListener('pointerdown', firstMusicGesture, true);
  }, true);

  /* -------------------- Analysis: dedicated Stockfish worker -------------------- */
  const analysisModal = $('analysisModal');
  let review = [], reviewAt = 0, reviewWorker = null, reviewQueue = [], reviewBusy = false, reviewAuto = null;
  let currentEval = null, currentBest = null, workerReady = false;
  function reviewMovesFromPGN(pgn) {
    const cursor = new Chess(), out = [];
    try {
      const loaded = new Chess();
      if (!loaded.load_pgn(pgn)) return out;
      const history = loaded.history({verbose:true});
      history.forEach((m, i) => {
        const before = new Chess();
        history.slice(0, i).forEach(x => before.move({from:x.from,to:x.to,promotion:x.promotion}));
        const after = new Chess(before.fen());
        const played = after.move({from:m.from,to:m.to,promotion:m.promotion});
        if (played) out.push({before:before.fen(),after:after.fen(),from:m.from,to:m.to,san:played.san,color:played.color,uci:m.from+m.to+(m.promotion||''),number:Math.floor(i/2)+1});
      });
    } catch (_) { return []; }
    return out;
  }
  function paintReviewBoard(fen) {
    const board = $('analysisBoard'), snapshot = new Chess(fen), matrix = snapshot.board();
    board.innerHTML = '';
    matrix.forEach((rank, r) => rank.forEach((p, c) => {
      const sq = document.createElement('div');
      sq.className = 'square ' + ((r+c)%2 ? 'dark' : 'light');
      if (p) { const piece = document.createElement('span'); piece.className = 'piece ' + (p.color === 'w' ? 'white' : 'black'); piece.textContent = glyph[p.color+p.type]; sq.appendChild(piece); }
      board.appendChild(sq);
    }));
  }
  function paintReview() {
    if (!review.length) return;
    const item = review[reviewAt], result = item.result || null;
    paintReviewBoard(item.after);
    safeText($('analysisTitle'), 'تحلیل حرکت ' + item.number + ' · ' + (item.color === 'w' ? 'سفید' : 'سیاه'));
    safeText($('analysisMoveMeta'), 'حرکت ' + item.san + ' · ' + (reviewAt+1) + ' از ' + review.length);
    safeText($('analysisComment'), result ? (result.best === item.uci ? 'حرکت شما با انتخاب اول Stockfish مطابقت دارد.' : 'حرکت شما با انتخاب اول موتور متفاوت است؛ بهترین حرکت با فلش مشخص شده است.') : 'موتور در حال ارزیابی این موقعیت است.');
    safeText($('analysisBest'), result ? 'بهترین حرکت: ' + (result.best || '—') + (result.score == null ? '' : ' · ارزیابی: ' + (result.score > 0 ? '+' : '') + result.score.toFixed(2)) : 'در انتظار پاسخ Stockfish…');
    safeText($('analysisStatus'), reviewBusy ? 'تحلیل مستقل Stockfish 18 در حال اجراست…' : 'مرور بازی با موتور مستقل؛ بازی اصلی متوقف نمی‌شود.');
    const arrows = $('analysisArrows');
    if (arrows) {
      let svg = '<defs><marker id="ra" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z"/></marker></defs>';
      const xy = s => ({x:((s.charCodeAt(0)-97)+.5)*100,y:(8-Number(s[1])+.5)*100});
      const a=xy(item.from), b=xy(item.to);
      svg += '<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" marker-end="url(#ra)"/>';
      if (result?.best && result.best.length >= 4) {
        const c=xy(result.best.slice(0,2)), d=xy(result.best.slice(2,4));
        svg += '<line class="best-arrow" x1="'+c.x+'" y1="'+c.y+'" x2="'+d.x+'" y2="'+d.y+'" marker-end="url(#ra)"/>';
      }
      arrows.innerHTML = svg;
    }
  }
  function finishReviewPosition() {
    if (!reviewWorker || !reviewQueue.length) {
      reviewBusy = false; reviewWorker?.terminate(); reviewWorker = null; workerReady = false;
      paintReview(); safeText($('analysisStatus'), 'تحلیل همهٔ موقعیت‌ها تکمیل شد.'); return;
    }
    const item = reviewQueue.shift();
    currentEval = null; currentBest = null;
    reviewWorker.postMessage('position fen ' + item.before);
    reviewWorker.postMessage('go depth 12');
    reviewBusy = true;
  }
  function beginReview() {
    if (!review.length) { safeText($('analysisStatus'), 'این بازی هنوز حرکتی ندارد؛ چند حرکت انجام دهید و دوباره تحلیل را بزنید.'); return; }
    if (reviewWorker) reviewWorker.terminate();
    reviewQueue = review.map((m,i) => ({...m,index:i}));
    review.forEach(m => { delete m.result; });
    reviewBusy = true; workerReady = false;
    safeText($('analysisStatus'), 'در حال راه‌اندازی موتور تحلیل مستقل…');
    try {
      reviewWorker = new Worker(new URL('./engine/vendor/stockfish-18-lite-single.js', document.baseURI), {type:'classic'});
      reviewWorker.onmessage = e => {
        const line = String(e.data || '').trim();
        if (line === 'uciok') { reviewWorker.postMessage('setoption name Threads value 1'); reviewWorker.postMessage('setoption name Hash value 32'); reviewWorker.postMessage('isready'); return; }
        if (line === 'readyok') { workerReady = true; finishReviewPosition(); return; }
        if (!reviewBusy) return;
        const cp = line.match(/\bscore cp (-?\d+)/), mate = line.match(/\bscore mate (-?\d+)/);
        if (cp) currentEval = Number(cp[1]) / 100;
        if (mate) currentEval = Number(mate[1]) > 0 ? 99 : -99;
        const best = line.match(/^bestmove\s+(\S+)/);
        if (best) {
          const active = review.find(x => !x.result && x.before === activeFen);
          if (active) { active.result = {best:best[1] === '(none)' ? '' : best[1], score:currentEval}; }
          reviewAt = Math.min(reviewAt, review.length-1);
          paintReview();
          reviewBusy = false;
          setTimeout(finishReviewPosition, 30);
        }
      };
      reviewWorker.onerror = () => { reviewBusy=false; safeText($('analysisStatus'), 'بارگذاری موتور تحلیل ناموفق بود؛ مسیر فایل Stockfish را بررسی کنید.'); reviewWorker?.terminate(); reviewWorker=null; };
      reviewWorker.postMessage('uci');
    } catch (err) { reviewBusy=false; safeText($('analysisStatus'), 'خطا در ساخت موتور تحلیل: ' + err.message); }
  }
  let activeFen = '';
  const originalFinish = finishReviewPosition;
  finishReviewPosition = function() {
    if (!reviewWorker || !reviewQueue.length) return originalFinish();
    const item = reviewQueue.shift(); activeFen = item.before;
    currentEval = null; reviewBusy = true;
    reviewWorker.postMessage('position fen ' + item.before);
    reviewWorker.postMessage('go depth 12');
  };
  function openAnalysis() {
    const pgn = window.RoyalChess?.getPGN?.();
    if (!pgn) { safeText($('analysisStatus'), 'برای تحلیل، ابتدا چند حرکت روی صفحه انجام دهید.'); analysisModal.hidden = false; return; }
    review = reviewMovesFromPGN(pgn); reviewAt = Math.max(0, review.length-1);
    analysisModal.hidden = false; paintReview(); beginReview();
  }
  function closeAnalysis() {
    analysisModal.hidden = true;
    if (reviewAuto) clearInterval(reviewAuto); reviewAuto = null;
    if (reviewWorker) reviewWorker.terminate(); reviewWorker = null; reviewBusy=false; workerReady=false;
    safeText($('analysisPlay'), '▶ پخش خودکار');
  }
  document.addEventListener('click', e => {
    const trigger = e.target.closest('#openAnalysis');
    if (trigger) { e.preventDefault(); e.stopImmediatePropagation(); openAnalysis(); }
    if (e.target.closest('#analysisClose')) { e.preventDefault(); e.stopImmediatePropagation(); closeAnalysis(); }
    if (e.target.closest('#analysisPrev')) { e.preventDefault(); e.stopImmediatePropagation(); reviewAt=Math.max(0,reviewAt-1); paintReview(); }
    if (e.target.closest('#analysisNext')) { e.preventDefault(); e.stopImmediatePropagation(); reviewAt=Math.min(review.length-1,reviewAt+1); paintReview(); }
    if (e.target.closest('#analysisPlay')) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (reviewAuto) { clearInterval(reviewAuto); reviewAuto=null; safeText($('analysisPlay'),'▶ پخش خودکار'); }
      else { safeText($('analysisPlay'),'Ⅱ توقف'); reviewAuto=setInterval(()=>{if(reviewAt>=review.length-1){clearInterval(reviewAuto);reviewAuto=null;safeText($('analysisPlay'),'▶ پخش خودکار');return;}reviewAt++;paintReview();},1400); }
    }
  }, true);

  /* -------------------- Puzzles: 300 offline Lichess CC0 positions -------------------- */
  const puzzleModal = $('puzzleModal');
  let puzzleRows = [], puzzleGame = null, puzzleCurrent = null, puzzleIndex = 0, puzzleExpected = 1, puzzleSelected = null, puzzleHinted = false;
  let puzzleSolved = JSON.parse(localStorage.getItem('royal.puzzles.solved') || '[]');
  let puzzleMode = 'all';
  function parsePuzzleCSV(csv) {
    return csv.trim().split(/\r?\n/).slice(1).map(line => {
      const c=line.split(',');
      return {id:c[0],fen:c[1],moves:c[2].split(/\s+/),rating:Number(c[3]),themes:c[7]||''};
    }).filter(p=>p.fen && p.moves.length>=2);
  }
  async function loadPuzzles() {
    if (puzzleRows.length) return;
    safeText($('puzzleStatus'),'در حال بارگذاری بانک معماهای آفلاین…');
    try {
      const response = await fetch('./puzzles/lichess-starter-300.csv', {cache:'no-cache'});
      if (!response.ok) throw new Error('HTTP ' + response.status);
      puzzleRows = parsePuzzleCSV(await response.text());
      safeText($('puzzleStatus'), puzzleRows.length + ' معمای آماده · پس از بارگذاری، در حافظهٔ آفلاین دستگاه ذخیره می‌شود.');
      choosePuzzle();
    } catch (err) {
      safeText($('puzzleStatus'),'بانک معما بارگذاری نشد: ' + err.message + ' · اتصال اولیه به اینترنت را بررسی کنید.');
    }
  }
  function availablePuzzles() {
    return puzzleRows.filter(p => puzzleMode==='all' || (puzzleMode==='easy'&&p.rating<1400) || (puzzleMode==='medium'&&p.rating>=1400&&p.rating<2000) || (puzzleMode==='hard'&&p.rating>=2000));
  }
  function choosePuzzle() {
    const pool=availablePuzzles();
    if (!pool.length) { safeText($('puzzleStatus'),'برای این سطح معمایی در بانک موجود نیست.'); return; }
    const unsolved=pool.filter(p=>!puzzleSolved.includes(p.id));
    const source=unsolved.length?unsolved:pool;
    puzzleCurrent=source[Math.floor(Math.random()*source.length)];
    puzzleGame=new Chess(puzzleCurrent.fen);
    const opponent=puzzleGame.move({from:puzzleCurrent.moves[0].slice(0,2),to:puzzleCurrent.moves[0].slice(2,4),promotion:puzzleCurrent.moves[0][4]||'q'});
    if (!opponent) { choosePuzzle(); return; }
    puzzleIndex=0; puzzleExpected=1; puzzleSelected=null; puzzleHinted=false;
    safeText($('puzzleGoal'),puzzleCurrent.themes.split(' ').slice(0,3).join(' · ') || 'بهترین ادامه را پیدا کنید');
    safeText($('puzzleRating'),'درجه دشواری ' + puzzleCurrent.rating);
    safeText($('puzzleStatus'),'نوبت شماست؛ بهترین حرکت را پیدا کنید.');
    safeText($('puzzleProgress'),'حل‌شده: ' + puzzleSolved.length + ' از ' + puzzleRows.length);
    $('puzzleHint').textContent='راهنمایی'; renderPuzzleBoard();
  }
  function renderPuzzleBoard() {
    if (!puzzleGame) return;
    const board=$('puzzleBoard'), matrix=puzzleGame.board(), black=puzzleGame.turn()==='b';
    board.innerHTML='';
    const legal=puzzleSelected?puzzleGame.moves({square:puzzleSelected,verbose:true}).map(m=>m.to):[];
    for(let r=0;r<8;r++) for(let c=0;c<8;c++) {
      const rank=black?r:7-r, file=black?7-c:c, sq=files[file]+(rank+1), p=matrix[rank][file];
      const cell=document.createElement('button');
      cell.type='button'; cell.className='square '+((rank+file)%2?'dark':'light');
      if(sq===puzzleSelected) cell.classList.add('selected');
      if(legal.includes(sq)) cell.classList.add('legal-target');
      if(p){const span=document.createElement('span');span.className='piece '+(p.color==='w'?'white':'black');span.textContent=glyph[p.color+p.type];cell.appendChild(span);}
      cell.dataset.square=sq; cell.setAttribute('aria-label',sq+(p?' '+pieces[p.type]:''));
      cell.addEventListener('click',()=>puzzleSquare(sq));
      board.appendChild(cell);
    }
  }
  function puzzleSquare(sq) {
    if (!puzzleGame || puzzleGame.game_over()) return;
    const piece=puzzleGame.get(sq);
    if (puzzleSelected) {
      const movingPiece=puzzleGame.get(puzzleSelected);
      const expectedPromotion=puzzleCurrent.moves[puzzleExpected];
      const promotion=movingPiece && movingPiece.type==='p' && (sq[1]==='1'||sq[1]==='8') && expectedPromotion?.length===5 ? expectedPromotion[4] : 'q';
      const move=puzzleGame.move({from:puzzleSelected,to:sq,promotion});
      if (move) {
        const uci=move.from+move.to+(move.promotion||'');
        puzzleSelected=null;
        const expected=puzzleCurrent.moves[puzzleExpected];
        if (uci===expected) {
          puzzleIndex++; puzzleExpected++;
          if (puzzleExpected>=puzzleCurrent.moves.length) {
            if(!puzzleSolved.includes(puzzleCurrent.id)){puzzleSolved.push(puzzleCurrent.id);localStorage.setItem('royal.puzzles.solved',JSON.stringify(puzzleSolved));}
            safeText($('puzzleStatus'),'آفرین! معما را کامل حل کردی. ♛');safeText($('puzzleProgress'),'حل‌شده: '+puzzleSolved.length+' از '+puzzleRows.length);
            $('puzzleNext').textContent='معمای بعدی';renderPuzzleBoard();return;
          }
          const reply=puzzleCurrent.moves[puzzleExpected];
          const response=puzzleGame.move({from:reply.slice(0,2),to:reply.slice(2,4),promotion:reply[4]||'q'});
          if (!response) { safeText($('puzzleStatus'),'خطا در پاسخ ثبت‌شدهٔ معما؛ این مورد رد شد.');choosePuzzle();return; }
          puzzleExpected++; safeText($('puzzleStatus'),'حرکت درست بود؛ حالا ادامهٔ ترکیب را پیدا کنید.');
        } else {
          puzzleGame.undo(); safeText($('puzzleStatus'),'این حرکت بهترین پاسخ نیست؛ دوباره تلاش کن.'); 
        }
        renderPuzzleBoard();return;
      }
    }
    if (piece && piece.color===puzzleGame.turn()) puzzleSelected=sq;
    else puzzleSelected=null;
    renderPuzzleBoard();
  }
  function openPuzzles() {
    puzzleModal.hidden=false;
    loadPuzzles();
  }
  document.addEventListener('click', e => {
    const trigger=e.target.closest('#openPuzzles');
    if(trigger){e.preventDefault();e.stopImmediatePropagation();openPuzzles();}
    if(e.target.closest('#puzzleClose')){e.preventDefault();e.stopImmediatePropagation();puzzleModal.hidden=true;}
    if(e.target.closest('#puzzleNext')){e.preventDefault();e.stopImmediatePropagation();choosePuzzle();}
    if(e.target.closest('#puzzleHint')) {
      e.preventDefault();e.stopImmediatePropagation();
      if(!puzzleCurrent)return;
      const move=puzzleCurrent.moves[puzzleExpected];
      safeText($('puzzleStatus'),'مهرهٔ راهنما: خانهٔ ' + move.slice(0,2) + ' را انتخاب کنید.');
      puzzleHinted=true;
      $('puzzleHint').textContent='مبدأ: '+move.slice(0,2);
    }
  }, true);
  document.addEventListener('change',e=>{
    if(e.target.id==='puzzleDifficulty'){
      puzzleMode=e.target.value;
      if(puzzleRows.length) choosePuzzle();
    }
  },true);

  // Close modals cleanly with backdrop taps and Escape.
  puzzleModal.addEventListener('click',e=>{if(e.target===puzzleModal)puzzleModal.hidden=true;});
  analysisModal.addEventListener('click',e=>{if(e.target===analysisModal)closeAnalysis();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!analysisModal.hidden)closeAnalysis();if(!puzzleModal.hidden)puzzleModal.hidden=true;}});
  window.addEventListener('beforeunload',()=>{if(reviewWorker)reviewWorker.terminate();if(musicTimer)clearTimeout(musicTimer);});
})();