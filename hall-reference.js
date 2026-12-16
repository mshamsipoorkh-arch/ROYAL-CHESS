/* Interactive hit areas over the two exact reference artworks. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const shell=$('championsHall')?.querySelector('.champions-shell');
const grid=$('championsGrid');
if(!shell||!grid)return;
const layer=document.createElement('div');
layer.className='hall-reference-hitlayer';
layer.setAttribute('aria-label','کنترل‌های تالار مشاهیر');
const make=(cls,label,fn)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-label',label);b.addEventListener('click',fn);layer.appendChild(b);return b;};
const getCards=()=>[...grid.querySelectorAll('[data-champion]')];
for(let i=0;i<10;i++){
 make('hall-card-hit','انتخاب '+['بابی فیشر','گری کاسپاروف','میخائیل تال','آناتولی کارپف','کاپابلانکا','الکساندر آلخین','ویشواناتان آناند','مگنوس کارلسن','یودیت پولگار','ربات خشمگین'][i],()=>{
   const card=getCards()[i];if(card)card.click();
 });
}
make('hall-back-hit','بازگشت به صفحهٔ ورودی تالار',()=> $('championsBack')?.click());
make('hall-bio-hit','زندگی‌نامه و افتخارات',()=>{
 const d=$('championDetail');if(!d)return;
 const copy=d.querySelector('.legend-detail-copy');
 if(copy){const title=copy.querySelector('h2')?.textContent||'زندگی‌نامه';const body=copy.querySelector('.legend-detail-bio')?.textContent||'اطلاعات این استاد';window.alert(title+'\n\n'+body);}
});
make('hall-start-hit','شروع مسابقه با قهرمان انتخاب‌شده',()=> $('legendStartMatch')?.click());
make('hall-challenge-hit','چالش اختصاصی قهرمان',()=>{
 const d=$('championDetail');const challenge=d?.querySelector('.legend-challenge-box b')?.textContent||'چالش این قهرمان';
 window.alert('چالش اختصاصی\n\n'+challenge);
});
shell.appendChild(layer);
})();