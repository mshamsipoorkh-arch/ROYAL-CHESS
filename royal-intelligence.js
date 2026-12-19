/* ROYAL CHESS — offline visual and behavioral intelligence layer */
(() => {
  'use strict';
  const KEY='royal.intelligence.preferences';
  const personas={
    strategist:{label:'استراتژیست',opponent:'حریف آرام و حسابگر',reactions:['حرکتت را دیدم؛ حالا باید پیامدهایش را هم بسنجی.','در شطرنج، صبر گاهی از حمله قدرتمندتر است.','به ساختار مهره‌ها و امنیت شاه توجه کن.']},
    attacker:{label:'تهاجمی',opponent:'حریف تهاجمی',reactions:['فشار را حفظ کن؛ اما قبل از حمله، خانه‌های شاه را بررسی کن.','فرصت حمله را پیدا کردی؛ مراقب ضدحمله هم باش.','تهدید واقعی از تعداد حرکت‌ها مهم‌تر است.']},
    teacher:{label:'مربی',opponent:'مربی همراه',reactions:['بعد از هر حرکت، یک بار از نگاه حریف به صفحه نگاه کن.','پیش از حرکت، سه چیز را بررسی کن: کیش، گرفتن و تهدید.','اگر نقشه‌ای نداری، مهرهٔ ضعیف‌ترت را بهتر کن.']},
    rival:{label:'رقیب رقابتی',opponent:'رقیب سرسخت',reactions:['این موقعیت هنوز باز است؛ تمرکزت را حفظ کن.','یک حرکت خوب کافی نیست؛ باید ادامه‌اش را هم پیدا کنی.','بازی را با عجله واگذار نکن؛ تهدیدهای حریف را بشمار.']}
  };
  const defaults={persona:'strategist',coach:true,animations:true};
  let prefs=readPrefs(),panel=null,statusNode=null,lastFeedbackAt=0,moveCounter=0;
  function readPrefs(){try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(_){return {...defaults}}}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch(_){}}
  function esc(value){return String(value).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
  function mount(){
    if(panel&&panel.isConnected)return;
    const arena=document.getElementById('arena'),turn=arena&&arena.querySelector('.turn-row');
    if(!arena||!turn)return;
    panel=document.createElement('section');panel.className='rc-intel-panel';panel.setAttribute('aria-label','هوش رفتاری و راهنمای بازی');
    panel.innerHTML='<div class="rc-intel-heading"><span class="rc-intel-sigil">✦</span><div><b>هوش رفتاری رویال</b><small>شخصیت حریف و راهنمای آفلاین</small></div><span class="rc-intel-live">LOCAL AI</span></div><div class="rc-intel-controls"><label>شخصیت حریف<select id="rcIntelPersona">'+Object.entries(personas).map(([id,p])=>'<option value="'+id+'">'+p.label+'</option>').join('')+'</select></label><label class="rc-intel-switch"><input id="rcIntelCoach" type="checkbox"><span>راهنمای آموزشی</span></label><label class="rc-intel-switch"><input id="rcIntelMotion" type="checkbox"><span>جلوه‌های حرکتی</span></label></div><p class="rc-intel-feedback" id="rcIntelFeedback" aria-live="polite">حریف و راهنمای بازی کاملاً روی همین دستگاه اجرا می‌شوند.</p>';
    turn.insertAdjacentElement('afterend',panel);
    panel.querySelector('#rcIntelPersona').value=personas[prefs.persona]?prefs.persona:defaults.persona;
    panel.querySelector('#rcIntelCoach').checked=!!prefs.coach;
    panel.querySelector('#rcIntelMotion').checked=!!prefs.animations;
    statusNode=panel.querySelector('#rcIntelFeedback');
    panel.querySelector('#rcIntelPersona').addEventListener('change',e=>{prefs.persona=e.target.value;save();announce('شخصیت حریف تغییر کرد: '+personas[prefs.persona].label+'.');});
    panel.querySelector('#rcIntelCoach').addEventListener('change',e=>{prefs.coach=e.target.checked;save();announce(prefs.coach?'راهنمای آموزشی روشن شد.':'راهنمای آموزشی خاموش شد.');});
    panel.querySelector('#rcIntelMotion').addEventListener('change',e=>{prefs.animations=e.target.checked;save();announce(prefs.animations?'جلوه‌های حرکتی روشن شد.':'جلوه‌های حرکتی خاموش شد.');});
    arena.dataset.rcMotion=prefs.animations?'on':'off';
    arena.dataset.rcPersona=prefs.persona;
  }
  function announce(message){if(!statusNode||!statusNode.isConnected)mount();if(statusNode)statusNode.textContent=message;}
  function material(fen){
    const board=(String(fen||'').split(' ')[0]||'').split('/');
    const values={p:1,n:3,b:3,r:5,q:9,k:0};let score=0;
    for(const row of board)for(const ch of row){if(/[pnbrqk]/i.test(ch)){const v=values[ch.toLowerCase()]||0;score+=ch===ch.toUpperCase()?v:-v;}}
    return score;
  }
  function fenCheck(fen){
    try{if(typeof window.Chess!=='function')return false;const probe=new window.Chess();return probe.load(fen)&&probe.in_check();}catch(_){return false;}
  }
  function feedbackFor(move){
    const delta=material(move.afterFen)-material(move.beforeFen);\n    const ownDelta=move.color==='b'?-delta:delta;
    if(move.san&&move.san.includes('#'))return 'مات! پایان درخشانی بود؛ الگوی حمله‌ات را در تاریخچه نگه دار.';
    if(move.san&&move.san.includes('+'))return 'کیش دادی؛ حالا بررسی کن آیا پس از پاسخ شاه، تهدید دیگری هم باقی می‌ماند.';
    if(move.promotion)return 'ترفیع پیاده انجام شد؛ از برتری مهره‌ای تازه‌ات برای ساختن تهدید استفاده کن.';
    if(move.capture){
      if(ownDelta>0)return 'گرفتن موفقی بود؛ پس از هر تعویض، امنیت شاه و مهره‌های باقی‌مانده را دوباره بررسی کن.';
      if(ownDelta<0)return 'این تعویض ممکن است از نظر ارزش مهره‌ها به زیانت باشد؛ امکان پس‌گرفتن را بررسی کن.';
      return 'تعویض انجام شد؛ ببین کدام مهرهٔ تو پس از این مبادله فعال‌تر می‌شود.';
    }
    const target=(move.to||'')[0],rank=Number((move.to||'')[1]);
    if((target==='d'||target==='e')&&(rank===4||rank===5))return 'خانهٔ مرکزی را کنترل کردی؛ حالا مهره‌هایت را هماهنگ و شاهت را امن نگه دار.';
    if(fenCheck(move.afterFen))return 'حرکتت کیش ایجاد کرد؛ قبل از ادامه، همهٔ پاسخ‌های قانونی حریف را در نظر بگیر.';
    return '';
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
    if(move.actor==='player'&&prefs.coach){
      const note=feedbackFor(move);
      if(note){lastFeedbackAt=Date.now();announce(note);}
      else if(moveCounter%4===0){const lines=personas[prefs.persona].reactions;announce(lines[moveCounter%lines.length]);}
    }else if(move.actor==='opponent'){
      const persona=personas[prefs.persona]||personas.strategist;
      if(move.san&&move.san.includes('#'))announce('حریف به مات رسید؛ بازی پایان یافت. برای یادگیری، بازی را از تاریخچه مرور کن.');
      else if(moveCounter%2===0)announce(persona.reactions[moveCounter%persona.reactions.length]);
      else announce(persona.opponent+' حرکتش را انجام داد.');
    }
  }
  function onNewGame(){mount();moveCounter=0;announce('بازی تازه آغاز شد؛ '+(personas[prefs.persona]||personas.strategist).opponent+' آماده است.');}
  const observer=new MutationObserver(()=>{if(!panel||!panel.isConnected)mount();});
  function start(){mount();const arena=document.getElementById('arena');if(arena)observer.observe(arena,{childList:true,subtree:true});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  window.RoyalChessIntelligence={onMove,onNewGame,getPreferences:()=>({...prefs})};
})();
