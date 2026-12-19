import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createStaticServer } = require('../desktop/static-server.cjs');
const root = await mkdtemp(path.join(os.tmpdir(), 'royal-chess-desktop-'));
let server;
try {
  await mkdir(path.join(root, 'engine/runtime'), { recursive: true });
  await writeFile(path.join(root, 'index.html'), '<!doctype html><title>ROYAL CHESS</title>');
  await writeFile(path.join(root, 'engine/runtime/stockfish.wasm'), Buffer.from([0, 97, 115, 109]));
  server = createStaticServer(root);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const base = 'http://127.0.0.1:' + server.address().port;
  const page = await fetch(base + '/');
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type'), /text\/html/);
  assert.match(await page.text(), /ROYAL CHESS/);

  const wasm = await fetch(base + '/engine/runtime/stockfish.wasm');
  assert.equal(wasm.status, 200);
  assert.match(wasm.headers.get('content-type'), /application\/wasm/);
  assert.deepEqual(Buffer.from(await wasm.arrayBuffer()), Buffer.from([0, 97, 115, 109]));

  const traversal = await fetch(base + '/%2e%2e/package.json');
  assert.ok([400, 403, 404].includes(traversal.status), 'path traversal must not expose files outside the web root');
  const post = await fetch(base + '/', { method: 'POST' });
  assert.equal(post.status, 405);

  const main = await readFile(new URL('../desktop/main.cjs', import.meta.url), 'utf8');
  assert.match(main, /nodeIntegration:\s*false/);
  assert.match(main, /contextIsolation:\s*true/);
  assert.match(main, /sandbox:\s*true/);
  assert.match(main, /127\.0\.0\.1/);
  assert.match(main, /listen\(47831, '127\.0\.0\.1'/, 'stable origin preserves local data between launches');
  assert.match(main, /webRequest\.onBeforeRequest/);
  assert.match(main, /cancel: !\(localRequest \|\| inlineRequest\)/);
  assert.match(main, /data:\|blob:/);
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.main, 'desktop/main.cjs');
  assert.ok(pkg.build.win.target.some(x => x.target === 'nsis'));
  assert.ok(pkg.build.win.target.some(x => x.target === 'portable'));
  assert.equal(pkg.scripts['desktop:dev'], 'npm run build:web && electron .');
  assert.equal(pkg.scripts['desktop:dist'], 'npm run build:web && electron-builder --win nsis portable --x64 --publish never');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const build = await readFile(new URL('../scripts/build-web.mjs', import.meta.url), 'utf8');
  const sw = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  const windowsCss = await readFile(new URL('../desktop/windows.css', import.meta.url), 'utf8');
  const app = await readFile(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(main.includes("index.html?platform=windows"), 'Windows launch selects the Windows-only presentation');
  assert.ok(html.includes("get('platform')==='windows'") && html.includes('./desktop/windows.css'));
  assert.ok(build.includes("desktop/windows.css"), 'Windows presentation stylesheet is copied into the offline web bundle');
  assert.ok(sw.includes("'./desktop/windows.css'"), 'Windows stylesheet is precached so the shared PWA remains offline-safe');
  assert.ok(windowsCss.includes('#openBluetoothDuel') && windowsCss.includes('#bluetoothModal'));
  assert.ok(windowsCss.includes('کاملاً آفلاین'), 'Windows home screen identifies the offline edition');
  assert.ok(windowsCss.includes('.game-screen') && windowsCss.includes('.board-frame') && windowsCss.includes('.champions-hall'), 'Windows theme reaches the chess arena and Hall of Fame');
  assert.ok(app.includes("dataset.platform==='windows'?'emerald':'classic'"), 'Windows starts with the emerald board without changing Android defaults');
  console.log('PASS: desktop local server, Stockfish WASM MIME, path traversal guard, renderer isolation, offline Windows packaging targets and Windows-only premium UI.');
} finally {
  if (server) await new Promise(resolve => server.close(resolve));
  await rm(root, { recursive: true, force: true });
}
