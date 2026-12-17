/* ROYAL CHESS — independent Hall of Fame */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const people = [
    {id:'fischer',fa:'بابی فیشر',en:'Bobby Fischer',years:'1943–2008',country:'🇺🇸 ایالات متحده',title:'قهرمان جهان ۱۹۷۲',photo:'https://upload.wikimedia.org/wikipedia/commons/0/06/Bobby_Fischer_1966_portrait.jpg',credit:'Wikimedia Commons · John Lent / Associated Press · PD-US scan',bio:'استعدادی استثنایی که با تمرکز، استقلال فکری و بازی دقیق، در سال ۱۹۷۲ قهرمان جهان شد. پیروزی او برابر بوریس اسپاسکی یکی از نقطه‌عطف‌های تاریخ شطرنج است.'},
    {id:'kasparov',fa:'گری کاسپاروف',en:'Garry Kasparov',years:'1963–',country:'🇷🇺 روسیه',title:'قهرمان جهان ۱۹۸۵–۲۰۰۰',photo:'https://www.press.org/sites/default/files/2020-09/garry1.jpg',credit:'National Press Club · portrait',bio:'یکی از مسلط‌ترین قهرمانان تاریخ؛ ترکیبی از آمادگی عمیق، محاسبهٔ پویا و ارادهٔ رقابتی. او سال‌ها در بالاترین سطح شطرنج جهان پیشتاز بود.'},
    {id:'tal',fa:'میخائیل تال',en:'Mikhail Tal',years:'1936–1992',country:'🇱🇻 لتونی / اتحاد شوروی',title:'قهرمان جهان ۱۹۶۰',photo:'https://upload.wikimedia.org/wikipedia/commons/4/4e/Mikhail_Tal_1962.jpg',credit:'Wikimedia Commons · Harry Pot / Anefo',bio:'جادوگر ریگا؛ استاد حمله، شهود و قربانی‌های خلاقانه. تال نشان داد که شطرنج می‌تواند هم محاسبه‌ای دقیق باشد و هم هنری سرشار از تخیل.'},
    {id:'capablanca',fa:'خوزه رائول کاپابلانکا',en:'José Raúl Capablanca',years:'1888–1942',country:'🇨🇺 کوبا',title:'قهرمان جهان ۱۹۲۱–۱۹۲۷',photo:'https://img.europapress.es/fotoweb/fotonoticia_20170428084538_1200.jpg',credit:'Europa Press · historical portrait',bio:'به خاطر سادگیِ فریبنده، درک بی‌نظیر آخر‌بازی و روانی حرکت‌ها شهرت داشت؛ بازی او برای نسل‌های بعدی الگویی از شفافیت و دقت شد.'},
    {id:'alekhine',fa:'الکساندر آلخین',en:'Alexander Alekhine',years:'1892–1946',country:'🇷🇺 روسیه / 🇫🇷 فرانسه',title:'قهرمان جهان ۱۹۲۷–۱۹۳۵ و ۱۹۳۷–۱۹۴۶',photo:'https://upload.wikimedia.org/wikipedia/commons/9/9f/Alexandre_Alekhine_01.jpg',credit:'Wikimedia Commons · Alexandre Alekhine 01',bio:'شطرنج‌بازی خلاق و تهاجمی که با ترکیب‌های پیچیده و آمادگی نظری گسترده، مرزهای بازی پویا را گسترش داد.'},
    {id:'botvinnik',fa:'میخائیل باتوینیک',en:'Mikhail Botvinnik',years:'1911–1995',country:'🇷🇺 اتحاد شوروی',title:'قهرمان جهان در سه دوره',photo:'https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Mikhail_Botvinnik_1962.jpg/1200px-Mikhail_Botvinnik_1962.jpg',credit:'Wikimedia Commons · Mikhail Botvinnik 1962',bio:'پیشگام رویکرد علمی به تمرین و تحلیل؛ میراث آموزشی او بر چند نسل از قهرمانان جهان اثر گذاشت.'},
    {id:'karpov',fa:'آناتولی کارپف',en:'Anatoly Karpov',years:'1951–',country:'🇷🇺 روسیه',title:'قهرمان جهان ۱۹۷۵–۱۹۸۵',photo:'https://upload.wikimedia.org/wikipedia/commons/9/91/Anatoly_Karpov_2018.jpg',credit:'Wikimedia Commons · Anatoly Karpov 2018',bio:'استاد محدودسازی و فشار تدریجی؛ با برتری‌های کوچک و دقت استراتژیک، حریف را آرام‌آرام از امکان‌های فعال محروم می‌کرد.'},
    {id:'anand',fa:'ویسواناتان آناند',en:'Viswanathan Anand',years:'1969–',country:'🇮🇳 هند',title:'قهرمان جهان ۲۰۰۰، ۲۰۰۷–۲۰۱۳',photo:'https://tamilchess.com/wp-content/uploads/2022/12/Vishy-anand.jpg',credit:'Tamil Nadu State Chess Association · portrait',bio:'قهرمانی سریع‌محاسبه و چندنسلی؛ از شطرنج کلاسیک تا عصر رایانه، در بالاترین سطح رقابت باقی ماند و الهام‌بخش شطرنج هند شد.'},
    {id:'carlsen',fa:'مگنوس کارلسن',en:'Magnus Carlsen',years:'1990–',country:'🇳🇴 نروژ',title:'قهرمان جهان ۲۰۱۳–۲۰۲۳',photo:'https://upload.wikimedia.org/wikipedia/commons/9/99/Magnus_Carlsen_%282012%29_cropped.jpg',credit:'Wikimedia Commons · Magnus Carlsen (2012)',bio:'استاد بازی در موقعیت‌های ظاهراً مساوی؛ با انعطاف، استقامت و مهارت آخر‌بازی، از کوچک‌ترین فرصت‌ها امتیاز می‌گیرد.'},
    {id:'polgar',fa:'جودیت پولگار',en:'Judit Polgár',years:'1976–',country:'🇭🇺 مجارستان',title:'قوی‌ترین شطرنج‌باز زن تاریخ',photo:'https://print-static.hvg.hu/20261018portre1-web-resources/image/10-074-01.jpg',credit:'HVG · portrait of Judit Polgár',bio:'پیشگام و رقیبی جسور که در رقابت با بزرگان جهان، کلیشه‌ها را شکست و افق تازه‌ای برای نسل‌های بعد گشود.'}
  ];
  const lang = () => localStorage.getItem('royal.language') === 'en';
  const label = (fa,en) => lang() ? en : fa;
  const initials = p => p.en.split(' ').map(x=>x[0]).join('').slice(0,2);
  function card(p, index) {
    const name=label(p.fa,p.en);
    const photo=p.photo ? '<img src="'+p.photo+'" alt="'+name+'" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove();this.parentNode.classList.add(\'portrait-fallback\')">' : '';
    return '<button class="hof-card" type="button" data-hof-person="'+p.id+'" aria-label="'+name+'"><span class="hof-portrait '+(p.photo?'':'portrait-fallback')+'">'+photo+'<i>'+initials(p)+'</i><em>'+String(index+1).padStart(2,'0')+'</em></span><b>'+name+'</b><small>'+p.title+'</small></button>';
  }
  function renderGrid(){
    $('hofGrid').innerHTML=people.map(card).join('');
    $('hofSideLeft').innerHTML=people.slice(0,5).map((p,i)=>card(p,i)).join('');
    $('hofSideRight').innerHTML=people.slice(5,10).map((p,i)=>card(p,i+5)).join('');
  }
  function showEntrance(){ $('hofEntrance').hidden=false; $('hofMuseum').hidden=true; $('hofDetail').hidden=true; }
  function showMuseum(){ $('hofEntrance').hidden=true; $('hofMuseum').hidden=false; $('hofDetail').hidden=true; }
  function showPerson(id){
    const p=people.find(x=>x.id===id); if(!p)return;
    $('hofDetailContent').innerHTML='<div class="hof-detail-photo '+(p.photo?'':'portrait-fallback')+'">'+(p.photo?'<img src="'+p.photo+'" alt="'+label(p.fa,p.en)+'" referrerpolicy="no-referrer">':'<span>'+initials(p)+'</span>')+'</div><div class="hof-detail-copy"><span class="hof-kicker">'+p.years+'</span><h2>'+label(p.fa,p.en)+'</h2><p class="hof-person-title">'+p.title+'</p><p>'+p.bio+'</p><div class="hof-person-country">'+p.country+'</div>'+(p.credit?'<small class="hof-photo-credit">'+p.credit+'</small>':'')+'</div>';
    $('hofEntrance').hidden=true; $('hofMuseum').hidden=true; $('hofDetail').hidden=false;
  }
  function open(){ renderGrid(); showEntrance(); $('hallOfFame').hidden=false; document.body.classList.add('hof-open'); }
  function close(){ $('hallOfFame').hidden=true; document.body.classList.remove('hof-open'); }
  document.addEventListener('DOMContentLoaded',()=>{
    $('hofEnter')?.addEventListener('click',showMuseum);
    $('hofBackEntrance')?.addEventListener('click',showEntrance);
    $('hofBackMuseum')?.addEventListener('click',showMuseum);
    $('hofClose')?.addEventListener('click',close);
    $('hallOfFame')?.addEventListener('click',e=>{if(e.target===$('hallOfFame'))close();});
    $('hallOfFame')?.addEventListener('click',e=>{const btn=e.target.closest('[data-hof-person]');if(btn)showPerson(btn.dataset.hofPerson);});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('hallOfFame')&&!$('hallOfFame').hidden)close();});
  });
  window.RoyalHallOfFame={open,close,people};
})();