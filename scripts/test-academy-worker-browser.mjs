import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createStaticServer } from '../desktop/static-server.cjs';

const require = createRequire(import.meta.url);
const electronBinary = require('electron');
const root = process.cwd();
const webRoot = path.join(root, 'www');
const fixturePath = path.join(webRoot, 'academy-standalone', 'worker-smoke.html');
const fixture = await readFile(new URL('./academy-worker-smoke.html', import.meta.url), 'utf8');
const main = await readFile(new URL('./academy-worker-smoke-main.cjs', import.meta.url), 'utf8');
const tempApp = await mkdtemp(path.join(os.tmpdir(), 'royal-academy-electron-'));
let server;
let child;
let previousFixture;
try {
  previousFixture = await readFile(fixturePath).catch(() => null);
  await writeFile(fixturePath, fixture, 'utf8');
  await writeFile(path.join(tempApp, 'package.json'), JSON.stringify({
    name: 'royal-chess-academy-worker-smoke',
    version: '1.0.0',
    main: 'main.cjs'
  }), 'utf8');
  await writeFile(path.join(tempApp, 'main.cjs'), main, 'utf8');
  server = createStaticServer(webRoot);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const url = 'http://127.0.0.1:' + server.address().port + '/academy-standalone/worker-smoke.html';
  const env = { ...process.env, ROYAL_CHESS_SMOKE_URL: url, ELECTRON_DISABLE_SANDBOX: '1' };
  const command = process.env.CI ? 'xvfb-run' : 'xvfb-run';
  child = spawn(command, ['-a', electronBinary, '--no-sandbox', tempApp], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let stdout = '', stderr = '';
  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  child.stdout.on('data', chunk => { stdout += chunk; });
  child.stderr.on('data', chunk => { stderr += chunk; });
  const exitCode = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Electron browser smoke test timed out.\\n' + stdout + '\\n' + stderr));
    }, 70000);
    child.once('error', error => { clearTimeout(timer); reject(error); });
    child.once('exit', code => { clearTimeout(timer); resolve(code); });
  });
  assert.equal(exitCode, 0, 'Electron browser smoke failed.\\n' + stdout + '\\n' + stderr);
  assert.match(stdout + stderr, /ACADEMY_WORKER_SMOKE_PASS/, 'Chromium did not report a passing browser-worker handshake.');
  assert.match(stdout + stderr, /\"academyReplies\":4/, 'Academy Stockfish 18 Lite did not complete four legal browser-worker replies.');
  assert.match(stdout + stderr, /\"mainReplies\":4/, 'Main Stockfish 19 Full did not complete four legal browser-worker replies.');
  console.log('PASS real Chromium Web Workers: Stockfish 19 Full and Academy Stockfish 18 Lite each returned four consecutive legal moves.');
} finally {
  if (child && child.exitCode === null) child.kill('SIGKILL');
  if (server) await new Promise(resolve => server.close(resolve));
  if (previousFixture) await writeFile(fixturePath, previousFixture);
  else await rm(fixturePath, { force: true });
  await rm(tempApp, { recursive: true, force: true });
}
