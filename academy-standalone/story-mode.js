(()=>{'use strict';
const KEY='royal.story.arman.v1';
const chapters=[
{title:'ریشه‌های یک انتخاب',subtitle:'خانه‌ای ثروتمند، آکادمی‌ای سخت‌گیر و پسری که به افق‌های دور فکر می‌کند.',stages:[
['درهای آکادمی','آرمان از کودکی در آکادمی معتبر شطرنج آموزش می‌بیند. امروز نخستین آزمون جدی اوست.','نخستین نقشه','در این موقعیت، بهترین ادامه را پیدا کن.','آرمان: «پیش از آن‌که حرکت کنی، ببین هر مهره چه نقشی در نقشه دارد.»','0T4Bw'],
['میزهای بلند','در یک مهمانی خانوادگی، آرمان با مهمانی از طبقه‌ای دیگر هم‌صحبت می‌شود؛ احترام برای او از عنوان و ثروت مهم‌تر است.','دیدن همهٔ صفحه','تهدیدها را بسنج و خط درست را انتخاب کن.','آرمان: «روی صفحه، ارزش آدم‌ها را با جایگاه خانوادگی‌شان نمی‌سنجیم.»','04Vzh'],
['رقیب تازه','در آکادمی با شاگردی روبه‌رو می‌شود که سبک بازی‌اش کاملاً متفاوت است.','شناخت حریف','بهترین پاسخ را در برابر تهدید حریف پیدا کن.','آرمان: «رقیب متفاوت، فرصت تازه‌ای برای یادگرفتن است.»','00Pc8'],
['بیرون از حصار','آرمان در یک دیدار دوستانه، کنار شاگردی می‌نشیند که هزینهٔ آموزش خصوصی ندارد و بی‌منت با او تمرین می‌کند.','ساختن برتری','حرکتی را انتخاب کن که چند امکان را هم‌زمان حفظ کند.','آرمان: «دانش وقتی ارزش دارد که در را به روی دیگران نبندد.»','03DTp'],
['دعوت به سفر','پیشنهاد یک سفر ماجراجویانه، نگاه آرمان را از زندگی ازپیش‌تعیین‌شده دور می‌کند.','تصمیم در لحظه','در این موقعیت، نقشهٔ فعال را پیدا کن.','آرمان: «گاهی باید از جای امن بیرون آمد تا صفحه را بهتر دید.»','001wr'] ]},
{title:'رها کردن میراث',subtitle:'خانواده آینده‌ای آماده برایش چیده‌اند؛ اما آرمان می‌خواهد آینده‌اش را خودش بسازد.',stages:[
['اتاق مدیریت','خانواده از او می‌خواهد مدیریت دارایی‌ها را به‌عهده بگیرد.','حفظ تمرکز','در برابر فشار حریف، بهترین ادامه را محاسبه کن.','آرمان: «تصمیم بزرگ را نمی‌شود با ترس از واکنش دیگران گرفت.»','00BJm'],
['دو راهی','او میان امنیت مالی و علاقهٔ واقعی‌اش مکث می‌کند.','انتخاب مسیر','حرکت دقیق را پیدا کن؛ ظاهر فریبنده کافی نیست.','آرمان: «حرکت درست همیشه آسان‌ترین حرکت نیست.»','005nD'],
['خداحافظی','آرمان از مدیریت ثروت خانوادگی کناره می‌گیرد و راه خودش را انتخاب می‌کند.','هزینهٔ انتخاب','خط را تا پایان ببین و پیامد هر تبادل را بسنج.','آرمان: «آزادی انتخاب، مسئولیت انتخاب را هم با خودش می‌آورد.»','00isY'],
['روزهای ساده','زندگی تازه با درآمد معمولی و مسئولیت‌های روزمره آغاز می‌شود.','ساختن از کمترین‌ها','با منابع محدود، بهترین طرح را پیدا کن.','آرمان: «محدودیت، فکر را تعطیل نمی‌کند؛ دقیق‌ترش می‌کند.»','00NHK'],
['کارمند تازه','آرمان در یک شرکت ساده، به‌عنوان کارمند مشغول می‌شود و با همه محترمانه رفتار می‌کند.','جایگاه مهره‌ها','بهترین حرکت را با توجه به هماهنگی مهره‌ها انتخاب کن.','آرمان: «عنوان شغلی چیزی از ارزش اندیشهٔ آدم کم نمی‌کند.»','003jb'] ]},
{title:'تورنمنت اداره',subtitle:'یک صفحهٔ شطرنج در محل کار؛ ایده‌ای کوچک که همه را دور یک میز جمع می‌کند.',stages:[
['یک صفحه در استراحت','آرمان صفحهٔ شطرنجش را به محل کار می‌آورد و چند همکار کنجکاو می‌شوند.','دعوت به بازی','از میان گزینه‌ها، حرکت برتر را پیدا کن.','آرمان: «برای شروع، فقط یک صفحه و کمی کنجکاوی کافی است.»','04zUd'],
['همکاران مشتاق','چند نفر از بخش‌های مختلف برای بازی اعلام آمادگی می‌کنند.','هماهنگی گروه','حرکتی پیدا کن که تهدیدهای هم‌زمان بسازد.','آرمان: «وقتی آدم‌ها کنار هم بازی می‌کنند، فاصله‌ها کمتر می‌شود.»','003S3'],
['پیشنهاد تورنمنت','آرمان پیشنهاد برگزاری یک تورنمنت دوستانهٔ داخلی را مطرح می‌کند.','طرح مسابقه','بهترین طرح را با محاسبهٔ پاسخ حریف انتخاب کن.','آرمان: «یک رقابت سالم می‌تواند شور تازه‌ای به محیط کار بدهد.»','03M6W'],
['مدیر پشت میز','مدیر ابتدا مردد است؛ آرمان او را به شرکت در تورنمنت دعوت می‌کند.','رویارویی محترمانه','در موقعیت حساس، پاسخ دقیق را پیدا کن.','آرمان: «دعوت‌کردن مهم‌تر از اصرارکردن است؛ بگذار بازی قانع کند.»','00GiQ'],
['نمایندهٔ شرکت','پس از چند دور رقابت، آرمان به‌عنوان نمایندهٔ شرکت انتخاب می‌شود.','آمادگی نهایی','خط را تا پایان دنبال کن؛ عجله نکن.','آرمان: «حالا دیگر فقط برای خودم بازی نمی‌کنم؛ همکارانم هم کنار صفحه‌اند.»','01HQ8'] ]},
{title:'افتخار مشترک',subtitle:'از رقابت رسمی تا لحظه‌ای که یک شرکت ساده به قهرمانی نماینده‌اش افتخار می‌کند.',stages:[
['ورود به مسابقات','آرمان وارد تورنمنت رسمی می‌شود؛ حریفان جدی‌تر و فضای رقابت سنگین‌تر است.','آغاز رقابت رسمی','بهترین ادامه را در برابر دفاع حریف پیدا کن.','آرمان: «به نام حریف نگاه نکن؛ به موقعیتی نگاه کن که ساخته است.»','0CNk0'],
['حریف باتجربه','در برابر بازیکنی باتجربه قرار می‌گیرد و باید صبور بماند.','محاسبهٔ دقیق','پاسخ‌های اجباری را تا پایان محاسبه کن.','آرمان: «تجربهٔ حریف دلیل تسلیم نیست؛ دلیلی برای دقت بیشتر است.»','0DuJ3'],
['نیمه‌نهایی','آرمان با تمرکز و احترام به حریف، به مرحلهٔ نیمه‌نهایی می‌رسد.','عبور از فشار','در موقعیت پیچیده، راه درست را پیدا کن.','آرمان: «فشار مسابقه را به نظم فکر تبدیل کن.»','02cv1'],
['بازی پایانی','مسابقهٔ نهایی آغاز می‌شود؛ او به یاد همکارانی است که تشویقش کرده‌اند.','آخرین محاسبه','خط اصلی را بدون حدس تا پایان دنبال کن.','آرمان: «این صفحه را با همان آرامشی بخوان که روز اول خواندی.»','001kG'],
['قهرمانی برای همه','آرمان قهرمان می‌شود و جام را به شرکتش می‌برد؛ جایی که همه، از مدیر تا کارمند، در شادی شریک‌اند.','حرکت قهرمان','آخرین چالش این فصل را با دقت حل کن.','آرمان: «این قهرمانی فقط مال من نیست؛ مال همهٔ کسانی است که به یک فرصت برابر باور داشتند.»','047t6'] ]}
];
let activeStageId=null;
const all=[];chapters.forEach((c,ci)=>c.stages.forEach((s,si)=>all.push({id:ci*5+si+1,chapter:ci+1,chapterTitle:c.title,title:s[0],story:s[1],missionTitle:s[2],mission:s[3],coachLine:s[4],puzzleId:s[5]})));
function read(){try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return{completed:Array.isArray(v.completed)?v.completed:[]}}catch{return{completed:[]}}}
function write(v){try{localStorage.setItem(KEY,JSON.stringify(v))}catch{}}
function unlocked(id,state){return id===1||state.completed.includes(id-1)}
function renderArmanStoryMap(){
 document.getElementById('homeView').hidden=true;document.getElementById('lessonView').hidden=true;document.getElementById('legendView').hidden=true;document.getElementById('armanStoryView').hidden=false;
 const state=read(),done=state.completed.length;document.getElementById('armanStoryProgress').textContent=done+' از ۲۰ مرحله';
 document.getElementById('armanChapterList').innerHTML=chapters.map((c,ci)=>{const items=all.filter(x=>x.chapter===ci+1),chapterDone=items.filter(x=>state.completed.includes(x.id)).length;return '<section class="arman-chapter"><header class="arman-chapter-head"><div><small>CHAPTER 0'+(ci+1)+'</small><h3>'+c.title+'</h3></div><b>'+chapterDone+' / ۵</b></header><p class="arman-chapter-story">'+c.subtitle+'</p><div class="arman-stages">'+items.map(s=>{const isDone=state.completed.includes(s.id),open=unlocked(s.id,state);const face=['calm','smiling','focused','thinking','surprised','reflective'][(s.id-1)%6];return '<article class="arman-stage '+(isDone?'is-done':open?'':'is-locked')+'"><img class="arman-stage-face" src="./assets/mentors/arman/'+face+'.jpg" alt="آرمان، حالت '+face+'"><div class="arman-stage-copy"><b>مرحلهٔ '+s.id.toLocaleString('fa-IR')+'</b><strong>'+s.title+'</strong><small>'+(isDone?'چالش تکمیل شد':open?'آمادهٔ شروع':'پس از مرحلهٔ قبل')+'</small></div><button type="button" data-arman-stage="'+s.id+'" '+(!open?'disabled':'')+'>'+(isDone?'تمرین دوباره':open?'شروع مرحله':'قفل‌شده')+'</button></article>'}).join('')+'</div></section>'}).join('');
 document.querySelectorAll('[data-arman-stage]').forEach(b=>b.addEventListener('click',()=>{const stage=all.find(x=>x.id===Number(b.dataset.armanStage));if(stage&&window.ROYAL_ACADEMY_STORY_API){activeStageId=stage.id;showMentorScene(stage,'intro')}}));
}
document.getElementById('openArmanStory').addEventListener('click',renderArmanStoryMap);
document.getElementById('storyBackHome').addEventListener('click',()=>{document.getElementById('armanStoryView').hidden=true;document.getElementById('homeView').hidden=false});
window.renderArmanStoryMap=renderArmanStoryMap;
const mentorScenes={
 1:{mentor:'strategist',name:'آرمان',intro:'به آکادمی خوش آمدی. این نخستین آزمون جدی من است؛ اما می‌خواهم از همین ابتدا یک چیز را بدانی: قرار نیست فقط حرکت درست را پیدا کنیم، قرار است دلیلش را بفهمیم.',outro:'اولین قدم را برداشتی. هر مسیر بزرگی از یک تصمیم کوچک شروع می‌شود.'},
 5:{mentor:'endgame',name:'رادمان',intro:'آرمان همیشه پیش از انتخاب مسیر، به پیامدهای آن فکر می‌کند. در شطرنج هم همین است: فقط حرکت بعدی را نبین؛ به پایانی فکر کن که می‌سازی.',outro:'انتخاب، زمانی معنا پیدا می‌کند که مسئولیت پیامدش را هم بپذیری.'},
 7:{mentor:'tactician',name:'آذر',intro:'من آذرم. آرمان از تصمیم‌های بزرگ حرف می‌زند؛ من می‌خواهم مطمئن شوم پشت هر تصمیم، محاسبه‌ای دقیق ایستاده. این بار هیچ شاخه‌ای را نیمه‌کاره رها نکن.',outro:'جسارت خوب است؛ جسارتی که محاسبه پشت آن نباشد، فقط شتاب است.'},
 10:{mentor:'endgame',name:'رادمان',intro:'زندگی تازه همیشه باشکوه آغاز نمی‌شود. گاهی از یک میز ساده و یک روز کاری معمولی شروع می‌شود. ببین با همین امکانات چه می‌توان ساخت.',outro:'ارزش آدم‌ها را عنوان و دارایی تعیین نمی‌کند؛ کیفیت انتخاب‌هایشان تعیین می‌کند.'},
 15:{mentor:'tactician',name:'آذر',intro:'این تورنمنت فقط یک سرگرمی نیست. آرمان می‌خواهد آدم‌هایی را کنار هم بنشاند که شاید بیرون از این صفحه هیچ‌وقت هم‌صحبت نمی‌شدند. حالا ببین چطور باید بازی را پیش ببری.',outro:'رقابت وقتی زیباست که احترام به حریف، حتی بعد از آخرین حرکت باقی بماند.'},
 20:{mentor:'strategist',name:'آرمان',intro:'به آخرین مرحله رسیده‌ایم. من این مسیر را برای جام شروع نکردم؛ برای این شروع کردم که انتخاب کنم چه کسی باشم. حالا آخرین بازی را با همین باور انجام بده.',outro:'جام را به محل کارم می‌برم؛ به جایی که همکارانم به من فرصت دادند. این پیروزی، فقط نام یک نفر را روی جام نمی‌نویسد.'}
};
function showMentorScene(stage,phase){
 const scene=mentorScenes[stage.id]||{mentor:'strategist',name:'آرمان',intro:stage.coachLine,outro:'این گام را هم پشت سر گذاشتی. مسیر با انتخاب بعدی ادامه پیدا می‌کند.'};
 const text=phase==='intro'?scene.intro:scene.outro;
 let layer=document.getElementById('mentorStoryScene');
 if(!layer){layer=document.createElement('div');layer.id='mentorStoryScene';layer.className='mentor-story-scene';layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');document.body.appendChild(layer)}
 const file={strategist:'arman',tactician:'azar',endgame:'radman'}[scene.mentor]||'arman';
 layer.innerHTML='<div class="mentor-scene-card"><div class="mentor-scene-kicker">ROYAL CHESS · گفت‌وگوی داستانی</div><div class="mentor-scene-body"><img class="mentor-scene-face" src="./assets/mentors/scenes/'+file+'-dialogue.jpg" alt="چهرهٔ '+scene.name+'"><div class="mentor-scene-copy"><small>'+scene.name+' · '+(phase==='intro'?'پیش از آغاز مرحله':'پس از پایان مرحله')+'</small><p>'+text+'</p></div></div><button type="button" class="mentor-scene-continue">'+(phase==='intro'?'ورود به صحنه و شروع بازی':'بازگشت به مسیر داستان')+' ←</button></div>';
 layer.hidden=false;
 layer.querySelector('button').addEventListener('click',()=>{
  layer.hidden=true;
  if(phase==='intro')window.ROYAL_ACADEMY_STORY_API.startStage(stage);
  else renderArmanStoryMap();
 });
}
window.ROYAL_ACADEMY_STORY_COMPLETE=()=>{
 if(activeStageId===null)return;
 const stage=all.find(x=>x.id===activeStageId),state=read();
 if(!state.completed.includes(activeStageId)){state.completed.push(activeStageId);state.completed.sort((a,b)=>a-b);write(state)}
 activeStageId=null;
 if(stage)showMentorScene(stage,'outro');
};
})();