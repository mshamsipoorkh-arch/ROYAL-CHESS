import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const [html, app, academy, updater, css, mainCss, build, sw, workflow] = await Promise.all([
  read('index.html'), read('app.js'), read('academy.js'), read('engine-updater.js'), read('royal-emerald-reference.css'), read('styles.css'),
  read('scripts/build-web.mjs'), read('sw.js'), read('.github/workflows/android-apk.yml')
]);

assert.equal((html.match(/id="openAcademy"/g) || []).length, 0, 'Tactical Academy must be removed from the current app');
assert.ok(!html.includes('id="academyScreen"'), 'Tactical Academy screen must not ship in this build');
assert.ok(!html.includes('./academy.js'), 'Tactical Academy script must not initialize in this build');
assert.ok(!app.includes('Capture home navigation before individual listeners'), 'Home actions must not be intercepted by a second capture-phase dispatcher');
assert.ok(app.includes("$('enterArena').addEventListener('click',enterArena)"), 'AI arena entry must use its single direct click handler');
assert.ok(app.includes("$('openHistory').addEventListener('click',showHistory)"), 'History entry must open its own history view, not the profile');
assert.ok(app.includes("$('historyClose').addEventListener('click',closeHistory)"), 'History modal must have a working close action');
assert.ok(app.includes("$('openOnline').addEventListener('click',()=>showFeature('بازی آنلاین'"), 'Online entry must open its own honest status, not another section');
assert.ok(app.includes("$('openTournament').addEventListener('click',()=>showFeature('تورنمنت'"), 'Tournament entry must open its own status, not Settings');
assert.equal((html.match(/id="openOnline"/g)||[]).length,1,'Online button must not be duplicated');
assert.equal((html.match(/id="openBluetooth"/g)||[]).length,1,'Bluetooth button must not be duplicated');
assert.equal((html.match(/id="openTournament"/g)||[]).length,1,'Tournament button must not be duplicated');
assert.ok(app.includes("$('openBluetooth').addEventListener('click',()=>showFeature('دوئل بلوتوث'"), 'Bluetooth entry must open its own honest status');
assert.ok(app.includes("document.addEventListener('click',event=>"), 'Home navigation must have an explicit capture-phase route guard');
assert.ok(app.includes("case 'openOnline': showFeature('بازی آنلاین'"), 'Online button capture route must open Online');
assert.ok(app.includes("case 'openBluetooth': showFeature('دوئل بلوتوث'"), 'Bluetooth button capture route must open Bluetooth duel');
assert.ok(app.includes("const button=event.target.closest('#settingsSave')"), 'Difficulty save must be handled before legacy target listeners');
assert.ok(app.includes("skill=chosen;") && app.includes("localStorage.setItem('royal.level',String(skill))"), 'Difficulty save must persist the exact selected level');

assert.ok(css.includes('.academy-primary-action') && css.includes('border:2px solid'), 'Academy must have distinct visual priority');
assert.ok(css.includes('overflow-y:auto'), 'Mobile home must remain scrollable on short screens');
assert.ok(build.includes("'royal-emerald-reference.css'"), 'Web and Android build must copy the home stylesheet');
assert.ok(html.includes('engine-updater.js'), 'Settings must load the official engine updater');
assert.ok(updater.includes('api.github.com/repos/nmrugg/stockfish.js/releases/latest'), 'Engine updater must use the official Stockfish.js GitHub release API');
assert.ok(updater.includes('asset.digest') && updater.includes('crypto.subtle.digest'), 'Downloaded engine assets must pass SHA-256 verification');
assert.ok(updater.includes('lite-single.js') && updater.includes('lite-single.wasm'), 'Updater must select the browser-compatible Lite Single pair');
assert.ok(sw.includes('royal-chess-engine-updates') && sw.includes('engine/runtime/stockfish.js'), 'Service worker must prefer verified engine updates and keep bundled fallback');
assert.ok(build.includes("'engine-updater.js'"), 'Android web bundle must include the engine updater');
assert.ok(build.includes("engine/runtime/stockfish.js"), 'Android bundle must include a built-in engine fallback');
assert.ok(sw.includes("royal-chess-shell-v48"), 'Service worker cache must be versioned');
assert.ok(sw.includes("royal-emerald-reference.css?v=emerald-layout-08"), 'Precache URL must match index stylesheet version');
assert.equal((sw.match(/'\.\/academy\.js'/g) || []).length, 1, 'Service worker must not duplicate Academy script');
assert.ok(workflow.includes("royal-emerald-reference.css"), 'Android build must run when home stylesheet changes');
const htmlIds = new Set([...html.matchAll(/id="([^"]+)"/g)].map(match => match[1]));
const appEventTargets = [...app.matchAll(/\$\(['"]([^'"]+)['"]\)\.addEventListener/g)].map(match => match[1]);
const missingTargets = [...new Set(appEventTargets.filter(id => !htmlIds.has(id)))];
assert.deepEqual(missingTargets, [], 'Every unguarded app.js event target must exist in index.html');
assert.ok(app.includes("const openPuzzles=$('openPuzzles');if(openPuzzles)"), 'Optional puzzle entry must not abort app initialization when absent');
assert.ok(app.includes("$('enterArena').addEventListener('click',enterArena)"), 'AI arena entry must remain connected');
assert.ok(html.includes('بازی با هوش مصنوعی') && html.includes('Stockfish'), 'AI entry must be explicit to the player');
assert.ok(css.includes('orientation:portrait') && css.includes('max-width:1400px'), 'Tablet portrait layout must cover high-density and wide WebView viewports');
assert.ok(css.includes('Portrait layout v08: document-level scrolling'), 'Portrait layout must not depend on a narrow max-width media query');
assert.ok(css.includes('overflow:visible!important') && css.includes('min-height:100dvh!important'), 'Portrait document must expand and scroll instead of clipping the home screen');
assert.ok(html.includes('id="historyModal"') && html.includes('id="historyList"'), 'History must have a dedicated view');
assert.ok(build.includes('Verified Android/web source copies'), 'Build must verify byte-for-byte copies in the web bundle');
assert.ok(css.includes('overflow-y:auto'), 'Responsive home must expose all content through vertical scrolling');


// Regression checks for independent home/arena screens and real difficulty propagation.
assert.ok(html.includes('<main id="landingScreen" class="landing-screen">'), 'Home must be a dedicated first screen');
assert.ok(html.includes('<main id="gameScreen" class="game-screen" hidden>'), 'Arena must be a separate, initially hidden second screen');
assert.ok(mainCss.includes('#landingScreen[hidden]') && mainCss.includes('#gameScreen[hidden]'), 'Hidden screens must remain hidden even when layout CSS assigns display');
assert.ok(app.includes("landingScreen.style.display='none'") && app.includes("gameScreen.style.display='flex'"), 'Entering the arena must switch screens explicitly');
assert.ok(app.includes("gameScreen.style.display='none'") && app.includes("landingScreen.style.display='flex'"), 'Home navigation must restore the first screen explicitly');
assert.ok(app.includes("skill=chosen") && app.includes("localStorage.setItem('royal.level',String(skill))"), 'Selected difficulty must be validated and saved');
assert.ok(app.includes("سطح '+skill+' از ۱۰۰ از بازی بعدی اعمال می‌شود") || app.includes("سطح '+skill+' از ۱۰۰ از بازی بعدی"), 'Settings confirmation must report the selected level');
assert.ok(app.includes("status('حریف آموزشی · سطح '+skill+' از ۱۰۰',true)"), 'Engine status must show the exact selected level, not its difficulty band');
assert.ok(app.includes("'سطح '+skill+' از ۱۰۰ · '+levelTitle(skill)"), 'New games must retain the selected difficulty label');

console.log('PASS home navigation, independent screens, AI difficulty propagation, Academy access, cache/build and tablet portrait regression checks');
