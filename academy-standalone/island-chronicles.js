(()=>{'use strict';
const $=id=>document.getElementById(id);
const glyph={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
const storeKey='royal.legendary.islands.v1';
const islands=[
{id:'arman',name:'آرمان',title:'جزیرهٔ انتخاب',symbol:'♜',tone:'emerald',role:'از آکادمی اشرافی تا قهرمانی برای یک جمع',summary:'زندگی پسری که میراث آماده را کنار گذاشت، کارمند ساده شد و با ساختن فرصتی برابر، جام را به همکارانش بازگرداند.',stages:[
['درهای آکادمی','آرمان در نخستین آزمون جدی آکادمی شرکت می‌کند. رادمان از دور بازی را می‌بیند.','پیش از نخستین حرکت، باید خودت را از انتظار دیگران جدا کنی.'],
['میزهای بلند','در مهمانی خانواده با شاگردی آشنا می‌شود که ادامهٔ آموزش برایش دشوار است. آرمان پیشنهاد تمرین مشترک می‌دهد.','فرصت برابر از احترام آغاز می‌شود، نه از ترحم.'],
['رقیب تازه','حریفی با سبکی متفاوت الگوهای همیشگی آرمان را به‌هم می‌ریزد. او باید غرورش را کنار بگذارد.','به نقشهٔ قبلی وفادار نمان؛ به موقعیت وفادار بمان.'],
['بیرون از حصار','تمرین در کافه به آرمان یاد می‌دهد کمک‌کردن بدون شنیدن خواستهٔ دیگری کافی نیست.','گاهی بهترین حرکت، جا دادن به انتخاب دیگری است.'],
['دعوت به سفر','سفر شطرنجی او را از سالن آکادمی بیرون می‌برد و جهان تازه‌ای نشانش می‌دهد.','صفحه همان است؛ جهان پشت آن هر بار تازه می‌شود.'],
['اتاق مدیریت','خانواده از او می‌خواهند مدیریت دارایی‌ها را بپذیرد. او برای تصمیمی سنجیده زمان می‌خواهد.','امنیت را با خواستهٔ واقعی خودت اشتباه نگیر.'],
['دو راهی','آذر از او می‌پرسد آیا روزهای بی‌تشویق را هم به اندازهٔ روزهای پیروزی دوست دارد.','علاقه را با روزهای سختش هم بسنج.'],
['خداحافظی','آرمان محترمانه از مدیریت ثروت خانوادگی کناره می‌گیرد و مسیر مستقلش را انتخاب می‌کند.','انتخاب آزاد، مسئولیت پیامدها را هم دارد.'],
['روزهای ساده','خانهٔ کوچک، قبض‌ها و خستگی تمرین، زندگی مستقل را واقعی‌تر از خیال نشان می‌دهد.','استقامت یعنی پس از خستگی دوباره برگشتن.'],
['کارمند تازه','آرمان در شرکتی معمولی استخدام می‌شود و بدون تکیه به نام خانواده کارش را یاد می‌گیرد.','عنوان شغلی چیزی از ارزش اندیشه کم نمی‌کند.'],
['یک صفحه در استراحت','او صفحهٔ شطرنج را به محل کار می‌آورد و یونس نخستین همکار مشتاق می‌شود.','یک دعوت ساده می‌تواند آغاز یک جمع باشد.'],
['همکاران مشتاق','نیروهایی از بخش‌های مختلف کنار صفحه می‌نشینند و فاصله‌ها کمتر می‌شود.','رقابت سالم باید برای تازه‌کارها هم جا داشته باشد.'],
['پیشنهاد تورنمنت','آرمان تورنمنت داخلی پیشنهاد می‌دهد، اما برنامهٔ فشرده‌اش را با نظر همکاران اصلاح می‌کند.','برنامهٔ خوب، به زندگی واقعی آدم‌ها گوش می‌دهد.'],
['مدیر پشت میز','آرمان مدیر مردد را به یک بازی دوستانه دعوت می‌کند، نه به یک حمایت تشریفاتی.','اعتماد با دستور ساخته نمی‌شود.'],
['نمایندهٔ شرکت','پس از چند دور رقابت، همکاران آرمان را به‌عنوان نماینده انتخاب می‌کنند.','نماینده بودن یعنی شادی و فشار را تنها برای خودت ندانی.'],
['ورود به مسابقات','آرمان وارد تورنمنت رسمی می‌شود و باید اضطراب سالن تازه را مهار کند.','به نام حریف نگاه نکن؛ موقعیت را بخوان.'],
['حریف باتجربه','او مقابل بازیکنی باتجربه قرار می‌گیرد و از موضع دشوار دفاع می‌کند.','بازیکن قوی در موقعیت بد هم درست فکر می‌کند.'],
['نیمه‌نهایی','پیام همکاران فشار را بیشتر می‌کند؛ آرمان دوباره به خود بازی برمی‌گردد.','حمایت را حس کن، اما حرکت را خودت انتخاب کن.'],
['بازی پایانی','آرمان فرصتی را از دست می‌دهد و باید به‌جای ماندن در گذشته، موقعیت تازه را بازی کند.','فرصت ازدست‌رفته برنمی‌گردد؛ صفحهٔ فعلی هنوز پیش روی توست.'],
['قهرمانی برای همه','آرمان جام را به شرکت می‌برد. پدرش می‌آید و برای نخستین بار انتخاب پسرش را بهتر می‌فهمد.','این جام برای جمعی است که فرصت بازی را با هم ساختند.']
]},
{id:'azar',name:'آذر',title:'جزیرهٔ بازگشت',symbol:'⚔',tone:'burgundy',role:'از شطرنجِ جای عروسک تا قهرمانی',summary:'دختری که هدیه‌ای ناخواسته را به عشق زندگی‌اش تبدیل کرد؛ شکست خورد، دوباره برخاست و یاد گرفت پیروزی فقط جام نیست.',stages:[
['هدیه‌ای در جعبهٔ چوبی','آن روزها دلم عروسک می‌خواست. پدرم دست خالی به خانه برگشت؛ پول خرید عروسک را نداشت. چند روز بعد، با شرمندگی جعبه‌ای کوچک آورد: یک صفحهٔ شطرنج و چند مهرهٔ ساده. اول دلخور شدم؛ این هدیه چیزی نبود که آرزویش را داشتم.','بعضی هدیه‌ها معنایشان را همان روز اول نشان نمی‌دهند.'],
['اولین بازی با پدر','پدرم مهره‌ها را روی صفحه چید و گفت: «بیا فقط یک بازی امتحان کنیم.» هنوز دلم عروسک می‌خواست، اما کنجکاوی‌ام کم‌کم بر دلخوری‌ام غلبه کرد. پدر با حوصله حرکت اسب را نشانم داد و گذاشت خودم شاه را پیدا کنم.','قرار نیست از همان اول همه‌چیز را بلد باشی؛ فقط شروع کن.'],
['خانه‌ای پر از حرکت','هر روز بعد از مدرسه مهره‌ها را بیرون می‌آوردم. پدر خسته از کار برمی‌گشت، اما تا جایی که می‌توانست با من بازی می‌کرد. کم‌کم صدای مهره‌ها روی صفحه برایم از هر اسباب‌بازی دیگری آشناتر شد.','یک حرکت کوچک و درست، از ده حرکت عجولانه بهتر است.'],
['وقتی شطرنج همه‌چیز شد','عروسک قدیمی‌ام گوشهٔ اتاق ماند؛ صفحهٔ شطرنج اما همیشه وسط اتاق بود. برای مهره‌ها اسم می‌گذاشتم، بازی‌ها را در ذهنم ادامه می‌دادم و حتی موقع خواب، ترکیب‌های تازه تصور می‌کردم.','فکر می‌کنی یک ذره زیادی به این صفحه وابسته شدی؟ شاید هم تازه داری کشفش می‌کنی!'],
['اولین شکست','در یک بازی دوستانه با اطمینان حمله کردم و شاه خودم را بی‌دفاع گذاشتم. باختم و تا شب حتی دلم نمی‌خواست به مهره‌ها دست بزنم. پدرم به‌جای دلداریِ بی‌دلیل، بازی را کنارم دوباره چید.','اشتباهت را پیدا کن؛ لازم نیست از آن خجالت بکشی.'],
['دفترچهٔ حرکت‌ها','شروع کردم بازی‌هایم را در دفترچه‌ای کوچک نوشتن. کنار بعضی حرکت‌ها علامت سؤال می‌گذاشتم و کنار بعضی، برای خودم می‌نوشتم: «دفعهٔ بعد عجله نکن.»','دفترچه‌ات را پر از سؤال کن؛ جواب‌ها کم‌کم پیدا می‌شوند.'],
['مسابقهٔ مدرسه','برای نخستین بار در مسابقهٔ مدرسه شرکت کردم. دست‌هایم عرق کرده بود و صدای ساعت تمرکزم را به‌هم می‌زد، اما تا آخر پشت صفحه ماندم.','نفس عمیق؛ ساعت حریف تو نیست، فقط زمان را یادآوری می‌کند.'],
['یک برد کوچک، یک شادی بزرگ','نخستین مسابقه‌ام را بردم و با شوق به خانه برگشتم. پدرم همان جعبهٔ قدیمی را از کمد بیرون آورد. آن لحظه فهمیدم آن هدیهٔ ساده دیگر فقط چند مهره نیست؛ بخشی از زندگی من شده است.','از بردت خوشحال باش؛ فقط یادت بماند هنوز چیزهای زیادی برای یاد گرفتن هست.'],
['هزینهٔ رؤیا','برای شرکت در کلاسی بهتر، خانواده‌ام باید حساب‌وکتاب می‌کردند. فهمیدم علاقه داشتن کافی نیست؛ گاهی باید با امکانات کم، راهی تازه پیدا کنم.','وقتی راه آسان نیست، راه کوچک‌تر را پیدا کن؛ نه اینکه از مقصد دست بکشی.'],
['استاد سخت‌گیر','به کلاس مربی‌ای جدی رفتم. او بی‌دلیل از من تعریف نمی‌کرد و هر اشتباهم را دقیق نشان می‌داد. اول ناراحت می‌شدم، اما کم‌کم ارزش نقد درست را فهمیدم.','نقد خوب دشمن تو نیست؛ چراغی است که نقطهٔ کور را نشان می‌دهد.'],
['حریف تازه','در یک رقابت محلی با بازیکنی روبه‌رو شدم که آرام و دفاعی بازی می‌کرد. بارها حمله کردم، اما هیچ راهی باز نشد.','همه‌چیز را نمی‌شود با حمله حل کرد؛ گاهی باید صبر کنی.'],
['دور از خانه','برای نخستین بار به مسابقه‌ای بیرون از شهر رفتم. شب قبل دلتنگ پدر و خانه شدم و به همان صفحهٔ ساده فکر کردم؛ همان‌جایی که همه‌چیز برایم شروع شده بود.','خانه را با خودت آورده‌ای؛ حالا نوبت اعتماد به تمرین‌هاست.'],
['فشارِ نام‌ها','مقابل بازیکنی شناخته‌شده نشستم. اطرافیان مدام دربارهٔ رقیبم حرف می‌زدند و کم‌کم داشتم خودم را کوچک می‌دیدم.','اسم‌ها مهره حرکت نمی‌دهند؛ تو فقط صفحه را بخوان.'],
['نزدیکِ فینال','با چند برد پیاپی به مراحل پایانی رسیدم. هیجان‌زده شده بودم و گاهی پیش از کامل شدن محاسبه، دستم به مهره می‌رفت.','فکر نمی‌کنی یه ذره سریع حرکت کردی؟ صفحه عجله‌ای نداره!'],
['فینال سال نخست','به فینال رسیده بودم. یک تصمیم نادرست نتیجه را تغییر داد و بازی را باختم. نمی‌خواستم کسی شکست مرا کوچک جلوه بدهد یا با دلداری‌های بی‌فایده از کنارش بگذرد.','این مسابقه را در نقش آذر بازی کن. نتیجه را صفحه تعیین می‌کند، نه داستان.'],
['سکوت بعد از شکست','چند روز از سالن دور شدم. جعبهٔ قدیمی را باز کردم و به مهره‌هایی نگاه کردم که پدرم با شرمندگی خریده بود. این بار به‌جای دلخوری، تمام راهی را دیدم که با آن‌ها آمده بودم.','لازم نیست همین امروز برگردی؛ فقط نگذار شکست به‌جای تو تصمیم بگیرد.'],
['بازبینی با رادمان','رادمان کنارم نشست و بازی فینال را بدون سرزنش مرور کرد. کم‌کم دیدم اشتباه آخر، نتیجهٔ چند تصمیم عجولانه‌تر پیش از آن بوده است.','به‌جای پرسیدن «کجا باختم؟» بپرس «از کجا می‌توانستم بهتر فکر کنم؟»'],
['تمرین برای بازگشت','تمرینم را از نو ساختم: مسئله‌های کوتاه، بازی‌های آرام، استراحت کافی و ثبت اشتباه‌ها. این بار از خودم انتظار نداشتم بی‌نقص باشم.','پیشرفت همیشه پر سر و صدا نیست؛ گاهی فقط یک تصمیم بهتر است.'],
['فینال سال دوم','یک سال بعد دوباره به فینال رسیدم. این بار پشت صفحه ننشستم تا خاطرهٔ شکست را پاک کنم؛ آمده بودم با تمام چیزهایی که یاد گرفته بودم، بازی کنم.','به گذشته نگاه نکن؛ همین موقعیت را دقیق بازی کن.'],
['قهرمانی و جعبهٔ قدیمی','قهرمان شدم. وقتی به خانه برگشتم، جعبهٔ قدیمی را کنار جام گذاشتم. پدرم گفت کاش آن روز می‌توانست برایم عروسک هم بخرد. لبخند زدم و گفتم: «اگر آن شطرنج نبود، شاید هیچ‌کدام از این‌ها نبود.»','بعضی هدیه‌ها از چیزی که در جعبه‌شان است خیلی بزرگ‌ترند.']
]},
{id:'radman',name:'رادمان',title:'جزیرهٔ آخرین خانه',symbol:'♔',tone:'ivory',role:'کارگری که درهای آکادمی را به روی همه باز کرد',summary:'از کارگاه ساختمانی و یک ساعت تمرین روزانه تا ساختن آکادمی‌ای که هیچ‌کس را به‌خاطر لباس یا درآمدش پشت در نمی‌گذارد.',stages:[
["نخستین صفحه","من در خانواده‌ای معمولی بزرگ شدم. صفحهٔ شطرنجی کهنه‌ای به خانه‌مان رسید و خیلی زود فهمیدم روی همین صفحه می‌توانم جهان‌های تازه‌ای کشف کنم.","هر بازی با یک پرسش شروع می‌شود؛ امروز چه چیزی را می‌خواهی بفهمی؟"],
["استاد جوان","سال‌ها تمرین کردم تا به مربی‌گری رسیدم. آن روز فهمیدم دانستن جواب با بلد بودنِ راه آموزش فرق دارد.","به‌جای نشان دادن جواب، راه دیدنش را پیدا کن."],
["سال‌های مسابقه","در رقابت‌های جدی تجربه جمع کردم؛ بردها مغرورم نکردند و باخت‌ها کم‌کم صبورترم کردند.","برتری را فقط وقتی باور کن که بتوانی حفظش کنی."],
["موقعیت برتر","در یک بازی مهم موقعیت برنده‌ای داشتم. عجله کردم، محاسبه‌ام را نیمه‌کاره رها کردم و فرصت از دست رفت.","هیچ موقعیتی پیش از پایان بازی تمام نشده است."],
["دوری از صفحه","بعد از آن شکست از مسابقه فاصله گرفتم. به خودم می‌گفتم اگر بازی نکنم، دیگر اشتباه هم نمی‌کنم؛ اما این فقط ترس بود.","فرار از صفحه، اشتباه را درمان نمی‌کند."],
["بازگشت آرام","بازی قدیمی‌ام را نگه داشتم. یک شب دوباره صفحه را چیدم و برای نخستین بار به‌جای سرزنش، با دقت بررسی‌اش کردم.","بازی دشوار را دور نینداز؛ شاید مهم‌ترین آموزگارت باشد."],
["شاگردان تازه","وقتی آرمان و آذر شاگردم شدند، تصمیم گرفتم کمتر سخنرانی کنم و بیشتر سؤال بپرسم. هرکدام باید راه خودشان را پیدا می‌کردند.","استاد خوب به‌جای تصمیم گرفتن، دیدن را ممکن می‌کند."],
["راز ناگفته","روزی بازی قدیمی‌ام را به آن‌ها نشان دادم. از اشتباهم گفتم؛ دیگر نمی‌خواستم پشت عنوان استاد پنهان شوم.","تجربه یعنی بتوانی از زخمت حرف بزنی."],
["روزهای کارگاه","برای تأمین زندگی، مدتی در کارگاه ساختمانی کار کردم. دست‌هایم خسته می‌شد، اما فکر شطرنج از سرم بیرون نمی‌رفت.","خستگی را انکار نکن؛ برای رؤیاهایت راهی واقع‌بینانه بساز."],
["یک ساعت برای خودم","روزهایم فشرده بود. هشت ساعت خواب و استراحت را از برنامه‌ام حذف نمی‌کردم و هر روز فقط یک ساعت، با تمرکز، شطرنج می‌خواندم.","یک ساعت پیوسته بهتر از وعده‌ای است که هیچ‌وقت عملی نمی‌شود."],
["صفحه روی جعبه","در محل کار، روی جعبه‌ای محکم صفحهٔ کوچکی چیدم. چند همکار در زمان استراحت دورم جمع شدند و سؤال پرسیدند.","برای شروع یک جمع، همیشه سالن و امکانات بزرگ لازم نیست."],
["دعوت به مسابقه","برای شرکت در یک رقابت محلی ثبت‌نام کردم. وقتی رسیدم، نگاه‌ها پیش از بازی روی لباس کارم ماند.","ارزش بازیکن را از روی لباسش اندازه نمی‌گیرند؛ هرچند همه چنین چیزی را نمی‌فهمند."],
["پشت در مسابقه","به من گفتند ظرفیت تمام شده و سهمیه‌ها بسته است. می‌دانستم بعضی‌ها را پیش از دیدن بازی‌شان پذیرفته‌اند؛ من اما پشت در ماندم.","بی‌عدالتی را عادی نکن؛ اما نگذار تو را از ادامه بازدارد."],
["بازگشت به تمرین","آن شب ناراحت بودم، ولی تمرین را کنار نگذاشتم. یک ساعت مطالعه‌ام را نگه داشتم و بازی‌هایم را دقیق‌تر ثبت کردم.","پاسخ به در بسته، ساختن راهی بازتر است."],
["کلاس کوچک محله","در اتاقی ساده برای چند نوجوان کلاس رایگان گذاشتم. شرطم فقط علاقه و احترام به دیگران بود، نه لباس و درآمد خانواده.","در را برای کسی نبند؛ شاید استعدادش هنوز فرصت دیده‌شدن نداشته."],
["رقیب باتجربه","در مسابقه‌ای دیگر پذیرفته شدم و برابر حریفی باتجربه نشستم. این بار به‌جای فکر کردن به نگاه دیگران، فقط موقعیت را خواندم.","به صفحه وفادار بمان؛ حاشیه‌ها مهره حرکت نمی‌دهند."],
["شکست آموزنده","بازی را باختم، اما این بار از سالن فرار نکردم. با حریف دست دادم و همان شب اشتباه‌هایم را مرور کردم.","باختی که از آن چیزی یاد بگیری، پایان راه نیست."],
["طرح یک آکادمی","به این فکر افتادم جایی بسازم که هیچ‌کس به‌خاطر لباس، درآمد یا سهمیه پشت در نماند. طرحم کوچک بود، اما روشن.","اندیشهٔ بزرگ از یک قدم عملی آغاز می‌شود."],
["درهای باز","با کمک چند دوست، کلاس‌ها را منظم‌تر کردم. برای تازه‌واردها صفحه و مهره فراهم کردیم و هزینه را تا جای ممکن پایین آوردیم.","عدالت فقط شعار نیست؛ باید در جزئیات اجرا شود."],
["آخرین خانه","امروز هنوز همان کارگر سابقم که برای شطرنج یک ساعت وقت پیدا می‌کرد. حالا می‌خواهم آن فرصت را برای دیگران هم فراهم کنم؛ آکادمی باید خانهٔ همه باشد.","آخرین خانه، جایی است که برای نفر بعدی هم جا باز می‌کنی."]
]}
];
const storyOpenings={
 arman:'من در خانواده‌ای ثروتمند بزرگ شدم و از کودکی به آکادمی شطرنج رفتم؛ اما برای من احترام به آدم‌ها از جایگاه و دارایی‌شان مهم‌تر بود. ماجراجویی و عشق به شطرنج باعث شد مدیریت اموال خانواده را کنار بگذارم و زندگی مستقلی بسازم. مدتی بعد کارمند سادهٔ یک شرکت شدم، میان همکارانم تورنمنت راه انداختم و نمایندهٔ همان جمع در مسابقات رسمی شدم. این داستان، مسیر انتخاب‌های من است.',
 azar:'من کودکی بودم که دلم عروسک می‌خواست. پدرم پول خرید عروسک را نداشت و به‌جایش یک صفحهٔ شطرنج به من هدیه داد؛ هدیه‌ای که اول دلخورم کرد، اما خیلی زود به همه‌چیزم تبدیل شد. از بازی‌های ساده با پدرم تا شکست فینال و بازگشتم یک‌سال بعد، این قصه دربارهٔ عشقی است که از دل کمبود شروع شد و با پشتکار شکل گرفت.',
 radman:'من کارگر ساختمان بودم؛ روزهای سخت و طولانی داشتم و برای استراحت و خوابم هم باید حساب‌شده وقت می‌گذاشتم. با این حال هر روز یک ساعت برای یادگیری شطرنج کنار می‌گذاشتم. بارها به‌خاطر لباس ساده و سهمیه‌های محدود از ورود به بعضی رقابت‌ها کنار گذاشته شدم. بعدها تصمیم گرفتم آکادمی‌ای بسازم که در آن هیچ‌کس به‌خاطر لباس یا درآمدش پشت در نماند. این مسیر من است.'
};
let current=null,stage=null,game=null,worker=null,selected=null,engineReady=false,engineBusy=false,uciBuffer='',engineTimer=null,mentorPopupTimer=null,engineSearchMode='idle',latestEngineInfo=null,pendingMoveAnalysis=null,analysisFallbackPending=false;
function progress(){try{return JSON.parse(localStorage.getItem(storeKey)||'{}')}catch{return{}}}
function saveComplete(resultKey){const p=progress();p[current.id]=Array.isArray(p[current.id])?p[current.id]:[];if(!p[current.id].includes(stage.number))p[current.id].push(stage.number);p.results=p.results||{};p.results[current.id]=p.results[current.id]||{};p.results[current.id][stage.number]=resultKey;localStorage.setItem(storeKey,JSON.stringify(p))}
function levelFor(island,n){return 20}
function renderHub(){
 ['homeView','lessonView','legendView','armanStoryView'].forEach(id=>{const el=$(id);if(el)el.hidden=true});
 let host=$('legendaryIslandsView');if(!host){host=document.createElement('section');host.id='legendaryIslandsView';host.className='view legendary-islands-view';$('homeView').parentNode.insertBefore(host,$('homeView').nextSibling)}
 const p=progress();host.hidden=false;current=null;
 host.innerHTML='<button class="back-btn" id="islandHubBack">→ بازگشت به آکادمی</button><header class="island-hub-hero"><small>ROYAL CHESS · THE LIVING ATLAS</small><h1>اطلس سه زندگی</h1><p>سه مسیر واقعی؛ از خانه و مدرسه تا محل کار، سالن تمرین و لحظهٔ قهرمانی. روی هر سرزمین بزن تا سفر آن شخصیت را آغاز کنی.</p></header><div class="living-atlas"><div class="atlas-compass">N<br>✦</div><div class="atlas-route"></div>'+islands.map((i,n)=>{const done=(p[i.id]||[]).length;return '<button class="atlas-island atlas-'+i.id+' atlas-'+i.tone+'" data-island="'+i.id+'"><span class="atlas-island-number">۰'+(n+1)+'</span><span class="atlas-island-scene"><i class="scene-house">⌂</i><i class="scene-school">♜</i><i class="scene-work">▤</i><b>'+i.symbol+'</b></span><strong>'+i.title+'</strong><small>'+i.name+' · '+done+' از '+i.stages.length+' ایستگاه</small><em>ورود به مسیر ←</em></button>'}).join('')+'<div class="atlas-caption">هر نشان، یک فصل از زندگی است؛ مسیر را قدم‌به‌قدم کشف کن.</div></div>';
 $('islandHubBack').onclick=()=>{host.hidden=true;$('homeView').hidden=false};
 host.querySelectorAll('[data-island]').forEach(b=>b.onclick=()=>renderIsland(islands.find(i=>i.id===b.dataset.island)));
}
function renderIsland(island){
 current=island;const p=progress(),done=p[island.id]||[];
 const host=$('legendaryIslandsView');host.hidden=false;const activeMatch=$('storyMatchView');if(activeMatch)activeMatch.hidden=true;
 host.innerHTML='<button class="back-btn" id="islandBack">→ بازگشت به اطلس</button><header class="island-detail island-'+island.tone+'"><div class="island-symbol">'+island.symbol+'</div><div><small>'+island.role+'</small><h1>'+island.title+'</h1><p>'+island.summary+'</p><b>'+done.length+' از '+island.stages.length+' ایستگاه داستانی</b></div></header><div class="life-route"><div class="life-route-line"></div>'+island.stages.map((s,n)=>{const level=levelFor(island,n+1),open=n===0||done.includes(n)||done.includes(n-1),loc=n<2?'خانه و آکادمی':(n<5?'مدرسه و سالن تمرین':(n<10?'خانه و مسیر مستقل':(n<15?'محل کار و تورنمنت داخلی':'سالن مسابقات')));return '<section class="route-stop '+(done.includes(n+1)?'is-complete':'')+' '+(!open?'is-locked':'')+'"><span class="route-stop-node">'+String(n+1).padStart(2,'0')+'</span><div class="route-stop-copy"><small>'+loc+' · ایستگاه '+(n+1)+'</small><h3>'+s[0]+'</h3><span class="route-stop-teaser">روایت این بخش را با استاد دنبال کن.</span></div><button data-stage="'+(n+1)+'" '+(!open?'disabled':'')+'>'+(done.includes(n+1)?'تکرار مسابقه':open?'ورود به صحنه':'هنوز قفل است')+'</button></section>'}).join('')+'</div><p class="swipe-back-hint">برای بازگشت، از هر لبهٔ صفحه به سمت داخل بکش ←</p>';
 $('islandBack').onclick=renderHub;
 host.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>beginStory(island,Number(b.dataset.stage)));
}
function beginStory(island,n){current=island;stage={number:n,title:island.stages[n-1][0],story:island.stages[n-1][1],line:island.stages[n-1][2],level:levelFor(island,n)};if(island.id==='azar'&&n===16){const prior=progress().results?.azar?.[15];if(prior==='win'){stage.story='برخلاف انتظار، فینال سال نخست را بردم. چند روز از سالن فاصله گرفتم تا بفهمم چطور زیر فشار توانستم به بازی خودم وفادار بمانم.';stage.line='پیروزی هم ارزش بازبینی دارد؛ ببین چه چیزی تو را در لحظهٔ دشوار آرام نگه داشت.';}else{stage.story='بعد از شکست فینال، چند روز از سالن فاصله گرفتم. رادمان به دیدنم آمد و بی‌آنکه نصیحتم کند، کنارم ماند.';stage.line='بازگشت را نمی‌شود به کسی بدهکار بود؛ تصمیمش با خود آذر است.';}}showScene('intro')}
function firstPersonStory(text){
 let t=String(text||'');
 if(current?.id==='azar'||current?.id==='radman')return t;
 const name=current?.name||'';
 const word=(value)=>new RegExp('(?<![\\u0600-\\u06FF])'+value+'(?![\\u0600-\\u06FF])','g');
 const names=[
  [new RegExp(name+'(?![\\u0600-\\u06FF])','g'),'من'],
  [word('پدرش'),'پدرم'],[word('مادرش'),'مادرم'],[word('خانواده‌اش'),'خانواده‌ام'],
  [word('خانه‌اش'),'خانه‌ام'],[word('دفترچه‌اش'),'دفترچه‌ام'],[word('دست‌هایش'),'دست‌هایم'],
  [word('خودش'),'خودم'],[word('او'),'من']
 ];
 for(const [re,to] of names)t=t.replace(re,to);
 const verbs=[
  ['می‌اندازد','می‌اندازم'],['می‌گوید','می‌گویم'],['می‌گیرد','می‌گیرم'],['می‌خواهد','می‌خواهم'],['می‌تواند','می‌توانم'],['می‌داند','می‌دانم'],['می‌رود','می‌روم'],['می‌شود','می‌شوم'],['می‌کند','می‌کنم'],['می‌گیرد','می‌گیرم'],['می‌برد','می‌برم'],['می‌نشیند','می‌نشینم'],['می‌آید','می‌آیم'],['می‌گذارد','می‌گذارم'],['می‌بیند','می‌بینم'],['می‌فهمد','می‌فهمم'],['می‌ماند','می‌مانم'],['می‌سازد','می‌سازم'],['می‌نویسد','می‌نویسم'],['می‌رسد','می‌رسم'],['می‌کوشد','می‌کوشم'],
  ['می‌خواست','می‌خواستم'],['می‌توانست','می‌توانستم'],['می‌کرد','می‌کردم'],['می‌رفت','می‌رفتم'],['می‌دید','می‌دیدم'],['می‌آمد','می‌آمدم'],['می‌ماند','می‌ماندم'],['می‌گفت','می‌گفتم'],['می‌فهمید','می‌فهمیدم'],['می‌نشست','می‌نشستم'],['می‌رسید','می‌رسیدم'],['می‌گذاشت','می‌گذاشتم'],['می‌نوشت','می‌نوشتم'],
  ['داشته باشد','داشته باشم'],['تصمیم گرفت','تصمیم گرفتم'],['شرکت کرد','شرکت کردم'],['راه انداخت','راه انداختم'],['کند','کنم'],['شود','شوم'],['باشد','باشم'],['برود','بروم'],['بماند','بمانم'],['بگیرد','بگیرم'],['ببیند','ببینم'],['بیاید','بیایم'],['بگوید','بگویم'],['بخواهد','بخواهم'],['آشنا شد','آشنا شدم'],['شروع کرد','شروع کردم'],['یاد گرفت','یاد گرفتم'],['یاد می‌گرفت','یاد می‌گرفتم'],
  ['برگشت','برگشتم'],['بازگشت','بازگشتم'],['فهمید','فهمیدم'],['دید','دیدم'],['گفت','گفتم'],['خواست','خواستم'],['شد','شدم'],['بود','بودم'],['داشت','داشتم'],['کرد','کردم'],['رفت','رفتم'],['آمد','آمدم'],['نشست','نشستم'],['آورد','آوردم'],['ماند','ماندم'],['ساخت','ساختم'],['برد','بردم'],['باخت','باختم'],['نوشت','نوشتم'],['گذاشت','گذاشتم'],['گرفت','گرفتم']
 ];
 for(const [from,to] of verbs)t=t.replace(word(from),to);
 return t;
}
function storyMood(text,phase,result){
 const t=String(text||'');
 if(phase==='outro')return result==='برد شخصیت داستانی'?'victory':'thinking';
 if(/قهرمان|قهرمانی|برد|پیروز|لبخند|شوق|خوشحال|افتخار/.test(t))return 'victory';
 if(/عصبانی|اعتراض|بی‌عدالتی|خشم|ظلم/.test(t))return 'reflective';
 if(/شکست|باخت|گریه|تنها|سکوت|دلتنگ|ناامید|دلخور|شرمندگی|ناراحت|عروسک می‌خواست|پول خرید عروسک|کوچک می‌دیدم/.test(t))return 'thinking';
 if(/مسابقه|فینال|فشار|اضطراب|ترس|نگران/.test(t))return 'surprised';
 if(/فکر|تحلیل|تصمیم|محاسبه|بررسی|تمرین|اشتباه/.test(t))return 'focused';
 if(/لبخند|دوست|پدر|هدیه|خانه|آغاز/.test(t))return 'smiling';
 return 'calm';
}
function storyLocation(id,n){
 if(id==='azar'&&n<=6)return 'home';
 if(id==='azar'&&n<=10)return 'school';
 if(id==='azar'&&n>=17&&n<=18)return 'academy';
 if(id==='azar'&&n>=11)return 'tournament';
 if(id==='arman'&&n<=8)return 'academy';
 if(id==='arman'&&n<=14)return 'office';
 if(id==='radman'&&n<=5)return 'home';
 if(id==='radman'&&n<=10)return 'workshop';
 if(id==='radman'&&n<=13)return 'tournament';
 if(id==='radman'&&n<=17)return 'academy';
 if(id==='radman'&&n<=20)return 'tournament';
 if(n>=15)return 'tournament';
 if(n>=10)return 'office';
 if(n>=6)return 'school';
 return 'home';
}
function splitStoryBeats(text,maxBeats=3){
 const sentences=(String(text||'').match(/[^.!؟]+[.!؟]?/g)||[String(text||'')]).map(x=>x.trim()).filter(Boolean);
 if(sentences.length<=maxBeats)return sentences;
 const out=[];const per=Math.ceil(sentences.length/maxBeats);
 for(let i=0;i<sentences.length;i+=per)out.push(sentences.slice(i,i+per).join(' '));
 return out;
}
function showScene(phase,result=''){
 if(phase==='outro'){const activeMatch=$('storyMatchView');if(activeMatch)activeMatch.hidden=true}
 let layer=$('islandStoryDialog');if(!layer){layer=document.createElement('div');layer.id='islandStoryDialog';layer.className='island-dialog';document.body.appendChild(layer)}
 const person=current.name;
 let storyText=stage.story,lineText=stage.line;
 if(current.id==='azar'&&stage.number===15&&phase==='outro'){
  if(result==='برد شخصیت داستانی'){storyText='برخلاف انتظار، فینال سال نخست را بردم. پیروزی‌ام واقعی بود؛ اما می‌خواستم بفهمم چگونه در لحظه‌های دشوار، آرامش و تمرکزم را حفظ کردم.';lineText='بردن پایان پرسش نیست؛ حالا باید بفهمی چه چیزی تو را در لحظهٔ سخت، سرپا نگه داشت.'}
  else if(result==='باخت شخصیت داستانی'){storyText='فینال سال نخست را باختم. هیچ‌کس شکستم را کوچک نکرد؛ فرصت داشتم بازی را بازبینی کنم و راه بازگشتم را خودم انتخاب کنم.';lineText='شکست را پنهان نکن؛ اما اجازه هم نده آخرین کلمهٔ داستانت باشد.'}
  else{storyText='فینال سال نخست بدون برنده تمام شد. تصمیم گرفتم بازی را دوباره بررسی کنم و برای سال بعد آماده شوم.';lineText='گاهی نتیجه قطعی نیست؛ چیزی که می‌ماند، کیفیت تصمیم‌های توست.'}
 }
 let beats=phase==='intro'?splitStoryBeats(firstPersonStory(storyText),3):[firstPersonStory(storyText)];
 if(phase==='intro'&&stage.number===1)beats=[storyOpenings[current.id]||firstPersonStory(storyText),...beats];
 const pages=beats.map((text,i)=>({text,line:i===beats.length-1?lineText:(i===0?'این قصه از یک لحظهٔ کوچک شروع شد؛ اما مسیرش خیلی دورتر می‌رود.':'هر اتفاق، انتخاب بعدی را دشوارتر می‌کند.')})); 
 let page=0;
 const escapeText=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const draw=()=>{
  const item=pages[page],side='left';
  const mood=storyMood(item.text,phase,result);
  const face=window.royalMentorFace?window.royalMentorFace(current.id,mood,'island-dialog-face',person):'';
  const last=page===pages.length-1,location=storyLocation(current.id,stage.number);
  layer.innerHTML='<div class="island-dialog-card story-pop-card '+(side==='left'?'mentor-enters-left':'mentor-enters-right')+'"><div class="story-pop-top"><small>ROYAL CHESS · '+(phase==='intro'?'روایت زندگی':'پس از مسابقه')+'</small><span>'+(page+1)+' / '+pages.length+'</span></div><div class="story-pop-stage scene-'+location+'"><div class="story-pop-scene '+(side==='right'?'character-right':'character-left')+'"><div class="story-pop-character">'+face+'<b>'+escapeText(person)+'</b></div><div class="story-pop-copy"><small class="story-pop-emotion">'+({calm:'آرام',smiling:'خوشحال',focused:'متمرکز',thinking:'متفکر',surprised:'غافلگیر',reflective:'متأثر',victory:'پیروزمند'}[mood]||'روایت')+'</small><h2>'+escapeText(stage.title)+'</h2><div class="story-pop-bubble"><p>'+escapeText(item.text)+'</p></div><blockquote>'+escapeText(item.line)+'</blockquote></div></div></div>'+(result?'<p class="match-result">'+escapeText(result)+'</p>':'')+'<div class="story-pop-controls">'+(page>0?'<button class="story-pop-prev" id="islandDialogPrev">قبلی</button>':'<span></span>')+'<button id="islandDialogContinue">'+(last?(phase==='intro'?'ورود به مسابقهٔ کامل':'بازگشت به جزیره'):'بعدی ←')+'</button></div></div>';
  layer.hidden=false;
  const changePage=next=>{const actor=layer.querySelector('.story-pop-character');if(actor){actor.classList.add('story-expression-transition');window.setTimeout(()=>{page=next;draw()},150)}else{page=next;draw()}};
  const prev=$('islandDialogPrev');if(prev)prev.onclick=()=>changePage(Math.max(0,page-1));
  $('islandDialogContinue').onclick=()=>{if(!last){changePage(page+1);return}layer.hidden=true;if(phase==='intro')startMatch();else renderIsland(current)};
 };
 draw();
}
function matchView(){let v=$('storyMatchView');if(!v){v=document.createElement('section');v.id='storyMatchView';v.className='view story-match-view';$('homeView').parentNode.insertBefore(v,$('homeView').nextSibling)}return v}
function startMatch(){
 if(typeof Chess!=='function'){alert('کتابخانهٔ شطرنج بارگذاری نشده است.');return}
 game=new Chess();selected=null;engineReady=false;engineBusy=false;uciBuffer='';lastHumanMoveAt=0;mentorLastSpokeAt=0;engineSearchMode='idle';latestEngineInfo=null;pendingMoveAnalysis=null;analysisFallbackPending=false;const v=matchView();
 ['homeView','legendaryIslandsView','armanStoryView','lessonView','legendView'].forEach(id=>{if($(id))$(id).hidden=true});
 v.hidden=false;v.innerHTML='<button id="matchExit" class="back-btn">→ خروج از مسابقه</button><header class="story-match-head"><small>'+current.name+' · '+stage.title+'</small><h1>مسابقهٔ کامل داستانی</h1><p>تو در نقش '+current.name+' بازی می‌کنی · سفید با توست.</p></header><div class="story-match-layout"><div class="story-board-wrap"><div id="storyBoard" class="story-board"></div><div class="story-match-status" id="storyMatchStatus">در حال آماده‌سازی حریف مقابل…</div><section id="storyMoveAnalysis" class="story-move-analysis" hidden aria-live="polite"><header><small>ROYAL CHESS · تحلیل حرکت</small><strong id="storyMoveGrade">—</strong></header><b id="storyMoveTitle">بررسی آخرین حرکت</b><p id="storyMoveSummary"></p><details><summary>دیدن خط پیشنهادی هوش مصنوعی</summary><p id="storyMoveLine"></p></details></section><div class="story-match-controls"><button id="storyResign">تسلیم</button><button id="storyRestart">شروع دوباره</button></div></div><aside class="story-match-coach"><div id="storyCoachPortrait">'+(window.royalMentorFace?window.royalMentorFace(current.id,'calm','story-coach-face',current.name):'')+'</div><b>'+current.name+' در این مسابقه</b><p id="storyCoachLine">'+stage.line+'</p><small>بازی از وضعیت استاندارد آغاز می‌شود. همهٔ حرکت‌ها آزاد و نتیجه واقعی است.</small><ol id="storyMoveList"></ol></aside></div>';
 $('matchExit').onclick=()=>{stopEngine();v.hidden=true;renderIsland(current)};
 $('storyRestart').onclick=()=>{stopEngine();startMatch()};
 $('storyResign').onclick=()=>finishMatch('با تسلیم بازیکن');
 drawBoard();
 const opening={arman:'صفحه آماده است. قبل از هر حرکت، نقشه را ببین؛ من کنارتم.',azar:'این مسابقه جای حدس نیست. تهدیدها را بشمار و بعد تصمیم بگیر.',radman:'عجله نکن. با هم هر موقعیت را می‌خوانیم؛ حرکت اول با توست.'};
 showMentorPopup('calm',opening[current.id]||stage.line);
 launchEngine();
}
function drawBoard(){
 const host=$('storyBoard');if(!host||!game)return;host.innerHTML='';
 const board=game.board();
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){
  const sq=String.fromCharCode(97+c)+(8-r),piece=board[r][c],cell=document.createElement('button');
  cell.type='button';cell.className='story-square '+((r+c)%2?'dark':'light')+(selected===sq?' selected':'');cell.dataset.square=sq;
  if(piece){const span=document.createElement('span');span.className='story-piece '+(piece.color==='w'?'white':'black');span.textContent=glyph[piece.color+piece.type];cell.appendChild(span)}
  cell.onclick=()=>humanSquare(sq);host.appendChild(cell);
 }
 const moves=game.history();$('storyMoveList').innerHTML=moves.map((m,i)=>i%2===0?'<li>'+(Math.floor(i/2)+1)+'. '+m+'</li>':null).filter(Boolean).join('');
}
function humanSquare(sq){
 if(!game||game.game_over()||!engineReady||engineBusy||game.turn()!=='w')return;
 const piece=game.get(sq);
 if(selected){
  const beforeFen=game.fen();
  let move=game.move({from:selected,to:sq,promotion:'q'});
  if(move){
   selected=null;drawBoard();
   const event=onHumanMoveDialogue(move);
   beginMoveAnalysis(beforeFen,move,event);
   return;
  }
 }
 if(piece&&piece.color==='w'){selected=sq;drawBoard()}
}
function showMentorPopup(mood,line){
 let popup=$('storyMentorPopup');if(!popup){popup=document.createElement('div');popup.id='storyMentorPopup';popup.className='story-mentor-popup';popup.setAttribute('role','status');popup.setAttribute('aria-live','polite');document.body.appendChild(popup)}
 const face=window.royalMentorFace?window.royalMentorFace(current.id,mood,'story-mentor-popup-face',current.name):'<span class="story-mentor-popup-fallback">♟</span>';
 popup.innerHTML='<div class="story-mentor-popup-card">'+face+'<div class="story-mentor-popup-bubble"><b>'+current.name+'</b><p></p></div><button type="button" class="story-mentor-popup-close" aria-label="بستن گفت‌وگو">×</button></div>';
 popup.querySelector('p').textContent=line;popup.hidden=false;popup.classList.remove('is-leaving');popup.querySelector('button').onclick=()=>{popup.hidden=true;clearTimeout(mentorPopupTimer)};
 clearTimeout(mentorPopupTimer);mentorPopupTimer=setTimeout(()=>{popup.classList.add('is-leaving');setTimeout(()=>{if(popup.classList.contains('is-leaving'))popup.hidden=true},350)},6500);
}
const mentorDialogue={
 arman:{check:["این حرکت کیش است؛ قبل از هر نقشه‌ای باید پاسخ اجباری حریف را حساب کنی."],capture:["تعویض انجام شد؛ ببین ارزش مهره‌ها و فعالیتشان بعد از آن چه تغییری کرد."],promotion:["پیاده به خانهٔ آخر رسید؛ حالا انتخاب مهره هم بخشی از نقشه است."],castle:["شاهت را به جای امن‌تری بردی؛ حالا ستون‌ها و هماهنگی رخ‌ها را بررسی کن."],thinking:['حرکتت ثبت شد؛ حالا ببین حریف چه چیزی را هدف گرفته.','خوب، حالا نوبت خواندن نقشهٔ طرف مقابل است.','قبل از ادامه، یک نگاه هم به شاهت بنداز.'],focused:['به تهدیدهای پنهان هم نگاه کن؛ همه‌چیز روی خانهٔ مقصد نیست.','این پاسخ را با نقشهٔ چند حرکت بعدت مقایسه کن.','اگر این تعویض را انجام بدهی، آخر بازی به نفعت است؟'],surprised:['اوه، این حرکت حساب‌وکتاب تازه‌ای می‌خواهد!','یک تغییر مهم روی صفحه افتاد؛ عجله نکن و دوباره بشمار.'],quick:['فکر نمی‌کنی یه ذره سریع حرکت کردی؟ هنوز ساعت ازت شکایت نکرده!','این‌قدر تند؟ بذار مهره‌ها هم بفهمن چه اتفاقی افتاد!'],milestone:['خوب داری پیش می‌ری؛ اما هنوز بازی تموم نشده.','این چند حرکت اخیرت منسجم بود؛ همین تمرکز رو نگه دار.']},
 azar:{check:["کیش دادی؛ حالا همهٔ پاسخ‌های قانونی حریف را بشمار، نه فقط اولین جواب را."],capture:["مهره گرفتی؛ اما قبل از خوشحالی ببین پشت این گرفتن چه تهدیدی پنهان است."],promotion:["ترفیع پیاده لحظهٔ بزرگی است؛ انتخابت را با موقعیت بسنج."],castle:["شاه را امن کردی؛ حالا می‌توانی با خیال روشن‌تری نقشهٔ حمله را ادامه بدهی."],thinking:['صبر کن؛ قبل از پاسخ، تمام کیش‌ها و تهدیدها را بررسی کن.','حرکت انجام شد. حالا دقیق ببین حریف چه اجباری برایت ساخته.','یک نفس عمیق؛ لازم نیست جواب اولی که به ذهنت می‌رسد را بازی کنی.'],focused:['تمرکزت را نگه دار؛ یک تمپو می‌تواند کل حمله را تغییر دهد.','به خانه‌های ضعیف نگاه کن؛ جواب تاکتیکی گاهی همان‌جاست.','این بار عجله نکن؛ می‌خواهی بازی را ببری، نه اینکه فقط زودتر حرکت کنی.'],surprised:['اوه! موقعیت تیز شد. اول تهدید مستقیم را خنثی کن.','این یکی غیرمنتظره بود؛ اما هنوز راه دقیق وجود دارد.'],quick:['فکر نمی‌کنی یه ذره سریع حرکت کردی؟ من هنوز داشتم حساب می‌کردم!','آروم‌تر قهرمان؛ مهره‌ها ازت جا نمونن!'],milestone:['این‌بار خوب مکث کردی؛ همین تفاوت تصمیم عجولانه و دقیق است.','داری یاد می‌گیری زیر فشار هم خودت باشی؛ ادامه بده.']},
 radman:{check:["کیش، پاسخ حریف را محدود می‌کند؛ ادامهٔ خط را هم با دقت ببین."],capture:["بعد از گرفتن مهره، خانه‌های خالی و مهره‌های بی‌دفاع را دوباره بررسی کن."],promotion:["ترفیع پیاده نتیجهٔ یک مسیر طولانی است؛ عجله نکن و بهترین مهره را انتخاب کن."],castle:["قلعه رفتی؛ امنیت شاه مهم است، اما هماهنگی رخ‌ها را هم فراموش نکن."],thinking:['بازی را قدم‌به‌قدم بخوان؛ لازم نیست جواب را حدس بزنی.','خوب است. حالا ببین کدام مهره کمترین کار را انجام می‌دهد.','قبل از حرکت، از خودت بپرس حریف بعدش چه می‌کند.'],focused:['به آخر بازی هم فکر کن؛ هر تعویضی به سود تو نیست.','آرام بمان؛ برتری فقط وقتی ارزش دارد که حفظش کنی.','گاهی بهترین حرکت، حرکتی است که عجله را از حریف می‌گیرد.'],surprised:['موقعیت عوض شد؛ اول امنیت شاه و بعد فعالیت مهره‌ها.','این حرکت سؤال تازه‌ای ساخت؛ با حوصله جوابش را پیدا کن.'],quick:['این‌قدر سریع؟ حتی من هم برای چای ریختن بیشتر وقت می‌گذارم!','یک لحظه صبر کن؛ شطرنج مسابقهٔ سرعت انگشت‌ها نیست.'],milestone:['پیشرفت را در همین مکث‌های درست می‌شود دید.','خوب است؛ حالا این دقت را تا آخر بازی حفظ کن.']}};
function mentorReactionLine(mood,fallback){const choices=mentorDialogue[current?.id]?.[mood]||[];return choices.length?choices[(game?.history().length||0)%choices.length]:fallback;}
function storyCoachReact(mood,line,event){const speech=mentorReactionLine(event||mood,line);const host=$('storyCoachPortrait');if(host&&window.royalMentorFace)host.innerHTML=window.royalMentorFace(current.id,mood,'story-coach-face',current.name);const copy=$('storyCoachLine');if(copy)copy.textContent=speech;showMentorPopup(mood,speech);}
let lastHumanMoveAt=0,mentorLastSpokeAt=0;
function onHumanMoveDialogue(move){
 const now=Date.now(),elapsed=lastHumanMoveAt?now-lastHumanMoveAt:99999;lastHumanMoveAt=now;
 const history=game.history({verbose:true}),last=history[history.length-1],count=history.length;
 const event=game.in_check()?'check':last?.promotion?'promotion':last?.flags?.includes('k')||last?.flags?.includes('q')?'castle':last?.captured?'capture':null;
 const mood=event==='check'?'surprised':event?'focused':elapsed<2600?'quick':(count%6===0?'milestone':(count%4===0?'focused':'thinking'));
 mentorLastSpokeAt=count;
 const opening=event==='check'?'کیش دادی؛ حرکتت را با خط اصلی و پاسخ‌های اجباری می‌سنجم.':event==='capture'?'مهره‌ای گرفتی؛ حالا ارزش این تعویض را با ادامهٔ دقیق مقایسه می‌کنم.':event==='promotion'?'پیاده را به آخر رساندی؛ انتخابت را از نظر تحلیل بررسی می‌کنم.':event==='castle'?'قلعه رفتی؛ اثر این تصمیم را روی امنیت شاه و هماهنگی رخ‌ها می‌سنجم.':'حرکتت ثبت شد؛ قبل از پاسخ حریف، کیفیتش را با خط پیشنهادی مقایسه می‌کنم.';
 storyCoachReact(mood,opening,event);
 return event;
}
function scoreFromInfo(line){
 const cp=line.match(/\bscore cp (-?\d+)/),mate=line.match(/\bscore mate (-?\d+)/);
 if(cp)return Number(cp[1])/100;
 if(mate)return Number(mate[1])>0?1000:-1000;
 return null;
}
function uciToSan(fen,uci){
 if(!uci||uci==='(none)')return '';
 try{const probe=new Chess(fen),move=probe.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});return move?move.san:''}catch{return ''}
}
function pvToSan(fen,pv){
 if(!pv||!pv.length)return '';
 const probe=new Chess(fen),out=[];
 for(const uci of pv.slice(0,5)){try{const move=probe.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});if(!move)break;out.push(move.san)}catch{break}}
 return out.join(' · ');
}
function moveGrade(analysis){
 if(analysis.bestUci===analysis.playedUci)return{label:'بهترین حرکت',mood:'victory'};
 if(!Number.isFinite(analysis.loss))return{label:'نیازمند بررسی بیشتر',mood:'thinking'};
 if(analysis.loss<=.2)return{label:'عالی',mood:'smiling'};
 if(analysis.loss<=.5)return{label:'خوب',mood:'focused'};
 if(analysis.loss<=1)return{label:'قابل‌قبول',mood:'thinking'};
 if(analysis.loss<=2)return{label:'نادقیق',mood:'reflective'};
 if(analysis.loss<=4)return{label:'اشتباه',mood:'surprised'};
 return{label:'اشتباه فاحش',mood:'reflective'};
}
function mentorAnalysisLine(a){
 const move=a.playedSan||'حرکت تو',best=a.bestSan||'ادامهٔ پیشنهادی هوش مصنوعی',loss=Number.isFinite(a.loss)?a.loss.toFixed(2)+' پیاده':'نامشخص';
 const delta=Number.isFinite(a.loss)?'تغییر ارزیابی نسبت به خط اصلی حدود '+loss+' بود.':'ارزیابی عددی این نوبت کامل نشد؛ خط پیشنهادی را ببین.';
 if(current.id==='azar'){
  if(a.event==='check'&&a.grade==='بهترین حرکت')return 'آفرین! '+move+' کیش دقیقی بود و با انتخاب برتر تحلیل هم‌خوانی دارد. با این حال پاسخ اجباری حریف را هم دنبال کن.';
  if(a.grade==='بهترین حرکت'||a.grade==='عالی')return 'این بار '+move+' را دقیق پیدا کردی. '+(a.bestSan?'خط اصلی از '+best+' شروع می‌شود. ':'')+'حالا پاسخ حریف را هم حساب کن؛ ترکیب با حرکت اول تمام نمی‌شود.';
  return 'اینجا باید مکث می‌کردی. '+move+' از بهترین ادامه فاصله گرفت؛ تحلیل '+best+' را پیشنهاد می‌کند. '+delta+' ببین بعد از آن چه پاسخ‌هایی برای حریف باز می‌شود.';
 }
 if(current.id==='radman'){
  const pieces=game.board().flat().filter(Boolean).length;
  if(pieces<=12)return a.grade==='بهترین حرکت'||a.grade==='عالی'?'حرکت '+move+' از نظر تحلیل دقیق بود. در آخر‌بازی، همین دقت در جای شاه و پیاده‌های آزاد تعیین‌کننده است.':'در این آخر‌بازی، '+move+' نتیجه را به اندازهٔ '+loss+' تغییر داد. '+best+' انتخاب بهتری بود؛ جای شاه و پیاده‌های آزاد را با هم مقایسه کن.';
  return a.grade==='بهترین حرکت'||a.grade==='عالی'?'خوب بازی کردی؛ '+move+' با خط برتر هماهنگ است. حالا ببین این تصمیم چطور مهره‌هایت را برای مرحلهٔ بعد آماده می‌کند.':'حرکت '+move+' از نظر موقعیت بهترین نبود. '+best+' هماهنگی مهره‌ها را بهتر نگه می‌داشت. '+delta;
 }
 if(a.grade==='بهترین حرکت'||a.grade==='عالی')return 'دقیقاً همین را می‌خواستم ببینم: '+move+' با انتخاب برتر تحلیل برابر است. حالا نقشه را یک گام جلوتر ببر و ببین کدام مهره باید وارد بازی شود.';
 return 'حرکت '+move+' قانونی بود، اما نقشهٔ بهتری هم وجود داشت: '+best+'. '+delta+' پیش از تصمیم بعدی، تهدید حریف و مهرهٔ کم‌فعال خودت را دوباره بررسی کن.';
}
function renderMoveAnalysis(a){
 const panel=$('storyMoveAnalysis');if(!panel)return;
 const grade=moveGrade(a);a.grade=grade.label;
 panel.hidden=false;
 $('storyMoveGrade').textContent=grade.label;
 $('storyMoveTitle').textContent=(a.playedSan||'حرکت بازیکن')+' · '+grade.label;
 $('storyMoveSummary').textContent=mentorAnalysisLine(a);
 $('storyMoveLine').textContent=a.pvSan||a.bestSan||'خط پیشنهادی در این نوبت دریافت نشد.';
 panel.dataset.quality=grade.label;
 storyCoachReact(grade.mood,mentorAnalysisLine(a));
}
function startCoachSearch(fen,mode,movetime=520){
 engineSearchMode=mode;latestEngineInfo=null;
 worker.postMessage('position fen '+fen);
 worker.postMessage('go movetime '+movetime);
 clearTimeout(engineTimer);
 engineTimer=setTimeout(()=>handleCoachSearchTimeout(),15000);
}
function beginMoveAnalysis(beforeFen,move,event){
 if(!move||move.color!=='w')return; // Story matches assign White to the human; never grade the AI's Black replies.
 pendingMoveAnalysis={beforeFen,afterFen:game.fen(),playedUci:move.from+move.to+(move.promotion||''),playedSan:move.san,beforeScore:null,afterScore:null,bestUci:'',replyUci:'',pv:[],event,gameOver:game.game_over()};
 engineBusy=true;
 $('storyMatchStatus').textContent='استاد در حال مقایسهٔ حرکت تو با خط پیشنهادی هوش مصنوعی است…';
 startCoachSearch(beforeFen,'coach-before',650);
}
function finishMoveAnalysis(replyUci){
 const a=pendingMoveAnalysis;if(!a)return;
 a.replyUci=replyUci||'';
 const afterPlayerScore=Number.isFinite(a.afterScore)?-a.afterScore:null;
 a.loss=Number.isFinite(a.beforeScore)&&Number.isFinite(afterPlayerScore)?Math.max(0,a.beforeScore-afterPlayerScore):null;
 a.bestSan=uciToSan(a.beforeFen,a.bestUci);
 a.pvSan=pvToSan(a.beforeFen,a.pv);
 renderMoveAnalysis(a);
 pendingMoveAnalysis=null;
 if(a.gameOver){engineBusy=false;engineSearchMode='idle';finishMatch();return}
 if(!replyUci||replyUci==='(none)'){engineBusy=false;engineSearchMode='idle';finishMatch();return}
 const reply=game.move({from:replyUci.slice(0,2),to:replyUci.slice(2,4),promotion:replyUci[4]||'q'});
 if(!reply){engineBusy=false;engineSearchMode='idle';$('storyMatchStatus').textContent='پاسخ حریف نامعتبر بود؛ برای حفظ بازی، مسابقه را دوباره آغاز کن.';return}
 drawBoard();
 if(game.game_over()){engineBusy=false;engineSearchMode='idle';finishMatch();return}
 engineBusy=false;engineSearchMode='idle';$('storyMatchStatus').textContent='نوبت توست؛ استاد حرکت بعدی‌ات را هم بررسی می‌کند.';
}
function handleCoachSearchTimeout(){
 if(!pendingMoveAnalysis)return;
 const gameOver=pendingMoveAnalysis.gameOver;
 pendingMoveAnalysis=null;engineSearchMode='idle';engineBusy=false;latestEngineInfo=null;
 $('storyMatchStatus').textContent='تحلیل این نوبت بیش از زمان مجاز طول کشید؛ بازی را بدون توقف ادامه می‌دهیم.';
 if(gameOver){finishMatch();return}
 analysisFallbackPending=true;stopEngine();launchEngine();
}
function launchEngine(){
 try{
  worker=new Worker(new URL('./engine/stockfish-18-lite-single.js',document.baseURI),{type:'classic'});
 }catch(e){
  $('storyMatchStatus').textContent='راه‌اندازی ربات ناموفق بود: '+(e.message||'ساخت Web Worker ممکن نشد.');
  return;
 }
 worker.onmessage=e=>{const raw=typeof e.data==='string'?e.data:e.data?.toString?.()||'';onEngineLine(raw)};
 worker.onerror=e=>{
  clearTimeout(engineTimer);engineReady=false;engineBusy=false;
  const detail=e.message||('خطای بارگذاری در '+(e.filename||'فایل موتور')+(e.lineno?':'+e.lineno:''));
  $('storyMatchStatus').textContent='فایل مستقل موتور آکادمی اجرا نشد: '+detail;
  stopEngine();
 };
 worker.onmessageerror=()=>{
  $('storyMatchStatus').textContent='پاسخ موتور در مرورگر قابل خواندن نبود.';
  stopEngine();
 };
 clearTimeout(engineTimer);
 engineTimer=setTimeout(()=>{
  if(!engineReady&&worker){
   $('storyMatchStatus').textContent='ربات آکادمی در آزمون آغاز UCI پاسخ نداد؛ بارگذاری فایل مستقل Stockfish 18 بررسی شود.';
   stopEngine();
  }
 },30000);
 worker.postMessage('uci');
}
function onEngineLine(raw){
 uciBuffer+=raw+'\n';const lines=uciBuffer.split(/\r?\n/);uciBuffer=lines.pop()||'';
 for(const line of lines){
  if(line==='uciok'){
   worker.postMessage('setoption name Threads value 1');worker.postMessage('setoption name Hash value 16');
   worker.postMessage('setoption name UCI_LimitStrength value true');
   worker.postMessage('setoption name UCI_Elo value 1320');
   worker.postMessage('isready');
  }else if(line==='readyok'){
   clearTimeout(engineTimer);engineReady=true;$('storyMatchStatus').textContent='حریف مقابل آماده است؛ حرکت نخست با توست.';
   if(analysisFallbackPending){analysisFallbackPending=false;engineTurn()}
  }else if(line.startsWith('info ')&&engineBusy&&(engineSearchMode==='coach-before'||engineSearchMode==='coach-after')){
   const score=scoreFromInfo(line),depth=line.match(/\bdepth (\d+)/),pv=line.match(/\bpv (.*)$/);
   if(score!==null||pv)latestEngineInfo={score:score!==null?score:(latestEngineInfo?.score??null),depth:depth?Number(depth[1]):(latestEngineInfo?.depth||0),pv:pv?pv[1].trim().split(/\s+/):latestEngineInfo?.pv||[]};
  }else if(line.startsWith('bestmove ')){
   clearTimeout(engineTimer);const u=line.split(/\s+/)[1]||'';
   if(engineSearchMode==='coach-before'&&pendingMoveAnalysis){
    pendingMoveAnalysis.bestUci=u;
    pendingMoveAnalysis.beforeScore=latestEngineInfo?.score??null;
    pendingMoveAnalysis.pv=latestEngineInfo?.pv||[];
    if(pendingMoveAnalysis.gameOver){engineBusy=false;engineSearchMode='idle';finishMoveAnalysis('');continue}
    startCoachSearch(pendingMoveAnalysis.afterFen,'coach-after',520);
    continue;
   }
   if(engineSearchMode==='coach-after'&&pendingMoveAnalysis){
    pendingMoveAnalysis.afterScore=latestEngineInfo?.score??null;
    engineSearchMode='idle';engineBusy=false;
    finishMoveAnalysis(u);
    continue;
   }
   engineBusy=false;engineSearchMode='idle';
   if(!u||u==='(none)'){finishMatch();continue}
   const move=game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});
   if(!move){$('storyMatchStatus').textContent='پاسخ حریف مقابل معتبر نبود؛ مسابقه متوقف شد.';stopEngine();continue}
   drawBoard();if(game.game_over())finishMatch();else{$('storyMatchStatus').textContent='نوبت توست.';storyCoachReact(game.in_check()?'surprised':'focused',game.in_check()?'حریف کیش داده؛ اول امنیت شاه را بررسی کن.':undefined);}
  }
 }
}
function engineTurn(){
 if(!worker||!engineReady||engineBusy)return;
 engineBusy=true;engineSearchMode='reply';$('storyMatchStatus').textContent='حریف مقابل در حال فکر کردن است…';
 worker.postMessage('position fen '+game.fen());
 const ms=stage.level===100?9000:Math.round(900+stage.level*65);
 worker.postMessage('go movetime '+ms);
 engineTimer=setTimeout(()=>{if(engineBusy){$('storyMatchStatus').textContent='پاسخ حریف به‌موقع نرسید. ربات متوقف شد؛ برای تلاش دوباره مسابقه را از نو آغاز کن.';stopEngine()}},Math.max(20000,ms+10000));
}
function stopEngine(){clearTimeout(engineTimer);if(worker){try{worker.postMessage('quit');worker.terminate()}catch{}worker=null}engineReady=false;engineBusy=false;engineSearchMode='idle';latestEngineInfo=null;pendingMoveAnalysis=null}
function finishMatch(extra=''){
 stopEngine();const result=game.in_checkmate()?(game.turn()==='w'?'باخت شخصیت داستانی':'برد شخصیت داستانی'):game.in_draw()?'مساوی':extra||'بازی پایان یافت';
 const pgn=game.pgn();const playerWon=game.in_checkmate()&&game.turn()==='b';const resultKey=playerWon?'win':game.in_checkmate()?'loss':game.in_draw()?'draw':extra==='با تسلیم بازیکن'?'resigned':'finished';saveComplete(resultKey);
 const v=matchView();v.innerHTML='<button id="matchResultBack" class="back-btn">→ بازگشت به جزیره</button><div class="match-end-card"><span>♛</span><small>ROYAL CHESS · نتیجهٔ واقعی</small><h1>'+result+'</h1><p>'+current.name+' · '+stage.title+'</p><p>تعداد حرکت‌ها: '+game.history().length+'</p><pre>'+pgn+'</pre>'+'<p class="story-retry-note">'+(playerWon?'پیروزی واقعی ثبت شد.':'نتیجهٔ واقعی ثبت شد؛ این تجربه هم بخشی از مسیر داستان است.')+'</p><button id="matchResultContinue">ادامهٔ داستان ←</button>'+'</div>';
 $('matchResultBack').onclick=()=>renderIsland(current);$('matchResultContinue').onclick=()=>showScene('outro',result);
}
document.addEventListener('click',e=>{const b=e.target.closest('#openArmanStory');if(!b)return;e.preventDefault();e.stopImmediatePropagation();renderHub()},true);
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement&&e.target.classList.contains('mentor-face')){e.target.hidden=true;const p=e.target.parentElement;if(p){p.classList.add('portrait-fallback');const card=p.closest('.mentor-card');p.dataset.initials=card?.querySelector('.mentor-card-copy b')?.textContent?.trim()==='آرمان'?'آر':card?.querySelector('.mentor-card-copy b')?.textContent?.trim()==='آذر'?'آذ':'را'}}},true);

// بازگشت یکپارچه با کشیدن انگشت از هر دو لبه؛ برای تمام صفحات آکادمی
let edgeTouch=null;
function academyEdgeBack(){
 const popup=$('storyMentorPopup');if(popup&&!popup.hidden){popup.hidden=true;clearTimeout(mentorPopupTimer);return true}
 const dialog=$('islandStoryDialog');if(dialog&&!dialog.hidden){dialog.hidden=true;renderIsland(current);return true}
 const match=$('storyMatchView');if(match&&!match.hidden){const back=$('matchExit')||$('matchResultBack');if(back){back.click();return true}}
 const island=$('legendaryIslandsView');if(island&&!island.hidden){if(current)renderHub();else $('islandHubBack')?.click();return true}
 const story=$('armanStoryView');if(story&&!story.hidden){$('storyBackHome')?.click();return true}
 const lesson=$('lessonView');if(lesson&&!lesson.hidden){$('backHome')?.click();return true}
 const legend=$('legendView');if(legend&&!legend.hidden){$('legendBack')?.click();return true}
 const home=$('homeView');if(home&&!home.hidden)return false;
 return false;
}
window.RoyalAcademyHandleBack=academyEdgeBack;
// Capacitor MainActivity calls this exact bridge name for Android system/edge-back gestures.
window.RoyalChessHandleBack=academyEdgeBack;
let edgeBackConsumed=false;
document.addEventListener('touchstart',e=>{edgeBackConsumed=false;if(!e.touches||e.touches.length!==1)return;const t=e.touches[0];edgeTouch={x:t.clientX,y:t.clientY,w:window.innerWidth,active:t.clientX<44||t.clientX>window.innerWidth-44}}, {passive:true});
document.addEventListener('touchmove',e=>{
 if(!edgeTouch||!edgeTouch.active||!e.touches||e.touches.length!==1)return;
 const t=e.touches[0],dx=t.clientX-edgeTouch.x,dy=t.clientY-edgeTouch.y;
 if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.25){edgeTouch.claimed=true;if(e.cancelable)e.preventDefault()}
},{passive:false});
document.addEventListener('touchend',e=>{
 if(!edgeTouch||!e.changedTouches||!e.changedTouches.length)return;
 const t=e.changedTouches[0],dx=t.clientX-edgeTouch.x,dy=t.clientY-edgeTouch.y;
 const fromLeft=edgeTouch.x<44&&dx>72,fromRight=edgeTouch.x>edgeTouch.w-44&&dx< -72;
 const claimed=edgeTouch.claimed;edgeTouch=null;
 if(edgeBackConsumed||(!fromLeft&&!fromRight)||Math.abs(dy)>75)return;
 edgeBackConsumed=true;academyEdgeBack();
},{passive:true});
document.addEventListener('touchcancel',()=>{edgeTouch=null},{passive:true});
window.addEventListener('popstate',academyEdgeBack);

window.ROYAL_LEGENDARY_ISLANDS=islands;
window.ROYAL_ACADEMY_STORY_API={startStage(stage){beginStory(islands[0],stage.id)}};
})();
