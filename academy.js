/* THE GARDEN OF IMMORTALS — offline 100-stage chess academy */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const questions=[
{q:'در آغاز بازی، کدام اصل معمولاً اولویت دارد؟',a:['توسعه مهره‌های سبک','حرکت‌دادن چندباره وزیر','بردن پیاده‌های کناری','تعویض فوری وزیر'],c:0,e:'اسب‌ها و فیل‌ها را فعال کنید و برای کنترل مرکز بجنگید.'},
{q:'چرا کنترل مرکز مهم است؟',a:['شاه را خودکار امن می‌کند','دامنه حرکت مهره‌ها را افزایش می‌دهد','بازی را مساوی می‌کند','وزیر را قوی‌تر می‌کند'],c:1,e:'مهره‌های مستقر در مرکز معمولاً به خانه‌های بیشتری دسترسی دارند.'},
{q:'قلعه‌رفتن چه دو فایده اصلی دارد؟',a:['حمله و ترفیع','امنیت شاه و فعال‌شدن رخ','گرفتن وزیر و پیاده','کیش و مات هم‌زمان'],c:1,e:'شاه را به منطقه امن‌تر می‌برید و رخ را به بازی نزدیک می‌کنید.'},
{q:'اسب در هر حرکت چگونه جابه‌جا می‌شود؟',a:['یک خانه مستقیم','دو خانه مستقیم','به شکل L','هر تعداد خانه مورب'],c:2,e:'اسب دو خانه در یک جهت و یک خانه عمود بر آن می‌رود و از مهره‌ها می‌پرد.'},
{q:'کدام مهره می‌تواند از روی مهره‌های دیگر بپرد؟',a:['فیل','رخ','وزیر','اسب'],c:3,e:'اسب تنها مهره‌ای است که از روی مهره‌ها عبور می‌کند.'},
{q:'وقتی شاه کیش است، کدام کار مجاز است؟',a:['نادیده‌گرفتن کیش','حرکتی که کیش را برطرف کند','حرکت‌دادن مهره‌ای بی‌ارتباط','قلعه‌رفتن از میان کیش'],c:1,e:'باید شاه را جابه‌جا کنید، مهره مهاجم را بگیرید یا مسیر حمله را ببندید.'},
{q:'کیش‌ومات یعنی چه؟',a:['شاه تهدید شده و راه نجات ندارد','وزیر گرفته شده','هر دو شاه در مرکزند','بازی تازه شروع شده'],c:0,e:'کیش‌ومات پایان بازی است؛ شاه در حمله است و هیچ پاسخ قانونی وجود ندارد.'},
{q:'ارزش تقریبی وزیر چند پیاده در ارزیابی آموزشی است؟',a:['۲','۳','۵','۹'],c:3,e:'ارزش تقریبی وزیر ۹، رخ ۵، فیل و اسب ۳ و پیاده ۱ در نظر گرفته می‌شود.'},
{q:'رخ روی چه مسیرهایی حرکت می‌کند؟',a:['قطری','افقی و عمودی','فقط یک خانه','به شکل L'],c:1,e:'رخ در امتداد سطر و ستون حرکت می‌کند.'},
{q:'فیل روی چه خانه‌هایی می‌ماند؟',a:['همیشه رنگ خانه آغازین خود','هر بار رنگ عوض می‌کند','فقط خانه‌های مرکزی','فقط خانه‌های کناری'],c:0,e:'فیل در تمام بازی روی همان رنگ خانه حرکت می‌کند.'},
{q:'پیاده معمولاً چگونه مهره می‌گیرد؟',a:['مستقیم روبه‌رو','یک خانه مورب رو به جلو','به عقب','به شکل L'],c:1,e:'حرکت عادی پیاده مستقیم است، اما گرفتن آن مورب انجام می‌شود.'},
{q:'ترفیع پیاده چه زمانی رخ می‌دهد؟',a:['پس از سه حرکت','وقتی به آخرین ردیف برسد','وقتی کیش بدهد','پس از قلعه'],c:1,e:'پیاده با رسیدن به ردیف آخر به وزیر، رخ، فیل یا اسب تبدیل می‌شود.'},
{q:'گرفتن آن‌پاسان چه زمانی ممکن است؟',a:['هر زمان پیاده کنار شاه باشد','بلافاصله پس از حرکت دوخانه‌ای پیاده حریف','فقط در آخر بازی','پس از قلعه'],c:1,e:'این گرفتن ویژه فقط در حرکت بلافاصله بعد از پیشروی دوخانه‌ای پیاده حریف ممکن است.'},
{q:'تساوی پات در چه وضعیتی است؟',a:['بازیکن نوبت‌دار کیش است','بازیکن نوبت‌دار حرکت قانونی ندارد و کیش نیست','هر دو وزیر روی صفحه‌اند','یک رخ باقی مانده'],c:1,e:'پات مساوی است: حرکت قانونی وجود ندارد اما شاه در کیش نیست.'},
{q:'چرا پیش از هر حرکت باید تهدید حریف را دید؟',a:['برای حفظ زمان','برای جلوگیری از آویزان‌گذاشتن مهره','برای تغییر رنگ صفحه','برای افزایش ارزش مهره'],c:1,e:'بررسی تهدیدها خطاهای یک‌حرکتی و از دست‌دادن مهره را کم می‌کند.'},
{q:'چنگال شطرنجی چیست؟',a:['حمله هم‌زمان یک مهره به دو یا چند هدف','تعویض دو رخ','حرکت غیرقانونی اسب','پات با دو پیاده'],c:0,e:'در چنگال، یک مهره چند هدف را هم‌زمان تهدید می‌کند.'},
{q:'آچمز مطلق یعنی چه؟',a:['مهره آزادانه حرکت می‌کند','حرکت مهره باعث قرارگرفتن شاه خودی در کیش می‌شود','شاه در گوشه است','وزیر محصور است'],c:1,e:'مهره آچمز مطلق نمی‌تواند از خط حمله‌ای کنار برود که شاه را در کیش می‌گذارد.'},
{q:'اصل مهم در آخر بازی شاه و پیاده چیست؟',a:['شاه باید فعال شود','شاه باید همیشه گوشه بماند','پیاده‌ها بی‌ارزش‌اند','وزیر را از صفحه خارج کنیم'],c:0,e:'در آخر بازی، شاه یک مهره فعال و تعیین‌کننده است؛ آن را به مرکز نزدیک کنید.'},
{q:'رخ‌ها معمولاً در چه نوع ستونی قدرت می‌گیرند؟',a:['ستون بسته','ستون باز یا نیمه‌باز','قطر کوتاه','خانه رنگ مخالف'],c:1,e:'ستون باز یا نیمه‌باز مسیر نفوذ رخ را فراهم می‌کند.'},
{q:'پیش از قربانی‌کردن مهره چه چیزی را باید محاسبه کرد؟',a:['فقط حرکت اول','پاسخ‌های اجباری و نتیجه ادامه','رنگ مهره‌ها','زمان شروع بازی'],c:1,e:'قربانی باید بر اساس ادامه‌های اجباری، جبران مادی یا موقعیتی سنجیده شود.'}
];
const stages=Array.from({length:100},(_,i)=>({n:i+1,chapter:Math.floor(i/10)+1,q:i%questions.length}));
const chapters=['دروازه‌های باغ','راهروهای مرکز','تالار توسعه','نگهبانان شاه','باغ تاکتیک‌ها','برج‌های رخ','آینه آخر‌بازی','کتابخانه محاسبه','آزمون استادان','باغ جاودانگان'];
let progress=JSON.parse(localStorage.getItem('royal.academy')||'{"unlocked":1,"done":[],"score":0}');
if(!Array.isArray(progress.done))progress={unlocked:1,done:[],score:0};
let active=1,answered=false;
function save(){localStorage.setItem('royal.academy',JSON.stringify(progress));}
function open(){ $('academyScreen').hidden=false;$('landingScreen').hidden=true;$('gameScreen').hidden=true;renderMap();window.scrollTo(0,0);}
function home(){ $('academyScreen').hidden=true;$('landingScreen').hidden=false;window.scrollTo(0,0);}
function renderMap(){
 $('academyProgress').textContent=progress.done.length+' از ۱۰۰ مرحله · امتیاز '+progress.score;
 $('academyGrid').innerHTML=stages.map(s=>'<button class="academy-stage '+(progress.done.includes(s.n)?'completed':s.n===progress.unlocked?'current':'locked')+'" data-stage="'+s.n+'" '+(s.n>progress.unlocked?'disabled':'')+'><small>مرحله</small><b>'+s.n+'</b><span>'+(progress.done.includes(s.n)?'✓':s.n>progress.unlocked?'قفل':'ورود')+'</span></button>').join('');
 $('academyGrid').querySelectorAll('[data-stage]').forEach(b=>b.addEventListener('click',()=>start(Number(b.dataset.stage))));
 $('academyMap').hidden=false;$('academyLesson').hidden=true;
}
function start(n){active=n;answered=false;const s=stages[n-1],q=questions[s.q];$('academyMap').hidden=true;$('academyLesson').hidden=false;$('academyChapter').textContent='فصل '+s.chapter+' · '+chapters[s.chapter-1];$('academyStageTitle').textContent='مرحله '+n+' از ۱۰۰';$('academyQuestion').textContent=q.q;$('academyFeedback').textContent='پاسخ درست را انتخاب کنید.';$('academyAnswers').innerHTML=q.a.map((v,i)=>'<button class="academy-answer" data-answer="'+i+'">'+v+'</button>').join('');$('academyAnswers').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>answer(Number(b.dataset.answer))));$('academyNext').hidden=true;}
function answer(choice){if(answered)return;answered=true;const q=questions[stages[active-1].q],buttons=[...$('academyAnswers').querySelectorAll('button')];buttons.forEach((b,i)=>{b.disabled=true;if(i===q.c)b.classList.add('correct');if(i===choice&&choice!==q.c)b.classList.add('wrong');});const ok=choice===q.c;if(ok){if(!progress.done.includes(active)){progress.done.push(active);progress.score+=10;}progress.unlocked=Math.max(progress.unlocked,Math.min(100,active+1));}else if(!progress.done.includes(active)){/* allow retry; no progress loss */}save();$('academyFeedback').textContent=(ok?'آفرین؛ پاسخ درست است. ':'این پاسخ درست نبود. ')+q.e;$('academyNext').textContent=active===100?'بازگشت به باغ':'مرحله بعد';$('academyNext').hidden=false;}
function next(){if(!answered)return;if(active<100&&progress.unlocked>active)start(active+1);else renderMap();}
$('openAcademy').addEventListener('click',open);$('academyHome').addEventListener('click',home);$('academyNext').addEventListener('click',next);$('academyMapBack').addEventListener('click',home);
})();