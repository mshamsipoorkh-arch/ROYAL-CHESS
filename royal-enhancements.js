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

  /* -------------------- Language: Persian / English -------------------- */
  let currentLanguage = localStorage.getItem('royal.language') || 'fa';
  const isEnglish = () => currentLanguage === 'en';
  const setNodeText = (selector, value, html = false) => {
    const node = document.querySelector(selector);
    if (node) html ? node.innerHTML = value : node.textContent = value;
  };
  const homeFa = [
    ['بازی با هوش مصنوعی','حریف هوشمند · قدرت ۱ تا ۱۰۰'],['بازی آنلاین','رقابت با بازیکنان سراسر جهان'],
    ['دوئل بلوتوث','بازی دونفره، بدون اینترنت'],['تورنمنت','مسابقات و رقابت‌های رسمی'],
    ['معماهای شطرنجی','معماهای تاکتیکی منتخب و معتبر'],['سوابق و تحلیل بازی‌ها','مرور مسابقات و گزارش عملکرد'],
    ['پروفایل و دستاوردها','کارنامه، پیروزی‌ها و نشان‌ها'],['تنظیمات','صفحه، مهره‌ها، پوسته، موسیقی و زبان']
  ];
  const homeEn = [
    ['Play against AI','Smart opponent · strength 1–100'],['Online play','Compete with players worldwide'],
    ['Bluetooth duel','Two players · no internet'],['Tournaments','Official competitions and events'],
    ['Chess puzzles','Curated, high-quality tactical puzzles'],['Game history & analysis','Review games and performance'],
    ['Profile & achievements','Your record, victories and awards'],['Settings','Board, pieces, theme, music and language']
  ];
  function applyLanguage(lang) {
    currentLanguage=lang==='en'?'en':'fa';
    localStorage.setItem('royal.language',currentLanguage);
    document.documentElement.lang=currentLanguage;
    document.documentElement.dir=isEnglish()?'ltr':'rtl';
    document.body.dir=isEnglish()?'ltr':'rtl';
    if($('languageSelect'))$('languageSelect').value=currentLanguage;
    document.querySelectorAll('.home-card-copy').forEach((node,i)=>{
      const pair=(isEnglish()?homeEn:homeFa)[i];if(!pair)return;
      const b=node.querySelector('b'),small=node.querySelector('small');if(b)b.textContent=pair[0];if(small)small.textContent=pair[1];
    });
    if(isEnglish()){
      setNodeText('.home-intro h1','Welcome to the <em>Royal Hall</em>',true);setNodeText('.home-intro p','Every move begins a legend.');
      setNodeText('.home-intro .landing-kicker','THE KINGDOM OF STRATEGY');setNodeText('.home-footer-note','♛ No ads · A refined home for chess lovers');
      setNodeText('.landing-footer','ROYAL CHESS　·　Made for the love of chess　·　Always ad-free　·　Game created by Meysam Shamsipoor');
      setNodeText('.academy-footer','Progress and scores are saved on this device only · No ads · <b class="creator-credit">Game created by Meysam Shamsipoor</b>',true);
      setNodeText('#promotionTitle','Pawn promotion');setNodeText('#promotionDescription','Choose the piece your pawn will become.');setNodeText('#promotionCancel','Cancel move');
      document.querySelectorAll('#promotionModal [data-promotion]').forEach((button)=>{const labels={q:'Queen',r:'Rook',b:'Bishop',n:'Knight'};const label=button.querySelector('b');if(label)label.textContent=labels[button.dataset.promotion];});
      setNodeText('#settingsTitle','Arena settings');setNodeText('label[for="difficulty"]','AI opponent strength');
      setNodeText('label[for="boardStyle"]','Board theme');setNodeText('label[for="pieceStyle"]','Piece style');setNodeText('label[for="languageSelect"]','Language');
      setNodeText('#settingsSave','Save settings');
      const ml=$('musicEnabled')?.closest('label');if(ml){ml.querySelector('b').textContent='Music playback';ml.querySelector('small').textContent='Choose your own audio file or a classical excerpt';}
      if($('chooseUserMusic'))$('chooseUserMusic').textContent='♬ Choose music from this device';
      if($('userMusicName')&&!userMusicName)$('userMusicName').textContent='No personal track selected yet.';
      const dl=$('darkMode')?.closest('label');if(dl){dl.querySelector('b').textContent='Dark mode';dl.querySelector('small').textContent='A darker arena theme';}
      const sl=$('saveSettings')?.closest('label');if(sl){sl.querySelector('b').textContent='Save preferences';sl.querySelector('small').textContent='Keep settings on this device';}
      const vl=$('musicVolume')?.closest('label');if(vl){vl.querySelector('span').textContent='Music volume';vl.querySelector('small').textContent='Tap once to start playback.';}
      if($('musicTrack')?.previousElementSibling)$('musicTrack').previousElementSibling.textContent='Choose a piece';
      const turnText=$('turnLabel')?.textContent||'';setNodeText('#turnLabel',turnText.includes('سیاه')?'Black to move':'White to move');
      setNodeText('#newGame','↻ New game',true);setNodeText('#undoMove','↶ Undo');setNodeText('#flipBoard','⇅ Flip board');setNodeText('#openAnalysis','✦ Analyze game');
      setNodeText('#backToHome','‹ <span>Home</span>',true);setNodeText('#analysisTitle','Game analysis');
      setNodeText('#puzzleTitle','Chess puzzles');setNodeText('label[for="puzzleDifficulty"]','Puzzle level');
      setNodeText('#puzzleGoal','Find the best continuation.');setNodeText('#puzzleStatus','Choose the strongest move.');
      setNodeText('#puzzleHint','Hint');setNodeText('#puzzleNext','Next puzzle');setNodeText('.puzzle-credit','Lichess puzzle data · quality-filtered · CC0 license');
      setNodeText('.arena-bottom-note','✦ Every move is checked against the rules of chess. <b class="creator-credit">Game created by Meysam Shamsipoor</b>',true);
      if($('puzzleDifficulty'))[...$('puzzleDifficulty').options].forEach((o,i)=>o.textContent=['Curated','Under 1600','1600–1999','2000+','All puzzles'][i]||o.textContent);
      if($('musicTrack'))[...$('musicTrack').options].forEach(o=>{const names={user:'My own music',moonlight:'Moonlight Sonata · Beethoven',bach:'Prelude in C · Bach',mozart:'Eine kleine Nachtmusik · Mozart',pachelbel:'Canon in D · Pachelbel'};if(names[o.value])o.textContent=names[o.value];});
      if($('boardStyle'))[...$('boardStyle').options].forEach((o,i)=>o.textContent=['Marble & ivory','Royal emerald','Royal midnight'][i]||o.textContent);
      if($('pieceStyle'))[...$('pieceStyle').options].forEach((o,i)=>o.textContent=['Classic','Soft & light','Dramatic contrast'][i]||o.textContent);
      if($('difficulty'))[...$('difficulty').options].forEach(o=>{const m=o.textContent.match(/(\d+)/);if(m)o.textContent='Level '+m[1]+' · '+(Number(m[1])<=10?'Beginner':Number(m[1])<=30?'Novice':Number(m[1])<=50?'Intermediate':Number(m[1])<=70?'Advanced':Number(m[1])<=90?'Expert':'Grandmaster');});
    }else{
      setNodeText('.home-intro h1','به تالار <em>سلطنتی</em> خوش آمدید',true);setNodeText('.home-intro p','هر حرکت، آغاز یک افسانه است.');
      setNodeText('.home-intro .landing-kicker','THE KINGDOM OF STRATEGY');setNodeText('.home-footer-note','♛ بدون تبلیغات · تجربه‌ای برای عاشقان شطرنج');
      setNodeText('.landing-footer','ROYAL CHESS　·　ساخته‌شده برای عشق به شطرنج　·　بدون تبلیغات · همیشه　·　سازنده‌ی بازی: میثم شمسی‌پور');
      setNodeText('.academy-footer','پیشرفت و امتیازها فقط روی همین دستگاه ذخیره می‌شوند · بدون تبلیغات · <b class="creator-credit">سازنده‌ی بازی: میثم شمسی‌پور</b>',true);
      setNodeText('#promotionTitle','ترفیع پیاده');setNodeText('#promotionDescription','مهره‌ای را برای تبدیل پیاده انتخاب کنید.');setNodeText('#promotionCancel','لغو حرکت');
      document.querySelectorAll('#promotionModal [data-promotion]').forEach((button)=>{const labels={q:'وزیر',r:'رخ',b:'فیل',n:'اسب'};const label=button.querySelector('b');if(label)label.textContent=labels[button.dataset.promotion];});
      setNodeText('#settingsTitle','تنظیمات میدان');setNodeText('label[for="difficulty"]','قدرت حریف هوشمند');
      setNodeText('label[for="boardStyle"]','طرح صفحه');setNodeText('label[for="pieceStyle"]','نمای مهره‌ها');setNodeText('label[for="languageSelect"]','زبان');setNodeText('#settingsSave','ذخیره تنظیمات');
      const ml=$('musicEnabled')?.closest('label');if(ml){ml.querySelector('b').textContent='پخش موسیقی';ml.querySelector('small').textContent='از گوشی خود آهنگ انتخاب کنید یا قطعهٔ کلاسیک پخش کنید';}
      if($('chooseUserMusic'))$('chooseUserMusic').textContent='♬ انتخاب آهنگ از گوشی';
      if($('userMusicName')&&!userMusicName)$('userMusicName').textContent='هنوز آهنگی انتخاب نشده است.';
      const dl=$('darkMode')?.closest('label');if(dl){dl.querySelector('b').textContent='حالت تاریک';dl.querySelector('small').textContent='پوستهٔ تیره برای محیط بازی';}
      const sl=$('saveSettings')?.closest('label');if(sl){sl.querySelector('b').textContent='ذخیره تنظیمات';sl.querySelector('small').textContent='تنظیمات روی همین دستگاه نگهداری می‌شود.';}
      const vl=$('musicVolume')?.closest('label');if(vl){vl.querySelector('span').textContent='بلندی موسیقی';vl.querySelector('small').textContent='برای شروع پخش، یک بار لمس کنید.';}
      if($('musicTrack')?.previousElementSibling)$('musicTrack').previousElementSibling.textContent='انتخاب قطعه';
      const turnText=$('turnLabel')?.textContent||'';setNodeText('#turnLabel',turnText.includes('سیاه')?'نوبت سیاه':'نوبت سفید');
      setNodeText('#newGame','<span>↻</span> بازی تازه',true);setNodeText('#undoMove','<span>↶</span> بازگشت',true);
      setNodeText('#flipBoard','<span>⇅</span> چرخش',true);setNodeText('#openAnalysis','<span>✦</span> تحلیل بازی',true);
      setNodeText('#backToHome','‹ <span>خانه</span>',true);setNodeText('#analysisTitle','تحلیل هوشمند بازی');
      setNodeText('#puzzleTitle','معماهای شطرنجی');setNodeText('label[for="puzzleDifficulty"]','سطح معما');
      setNodeText('#puzzleGoal','بهترین حرکت را پیدا کنید.');setNodeText('#puzzleStatus','نوبت شماست؛ بهترین حرکت را پیدا کنید.');
      setNodeText('#puzzleHint','راهنمایی');setNodeText('#puzzleNext','معمای بعدی');
      setNodeText('.puzzle-credit','داده‌های Lichess · گزینش بر اساس محبوبیت و کیفیت · مجوز CC0');
      setNodeText('.arena-bottom-note','✦ هر حرکت با قوانین کامل شطرنج بررسی می‌شود. <b class="creator-credit">سازنده‌ی بازی: میثم شمسی‌پور</b>',true);
      if($('puzzleDifficulty'))[...$('puzzleDifficulty').options].forEach((o,i)=>o.textContent=['منتخب و معتبر','زیر ۱۶۰۰','۱۶۰۰ تا ۱۹۹۹','۲۰۰۰ به بالا','همه معماها'][i]||o.textContent);
      if($('musicTrack'))[...$('musicTrack').options].forEach(o=>{const names={user:'موسیقی دلخواه من',moonlight:'سونات مهتاب · بتهوون',bach:'پیش‌درآمد دو ماژور · باخ',mozart:'یک موسیقی کوچک شبانه · موتسارت',pachelbel:'کانن در ر ماژور · پاخلبل'};if(names[o.value])o.textContent=names[o.value];});
      if($('boardStyle'))[...$('boardStyle').options].forEach((o,i)=>o.textContent=['مرمر و عاج','زمردی سلطنتی','شبِ سلطنتی'][i]||o.textContent);
      if($('pieceStyle'))[...$('pieceStyle').options].forEach((o,i)=>o.textContent=['کلاسیک','نرم و روشن','کنتراست دراماتیک'][i]||o.textContent);
      if($('difficulty'))[...$('difficulty').options].forEach(o=>{const m=o.textContent.match(/(\d+)/);if(m)o.textContent='سطح '+m[1]+' · '+(Number(m[1])<=10?'تازه‌کار':Number(m[1])<=20?'مبتدی':Number(m[1])<=30?'آموزشی':Number(m[1])<=40?'نوآموز':Number(m[1])<=50?'متوسط':Number(m[1])<=60?'باتجربه':Number(m[1])<=70?'پیشرفته':Number(m[1])<=80?'حرفه‌ای':Number(m[1])<=90?'استاد':'بزرگ‌استاد');});
    }
    updateMusicMeta();updatePuzzleMeta();
  }
  window.RoyalChessI18n={apply:applyLanguage};
  $('languageSelect')?.addEventListener('change',e=>applyLanguage(e.target.value));

  /* -------------------- Music: classical compositions, digitally rendered -------------------- */
  const musicToggle=$('musicEnabled'),volumeSlider=$('musicVolume'),musicTrackSelect=$('musicTrack'),musicPlayButton=$('musicPlayPause');
  const userMusicInput=$('userMusicFile'),userMusicAudio=$('userMusicAudio'),userMusicNameNode=$('userMusicName');
  let userMusicName='',userMusicBlob=null,userMusicUrl=null;
  let audioContext=null,musicTimer=null,musicStep=0,masterGain=null;
  function musicDb(){
    return new Promise((resolve,reject)=>{
      if(!('indexedDB'in window)){reject(new Error('IndexedDB unavailable'));return;}
      const request=indexedDB.open('royal-chess-media',1);
      request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('audio'))request.result.createObjectStore('audio');};
      request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
    });
  }
  async function saveUserMusic(file){
    const db=await musicDb();
    await new Promise((resolve,reject)=>{const tx=db.transaction('audio','readwrite');tx.objectStore('audio').put({blob:file,name:file.name,type:file.type},'selected');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
    db.close();
  }
  async function restoreUserMusic(){
    try{
      const db=await musicDb(),record=await new Promise((resolve,reject)=>{const req=db.transaction('audio','readonly').objectStore('audio').get('selected');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
      db.close();if(!record?.blob)return;
      userMusicBlob=record.blob;userMusicName=record.name||'Personal music';userMusicUrl=URL.createObjectURL(userMusicBlob);
      userMusicAudio.src=userMusicUrl;safeText(userMusicNameNode,userMusicName);if(musicTrackSelect&&localStorage.getItem('royal.musicTrack')==='user')musicTrackSelect.value='user';updateMusicMeta();
      if(musicToggle?.checked)startMusic();
    }catch(error){safeText(userMusicNameNode,isEnglish()?'No saved personal track. Choose a file again.':'آهنگ ذخیره‌شده در دسترس نیست؛ فایل را دوباره انتخاب کنید.');}
  }
  $('chooseUserMusic')?.addEventListener('click',()=>userMusicInput?.click());
  userMusicInput?.addEventListener('change',async()=>{
    const file=userMusicInput.files?.[0];if(!file)return;
    if(!file.type.startsWith('audio/')){alert(isEnglish()?'Please choose an audio file.':'لطفاً یک فایل صوتی انتخاب کنید.');userMusicInput.value='';return;}
    userMusicBlob=file;userMusicName=file.name;
    if(userMusicUrl)URL.revokeObjectURL(userMusicUrl);userMusicUrl=URL.createObjectURL(file);userMusicAudio.src=userMusicUrl;
    musicTrackSelect.value='user';localStorage.setItem('royal.musicTrack','user');safeText(userMusicNameNode,file.name);updateMusicMeta();
    try{await saveUserMusic(file);safeText(userMusicNameNode,(isEnglish()?'Saved on this device: ':'ذخیره شد روی همین دستگاه: ')+file.name);}
    catch(error){safeText(userMusicNameNode,(isEnglish()?'Available until this app closes: ':'تا زمان بسته‌شدن برنامه در دسترس است: ')+file.name);}
    if(musicToggle?.checked){stopMusic();musicToggle.checked=true;startMusic();}
  });
  const classicalTracks={
    moonlight:{titleFa:'سونات مهتاب · موومان اول',composerFa:'لودویگ فان بتهوون',titleEn:'Moonlight Sonata · I. Adagio sostenuto',composerEn:'Ludwig van Beethoven',tempo:620,wave:'triangle',notes:[49,56,61,64,68,64,61,56,47,54,59,63,66,63,59,54,45,52,57,61,64,61,57,52,42,49,54,57,61,57,54,49]},
    bach:{titleFa:'پیش‌درآمد دو ماژور · BWV 846',composerFa:'یوهان سباستیان باخ',titleEn:'Prelude in C major · BWV 846',composerEn:'Johann Sebastian Bach',tempo:330,wave:'sine',notes:[60,64,67,72,76,67,72,76,59,62,67,71,74,67,71,74,57,60,64,69,72,64,69,72,55,59,62,67,71,62,67,71,53,57,60,65,69,60,65,69,55,59,62,67,71,62,67,71,48,55,60,64,67,60,64,67]},
    mozart:{titleFa:'یک موسیقی کوچک شبانه · KV 525',composerFa:'ولفگانگ آمادئوس موتسارت',titleEn:'Eine kleine Nachtmusik · I. Allegro',composerEn:'Wolfgang Amadeus Mozart',tempo:265,wave:'sawtooth',notes:[74,74,74,69,74,74,74,69,74,76,78,79,81,79,78,76,74,74,74,69,74,74,74,69,74,76,78,79,81,83,81,79,78,76,74,72,71,72,74,76,78,76,74,72,71,69,67,69]},
    pachelbel:{titleFa:'کانن در ر ماژور · P. 37',composerFa:'یوهان پاخلبل',titleEn:'Canon in D · P. 37',composerEn:'Johann Pachelbel',tempo:410,wave:'triangle',notes:[50,57,62,66,69,66,62,57,45,52,57,61,64,61,57,52,47,54,59,62,66,62,59,54,42,49,54,57,61,57,54,49,43,50,55,59,62,59,55,50,38,45,50,54,57,54,50,45,43,50,55,59,62,59,55,50,45,52,57,61,64,61,57,52]}
  };
  const midiHz=n=>440*Math.pow(2,(n-69)/12);
  function updateMusicMeta(){
    const selected=musicTrackSelect?.value||'moonlight';
    if(selected==='user'){safeText($('musicTrackMeta'),userMusicName||(isEnglish()?'Personal music':'موسیقی دلخواه'));return;}
    const track=classicalTracks[selected];if(!track)return;
    const name=isEnglish()?track.titleEn+' — '+track.composerEn:track.titleFa+' — '+track.composerFa;
    safeText($('musicTrackMeta'),name+(isEnglish()?' · selected excerpt · digital rendering':' · گزیدهٔ قطعه · بازآفرینی دیجیتال'));
    safeText(musicPlayButton,musicToggle?.checked?(isEnglish()?'Ⅱ Pause':'Ⅱ توقف موسیقی'):(isEnglish()?'▶ Play music':'▶ پخش موسیقی'));
  }
  function audioReady(){
    const Ctx=window.AudioContext||window.webkitAudioContext;
    if(!Ctx){alert(isEnglish()?'This browser does not support audio playback.':'مرورگر این دستگاه از پخش موسیقی پشتیبانی نمی‌کند.');return false;}
    if(!audioContext){audioContext=new Ctx();masterGain=audioContext.createGain();masterGain.gain.value=Number(volumeSlider?.value||22)/100;masterGain.connect(audioContext.destination);}
    return true;
  }
  function pianoNote(midi,start,duration,velocity,wave='triangle'){
    const freq=midiHz(midi);
    [[1,1],[2,.16],[3,.045]].forEach(([harmonic,level])=>{
      const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type=harmonic===1?wave:'sine';
      osc.frequency.setValueAtTime(freq*harmonic,start);gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(Math.max(.0002,velocity*level),start+.025);
      gain.gain.exponentialRampToValueAtTime(Math.max(.0001,velocity*level*.34),start+Math.min(.24,duration*.32));
      gain.gain.exponentialRampToValueAtTime(.0001,start+duration);osc.connect(gain);gain.connect(masterGain);osc.start(start);osc.stop(start+duration+.04);
    });
  }
  function musicTick(){
    if(!audioContext||audioContext.state!=='running'||!musicToggle?.checked)return;
    const track=classicalTracks[musicTrackSelect?.value||'moonlight'];if(!track)return;
    const now=audioContext.currentTime+.035,note=track.notes[musicStep%track.notes.length];
    pianoNote(note,now,track.tempo/1000*1.5,.12,track.wave);
    if(musicStep%8===0)pianoNote(track.notes[(musicStep+4)%track.notes.length]-24,now,track.tempo/1000*2,.055,'sine');
    if(track.wave==='sawtooth'&&musicStep%4===0)pianoNote(note-12,now,track.tempo/1000,.035,'triangle');
    musicStep++;musicTimer=setTimeout(musicTick,track.tempo);
  }
  function startMusic(){
    if(musicTrackSelect?.value==='user'){
      if(!userMusicBlob||!userMusicAudio?.src){safeText(userMusicNameNode,isEnglish()?'Choose an audio file from your device first.':'ابتدا یک فایل صوتی از گوشی انتخاب کنید.');if(musicToggle)musicToggle.checked=false;updateMusicMeta();return;}
      userMusicAudio.volume=Math.min(1,Number(volumeSlider?.value||22)/60);
      userMusicAudio.play().then(()=>{localStorage.setItem('royal.music','true');updateMusicMeta();}).catch(()=>{safeText(userMusicNameNode,isEnglish()?'Playback was blocked. Tap play again.':'پخش آغاز نشد؛ دوباره دکمهٔ پخش را لمس کنید.');});
      return;
    }
    if(!audioReady()){if(musicToggle)musicToggle.checked=false;updateMusicMeta();return;}
    if(musicTimer)return;musicStep=0;
    const begin=()=>{if(!musicTimer&&musicToggle?.checked){masterGain.gain.setTargetAtTime(Number(volumeSlider?.value||22)/100,audioContext.currentTime,.12);musicTick();}};
    if(audioContext.state==='running')begin();else audioContext.resume().then(begin).catch(()=>{if(musicToggle)musicToggle.checked=false;updateMusicMeta();});
    localStorage.setItem('royal.music','true');updateMusicMeta();
  }
  function stopMusic(){
    if(musicTimer)clearTimeout(musicTimer);musicTimer=null;
    if(userMusicAudio){userMusicAudio.pause();userMusicAudio.currentTime=0;}
    if(masterGain&&audioContext)masterGain.gain.setTargetAtTime(0,audioContext.currentTime,.08);
    localStorage.setItem('royal.music','false');updateMusicMeta();
  }
  document.addEventListener('change',e=>{
    if(e.target===musicToggle){e.stopImmediatePropagation();if(musicToggle.checked)startMusic();else stopMusic();}
    if(e.target===volumeSlider){if(masterGain&&audioContext)masterGain.gain.setTargetAtTime(Number(volumeSlider.value)/100,audioContext.currentTime,.08);if(userMusicAudio)userMusicAudio.volume=Math.min(1,Number(volumeSlider.value)/60);localStorage.setItem('royal.musicVolume',volumeSlider.value);}
    if(e.target===musicTrackSelect){
      localStorage.setItem('royal.musicTrack',musicTrackSelect.value);
      const playing=!!musicToggle?.checked;if(playing){stopMusic();musicToggle.checked=true;startMusic();}updateMusicMeta();
    }
  },true);
  if(volumeSlider)volumeSlider.value=localStorage.getItem('royal.musicVolume')||'22';
  if(musicTrackSelect)musicTrackSelect.value=localStorage.getItem('royal.musicTrack')||'moonlight';
  if(musicToggle)musicToggle.checked=localStorage.getItem('royal.music')==='true';
  restoreUserMusic();
  musicPlayButton?.addEventListener('click',()=>{
    if(!musicToggle)return;musicToggle.checked=!musicToggle.checked;
    musicToggle.dispatchEvent(new Event('change',{bubbles:true}));
  });
  updateMusicMeta();
  document.addEventListener('pointerdown',function firstMusicGesture(){if(musicToggle?.checked)startMusic();document.removeEventListener('pointerdown',firstMusicGesture,true);},true);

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
        const before = cursor.fen();
        const played = cursor.move({from:m.from,to:m.to,promotion:m.promotion});
        if (played) out.push({before,after:cursor.fen(),from:m.from,to:m.to,san:played.san,color:played.color,uci:m.from+m.to+(m.promotion||''),number:Math.floor(i/2)+1});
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
    review = reviewMovesFromPGN(pgn); reviewAt = 0;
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

  /* -------------------- Puzzles: curated Lichess CC0 tactics -------------------- */
  const puzzleModal=$('puzzleModal');
  let puzzleRows=[],puzzleGame=null,puzzleCurrent=null,puzzleExpected=1,puzzleSelected=null,puzzleHintStage=0;
  let puzzleSolved=[];
  try{puzzleSolved=JSON.parse(localStorage.getItem('royal.puzzles.solved')||'[]');if(!Array.isArray(puzzleSolved))puzzleSolved=[];}catch(_){puzzleSolved=[];}
  let puzzleStreak=Number(localStorage.getItem('royal.puzzles.streak')||0),puzzleMode=$('puzzleDifficulty')?.value||'curated',puzzlePointerFrom=null,puzzleDragged=false,puzzleAttempts=0;
  const themeNames={mate:['مات','Checkmate'],fork:['چنگال','Fork'],pin:['آچمزی','Pin'],skewer:['سیخ','Skewer'],discoveredAttack:['حملهٔ کشف‌شده','Discovered attack'],sacrifice:['قربانی','Sacrifice'],deflection:['انحراف','Deflection'],attraction:['جذب','Attraction'],doubleCheck:['کیش دوگانه','Double check'],backRankMate:['مات عرض آخر','Back-rank mate'],trappedPiece:['مهرهٔ گرفتار','Trapped piece'],promotion:['ترفیع پیاده','Promotion'],endgame:['آخر بازی','Endgame'],opening:['گشایش','Opening'],middlegame:['وسط بازی','Middlegame'],short:['ترکیب کوتاه','Short combination'],long:['ترکیب بلند','Long combination'],crushing:['برتری قاطع','Crushing advantage'],advantage:['کسب برتری','Advantage']};
  function parseCSVLine(line){const out=[];let value='',quoted=false;for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='"'&&quoted&&line[i+1]==='"'){value+='"';i++;}else if(ch==='"')quoted=!quoted;else if(ch===','&&!quoted){out.push(value);value='';}else value+=ch;}out.push(value);return out;}
  function validatePuzzleLine(p){try{const game=new Chess(p.fen);for(const uci of p.moves){const move=game.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});if(!move)return false;}return p.moves.length>=4&&p.moves.length%2===0;}catch(_){return false;}}
  function parsePuzzleCSV(csv){return csv.trim().split(/\r?\n/).slice(1).map(line=>{const c=parseCSVLine(line);return{id:c[0],fen:c[1],moves:(c[2]||'').trim().split(/\s+/),rating:Number(c[3]),popularity:Number(c[5]),plays:Number(c[6]),themes:c[7]||'',gameUrl:c[8]||''};}).filter(p=>p.fen&&p.moves.length>=4&&validatePuzzleLine(p));}
  async function loadPuzzles(){
    if(puzzleRows.length)return;
    safeText($('puzzleStatus'),isEnglish()?'Loading the expanded puzzle library…':'در حال بارگذاری بانک گسترش‌یافتهٔ معماها…');
    const sources=[
      {url:'./puzzles/lichess-balanced-1000.csv',name:'balanced-1000-local'},
      {url:'https://huggingface.co/datasets/manoletre/chess-puzzles-1k/resolve/main/benchmark.csv',name:'balanced-1000-remote'},
      {url:'./puzzles/lichess-starter-300.csv',name:'offline-starter'}
    ];
    let lastError=null;
    for(const source of sources){
      try{
        const response=await fetch(source.url,{cache:'no-cache'});
        if(!response.ok)throw new Error('HTTP '+response.status);
        const rows=parsePuzzleCSV(await response.text());
        if(!rows.length)throw new Error('No legal puzzle lines found');
        puzzleRows=rows;
        const curated=puzzleRows.filter(isCurated);
        const libraryName=source.name.includes('balanced-1000')?(isEnglish()?'balanced 1,000-puzzle Lichess selection':'گزیدهٔ متوازن ۱۰۰۰ معمایی Lichess'):(isEnglish()?'offline starter collection':'مجموعهٔ آفلاین پایه');
        safeText($('puzzleStatus'),isEnglish()?curated.length+' curated puzzles ready · '+puzzleRows.length+' legal positions · '+libraryName+'.':' '+curated.length+' معمای منتخب آماده است · '+puzzleRows.length+' موقعیت قانونی · '+libraryName+'.');
        choosePuzzle();
        return;
      }catch(err){lastError=err;}
    }
    safeText($('puzzleStatus'),(isEnglish()?'Puzzle library failed to load: ':'بارگذاری بانک معما ناموفق بود: ')+(lastError?.message||'unknown error'));
  }
  function isCurated(p){return p.popularity>=90&&p.plays>=100&&p.rating>=1100&&!p.themes.includes('oneMove');}
  function availablePuzzles(){const curated=puzzleRows.filter(isCurated);if(puzzleMode==='all')return puzzleRows;if(puzzleMode==='easy')return curated.filter(p=>p.rating<1600);if(puzzleMode==='medium')return curated.filter(p=>p.rating>=1600&&p.rating<2000);if(puzzleMode==='hard')return curated.filter(p=>p.rating>=2000);return curated;}
  function themeLabel(themes){const tags=themes.split(/\s+/).filter(t=>themeNames[t]);return tags.slice(0,3).map(t=>themeNames[t][isEnglish()?1:0]).join(' · ')||(isEnglish()?'Find the best move':'بهترین ادامه را پیدا کنید');}
  function updatePuzzleMeta(){if(!puzzleCurrent)return;safeText($('puzzleRating'),(isEnglish()?'Rating ':'درجه دشواری ')+puzzleCurrent.rating);safeText($('puzzleQuality'),isEnglish()?'Popularity '+puzzleCurrent.popularity+'/100':'محبوبیت '+puzzleCurrent.popularity+'/۱۰۰');safeText($('puzzleStreak'),isEnglish()?'Streak: '+puzzleStreak:'زنجیره: '+puzzleStreak);safeText($('puzzleMoveCount'),isEnglish()?'Move '+Math.floor((puzzleExpected+1)/2):'حرکت '+Math.floor((puzzleExpected+1)/2));safeText($('puzzleProgress'),isEnglish()?'Solved: '+puzzleSolved.length+' · Library: '+puzzleRows.length:'حل‌شده: '+puzzleSolved.length+' · بانک: '+puzzleRows.length);safeText($('puzzleGoal'),themeLabel(puzzleCurrent.themes));}
  function choosePuzzle(){const pool=availablePuzzles();if(!pool.length){safeText($('puzzleStatus'),isEnglish()?'No puzzles in this rating range.':'در این بازه معمایی پیدا نشد.');return;}const unsolved=pool.filter(p=>!puzzleSolved.includes(p.id)),source=unsolved.length?unsolved:pool;let selected=null,game=null;for(let attempt=0;attempt<Math.min(80,source.length);attempt++){const candidate=source[Math.floor(Math.random()*source.length)],test=new Chess(candidate.fen),first=candidate.moves[0];if(test.move({from:first.slice(0,2),to:first.slice(2,4),promotion:first[4]||'q'})){selected=candidate;game=test;break;}}if(!selected){safeText($('puzzleStatus'),isEnglish()?'No valid puzzle could be initialized.':'معمای معتبر برای شروع پیدا نشد.');return;}puzzleCurrent=selected;puzzleGame=game;puzzleExpected=1;puzzleSelected=null;puzzleHintStage=0;puzzleAttempts=0;puzzlePointerFrom=null;if($('puzzleHint'))$('puzzleHint').textContent=isEnglish()?'Hint':'راهنمایی';if($('puzzleNext'))$('puzzleNext').textContent=isEnglish()?'Next puzzle':'معمای بعدی';safeText($('puzzleStatus'),isEnglish()?'Find the best continuation.':'نوبت شماست؛ بهترین حرکت را پیدا کنید.');updatePuzzleMeta();renderPuzzleBoard();}
  function renderPuzzleBoard(){if(!puzzleGame)return;const board=$('puzzleBoard'),matrix=puzzleGame.board(),black=puzzleGame.turn()==='b';board.innerHTML='';const legal=puzzleSelected?puzzleGame.moves({square:puzzleSelected,verbose:true}).map(m=>m.to):[],expected=puzzleCurrent.moves[puzzleExpected]||'';for(let r=0;r<8;r++)for(let c=0;c<8;c++){const rank=black?r:7-r,file=black?7-c:c,sq=files[file]+(rank+1),p=matrix[rank][file];const cell=document.createElement('button');cell.type='button';cell.className='square '+((rank+file)%2?'dark':'light');if(sq===puzzleSelected)cell.classList.add('selected');if(legal.includes(sq))cell.classList.add('legal-target');if(puzzleHintStage>=1&&sq===expected.slice(0,2))cell.classList.add('hint-from');if(puzzleHintStage>=2&&sq===expected.slice(2,4))cell.classList.add('hint-to');if(p){const span=document.createElement('span');span.className='piece '+(p.color==='w'?'white':'black');span.textContent=glyph[p.color+p.type];cell.appendChild(span);}cell.dataset.square=sq;cell.setAttribute('aria-label',sq+(p?' '+pieces[p.type]:''));cell.addEventListener('pointerdown',()=>{if(p&&p.color===puzzleGame.turn())puzzlePointerFrom=sq;});cell.addEventListener('click',()=>{if(puzzleDragged){puzzleDragged=false;return;}puzzleSquare(sq);});board.appendChild(cell);}}
  document.addEventListener('pointerup',e=>{
    if(!puzzlePointerFrom)return;
    const from=puzzlePointerFrom;puzzlePointerFrom=null;
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('#puzzleBoard .square[data-square]');
    if(target&&target.dataset.square!==from){puzzleDragged=true;puzzleSelected=from;puzzleSquare(target.dataset.square);requestAnimationFrame(()=>{puzzleDragged=false;});}
  },true);
  document.addEventListener('pointercancel',()=>{puzzlePointerFrom=null;},true);
  function puzzleSquare(sq){if(!puzzleGame||puzzleGame.game_over())return;const piece=puzzleGame.get(sq);if(puzzleSelected){const moving=puzzleGame.get(puzzleSelected),expected=puzzleCurrent.moves[puzzleExpected],promotion=moving&&moving.type==='p'&&(sq[1]==='1'||sq[1]==='8')&&expected?.length===5?expected[4]:'q';const move=puzzleGame.move({from:puzzleSelected,to:sq,promotion});if(move){const uci=move.from+move.to+(move.promotion||'');puzzleSelected=null;if(uci===expected){puzzleExpected++;if(puzzleExpected>=puzzleCurrent.moves.length){if(!puzzleSolved.includes(puzzleCurrent.id)){puzzleSolved.push(puzzleCurrent.id);localStorage.setItem('royal.puzzles.solved',JSON.stringify(puzzleSolved));}puzzleStreak++;localStorage.setItem('royal.puzzles.streak',String(puzzleStreak));updatePuzzleMeta();safeText($('puzzleStatus'),isEnglish()?'Excellent! Puzzle solved. ♛':'آفرین! معما را کامل حل کردی. ♛');if($('puzzleNext'))$('puzzleNext').textContent=isEnglish()?'Next challenge':'چالش بعدی';renderPuzzleBoard();return;}const reply=puzzleCurrent.moves[puzzleExpected],response=puzzleGame.move({from:reply.slice(0,2),to:reply.slice(2,4),promotion:reply[4]||'q'});if(!response){safeText($('puzzleStatus'),isEnglish()?'Puzzle data issue; skipping this position.':'اشکال در پاسخ ثبت‌شده؛ این معما رد شد.');choosePuzzle();return;}puzzleExpected++;updatePuzzleMeta();safeText($('puzzleStatus'),isEnglish()?'Correct. Find the next move in the combination.':'حرکت درست بود؛ حالا ادامهٔ ترکیب را پیدا کنید.');}else{puzzleGame.undo();puzzleAttempts++;puzzleSelected=null;safeText($('puzzleStatus'),isEnglish()?'Not the best move. Try another idea.':'این حرکت بهترین پاسخ نیست؛ دوباره تلاش کن.');}renderPuzzleBoard();return;}}if(piece&&piece.color===puzzleGame.turn())puzzleSelected=sq;else puzzleSelected=null;renderPuzzleBoard();}
  function openPuzzles(){if(!puzzleModal)return; puzzleModal.hidden=false;loadPuzzles();}
  document.addEventListener('click',e=>{const trigger=e.target.closest('#openPuzzles');if(trigger){e.preventDefault();e.stopImmediatePropagation();openPuzzles();}if(e.target.closest('#puzzleClose')){e.preventDefault();e.stopImmediatePropagation();puzzleModal.hidden=true;}if(e.target.closest('#puzzleNext')){e.preventDefault();e.stopImmediatePropagation();choosePuzzle();}if(e.target.closest('#puzzleHint')){e.preventDefault();e.stopImmediatePropagation();if(!puzzleCurrent)return;puzzleHintStage=Math.min(2,puzzleHintStage+1);const move=puzzleCurrent.moves[puzzleExpected]||'';safeText($('puzzleStatus'),puzzleHintStage===1?(isEnglish()?'Start square: '+move.slice(0,2):'مبدأ حرکت: خانهٔ '+move.slice(0,2)):(isEnglish()?'Target square: '+move.slice(2,4):'مقصد حرکت: خانهٔ '+move.slice(2,4)));if($('puzzleHint'))$('puzzleHint').textContent=puzzleHintStage===1?(isEnglish()?'Show target':'نمایش مقصد'):(isEnglish()?'Hint used':'راهنما کامل شد');renderPuzzleBoard();}},true);
  document.addEventListener('change',e=>{if(e.target.id==='puzzleDifficulty'){puzzleMode=e.target.value;if(puzzleRows.length)choosePuzzle();}},true);
  // Translate dynamic game messages whenever the game updates them.
  const i18nObserver=new MutationObserver(()=>{
    if(!isEnglish())return;
    const map=new Map([
      ['نوبت سفید','White to move'],['نوبت سیاه','Black to move'],['حرکتی برای بازگشت وجود ندارد.','No move to undo.'],
      ['حریف در حال محاسبه حرکت است.','The opponent is thinking.'],['نوبت حریف هوشمند است.','The AI opponent is to move.'],
      ['حرکت‌های مجاز روشن شدند.','Legal moves are highlighted.'],['برای این مهره حرکت مجازی وجود ندارد.','This piece has no legal moves.'],
      ['آخرین نوبت بازگردانده شد.','Last turn undone.'],['بازی تازه آغاز شد؛ شما با مهره سفید بازی می‌کنید.','New game started. You play White.'],
      ['وضعیت عادی · بدون کیش','Normal position · no check'],['میدان آماده است؛ شما با مهره‌های سفید بازی می‌کنید.','Arena ready. You play White.'],
      ['تنظیمات ذخیره شد؛ قدرت جدید از حرکت بعدی اعمال می‌شود.','Settings saved. The new strength applies from the next move.']
    ]);
    document.querySelectorAll('#turnLabel,#positionStatus,#message,#difficultyLabel,#engineStatus').forEach(node=>{
      const value=node.textContent.trim();
      if(map.has(value))node.textContent=map.get(value);
      else if(node.id==='difficultyLabel'){const m=value.match(/سطح\s*(\d+)\s*از\s*۱۰۰\s*·\s*(.*)/);if(m)node.textContent='Level '+m[1]+' of 100 · '+m[2];}
    });
  });
  i18nObserver.observe(document.body,{subtree:true,childList:true,characterData:true});
  applyLanguage(currentLanguage);

  // Close modals cleanly with backdrop taps and Escape.
  if(puzzleModal)puzzleModal.addEventListener('click',e=>{if(e.target===puzzleModal)puzzleModal.hidden=true;});
  analysisModal.addEventListener('click',e=>{if(e.target===analysisModal)closeAnalysis();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!analysisModal.hidden)closeAnalysis();if(puzzleModal&&!puzzleModal.hidden)puzzleModal.hidden=true;}});
  window.addEventListener('beforeunload',()=>{if(reviewWorker)reviewWorker.terminate();if(musicTimer)clearTimeout(musicTimer);});
})();