/* ROYAL CHESS — Arena of Legends */
(() => {
'use strict';
const $=id=>document.getElementById(id),hall=$('championsHall'),grid=$('championsGrid'),detail=$('championDetail');
if(!hall||!grid||!detail)return;
const champions=[
{id:'fischer',fa:'بابی فیشر',en:'Bobby Fischer',years:'۱۹۴۳–۲۰۰۸',country:'ایالات متحده',title:'قهرمان جهان ۱۹۷۲–۱۹۷۵',style:'دقت محاسباتی و بازی فعال',level:94,mark:'♘',tone:'ivory',bio:'قهرمانی که با تمرکز، آمادگی و محاسبهٔ دقیق، مسیر شطرنج جهان را تغییر داد.',challenge:'در یک موقعیت پیچیده، بهترین ادامه را با دقت پیدا کن.'},
{id:'kasparov',fa:'گری کاسپاروف',en:'Garry Kasparov',years:'۱۹۶۳–',country:'روسیه',title:'قهرمان جهان ۱۹۸۵–۲۰۰۰',style:'تهاجم، ابتکار عمل و فشار',level:98,mark:'♜',tone:'ruby',bio:'یکی از برجسته‌ترین چهره‌های تاریخ شطرنج؛ مشهور به آمادگی عمیق و بازی پرانرژی.',challenge:'زیر فشار حمله، ابتکار عمل را از دست نده.'},
{id:'tal',fa:'میخائیل تال',en:'Mikhail Tal',years:'۱۹۳۶–۱۹۹۲',country:'لتونی',title:'قهرمان جهان ۱۹۶۰–۱۹۶۱',style:'تاکتیک و قربانی‌های خلاقانه',level:92,mark:'♗',tone:'violet',bio:'جادوگر ریگا؛ استاد ساختن موقعیت‌های پیچیده و حمله‌هایی که حریف را وادار به تصمیم‌های دشوار می‌کرد.',challenge:'ترکیب‌های تاکتیکی و دفاع دقیق را هم‌زمان پیدا کن.'},
{id:'karpov',fa:'آناتولی کارپف',en:'Anatoly Karpov',years:'۱۹۵۱–',country:'روسیه',title:'قهرمان جهان ۱۹۷۵–۱۹۸۵',style:'فشار تدریجی و تسلط موقعیتی',level:95,mark:'♕',tone:'blue',bio:'استاد محدود کردن امکانات حریف؛ برتری‌های کوچک را با صبر و دقت به نتیجه تبدیل می‌کرد.',challenge:'در موقعیتی آرام، ضعف‌های کوچک حریف را پیدا کن.'},
{id:'capablanca',fa:'خوزه رائول کاپابلانکا',en:'José Raúl Capablanca',years:'۱۸۸۸–۱۹۴۲',country:'کوبا',title:'قهرمان جهان ۱۹۲۱–۱۹۲۷',style:'سادگی، هماهنگی و آخر‌بازی',level:90,mark:'♔',tone:'gold',bio:'قهرمان کوبایی که به سادگی و شفافیت بازی شهرت داشت؛ در آخر‌بازی‌ها مهارتی استثنایی نشان می‌داد.',challenge:'با ساده‌سازی درست، برتری کوچک را حفظ کن.'},
{id:'alekhine',fa:'الکساندر آلخین',en:'Alexander Alekhine',years:'۱۸۹۲–۱۹۴۶',country:'روسیه / فرانسه',title:'قهرمان جهان ۱۹۲۷–۱۹۳۵ و ۱۹۳۷–۱۹۴۶',style:'ترکیب‌های چندمرحله‌ای',level:96,mark:'♞',tone:'crimson',bio:'شطرنج‌بازی خلاق با قدرت محاسبهٔ عمیق و ترکیب‌هایی که از هماهنگی چند مهره شکل می‌گرفتند.',challenge:'تهدیدهای پنهان و ادامه‌های چندحرکتی را محاسبه کن.'},
{id:'anand',fa:'ویشواناتان آناند',en:'Viswanathan Anand',years:'۱۹۶۹–',country:'هند',title:'قهرمان جهان ۲۰۰۷–۲۰۱۳',style:'سرعت، انعطاف و آمادگی',level:97,mark:'♖',tone:'teal',bio:'قهرمان هندی با محاسبهٔ سریع، انعطاف‌پذیری و توانایی سازگاری با انواع موقعیت‌ها.',challenge:'در زمان محدود، میان چند ادامهٔ خوب بهترین را انتخاب کن.'},
{id:'carlsen',fa:'مگنوس کارلسن',en:'Magnus Carlsen',years:'۱۹۹۰–',country:'نروژ',title:'قهرمان جهان ۲۰۱۳–۲۰۲۳',style:'فشار مداوم و آخر‌بازی',level:100,mark:'♚',tone:'ice',bio:'قهرمانی مدرن که حتی در موقعیت‌های ظاهراً مساوی، فرصت‌های کوچک را پیدا می‌کند و حریف را تحت فشار نگه می‌دارد.',challenge:'در یک آخر‌بازی طولانی، بدون عجله از کوچک‌ترین برتری استفاده کن.'},
{id:'polgar',fa:'یودیت پولگار',en:'Judit Polgár',years:'۱۹۷۶–',country:'مجارستان',title:'استاد بزرگ؛ از برجسته‌ترین شطرنج‌بازان تاریخ',style:'جسارت، ابتکار و حمله',level:94,mark:'♙',tone:'rose',bio:'یکی از نیرومندترین شطرنج‌بازان تاریخ؛ با بازی جسورانه و نتایج درخشان برابر قهرمانان جهان شناخته می‌شود.',challenge:'با حفظ تعادل، حمله‌ای فعال و دقیق طراحی کن.'}
];
const robot={id:'angry-robot',fa:'ربات خشمگین',en:'THE ANGRY ROBOT',years:'هوش مصنوعی ROYAL CHESS',country:'حریف نهایی',title:'چالش دهم · قدرت کامل',style:'قدرت محاسباتی حداکثری',level:100,mark:'♟',tone:'robot',bio:'حریفی بی‌وقفه و بی‌خستگی؛ آخرین ایستگاه میدان قهرمانان. این جایگاه نمایندهٔ هوش مصنوعی خود بازی است.',challenge:'در برابر قوی‌ترین سطح هوش مصنوعی بازی کن.'};
let selected=champions[0];
const safe=v=>String(v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function card(p,i,isRobot=false){
const n=isRobot?'X':String(i+1).padStart(2,'0');
return '<button type="button" class="legend-champion-card '+(isRobot?'legend-robot-card':'')+' tone-'+p.tone+'" data-champion="'+p.id+'" aria-pressed="'+(p.id===selected.id)+'"><span class="legend-card-number">'+n+'</span><span class="legend-portrait portrait-'+p.id+'" aria-hidden="true"><i>'+p.mark+'</i></span><span class="legend-card-name">'+safe(p.fa)+'</span><span class="legend-card-en">'+safe(p.en)+'</span><span class="legend-card-style">'+safe(p.style)+'</span></button>';
}
function renderGrid(){
grid.innerHTML=[...champions.map((p,i)=>card(p,i)),card(robot,9,true)].join('');
grid.querySelectorAll('[data-champion]').forEach(b=>b.addEventListener('click',()=>{
selected=b.dataset.champion===robot.id?robot:champions.find(p=>p.id===b.dataset.champion)||champions[0];
renderGrid();renderDetail();
}));
}
function showLegendDialog(title,body,actions=[]){
 let modal=$('legendInfoDialog');
 if(!modal){modal=document.createElement('div');modal.id='legendInfoDialog';modal.className='legend-info-overlay';modal.innerHTML='<section class="legend-info-panel" role="dialog" aria-modal="true" aria-labelledby="legendInfoTitle"><button type="button" class="legend-info-close" aria-label="بستن">×</button><h2 id="legendInfoTitle"></h2><div class="legend-info-body"></div><div class="legend-info-actions"></div></section>';document.body.appendChild(modal);
 modal.addEventListener('click',e=>{if(e.target===modal)modal.hidden=true;});
 modal.querySelector('.legend-info-close').addEventListener('click',()=>modal.hidden=true);
 }
 modal.querySelector('#legendInfoTitle').textContent=title;
 modal.querySelector('.legend-info-body').textContent=body;
 const area=modal.querySelector('.legend-info-actions');area.replaceChildren();
 actions.forEach(a=>{const b=document.createElement('button');b.type='button';b.textContent=a.label;b.addEventListener('click',()=>{modal.hidden=true;a.run();});area.appendChild(b);});
 modal.hidden=false;modal.querySelector('.legend-info-close').focus();
}
async function launchSelected(challengeMode){
 const profile={...selected,challengeMode:!!challengeMode};
 if(typeof window.RoyalChessStartLegend!=='function'){
   showLegendDialog('مسابقه آماده نیست','اتصال شروع مسابقهٔ تالار مشاهیر در نسخهٔ فعلی بازی فعال نشده است. انتخاب قهرمان و اطلاعات او همچنان در دسترس است.');
   return;
 }
 const buttons=[...detail.querySelectorAll('.legend-start-btn,.legend-challenge-btn')];
 buttons.forEach(button=>{button.disabled=true;button.setAttribute('aria-busy','true');});
 try{
   await window.RoyalChessStartLegend(profile);
   if(!document.body.classList.contains('arena-active')){
     throw new Error('Arena did not become active after the launch request.');
   }
   closeHall();
 }catch(error){
   showLegendDialog('شروع مسابقه ناموفق بود','بازی باز نشد. تالار و انتخاب استاد را حفظ کردم؛ می‌توانی دوباره تلاش کنی.');
 }finally{
   buttons.forEach(button=>{button.disabled=false;button.removeAttribute('aria-busy');});
 }
}
function renderDetail(){
 const isRobot=selected.id===robot.id;
 const flag=({fischer:'🇺🇸',kasparov:'🇷🇺',tal:'🇱🇻',karpov:'🇷🇺',capablanca:'🇨🇺',alekhine:'🇫🇷',anand:'🇮🇳',carlsen:'🇳🇴',polgar:'🇭🇺'})[selected.id]||'♟';
 detail.innerHTML='<div class="legend-detail-panel"><div class="legend-detail-portrait portrait-'+selected.id+'"><small>'+(isRobot?'FINAL OPPONENT':'WORLD CHESS LEGEND')+'</small></div><div class="legend-detail-copy"><div class="legend-detail-kicker">'+safe(selected.en)+'</div><h2>'+safe(selected.fa)+' <span class="legend-detail-flag">'+flag+'</span></h2><p class="legend-detail-title">'+safe(selected.title)+'</p><div class="legend-detail-facts"><span>'+safe(selected.years)+'</span><span>'+safe(selected.country)+'</span></div><p class="legend-detail-bio">'+safe(selected.bio)+'</p><div class="legend-detail-highlights"><div><b>🏆</b><span>قهرمان جهان</span></div><div><b>♞</b><span>'+safe(selected.style)+'</span></div><div><b>⭐</b><span>سطح پیشنهادی: '+selected.level+'/۱۰۰</span></div></div></div></div><div class="legend-detail-actions"><button type="button" class="legend-back-btn">بازگشت</button><button type="button" class="legend-bio-btn">زندگی‌نامه و افتخارات</button><button type="button" class="legend-start-btn">⚔ شروع مسابقه</button><button type="button" class="legend-challenge-btn">چالش اختصاصی</button></div>';
 detail.querySelector('.legend-back-btn').addEventListener('click',backToIntro);
 detail.querySelector('.legend-bio-btn').addEventListener('click',()=>showLegendDialog(selected.fa+' · زندگی‌نامه و افتخارات',selected.bio+'\\n\\n'+selected.title+'\\n'+selected.years+'\\n'+selected.country+'\\nسبک بازی: '+selected.style));
 detail.querySelector('.legend-start-btn').addEventListener('click',()=>launchSelected(false));
 detail.querySelector('.legend-challenge-btn').addEventListener('click',()=>showLegendDialog('چالش اختصاصی · '+selected.fa,selected.challenge+'\\n\\nقدرت پیشنهادی این حریف: '+selected.level+' از ۱۰۰', [{label:'شروع چالش',run:()=>launchSelected(true)},{label:'بازگشت',run:()=>{}}]));
}
function openHall(){
  window.RoyalChessNative?.setLandscape?.(true);
  const intro=$('championsIntro');intro.hidden=false;intro.setAttribute('aria-hidden','false');
  hall.hidden=true;hall.setAttribute('aria-hidden','true');document.body.classList.add('champions-active');
  renderIntro();$('enterChampionsHall')?.focus();
}
function renderIntro(){
  const left=$('introGrandmastersLeft'),right=$('introGrandmastersRight');if(!left||!right)return;
  const flags={fischer:'🇺🇸',kasparov:'🇷🇺',tal:'🇱🇻',karpov:'🇷🇺',capablanca:'🇨🇺',alekhine:'🇫🇷',anand:'🇮🇳',carlsen:'🇳🇴',polgar:'🇭🇺'};
  const tile=p=>'<button type="button" class="intro-legend" data-intro-champion="'+p.id+'" aria-label="انتخاب '+safe(p.fa)+'"><span class="intro-portrait portrait-'+p.id+'" role="img" aria-label="'+safe(p.fa)+'"></span><b>'+safe(p.fa)+'</b><small><span class="intro-flag">'+(flags[p.id]||'♟')+'</span> '+safe(p.country)+'</small></button>';
  left.innerHTML=champions.slice(0,5).map(tile).join('');
  right.innerHTML=champions.slice(5,9).map(tile).join('');
}
function enterHall(){
  const intro=$('championsIntro');intro.hidden=true;intro.setAttribute('aria-hidden','true');
  hall.hidden=false;hall.setAttribute('aria-hidden','false');renderGrid();renderDetail();grid.scrollLeft=0;
  $('championsHome')?.focus();
}
function closeHall(){
  window.RoyalChessNative?.setLandscape?.(false);
  const intro=$('championsIntro');intro.hidden=true;intro.setAttribute('aria-hidden','true');
  hall.hidden=true;hall.setAttribute('aria-hidden','true');document.body.classList.remove('champions-active');
  $('openChampionsHall')?.focus();
}
function backToIntro(){
  hall.hidden=true;hall.setAttribute('aria-hidden','true');
  const intro=$('championsIntro');intro.hidden=false;intro.setAttribute('aria-hidden','false');
  $('enterChampionsHall')?.focus();
}
window.RoyalChessCloseChampions=closeHall;
const previousBack=window.RoyalChessHandleBack;
window.RoyalChessHandleBack=()=>{const intro=$('championsIntro');if(!hall.hidden){backToIntro();return true;}if(intro&&!intro.hidden){closeHall();return true;}return previousBack?previousBack():false;};
$('openChampionsHall')?.addEventListener('click',openHall);
$('championsHome')?.addEventListener('click',closeHall);
$('championsSettings')?.addEventListener('click',()=>$('settingsOpen')?.click());
$('introSettingsOpen')?.addEventListener('click',()=>$('settingsOpen')?.click());
$('enterChampionsHall')?.addEventListener('click',enterHall);
$('championsIntro')?.addEventListener('click',e=>{const card=e.target.closest('[data-intro-champion]');if(!card)return;selected=card.dataset.introChampion===robot.id?robot:(champions.find(p=>p.id===card.dataset.introChampion)||champions[0]);enterHall();});
hall.addEventListener('click',e=>{if(e.target===hall)backToIntro();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const intro=$('championsIntro');if(!hall.hidden)backToIntro();else if(intro&&!intro.hidden)closeHall();}});
renderGrid();renderDetail();
})();