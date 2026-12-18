/* ROYAL CHESS — Grandmaster personalities and in-game portrait companion */
(() => {
  'use strict';
  const profiles = {
    fischer:{style:'precision',voice:['دقت، قبل از هر چیز. این خانه را دوباره بررسی کن.','حرکت خوب باید با محاسبه پشتیبانی شود.','من به شانس تکیه نمی‌کنم؛ به حقیقت موقعیت نگاه می‌کنم.']},
    kasparov:{style:'attack',voice:['ابتکار عمل را نباید به حریف واگذار کرد.','حمله را باید پیش از آن‌که دیر شود آغاز کرد.','هر حرکت باید تهدیدی تازه بسازد.']},
    tal:{style:'sacrifice',voice:['گاهی ارزش یک مهره، به چیزی است که در عوض به دست می‌آوری.','موقعیت را زنده نگه دار؛ پاسخ‌های دشوار بساز.','از پیچیدگی نترس؛ فقط آن را درست محاسبه کن.']},
    karpov:{style:'positional',voice:['عجله نکن؛ ضعف کوچک هم سرانجام خودش را نشان می‌دهد.','خانه‌های مهم را کنترل کن و راه‌های حریف را ببند.','برتری آرام، اگر درست نگهداری شود، کافی است.']},
    capablanca:{style:'endgame',voice:['سادگی همیشه آسان نیست؛ گاهی دقیق‌ترین راه است.','مهره‌ها را هماهنگ کن؛ آخر‌بازی خودش حرف می‌زند.','هر تعویضی باید دلیل داشته باشد.']},
    alekhine:{style:'combination',voice:['تهدیدهای پنهان را هم‌زمان ببین.','ترکیب خوب از هماهنگی مهره‌ها متولد می‌شود.','یک حرکت آرام می‌تواند مقدمهٔ ضربه‌ای عمیق باشد.']},
    anand:{style:'flexible',voice:['سریع تصمیم بگیر، اما از دقت کم نکن.','با موقعیت سازگار شو؛ به یک نقشه نچسب.','چند راه خوب وجود دارد؛ بهترین را انتخاب کن.']},
    carlsen:{style:'grind',voice:['بازی هنوز تمام نشده؛ حتی یک برتری کوچک مهم است.','صبر کن تا حریف مجبور به تصمیم دشوار شود.','در آخر‌بازی، هر تمپو می‌تواند تعیین‌کننده باشد.']},
    polgar:{style:'attack',voice:['با جسارت بازی کن، اما محاسبه را فراموش نکن.','شاه حریف را وادار به پاسخ‌گویی کن.','ابتکار عمل را با حرکت‌های فعال حفظ کن.']},
    'angry-robot':{style:'perfect',voice:['محاسبه کامل شد. خطای بعدی را پیدا می‌کنم.','هیچ حرکت بی‌دلیلی از صفحه عبور نمی‌کند.','تحلیل ادامه دارد؛ تسلیم نمی‌شوم.']}
  };
  let active=null, portraitUrl='', pendingOpponentReaction=false, observer=null, lastHistory='', imitationModel=null, imitationLoad=null;
const portraitSources={fischer:'https://commons.wikimedia.org/wiki/Special:FilePath/Bobby_Fischer_1966_portrait.jpg',kasparov:'https://commons.wikimedia.org/wiki/Special:FilePath/Garry_Kasparov_European_Union_2023_(cropped).jpg',tal:'https://commons.wikimedia.org/wiki/Special:FilePath/Mikhail_Tal_1962.jpg',karpov:'https://commons.wikimedia.org/wiki/Special:FilePath/Anatoly_Karpov_2017.jpg',capablanca:'https://commons.wikimedia.org/wiki/Special:FilePath/Jos%C3%A9_Ra%C3%BAl_Capablanca_1931.jpg',alekhine:'https://commons.wikimedia.org/wiki/Special:FilePath/Alexandre_Alekhine_01.jpg',anand:'https://commons.wikimedia.org/wiki/Special:FilePath/Viswanathan_Anand_(2016)_(cropped).jpeg',carlsen:'https://commons.wikimedia.org/wiki/Special:FilePath/Magnus_Carlsen_in_2025.jpg',polgar:'https://commons.wikimedia.org/wiki/Special:FilePath/Judit_Polgar.jpg'};
  const $=id=>document.getElementById(id);
  const pieceValue={p:1,n:3,b:3,r:5,q:9,k:0};
  let portraitLoadPromise=null;
  function loadPortraitSheet(){
    if(portraitLoadPromise)return portraitLoadPromise;
    portraitLoadPromise=new Promise(resolve=>{
      const atlas=new Image();
      atlas.onload=async()=>{
        portraitUrl='./assets/legend-portraits.svg';
        await Promise.all(Object.entries(portraitSources).map(([id,url])=>new Promise(done=>{
          const photo=new Image();
          photo.onload=()=>{document.documentElement.style.setProperty('--legend-photo-'+id,'url("'+url+'")');done(true);};
          photo.onerror=()=>done(false);
          photo.src=url;
        })));
        document.documentElement.classList.add('legend-portraits-ready');
        resolve(true);
      };
      atlas.onerror=()=>resolve(false);
      atlas.src='./assets/legend-portraits.svg';
    });
    return portraitLoadPromise;
  }
  function material(chess,color){
    return chess.board().flat().reduce((sum,p)=>sum+(p&&p.color===color?(pieceValue[p.type]||0):0),0);
  }
  function moveFeatures(fen,uci){
    if(!window.Chess||!fen||!uci)return null;
    try{
      const chess=new Chess(fen),side=chess.turn(),from=uci.slice(0,2),to=uci.slice(2,4);
      const moving=chess.get(from);if(!moving)return null;
      const before=material(chess,side)-material(chess,side==='w'?'b':'w');
      const move=chess.move({from,to,promotion:uci[4]||'q'});if(!move)return null;
      const replies=chess.moves({verbose:true}),file=to.charCodeAt(0)-97,rank=Number(to[1]);
      const center=Math.max(0,1-(Math.abs(file-3.5)+Math.abs(rank-4.5))/4.5);
      const attacked=replies.some(m=>m.to===to);
      const after=material(chess,side)-material(chess,side==='w'?'b':'w');
      const nonPawns=chess.board().flat().filter(p=>p&&p.type!=='p'&&p.type!=='k').length;
      const backRank=side==='w'?'1':'8';
      const development=moving.type!=='p'&&moving.type!=='k'&&from[1]===backRank&&to[1]!==backRank;
      return {check:chess.in_check(),capture:!!move.captured,castle:move.flags.includes('k')||move.flags.includes('q'),
        attacked,sacrifice:attacked&&pieceValue[moving.type]>((pieceValue[move.captured]||0)+1),
        center,development,mobility:replies.length,endgame:nonPawns<=6,material:after-before,
        kingMove:moving.type==='k',piece:moving.type};
    }catch(_){return null;}
  }
  function styleBonus(style,f){
    if(!f)return 0;
    const aggression=(f.check?.72:0)+(f.capture?.32:0)+(f.development?.12:0);
    switch(style){
      case 'attack': return aggression;
      case 'sacrifice': return aggression+(f.sacrifice?.82:0)+(f.check&&f.sacrifice?.25:0);
      case 'positional': return f.center*.38+(f.castle?.22:0)+(f.attacked?-.48:.28)+Math.max(0,22-f.mobility)*.012;
      case 'endgame': return f.center*(f.endgame?.55:.22)+(f.endgame&&f.kingMove?.35:0)+(f.capture&&f.material>0?.18:0)+(f.attacked?-.28:0);
      case 'combination': return (f.check?.62:0)+(f.capture?.42:0)+(f.sacrifice?.35:0)+(f.center*.18);
      case 'flexible': return f.center*.2+(f.castle?.12:0)+(f.attacked?-.12:0);
      case 'grind': return f.center*.22+(f.endgame&&f.kingMove?.3:0)+(f.attacked?-.38:.18);
      case 'precision': return f.center*.08+(f.attacked?-.08:0);
      default: return 0;
    }
  }
  function imitationBonus(fen,uci,id){const data=imitationModel?.profiles?.[id];if(!data)return 0;const key=String(fen||'').split(' ').slice(0,4).join(' '),moves=data.positions?.[key],count=Number(moves?.[uci]||0);if(!count)return 0;const total=Object.values(moves).reduce((s,n)=>s+Number(n||0),0)||1;return .35+Math.min(.9,Math.log1p(count)*.22)+Math.min(.25,count/total);}
async function loadImitationModel(){if(imitationModel)return imitationModel;if(imitationLoad)return imitationLoad;imitationLoad=fetch('./training/models/legend-policy.json',{cache:'force-cache'}).then(r=>r.ok?r.json():null).then(d=>(imitationModel=d,d)).catch(()=>null);return imitationLoad;}
function chooseMove(fen,candidates,style,profileId){
    if(!candidates.length)return '';
    const valid=candidates.filter(c=>c.uci&&c.uci!=='(none)'&&Number.isFinite(c.score));
    if(valid.length<2||style==='perfect')return (valid.sort((a,b)=>b.score-a.score)[0]||candidates[0]).uci;
    const best=Math.max(...valid.map(c=>c.score));
    const pool=valid.filter(c=>c.score>=best-95);
    return pool.map(c=>({uci:c.uci,rank:c.score/100+styleBonus(style,moveFeatures(fen,c.uci))+imitationBonus(fen,c.uci,profileId)}))
      .sort((a,b)=>b.rank-a.rank)[0]?.uci||valid[0].uci;
  }
  const NativeWorker=window.Worker;
  if(NativeWorker){
    const descriptor=Object.getOwnPropertyDescriptor(NativeWorker.prototype,'onmessage');
    function RoyalChessWorker(url,options){
      const worker=new NativeWorker(url,options);
      if(!String(url).includes('stockfish.js'))return worker;
      const post=worker.postMessage.bind(worker),candidates=new Map();
      let fen='',handler=null;
      worker.postMessage=(data,...rest)=>{
        if(typeof data==='string'){
          if(data.startsWith('position fen ')){fen=data.slice(13);candidates.clear();}
          if(data.startsWith('go movetime ')){
            candidates.clear();
            post('setoption name MultiPV value '+(active?5:1));
          }
        }
        return post(data,...rest);
      };
      Object.defineProperty(worker,'onmessage',{configurable:true,get:()=>handler,set:fn=>{
        handler=fn;
        descriptor.set.call(worker,event=>{
          let data=String(event.data||'');
          if(data.startsWith('info ')&&active&&data.includes(' pv ')){
            const index=Number((data.match(/\bmultipv (\d+)/)||[])[1]||1);
            const depth=Number((data.match(/\bdepth (\d+)/)||[])[1]||0);
            const cp=(data.match(/\bscore cp (-?\d+)/)||[])[1];
            const mate=(data.match(/\bscore mate (-?\d+)/)||[])[1];
            const pv=(data.match(/\bpv ((?:[a-h][1-8]){2}[qrbn]?)/)||[])[1];
            if(pv){
              const score=cp!==undefined?Number(cp):mate!==undefined?(Number(mate)>0?100000:-100000):null;
              const old=candidates.get(index);
              if(score!==null&&(!old||depth>=old.depth))candidates.set(index,{uci:pv,score,depth});
            }
          }
          if(data.startsWith('bestmove ')&&active){
            const original=(data.match(/^bestmove (\S+)/)||[])[1];
            const profile=profiles[active.id];
            const selected=chooseMove(fen,[...candidates.values()],profile?.style||'precision',active.id)||original;
            if(selected&&selected!==original)data=data.replace(/^bestmove \S+/, 'bestmove '+selected);
            pendingOpponentReaction=true;
            window.setTimeout(()=>{if(active&&pendingOpponentReaction)showComment(active,'opponent');},220);
          }
          if(handler)handler.call(worker,new MessageEvent('message',{data}));
        });
      }});
      return worker;
    }
    RoyalChessWorker.prototype=NativeWorker.prototype;
    Object.setPrototypeOf(RoyalChessWorker,NativeWorker);
    window.Worker=RoyalChessWorker;
  }
  function commentText(profile,side){
    const status=$('positionStatus')?.textContent||'';
    const history=$('moveHistory')?.textContent||'';
    if(status.includes('کیش‌ومات'))return side==='opponent'?'این پایانِ محاسبه بود.':'بازی تمام شد؛ نتیجه را با دقت مرور کن.';
    if(status.includes('کیش'))return side==='opponent'?'شاهت را زیر فشار گذاشتم؛ راه دفاع را پیدا کن.':'کیش را دیدم؛ حالا باید دقیق دفاع کنی.';
    if(history.includes('x'))return side==='opponent'?'تعویض‌ها را حساب کرده‌ام؛ ببین چه چیزی در موقعیت عوض شد.':'گرفتن مهره مهم است، اما پاسخ حریف را هم ببین.';
    const lines=profiles[profile.id]?.voice||profiles.fischer.voice;
    const index=(history.length+profile.id.length+(side==='opponent'?3:0))%lines.length;
    return lines[index];
  }
  function showComment(profile,side){
    const panel=$('legendCompanion');if(!panel||!active)return;
    const bubble=$('legendCompanionText');if(bubble)bubble.textContent=commentText(profile,side);
    panel.classList.toggle('is-speaking',true);
    window.setTimeout(()=>panel.classList.remove('is-speaking'),1500);
  }
  function mountCompanion(profile){
    const board=$('board');if(!board)return;
    let panel=$('legendCompanion');
    if(!panel){
      panel=document.createElement('section');panel.id='legendCompanion';panel.className='legend-companion';
      panel.innerHTML='<div class="legend-companion-portrait" aria-hidden="true"></div><div class="legend-companion-copy"><small>حریف افسانه‌ای</small><b id="legendCompanionName"></b><p id="legendCompanionText"></p></div>';
      board.parentElement?.insertAdjacentElement('beforebegin',panel);
    }
    $('legendCompanionName').textContent=profile.fa||profile.en||'قهرمان';
    panel.querySelector('.legend-companion-portrait').className='legend-companion-portrait portrait-'+profile.id;
    panel.hidden=false;
    loadPortraitSheet().then(()=>{if(active)panel.classList.add('portrait-ready');});
    showComment(profile,'start');
    const history=$('moveHistory');
    if(observer)observer.disconnect();
    lastHistory=history?.textContent||'';
    if(history){
      observer=new MutationObserver(()=>{
        const next=history.textContent||'';
        if(next===lastHistory)return;
        lastHistory=next;
        if(pendingOpponentReaction){pendingOpponentReaction=false;showComment(profile,'opponent');return;}
        showComment(profile,'player');
      });
      observer.observe(history,{childList:true,subtree:true,characterData:true});
    }
  }
  function clearCompanion(){
    active=null;pendingOpponentReaction=false;
    if(observer){observer.disconnect();observer=null;}
    $('legendCompanion')?.remove();
    localStorage.removeItem('royal.legend.profile');
  }
  function setProfile(profile){active={id:String(profile.id),fa:String(profile.fa||'قهرمان'),level:Number(profile.level)||100};}
  const originalStart=window.RoyalChessStartLegend;
  if(typeof originalStart==='function'){
    window.RoyalChessStartLegend=async profile=>{
      setProfile(profile);
      await loadImitationModel();
      await originalStart(profile);
      mountCompanion(profile);
    };
  }
  const originalBack=window.RoyalChessHandleBack;
  if(typeof originalBack==='function'){
    window.RoyalChessHandleBack=()=>{
      const wasInArena=document.body.classList.contains('arena-active');
      const result=originalBack();
      if(wasInArena&&!document.body.classList.contains('arena-active'))clearCompanion();
      return result;
    };
  }
  window.addEventListener('popstate',()=>{if(!document.body.classList.contains('arena-active')&&active)clearCompanion();});
  loadPortraitSheet();
  window.RoyalChessLegendPersonality={setProfile,clear:clearCompanion};
})();

window.RoyalChessLegendPersonalityStatus=()=>({active:active?.id||null,imitationModelLoaded:!!imitationModel,trainedProfiles:Object.keys(imitationModel?.profiles||{})});
