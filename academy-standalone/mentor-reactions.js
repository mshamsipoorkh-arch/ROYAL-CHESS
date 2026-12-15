(()=>{'use strict';
let layer=null,closeTimer=null,serial=0;
const names={strategist:'آرمان',tactician:'آذر',endgame:'رادمان'};
const assets={strategist:'arman',tactician:'azar',endgame:'radman'};
function dismiss(){
 if(!layer)return;
 layer.classList.add('is-leaving');
 const current=layer;
 window.setTimeout(()=>{if(current.parentNode)current.remove();if(layer===current)layer=null},220);
 if(closeTimer)window.clearTimeout(closeTimer);
}
window.ROYAL_MENTOR_REACTION=(mentor,kind,message,mood)=>{
 const id=++serial;
 if(closeTimer)window.clearTimeout(closeTimer);
 if(layer)layer.remove();
 layer=document.createElement('section');
 layer.className='mentor-reaction';
 layer.setAttribute('role','status');
 layer.setAttribute('aria-live','assertive');
 const face=document.createElement('div');face.className='mentor-reaction-face';
 if(window.royalMentorFace)face.innerHTML=window.royalMentorFace(assets[mentor]||'arman',mood||(kind==='wrong'?'reflective':kind==='finish'?'smiling':'calm'),'mentor-face','چهرهٔ '+(names[mentor]||'استاد'));
 const copy=document.createElement('div');copy.className='mentor-reaction-copy';
 const kicker=document.createElement('small');kicker.className='mentor-reaction-kicker';kicker.textContent=(names[mentor]||'استاد')+(kind==='finish'?' · پایان موفق مرحله':' · واکنش به حرکت تو');
 const p=document.createElement('p');p.textContent=message;
 const close=document.createElement('button');close.type='button';close.className='mentor-reaction-close';close.setAttribute('aria-label','بستن گفت‌وگو');close.textContent='×';close.addEventListener('click',dismiss);
 copy.append(kicker,p,close);layer.append(face,copy);document.body.appendChild(layer);
 closeTimer=window.setTimeout(()=>{if(id===serial)dismiss()},6800);
};
})();