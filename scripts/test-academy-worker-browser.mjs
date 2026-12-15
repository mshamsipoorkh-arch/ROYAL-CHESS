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
const fixture = "<!doctype html>\n<html lang=\"en\"><meta charset=\"utf-8\"><title>Academy worker smoke test</title>\n<script src=\"../vendor/chess.js\"></script>\n<script>\nwindow.__academyWorkerSmoke = new Promise((resolve) => {\n  let worker, timer, buffer = '', ready = false, replies = 0;\n  const game = new Chess();\n  const finish = (ok, detail) => {\n    clearTimeout(timer);\n    if (worker) worker.terminate();\n    resolve({ ok, replies, detail });\n  };\n  const send = (command) => worker.postMessage(command);\n  const search = () => {\n    const choices = game.moves({ verbose: true });\n    if (!choices.length) return finish(false, 'No legal player reply available.');\n    const move = choices[0];\n    game.move({ from: move.from, to: move.to, promotion: move.promotion || 'q' });\n    send('position fen ' + game.fen());\n    send('go movetime 250');\n  };\n  try {\n    worker = new Worker('./engine/stockfish-18-lite-single.js', { type: 'classic' });\n  } catch (error) {\n    return finish(false, 'Worker construction failed: ' + error.message);\n  }\n  timer = setTimeout(() => finish(false, 'No four legal UCI replies within 45 seconds.'), 45000);\n  worker.onerror = (event) => {\n    event.preventDefault();\n    finish(false, 'Worker error: ' + (event.message || 'unknown') + ' at ' + (event.filename || '') + ':' + (event.lineno || 0));\n  };\n  worker.onmessage = (event) => {\n    buffer += String(event.data || '') + '\\n';\n    const lines = buffer.split(/\\r?\\n/);\n    buffer = lines.pop() || '';\n    for (const raw of lines) {\n      const line = raw.trim();\n      if (line === 'uciok') {\n        send('setoption name Threads value 1');\n        send('setoption name Hash value 16');\n        send('setoption name UCI_LimitStrength value true');\n        send('setoption name UCI_Elo value 1320');\n        send('isready');\n      } else if (line === 'readyok' && !ready) {\n        ready = true;\n        const opening = game.move('e4');\n        if (!opening) return finish(false, 'Could not play test opening move.');\n        search();\n      } else if (line.startsWith('bestmove ')) {\n        const uci = line.split(/\\s+/)[1];\n        if (!uci || uci === '(none)') return finish(false, 'Engine returned no move.');\n        const move = game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });\n        if (!move) return finish(false, 'Illegal engine move: ' + uci);\n        replies += 1;\n        if (replies >= 4) return finish(true, 'uciok, readyok and four legal browser-worker moves.');\n        search();\n      }\n    }\n  };\n  send('uci');\n});\n</script></html>\n";
const main = "'use strict';\nconst { app, BrowserWindow } = require('electron');\nlet windowRef;\napp.whenReady().then(async () => {\n  windowRef = new BrowserWindow({\n    show: false,\n    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true }\n  });\n  windowRef.webContents.on('console-message', (_event, level, message) => {\n    if (level >= 2) console.error('Renderer:', message);\n  });\n  await windowRef.loadURL(process.env.ROYAL_CHESS_SMOKE_URL);\n  const result = await windowRef.webContents.executeJavaScript('window.__academyWorkerSmoke');\n  if (!result || !result.ok) throw new Error(JSON.stringify(result || { detail: 'No browser smoke result.' }));\n  console.log('ACADEMY_WORKER_SMOKE_PASS ' + JSON.stringify(result));\n  app.quit();\n}).catch((error) => {\n  console.error('ACADEMY_WORKER_SMOKE_FAIL ' + (error && error.stack || error));\n  app.exit(1);\n});\napp.on('window-all-closed', () => app.quit());\n";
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
  child = spawn(command, ['-a', electronBinary, tempApp, '--no-sandbox'], { env, stdio: ['ignore', 'pipe', 'pipe'] });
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
  assert.match(stdout + stderr, /ACADEMY_WORKER_SMOKE_PASS/, 'Chromium did not report a passing Stockfish worker handshake.');
  console.log('PASS real Chromium Web Worker: Stockfish 18 UCI handshake and four consecutive legal replies.');
} finally {
  if (child && child.exitCode === null) child.kill('SIGKILL');
  if (server) await new Promise(resolve => server.close(resolve));
  if (previousFixture) await writeFile(fixturePath, previousFixture);
  else await rm(fixturePath, { force: true });
  await rm(tempApp, { recursive: true, force: true });
}
