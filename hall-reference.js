/* ROYAL CHESS — reference interaction adapter
   The reference artwork is presentation; all actions remain native, accessible controls. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const intro=$('championsIntro'),hall=$('championsHall'),grid=$('championsGrid'),detail=$('championDetail');
if(!intro||!hall||!grid||!detail)return;
document.documentElement.dataset.hallReference='ready';
const labelCards=()=>{
  intro.querySelectorAll('[data-intro-champion]').forEach((b,i)=>{
    b.dataset.referenceHotspot='entry-'+(i+1);
    b.setAttribute('aria-pressed',String(b.dataset.introChampion===window.RoyalChessSelectedLegend));
  });
  grid.querySelectorAll('[data-champion]').forEach((b,i)=>{
    b.dataset.referenceHotspot='hall-'+(i+1);
    b.setAttribute('aria-label',(b.querySelector('.legend-card-name')?.textContent||'قهرمان')+'؛ انتخاب برای مشاهدهٔ زندگی‌نامه و مسابقه');
    b.style.touchAction='manipulation';
  });
  const actions=[
    ['championsHome','hall-back'],
    ['championsSettings','hall-settings'],
    ['enterChampionsHall','entry-enter']
  ];
  actions.forEach(([id,role])=>{const el=$(id);if(el)el.dataset.referenceAction=role;});
};
const activate=(selector)=>{const el=detail.querySelector(selector);if(el){el.click();return true;}return false;};
detail.addEventListener('click',e=>{
  const action=e.target.closest('button');
  if(!action)return;
  if(action.matches('.legend-back-btn'))$('enterChampionsHall')?.focus();
  if(action.matches('.legend-start-btn,.legend-challenge-btn'))document.activeElement?.blur?.();
});
grid.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  const cards=[...grid.querySelectorAll('[data-champion]')],current=cards.indexOf(document.activeElement);
  if(current<0)return;
  e.preventDefault();cards[(current+(e.key==='ArrowRight'?1:-1)+cards.length)%cards.length]?.focus();
});
intro.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){const b=e.target.closest('[data-intro-champion]');if(b){e.preventDefault();b.click();}}
});
const observer=new MutationObserver(labelCards);
observer.observe(grid,{childList:true,subtree:true});
observer.observe(intro,{childList:true,subtree:true});
labelCards();
window.RoyalChessHallReference={ready:true,refresh:labelCards,activate};
})();