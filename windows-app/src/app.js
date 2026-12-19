'use strict';
const labels={home:'خانه',play:'میدان رقابت',club:'باشگاه مشاهیر',hall:'تالار مشاهیر',study:'اتاق مطالعه',archive:'آرشیو بازی‌ها',settings:'تنظیمات'};
function showView(name){
 if(!labels[name])return;
 document.querySelectorAll('.view').forEach(view=>view.classList.toggle('active',view.id==='view-'+name));
 document.querySelectorAll('.rail-btn').forEach(button=>button.classList.toggle('active',button.dataset.view===name));
 document.getElementById('current-section').textContent=labels[name];
}
document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>showView(button.dataset.view)));
document.querySelectorAll('[data-go]').forEach(button=>button.addEventListener('click',()=>showView(button.dataset.go)));
