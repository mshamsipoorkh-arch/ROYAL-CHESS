// Premium Emerald home regression coverage
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const [html, app, build, sw, enhancements, premiumHome] = await Promise.all([
  read('index.html'), read('app.js'), read('scripts/build-web.mjs'), read('sw.js'), read('royal-enhancements.js'), read('royal-premium-home.css')
]);
const menu = html.slice(html.indexOf('<div class="home-menu royal-main-menu">'), html.indexOf('<div class="home-footer-note">'));
assert.ok(menu.includes('id="enterArena"'), 'AI play remains on home');
assert.ok(html.includes('royal-premium-home.css?v=royal-home-01'), 'Premium emerald home stylesheet is loaded');
assert.ok(build.includes("'royal-premium-home.css'"), 'Premium home stylesheet is copied into the web/Android bundle');
assert.ok(sw.includes("'./royal-premium-home.css?v=royal-home-01'") && sw.includes('royal-chess-shell-v53'), 'Premium home stylesheet is precached with a fresh shell cache');
assert.ok(premiumHome.includes('.royal-action:first-child') && premiumHome.includes('@media(max-width:700px)'), 'Premium home preserves a clear primary AI action and responsive mobile layout');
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
assert.ok(sw.includes('royal-chess-shell-v53'), 'Shell cache must be versioned');
assert.ok(app.includes("new URL('./engine/runtime/stockfish.js',document.baseURI)"), 'Android loads the Stockfish worker directly from its colocated JS/WASM runtime');
assert.ok(!app.includes("./engine/stockfish-loader.js"), 'No intermediate importScripts worker wrapper is used');
assert.ok(sw.includes("'./engine/runtime/stockfish.js'") && sw.includes("'./engine/runtime/stockfish.wasm'"), 'Service worker precaches direct Stockfish JS and WASM');
assert.ok(sw.includes('royal-chess-shell-v53'), 'Engine worker path change invalidates previous shell cache');
assert.ok(app.includes("$('enterArena').addEventListener('click',enterArena)"), 'AI entry remains connected');
assert.ok(app.includes("$('openHistory').addEventListener('click',showHistory)"), 'History entry remains connected');
assert.ok(app.includes("$('settingsOpenTile').addEventListener('click',openSettings)"), 'Settings entry remains connected');
assert.ok(app.includes("localStorage.setItem('royal.level',String(skill))"), 'Difficulty persistence remains');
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
assert.equal((fa.match(/\['/g) || []).length, 4, 'Persian home translations match four home cards');
assert.equal((en.match(/\['/g) || []).length, 4, 'English home translations match four home cards');
assert.ok(fa.includes('سوابق بازی‌ها و تحلیل') && fa.includes('تنظیمات'), 'Persian home labels map to history and settings');
assert.ok(fa.indexOf("['بازی با هوش مصنوعی'") < fa.indexOf("['دوئل بلوتوث'"), 'Persian labels follow AI then Bluetooth card order');
assert.ok(en.includes('Game history & analysis') && en.includes('Settings'), 'English home labels map to history and settings');
assert.ok(en.indexOf("['Play against AI'") < en.indexOf("['Bluetooth duel'"), 'English labels follow AI then Bluetooth card order');
assert.ok(enhancements.includes('دوئل بلوتوث') && enhancements.includes('Bluetooth duel'), 'Bluetooth duel is localized in both languages');

assert.ok(app.includes("go depth 11"), 'professional review uses a deeper local AI search');
assert.ok(app.includes("analysisCurrent.phase==='before'") && app.includes("analysisCurrent.after"), 'each move is compared before and after');
assert.ok(app.includes('اشتباه فاحش') && app.includes('میانگین افت ارزیابی'), 'analysis grades moves and summarizes the game');
assert.ok(app.includes('پیشنهاد هوش مصنوعی') && !app.includes('پیشنهاد Stockfish'), 'player-facing analysis uses friendly AI language');

assert.ok(menu.includes('id="openBluetoothDuel"') && html.includes('id="bluetoothModal"'), 'Bluetooth duel entry and setup dialog are present');
assert.ok(app.includes('Bluetooth Classic duel:') && app.includes("type:'move'") && app.includes('m.before!==game.fen()'), 'Bluetooth protocol validates and synchronizes legal moves against the expected position');
assert.ok(app.includes("if(duelActive||!game||game.turn()===playerColor||game.game_over())"), 'AI waits while it is the selected player color turn and never moves during Bluetooth duel');
assert.ok(app.includes("if(duelActive){message.textContent='برای شروع بازی تازه"), 'new game cannot desynchronize a live duel');
console.log('PASS: four home cards, Persian/English localization, offline Bluetooth duel UI and move synchronization guards, AI/settings/history handlers and clean update cache.');

assert.ok(app.includes("reviewIndex=0"), 'analysis review opens at the first move');
assert.ok(app.includes("if(reviewIndex>=reviewMoves.length-1){reviewIndex=0;showReviewPosition();}"), 'autoplay restarts from the first move when already at the end');
assert.ok(html.includes('ai-warrior.svg') && html.includes('ROYAL AI') && html.includes('<b>19</b>'), 'game opponent shows the current Royal AI identity and version');
assert.ok(!html.includes('STOCKFISH <b>18</b>') && !html.includes('موتور Stockfish'), 'outdated Stockfish 18 branding is removed from player-facing UI');
