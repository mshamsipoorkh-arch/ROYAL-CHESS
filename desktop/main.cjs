'use strict';

const { app, BrowserWindow, shell } = require('electron');
const path = require('node:path');
const { createStaticServer } = require('./static-server.cjs');

let mainWindow = null;
let staticServer = null;
let serverOrigin = null;

function startLocalAppServer() {
  return new Promise((resolve, reject) => {
    const webRoot = path.join(app.getAppPath(), 'www');
    staticServer = createStaticServer(webRoot);
    staticServer.once('error', reject);
    staticServer.listen(47831, '127.0.0.1', () => {
      const address = staticServer.address();
      serverOrigin = 'http://127.0.0.1:' + address.port;
      resolve(serverOrigin);
    });
  });
}

async function createMainWindow() {
  const origin = await startLocalAppServer();
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 900,
    minWidth: 760,
    minHeight: 620,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#0b2118',
    title: 'ROYAL CHESS',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      spellcheck: false
    }
  });

  // Keep the embedded app strictly local. Deliberately opened HTTPS links are handed to the system browser below.
  mainWindow.webContents.session.webRequest.onBeforeRequest({ urls: ['<all_urls>'] }, (details, callback) => {
    const localRequest = details.url.startsWith(origin + '/');
    const inlineRequest = /^(?:data:|blob:)/i.test(details.url);
    callback({ cancel: !(localRequest || inlineRequest) });
  });
  mainWindow.once('ready-to-show', () => {
    if (!mainWindow) return;
    mainWindow.maximize();
    mainWindow.show();
  });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(origin + '/')) event.preventDefault();
  });
  mainWindow.on('closed', () => { mainWindow = null; });
  await mainWindow.loadURL(origin + '/index.html?platform=windows');
}

app.whenReady().then(createMainWindow).catch(error => {
  console.error('ROYAL CHESS desktop startup failed:', error);
  app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createMainWindow().catch(error => {
    console.error(error);
    app.quit();
  });
});

app.on('before-quit', () => {
  if (staticServer) {
    staticServer.close();
    staticServer = null;
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
