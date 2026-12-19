'use strict';
const { app, BrowserWindow, shell } = require('electron');
const path = require('node:path');
let mainWindow;
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1500, height: 960, minWidth: 1120, minHeight: 760,
    show: false, autoHideMenuBar: true, backgroundColor: '#07130f',
    title: 'شطرنج مشاهیر',
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#0a1913', symbolColor: '#d6bd82', height: 38 },
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false, contextIsolation: true, sandbox: true,
      webSecurity: true, spellcheck: false
    }
  });
  mainWindow.once('ready-to-show', () => { mainWindow.show(); mainWindow.maximize(); });
  mainWindow.webContents.setWindowOpenHandler(({url}) => {
    if (/^https:\/\//i.test(url)) shell.openExternal(url);
    return {action:'deny'};
  });
  mainWindow.webContents.on('will-navigate', (event,url) => {
    if (!url.startsWith('file://')) event.preventDefault();
  });
  mainWindow.on('closed', () => { mainWindow = null; });
  mainWindow.loadFile(path.join(__dirname, '..', 'src', 'index.html'));
}
app.whenReady().then(createWindow).catch(error => { console.error('Shatranj-e Mashahir startup failed:', error); app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
