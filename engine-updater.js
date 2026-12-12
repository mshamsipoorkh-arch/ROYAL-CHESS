/* ROYAL CHESS — official Stockfish.js release updater.
   Downloads only the upstream Lite Single browser build and verifies GitHub SHA-256 digests
   before placing the paired JS/WASM files in the dedicated engine cache. */
(() => {
  'use strict';
  const API = 'https://api.github.com/repos/nmrugg/stockfish.js/releases/latest';
  const CACHE_NAME = 'royal-chess-engine-updates';
  const ENGINE_JS = new URL('./engine/runtime/stockfish.js', document.baseURI);
  const ENGINE_WASM = new URL('./engine/runtime/stockfish.wasm', document.baseURI);
  const $ = id => document.getElementById(id);
  const currentVersion = () => localStorage.getItem('royal.engine.version') || '18.0.8';
  const compare = (a,b) => {
    const aa=String(a).replace(/^v/,'').split('.').map(Number), bb=String(b).replace(/^v/,'').split('.').map(Number);
    for(let i=0;i<Math.max(aa.length,bb.length);i++){const d=(aa[i]||0)-(bb[i]||0);if(d)return Math.sign(d);}
    return 0;
  };
  const formatSize = n => n < 1048576 ? Math.round(n/1024)+' KB' : (n/1048576).toFixed(1)+' MB';
  const digest = async buffer => {
    if(!crypto.subtle) throw new Error('این نسخهٔ اندروید امکان بررسی امن فایل را ندارد.');
    const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256',buffer));
    return 'sha256:'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  };
  function addPanel(){
    const modal=document.querySelector('.settings-modal');
    if(!modal || $('engineUpdatePanel')) return;
    const panel=document.createElement('section');
    panel.id='engineUpdatePanel';
    panel.className='engine-update-panel';
    panel.innerHTML='<div class="engine-update-head"><span>♟</span><div><b>به‌روزرسانی موتور شطرنج</b><small>دریافت مستقیم از انتشار رسمی Stockfish.js</small></div></div><div class="engine-update-meta"><span>نسخهٔ نصب‌شده</span><b id="engineCurrentVersion">Stockfish '+currentVersion()+'</b></div><p id="engineUpdateStatus" role="status">برای بررسی نسخهٔ تازه، دکمهٔ زیر را لمس کنید.</p><div class="engine-update-actions"><button type="button" class="secondary-btn" id="engineCheckUpdate">بررسی نسخهٔ جدید</button><button type="button" class="primary-btn" id="engineInstallUpdate" disabled>دریافت و نصب موتور</button></div><button type="button" class="engine-restore" id="engineRestoreBuiltIn">بازگشت به موتور اصلی برنامه (18.0.8)</button>';
    const save=$('settingsSave');
    modal.insertBefore(panel,save||null);
    const style=document.createElement('style');
    style.textContent='.engine-update-panel{margin:18px 0;padding:15px;border:1px solid #a58a4d;border-radius:14px;background:linear-gradient(145deg,#172e20,#0b1710);color:#f3e8ce}.engine-update-head{display:flex;align-items:center;gap:11px}.engine-update-head>span{font-size:30px;color:#dfc078}.engine-update-head b,.engine-update-head small{display:block}.engine-update-head small,.engine-update-meta,.engine-update-panel p{color:#c4cfbf;font-size:12px;line-height:1.8}.engine-update-meta{display:flex;justify-content:space-between;gap:8px;margin-top:12px}.engine-update-meta b{color:#e8d39b}.engine-update-actions{display:grid;grid-template-columns:1fr;gap:8px}.engine-update-actions button{width:100%;min-height:42px}.engine-update-actions button:disabled{opacity:.45}.engine-restore{margin-top:10px;border:0;background:transparent;color:#c6b47f;text-decoration:underline;font:inherit;font-size:11px;cursor:pointer}.engine-update-panel p{margin:9px 0}.engine-update-panel .is-error{color:#ffb5a8}.engine-update-panel .is-ok{color:#bde2a9}';
    document.head.appendChild(style);
    $('engineCheckUpdate').addEventListener('click',checkLatest);
    $('engineInstallUpdate').addEventListener('click',installLatest);
    $('engineRestoreBuiltIn').addEventListener('click',restoreBuiltIn);
  }
  let latest=null;
  function message(text,kind=''){
    const el=$('engineUpdateStatus');if(!el)return;
    el.textContent=text;el.className=kind;
  }
  async function checkLatest(){
    const check=$('engineCheckUpdate'), install=$('engineInstallUpdate');
    check.disabled=true;install.disabled=true;message('در حال بررسی انتشار رسمی GitHub…');
    try{
      const response=await fetch(API,{headers:{Accept:'application/vnd.github+json'},cache:'no-store'});
      if(!response.ok)throw new Error('GitHub پاسخ '+response.status+' برگرداند.');
      const release=await response.json(), tag=String(release.tag_name||'').replace(/^v/,'');
      const js=release.assets?.find(a=>a.name===`stockfish-${tag}-lite-single.js`);
      const wasm=release.assets?.find(a=>a.name===`stockfish-${tag}-lite-single.wasm`);
      if(!tag||!js||!wasm)throw new Error('فایل‌های سازگار Lite Single در انتشار جدید پیدا نشد.');
      if(!js.digest?.startsWith('sha256:')||!wasm.digest?.startsWith('sha256:'))throw new Error('انتشار رسمی فاقد اثرانگشت SHA-256 قابل بررسی است؛ نصب برای امنیت متوقف شد.');
      latest={version:tag,js,wasm};
      if(compare(tag,currentVersion())<=0){
        message('موتور شما به‌روز است؛ نسخهٔ نصب‌شده '+currentVersion()+'.','is-ok');
      }else{
        message('نسخهٔ جدید '+tag+' آماده است · حجم تقریبی '+formatSize(js.size+wasm.size)+'.','is-ok');
        install.disabled=false;
      }
    }catch(error){latest=null;message('بررسی ناموفق بود: '+error.message+' اتصال اینترنت را بررسی کنید.','is-error');}
    finally{check.disabled=false;}
  }
  async function downloadAsset(asset){
    const response=await fetch(asset.browser_download_url,{cache:'no-store'});
    if(!response.ok)throw new Error('دریافت '+asset.name+' ناموفق بود (HTTP '+response.status+').');
    const buffer=await response.arrayBuffer();
    if(buffer.byteLength!==asset.size)throw new Error('اندازهٔ فایل '+asset.name+' با اطلاعات GitHub مطابقت ندارد.');
    if(await digest(buffer)!==asset.digest)throw new Error('بررسی SHA-256 فایل '+asset.name+' ناموفق بود؛ فایل نصب نشد.');
    return new Response(buffer,{headers:{'Content-Type':asset.name.endsWith('.wasm')?'application/wasm':'text/javascript','Content-Length':String(buffer.byteLength),'X-Royal-Engine-Version':latest.version}});
  }
  async function installLatest(){
    if(!latest)return;
    if(document.querySelector('#gameScreen:not([hidden])')&&!confirm('برای فعال‌شدن موتور جدید، برنامه دوباره بارگذاری می‌شود و بازیِ در حال انجام ممکن است از دست برود. ادامه می‌دهید؟'))return;
    const button=$('engineInstallUpdate');button.disabled=true;$('engineCheckUpdate').disabled=true;
    try{
      message('دریافت فایل‌های موتور '+latest.version+' آغاز شد…');
      const [js,wasm]=await Promise.all([downloadAsset(latest.js),downloadAsset(latest.wasm)]);
      // Both files are verified before either becomes active.
      const cache=await caches.open(CACHE_NAME);
      await cache.put(ENGINE_JS.href,js);
      try{await cache.put(ENGINE_WASM.href,wasm);}catch(error){await cache.delete(ENGINE_JS.href);throw error;}
      localStorage.setItem('royal.engine.version',latest.version);
      message('موتور '+latest.version+' با موفقیت بررسی و نصب شد. برای راه‌اندازی موتور جدید، برنامه اکنون دوباره بارگذاری می‌شود.','is-ok');
      setTimeout(()=>location.reload(),900);
    }catch(error){message('نصب انجام نشد و موتور قبلی حفظ شد: '+error.message,'is-error');button.disabled=false;$('engineCheckUpdate').disabled=false;}
  }
  async function restoreBuiltIn(){
    if(!confirm('موتور به نسخهٔ اصلی 18.0.8 بازگردد؟'))return;
    try{
      const cache=await caches.open(CACHE_NAME);await cache.delete(ENGINE_JS.href);await cache.delete(ENGINE_WASM.href);
      localStorage.removeItem('royal.engine.version');
      message('نسخهٔ اصلی 18.0.8 فعال شد؛ برنامه دوباره بارگذاری می‌شود.','is-ok');
      setTimeout(()=>location.reload(),700);
    }catch(error){message('بازگشت انجام نشد: '+error.message,'is-error');}
  }
  function showActualVersion(){
    const version=currentVersion(), label=$('engineCurrentVersion');
    if(label)label.textContent='Stockfish '+version;
    const target=$('engineStatus');
    if(!target)return;
    const update=()=>{if(target.textContent.includes('Stockfish 18'))target.textContent=target.textContent.replace('Stockfish 18','Stockfish '+version);};
    update();new MutationObserver(update).observe(target,{childList:true,subtree:true,characterData:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{addPanel();showActualVersion();});
  else {addPanel();showActualVersion();}
})();
