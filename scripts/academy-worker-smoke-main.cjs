'use strict';
const { app, BrowserWindow } = require('electron');
let windowRef;
app.whenReady().then(async () => {
  windowRef = new BrowserWindow({
    show: false,
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true }
  });
  windowRef.webContents.on('console-message', (_event, level, message) => {
    if (level >= 2) console.error('Renderer:', message);
  });
  await windowRef.loadURL(process.env.ROYAL_CHESS_SMOKE_URL);
  const result = await windowRef.webContents.executeJavaScript('window.__academyWorkerSmoke');
  if (!result || !result.ok) throw new Error(JSON.stringify(result || { detail: 'No browser smoke result.' }));
  console.log('ACADEMY_WORKER_SMOKE_PASS ' + JSON.stringify(result));
  app.quit();
}).catch((error) => {
  console.error('ACADEMY_WORKER_SMOKE_FAIL ' + (error && error.stack || error));
  app.exit(1);
});
app.on('window-all-closed', () => app.quit());
