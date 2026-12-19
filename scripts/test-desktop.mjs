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
  assert.match(main, /mainWindow\.maximize\(\)/, 'Windows desktop opens maximized for the full desktop layout');
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.main, 'desktop/main.cjs');
  assert.ok(pkg.build.win.target.some(x => x.target === 'nsis'));
  assert.ok(pkg.build.win.target.some(x => x.target === 'portable'));
  assert.equal(pkg.build.win.icon, 'assets/royal-chess.ico');
  const iconScript = await readFile(new URL('../scripts/build-mentor-app-icons.py', import.meta.url), 'utf8');
  assert.ok(iconScript.includes('royal-chess.ico') && iconScript.includes('format="ICO"'), 'Windows app icon is generated from the approved royal queen artwork');
  assert.notEqual(pkg.build.nsis.artifactName, pkg.build.portable.artifactName, 'installer and portable artifacts must not overwrite each other');
  assert.equal(pkg.scripts['desktop:dev'], 'npm run build:web && electron .');
  assert.equal(pkg.scripts['desktop:dist'], 'npm run build:web && python scripts/build-mentor-app-icons.py && electron-builder --win --x64 --publish never');
  const workflow = await readFile(new URL('../.github/workflows/windows-portable.yml', import.meta.url), 'utf8');
  assert.ok(workflow.includes('dist/*-setup-x64.exe') && workflow.includes('dist/*-portable-x64.exe'), 'only the installer and portable executable are uploaded, not the temporary uninstaller helper');
  assert.ok(!workflow.includes('path: dist/*.exe'), 'Windows artifact upload must exclude temporary executable helpers');
  assert.ok(pkg.devDependencies.electron && pkg.devDependencies['electron-builder'], 'desktop runtime and packager must be installed as pinned development dependencies');
  console.log('PASS: desktop local server, Stockfish WASM MIME, path traversal guard, renderer isolation and Windows installer targets.');
} finally {
  if (server) await new Promise(resolve => server.close(resolve));
  await rm(root, { recursive: true, force: true });
}
