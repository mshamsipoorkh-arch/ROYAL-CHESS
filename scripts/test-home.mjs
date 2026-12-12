import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const [html, app, build, sw] = await Promise.all([
  read('index.html'), read('app.js'), read('scripts/build-web.mjs'), read('sw.js')
]);
const menu = html.slice(html.indexOf('<div class="home-menu royal-main-menu">'), html.indexOf('<div class="home-footer-note">'));
assert.ok(menu.includes('id="enterArena"'), 'AI play remains on home');
assert.ok(menu.includes('id="openHistory"') && menu.includes('سوابق و تحلیل بازی‌ها'), 'History and analysis remains on home');
assert.ok(menu.includes('id="settingsOpenTile"') && menu.includes('تنظیمات'), 'Settings remains on home');
for (const removed of ['openOnline','openBluetooth','openTournament','openEngineUpdates','openProfile','royal-extra-menu']) {
  assert.ok(!html.includes(removed), removed + ' must be removed from the interface');
}
assert.ok(!html.includes('engine-updater.js'), 'Updater script must not ship');
assert.ok(!build.includes('engine-updater.js'), 'Updater must not be copied into Android bundle');
assert.ok(!sw.includes('royal-chess-engine-updates'), 'Service worker must not retain update cache');
assert.ok(sw.includes('royal-chess-shell-v50'), 'Shell cache must be versioned');
assert.ok(app.includes("$('enterArena').addEventListener('click',enterArena)"), 'AI entry remains connected');
assert.ok(app.includes("$('openHistory').addEventListener('click',showHistory)"), 'History entry remains connected');
assert.ok(app.includes("$('settingsOpenTile').addEventListener('click',openSettings)"), 'Settings entry remains connected');
assert.ok(app.includes("localStorage.setItem('royal.level',String(skill))"), 'Difficulty persistence remains');
console.log('PASS: focused three-entry home, no dormant online/tournament/update controls, AI/settings/history handlers and clean update cache.');
