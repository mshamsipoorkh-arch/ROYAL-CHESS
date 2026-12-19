import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const [html, app, build, sw, enhancements, manifest, icon, pkg, pieceFamilies, css, uxCss] = await Promise.all([
  read('index.html'), read('app.js'), read('scripts/build-web.mjs'), read('sw.js'), read('royal-enhancements.js'), read('manifest.json'), read('assets/icon.svg'), read('package.json'), read('assets/royal-chess/piece-families.js'), read('royal-customization-gallery.css'), read('royal-ux-polish.css')
]);
const pieceRegistry={ChessmenPieceSets:{'classic-staunton':{marker:'preserved'}}};
runInNewContext(pieceFamilies,{window:pieceRegistry});
assert.equal(pieceRegistry.ChessmenPieceSets['classic-staunton'].marker,'preserved','original Staunton family remains untouched');
for(const family of ['neo-classic','royal-ornate'])assert.equal(Object.keys(pieceRegistry.ChessmenPieceSets[family].pieces).length,12,family+' supplies six pieces for both colors');
assert.ok(pkg.includes('"version": "1.0.0"'), 'package metadata is promoted to stable 1.0.0');
assert.ok(manifest.includes('./assets/icon.svg') && icon.includes('viewBox="0 0 512 512"'), 'stable app manifest points to the custom square launcher icon');
assert.ok(build.includes('assets/royal-chess-queen-icon.jpg') && build.includes('assets/app-icon.jpg') && !build.includes('approved-pack/arman/portrait.png'), 'web app icon uses the royal queen artwork, not a mentor portrait');
assert.ok(sw.includes('./assets/app-icon.jpg') && /royal-chess-shell-v\d+/.test(sw), 'royal queen app icon is cached offline');
assert.ok(html.includes('class="top-brand-mark"') && html.includes('application-name'), 'home screen carries the stable Royal Chess brand identity');
const menu = html.slice(html.indexOf('<div class="home-menu royal-main-menu">'), html.indexOf('<div class="home-footer-note">'));
assert.ok(menu.includes('id="openAcademy"') && menu.indexOf('id="openBluetoothDuel"') < menu.indexOf('id="openAcademy"') && menu.indexOf('id="openAcademy"') < menu.indexOf('id="settingsOpenTile"'), 'Academy card sits after Bluetooth duel and before Settings');
assert.ok(html.includes('id="academyScreen"') && html.includes('id="academyFrame"') && html.includes('./academy-standalone/index.html'), 'Home opens the integrated full-screen academy');
assert.ok(app.includes("$('openAcademy')?.addEventListener('click',openAcademy)") && app.includes('function closeAcademy()'), 'Academy entry and back navigation are connected');
assert.ok(app.includes('window.RoyalChessHandleBack=()=>') && app.includes('RoyalAcademyHandleBack?.()===true'), 'Android system back gesture routes through every app screen and into Academy navigation');
assert.ok(!app.includes('appEdgeTouch') && !app.includes('fromLeft') && !app.includes('fromRight'), 'WebView must not synthesize a second back action from side-touch gestures');
assert.ok(app.includes('lastBackDispatchAt') && app.includes('now-lastBackDispatchAt<500'), 'duplicate native back events from one edge gesture are debounced');
assert.ok(app.includes("capacitorApp?.addListener?.('backButton'"), 'native Android back remains routed through the Capacitor back event');
assert.ok(build.includes("cp(join(root, 'academy-standalone'), join(out, 'academy-standalone')"), 'Academy files are included in the Android web build');
assert.ok(sw.includes('./academy-standalone/index.html') && sw.includes('./academy-standalone/vendor/chess.js'), 'Academy HTML and chess rules library are precached for offline use');
assert.ok(sw.includes('./academy-standalone/legend-puzzles.js'), 'generated Legend curriculum is precached for offline use');
assert.ok(build.includes('build-legend-puzzles.mjs') && build.includes('legend-puzzles.js'), 'Android/web build generates and bundles the CC0 multi-motif Legend curriculum');
assert.ok(menu.includes('id="enterArena"'), 'AI play remains on home');
assert.ok(html.indexOf('id="enterArena"') < html.indexOf('id="openBluetoothDuel"'), 'AI card precedes Bluetooth duel card in the actual home markup');
assert.ok(!html.includes('\\n'), 'Settings markup must not render literal escaped newline sequences');
assert.ok(menu.includes('id="openHistory"') && menu.includes('سوابق و تحلیل بازی‌ها'), 'History and analysis remains on home');
assert.ok(menu.includes('id="settingsOpenTile"') && menu.includes('تنظیمات'), 'Settings remains on home');
for (const removed of ['openOnline','openTournament','openEngineUpdates','openProfile','royal-extra-menu']) {
  assert.ok(!html.includes(removed), removed + ' must be removed from the interface');
}
assert.ok(!html.includes('engine-updater.js'), 'Updater script must not ship');
assert.ok(!build.includes('engine-updater.js'), 'Updater must not be copied into Android bundle');
assert.ok(!sw.includes('royal-chess-engine-updates'), 'Service worker must not retain update cache');
assert.ok(/royal-chess-shell-v\d+/.test(sw), 'Shell cache must be versioned');
assert.ok(app.includes("new URL('./engine/runtime/stockfish.js',document.baseURI)"), 'Android loads the Stockfish worker directly from its colocated JS/WASM runtime');
assert.ok(!app.includes("./engine/stockfish-loader.js"), 'No intermediate importScripts worker wrapper is used');
assert.ok(sw.includes("'./engine/runtime/stockfish.js'") && sw.includes("'./engine/runtime/stockfish.wasm'"), 'Service worker precaches direct Stockfish JS and WASM');
assert.ok(/royal-chess-shell-v\d+/.test(sw), 'Settings and icon changes invalidate previous shell cache');
assert.ok(app.includes("$('enterArena').addEventListener('click',enterArena)"), 'AI entry remains connected directly to the standard arena');
assert.ok(app.includes("$('openHistory').addEventListener('click',showHistory)"), 'History entry remains connected');
assert.ok(app.includes("$('settingsOpenTile').addEventListener('click',openSettings)"), 'Settings entry remains connected');
assert.ok(app.includes("localStorage.setItem('royal.level',String(skill))"), 'Difficulty persistence remains');
assert.ok(html.includes('id="boardStyle"') && ['classic','emerald','midnight','walnut','marble','sapphire','ruby','amethyst','obsidian'].every(id=>html.includes('value="'+id+'"')), 'Nine distinct board themes are selectable');
assert.ok(html.includes('id="pieceStyle"') && ['classic-staunton','neo-classic','royal-ornate','unicode'].every(id=>html.includes('value="'+id+'"')), 'Three independent SVG families plus Unicode symbols are selectable');
assert.ok(!html.includes('customization-preview') && !html.includes('boardThemePreview') && !html.includes('pieceThemePreview'), 'Live customization preview is removed to keep settings compact');
assert.ok(html.includes('id="chooseUserMusic"') && html.includes('id="userMusicFile"') && html.includes('id="musicPlayPause"'), 'Phone music picker and playback controls remain available');
assert.ok(app.includes("p.classList.add('style-'+pieceStyle)"), 'Selected piece appearance is applied to pieces already on the board');
assert.ok(html.includes('id="musicTrack"') && html.includes('id="musicVolume"'), 'Music source and volume controls remain in settings');
assert.ok(app.includes("board.classList.add('theme-'+boardStyle)") && app.includes("localStorage.setItem('royal.boardStyle'"), 'Board theme selection applies and persists');
assert.ok(app.includes("span.className='piece '+(p.color==='w'?'white':'black')+' style-'+activePieceStyle") && app.includes("activePieceStyle!=='unicode'"), 'Piece appearance is applied to newly rendered pieces');

assert.ok(/royal-chess-shell-v\d+/.test(sw) && sw.includes('./royal-customization-gallery.css?v=1'), 'Refined customization stylesheet is cached for offline use');
assert.ok(html.includes('id="playerColor"') && html.includes('value="w">سفید') && html.includes('value="b">سیاه'), 'Player can choose White or Black');
assert.ok(app.includes("localStorage.setItem('royal.color',playerColor)"), 'Player color preference persists');
assert.ok(app.includes("game.turn()===playerColor||game.game_over()"), 'AI moves whenever it is not the selected player color');
assert.ok(app.includes("if(playerColor==='b')requestEngineMove()"), 'AI opens the game when player chooses Black');
const enterArenaBlock=app.slice(app.indexOf('async function enterArena(){'),app.indexOf('async function leaveArena('));
assert.ok(enterArenaBlock.includes("$('playerColor').value=playerColor") && enterArenaBlock.includes('fresh();'), 'Entering AI arena always starts a new game using saved color and level');
assert.ok(app.includes("else fresh();});") && app.includes("if(gameScreen.hidden)enterArena();else fresh();"), 'Selecting a difficulty automatically starts a fresh game');
assert.ok(app.includes("closeUnfinishedMatch") && app.includes("fresh();leaveArena()"), 'Saving a new level closes an unfinished match and returns home');
const fa = enhancements.slice(enhancements.indexOf('const homeFa ='), enhancements.indexOf('const homeEn ='));
const en = enhancements.slice(enhancements.indexOf('const homeEn ='), enhancements.indexOf('function applyLanguage'));
assert.equal((fa.match(/\['/g) || []).length, 6, 'Persian home translations match six home cards');
assert.equal((en.match(/\['/g) || []).length, 6, 'English home translations match six home cards');
assert.ok(fa.includes('آکادمی شطرنج') && fa.includes('سوابق بازی‌ها و تحلیل') && fa.includes('تنظیمات'), 'Persian home labels retain Academy, history and settings');
assert.ok(fa.indexOf("['بازی با هوش مصنوعی'") < fa.indexOf("['دوئل بلوتوث'") && fa.indexOf("['دوئل بلوتوث'") < fa.indexOf("['آکادمی شطرنج'"), 'Persian labels follow AI, Bluetooth, then Academy order');
assert.ok(en.includes('Chess Academy') && en.includes('Game history & analysis') && en.includes('Settings'), 'English home labels retain Academy, history and settings');
assert.ok(en.indexOf("['Play against AI'") < en.indexOf("['Bluetooth duel'") && en.indexOf("['Bluetooth duel'") < en.indexOf("['Chess Academy'"), 'English labels follow AI, Bluetooth, then Academy card order');
assert.ok(enhancements.includes('دوئل بلوتوث') && enhancements.includes('Bluetooth duel'), 'Bluetooth duel is localized in both languages');

assert.ok(app.includes("go depth 11"), 'professional review uses a deeper local AI search');
assert.ok(app.includes("analysisCurrent.phase==='before'") && app.includes("analysisCurrent.after"), 'each move is compared before and after');
assert.ok(app.includes('اشتباه فاحش') && app.includes('میانگین افت ارزیابی'), 'analysis grades moves and summarizes the game');
assert.ok(app.includes('پیشنهاد هوش مصنوعی') && !app.includes('پیشنهاد Stockfish'), 'player-facing analysis uses friendly AI language');

assert.ok(menu.includes('id="openBluetoothDuel"') && html.includes('id="bluetoothModal"'), 'Bluetooth duel entry and setup dialog are present');
assert.ok(app.includes('Bluetooth Classic duel:') && app.includes("type:'move'") && app.includes('m.before!==game.fen()'), 'Bluetooth protocol validates and synchronizes legal moves against the expected position');
assert.ok(app.includes("if(duelActive||!game||game.turn()===playerColor||game.game_over())"), 'AI never moves during Bluetooth duel and waits for the selected player color turn');
assert.ok(app.includes("if(duelActive){message.textContent='برای شروع بازی تازه"), 'new game cannot desynchronize a live duel');
assert.ok(html.includes('piece-families.js') && sw.includes('./assets/royal-chess/piece-families.js'), 'independent SVG piece families are loaded and cached offline');
assert.ok(app.includes('window.ChessmenPieceSets[activePieceStyle]'), 'selected family chooses its own SVG art instead of reusing the Staunton set');
assert.ok(app.includes("pieceStyle!=='unicode'&&art"), 'changing the selector immediately swaps the live SVG artwork');
assert.ok(['neo-classic','royal-ornate'].every(id=>css.includes('.piece.style-'+id)), 'new piece families have dedicated visual styling');
assert.ok(app.includes('function readAcademyProgress()') && app.includes("royal.academy.standalone.v2"), 'player profile reads the real standalone Academy progress store');
assert.ok(app.includes('cleanSolved') && app.includes('p.clean>=p.required'), 'clean mastery is calculated from independent solves and real per-pack thresholds');
assert.ok(app.includes("['fork','pin','skewer'].includes(p.id)"), 'profile evaluates the three actual foundation packs');
assert.ok(html.includes('id="profileAcademy"') && html.includes('id="profileAcademyNote"'), 'profile includes an Academy skill progress area and an explanatory note');
assert.ok(!app.includes("['🔥','سه برد پیاپی',false]") && !app.includes("['🧠','استاد معماها',false]") && !app.includes("['🏆','قهرمان تورنمنت',false]"), 'profile no longer displays permanently hard-coded placeholder achievements');
assert.ok(app.includes('function saveAnalysisReport()') && app.includes("royal.analysis.reports"), 'completed engine reviews are persisted locally as coach reports');
assert.ok(app.includes('analysisResults.length!==reviewMoves.length') && app.includes('saveAnalysisReport();'), 'only complete move-by-move analyses are saved as full reports');
assert.ok(app.includes('profileCoachNote') && app.includes('reviewFlags'), 'player profile summarizes stored coach findings without inventing tactical labels');
assert.ok(app.includes('coachNote:note') && app.includes("هوش مصنوعی ادامهٔ دقیق‌تری را پیشنهاد می‌دهد"), 'saved coach notes are grounded in the best move returned by local engine analysis');
assert.ok(app.includes('analysisCurrent.pv=') && app.includes('خط محاسبه‌شدهٔ هوش مصنوعی'), 'analysis coach displays the validated local-engine principal variation in Persian');
assert.ok(app.includes('pvSan') && app.includes('pv:Array.isArray(r.pv)'), 'saved coach reports retain a replayable principal variation');
assert.ok(app.includes('item.color===report.playerColor') && app.includes('playerColor,updatedAt'), "profile weakness counts are restricted to the human player's own moves");

assert.ok(html.includes('id="profileCoachNote"'), 'player profile contains the saved coach report summary');
assert.ok(app.includes("royal.academy.attempts.v1") && app.includes("e.event==='completed'"), 'profile reads real append-only Academy attempt evidence');
assert.ok(app.includes("skillNames={fork:'چنگال'") && app.includes("completed.length>=3"), 'tactical skill map uses a defined taxonomy and minimum evidence threshold');
assert.ok(app.includes("skill.rate===null?0:Math.round(skill.rate*100)") && app.includes('academy.skills.find(s=>s.completed>=3)'), 'skill mastery and training focus are derived from independent completed attempts');
assert.ok(app.includes("event==='wrong_move'||e.event==='illegal_move'") && app.includes("e.event==='hint_used'") && app.includes("e.event==='solution_revealed'"), 'skill evidence distinguishes errors, hints, and revealed solutions');
assert.ok(app.includes("events.slice(-5000)")===false, 'bounded event retention is enforced by the Academy controller rather than duplicated in profile code');


console.log('PASS: independent SVG families, offline cache, piece selection, and existing navigation/engine/Bluetooth regressions.');

assert.ok(app.includes("reviewIndex=0"), 'analysis review opens at the first move');
assert.ok(app.includes("if(reviewIndex>=reviewMoves.length-1){reviewIndex=0;showReviewPosition();}"), 'autoplay restarts from the first move when already at the end');
assert.ok(html.includes('ai-warrior.svg') && html.includes('ROYAL AI') && html.includes('<b>19</b>'), 'game opponent shows the current Royal AI identity and version');
assert.ok(!html.includes('STOCKFISH <b>18</b>') && !html.includes('موتور Stockfish'), 'outdated Stockfish 18 branding is removed from player-facing UI');

assert.ok(html.includes('royal-ux-polish.css?v=1'), 'unified UX polish stylesheet is linked in the app shell');
assert.ok(build.includes("'royal-ux-polish.css'"), 'unified UX polish stylesheet is copied into the offline web and Android bundle');
assert.ok(sw.includes('./royal-ux-polish.css?v=1') && /royal-chess-shell-v\d+/.test(sw), 'new visual layer is precached and invalidates the previous offline shell');
assert.ok(uxCss.includes('prefers-reduced-motion') && uxCss.includes('focus-visible') && uxCss.includes('max-height:700px'), 'UX polish covers accessibility, reduced motion and short-screen layouts');

const aboutCard=menu.indexOf('id="openAbout"'),settingsCard=menu.indexOf('id="settingsOpenTile"');
assert.ok(aboutCard>settingsCard && menu.includes('دربارهٔ بازی'), 'About the Game is the final card in the home menu');
assert.ok(html.includes('id="aboutModal"') && html.includes('id="aboutContentFa"') && html.includes('id="aboutContentEn"'), 'About dialog provides Persian and English content');
assert.ok(app.includes("$('openAbout').addEventListener('click',openAbout)") && app.includes("$('aboutClose').addEventListener('click',closeAbout)"), 'About dialog opens and closes from working controls');
assert.ok(app.includes("const english=document.documentElement.lang==='en'"), 'About dialog selects its language from the active app language without an undeclared helper');
assert.ok(app.includes("aboutModal:()=>document.getElementById('aboutClose')?.click()"), 'Android back closes the About dialog before leaving the screen');
assert.ok(['chess.js 0.10.3','Stockfish.js 19.0.2','Stockfish.js 18.0.8','Armando Hernández Marroquín','Lichess','manoletre/chess-puzzles-1k'].every(v=>html.includes(v)), 'About dialog identifies the implemented third-party engines, rules, artwork and puzzle sources');
assert.ok(build.includes("'CREDITS_AND_LICENSES.md'"), 'Credits and licences document is included in the offline web and Android bundle');
const shellCacheVersion=Number(sw.match(/royal-chess-shell-v(\d+)/)?.[1]||0);
assert.ok(shellCacheVersion>=98, 'Removed module invalidates the previous offline shell cache');
const removedModuleTokens=['champions'+'Hall','open'+'Champions'+'Hall','hall'+'-of-'+'champions','hall'+'-sovereign'+'-mobile','legend'+'-personality','legend'+'-portraits',String.fromCharCode(1578,1575,1604,1575,1585,32,1605,1588,1575,1607,1740,1585),String.fromCharCode(72,97,108,108,32,111,102,32,67,104,97,109,112,105,111,110,115)];
assert.ok(removedModuleTokens.every(token=>!(html+app+build+sw+enhancements).includes(token)), 'Removed module has no active interface, runtime, build or cache references');



const homeVisualCss=await read('royal-emerald-reference.css');
const mobileInterfaceCss=await read('royal-mobile-interface.css');
assert.ok(homeVisualCss.includes('royal-emerald-scene.svg')&&sw.includes('./assets/royal-emerald-scene.svg'),'the portrait palace artwork is bundled and precached beneath the live home controls');
assert.ok(html.includes('royal-emerald-reference.css?v=emerald-layout-09')&&sw.includes('royal-emerald-reference.css?v=emerald-layout-09'),'home background stylesheet and offline cache versions match');
assert.ok(homeVisualCss.includes('min-width:701px')&&homeVisualCss.includes('orientation:portrait'),'home layout has a dedicated tablet-portrait composition');
assert.ok(homeVisualCss.includes('orientation:landscape')&&mobileInterfaceCss.includes('orientation:landscape'),'home and game layouts provide explicit landscape adaptations');

const androidWorkflow=await read('.github/workflows/android-apk.yml');
assert.equal(JSON.parse(manifest).orientation,'any','PWA must allow portrait and landscape layouts');
assert.ok(androidWorkflow.includes('android:largeScreens="true"')&&androidWorkflow.includes('android:xlargeScreens="true"'),'Android package must be installable on tablets and large screens');
const activityStart=androidWorkflow.indexOf("cat > android/app/src/main/java/com/royalchess/app/MainActivity.java <<'JAVA'");
const activityEnd=androidWorkflow.indexOf('\n          JAVA',activityStart);
const activitySource=androidWorkflow.slice(activityStart,activityEnd);
assert.ok(activitySource.includes('ActivityInfo.SCREEN_ORIENTATION_FULL_SENSOR')&&!activitySource.includes('SCREEN_ORIENTATION_PORTRAIT'),'Android activity must follow all supported device orientations');
console.log('PASS: Android phone/tablet screen support and full-sensor orientation.');

assert.ok(app.includes("analysisCurrent.phase==='after'?analysisCurrent.after:analysisCurrent.before")&&app.includes('evaluationFen.split(/\\s+/)[1]'),'analysis evaluation must use the side to move in the historical position, not the final game turn');

assert.ok(!html.includes('نسخهٔ پایدار'),'the app must not claim stable release status before real-device release gates pass');
