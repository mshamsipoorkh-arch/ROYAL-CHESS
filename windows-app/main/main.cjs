'use strict';
const { app, BrowserWindow, shell, ipcMain } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
let mainWindow, engine=null, engineBuffer='';
function enginePaths(){
 const dir=app.isPackaged?path.join(process.resourcesPath,'engine'):path.join(__dirname,'..','engine');
 return {dir,exe:path.join(dir,'stockfish.exe')};
}
function stopEngine(){
 if(engine){const previous=engine;engine=null;engineBuffer='';try{previous.removeAllListeners('exit');previous.stdin.write('quit\n');}catch{};try{previous.kill();}catch{};}
}
function sendEngineStatus(status,detail=''){if(mainWindow&&!mainWindow.isDestroyed())mainWindow.webContents.send('engine:status',{status,detail});}
function createWindow(){
 mainWindow=new BrowserWindow({width:1500,height:960,minWidth:1120,minHeight:760,show:false,autoHideMenuBar:true,backgroundColor:'#07130f',title:'شطرنج مشاهیر',titleBarStyle:'hidden',titleBarOverlay:{color:'#0a1913',symbolColor:'#d6bd82',height:38},webPreferences:{preload:path.join(__dirname,'preload.cjs'),nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,spellcheck:false}});
 mainWindow.once('ready-to-show',()=>{mainWindow.show();mainWindow.maximize();});
 mainWindow.webContents.setWindowOpenHandler(({url})=>{if(/^https:\/\//i.test(url))shell.openExternal(url);return {action:'deny'};});
 mainWindow.webContents.on('will-navigate',(event,url)=>{if(!url.startsWith('file://'))event.preventDefault();});
 mainWindow.on('closed',()=>{mainWindow=null;stopEngine();});
 mainWindow.loadFile(path.join(__dirname,'..','src','index.html'));
}
ipcMain.handle('engine:start',()=>{
 if(engine&&!engine.killed)return {started:true};
 const p=enginePaths();
 if(!fs.existsSync(p.exe)){sendEngineStatus('missing','فایل هوش مصنوعی محلی پیدا نشد.');return {started:false,reason:'missing'};}
 engine=spawn(p.exe,[],{cwd:p.dir,windowsHide:true,stdio:['pipe','pipe','pipe']});engineBuffer='';engine.stdin.on('error',err=>sendEngineStatus('error',err.message));
 engine.stdout.setEncoding('utf8');engine.stdout.on('data',chunk=>{engineBuffer+=chunk;const lines=engineBuffer.split(/\r?\n/);engineBuffer=lines.pop()||'';for(const line of lines){if(mainWindow&&!mainWindow.isDestroyed())mainWindow.webContents.send('engine:line',line);if(line==='uciok')sendEngineStatus('ready','Stockfish 19 آماده است.');}});
 engine.stderr.setEncoding('utf8');engine.stderr.on('data',chunk=>sendEngineStatus('diagnostic',chunk.trim()));
 engine.on('error',err=>{sendEngineStatus('error',err.message);engine=null;});
 engine.on('exit',(code)=>{engine=null;sendEngineStatus('stopped','هوش مصنوعی متوقف شد.');});
 engine.stdin.write('uci\n');sendEngineStatus('starting','در حال راه‌اندازی Stockfish 19');return {started:true};
});
ipcMain.handle('engine:configure',(_,options={})=>{
 if(!engine)return {ok:false};
 const threads=Math.max(1,Math.min(4,Number(options.threads)||2)),hash=Math.max(32,Math.min(512,Number(options.hash)||128)),skill=Math.max(0,Math.min(20,Number(options.skill)||10));
 engine.stdin.write(`setoption name Threads value ${threads}\nsetoption name Hash value ${hash}\nsetoption name Skill Level value ${skill}\nisready\n`);
 return {ok:true};
});
ipcMain.handle('engine:search',(_,payload={})=>{
 if(!engine)return {ok:false};
 const fen=String(payload.fen||'');const depth=Math.max(5,Math.min(22,Math.floor(Number(payload.depth)||12)));
 if(fen.length>120||/[\r\n]/.test(fen)||!fen.includes(' '))return {ok:false,reason:'invalid-position'};
 engine.stdin.write('stop\nposition fen '+fen+'\ngo depth '+depth+'\n');return {ok:true};
});
ipcMain.handle('engine:stop',()=>{if(engine){try{engine.stdin.write('stop\n');}catch{};stopEngine();}return {ok:true};});
app.whenReady().then(createWindow).catch(error=>{console.error('Shatranj-e Mashahir startup failed:',error);app.quit();});
let historicalRepertoires=null;
function getHistoricalRepertoires(){
 if(historicalRepertoires)return historicalRepertoires;
 const file=path.join(app.getAppPath(),'src','assets','historical-games','repertoires.json');
 if(!fs.existsSync(file))return null;
 try{historicalRepertoires=JSON.parse(fs.readFileSync(file,'utf8'));return historicalRepertoires;}catch{return null;}
}
ipcMain.handle('masters:find-move',(_,payload={})=>{
 const id=String(payload.id||''),fen=String(payload.fen||'');
 if(!/^(tal|karpov|capablanca|anand|polgar|fischer|kasparov|alekhine|carlsen|yifan)$/.test(id)||fen.length>120||/[\\r\\n]/.test(fen))return {ok:false};
 const data=getHistoricalRepertoires(),key=fen.split(' ').slice(0,4).join(' ');
 const item=data?.masters?.[id]?.positions?.[key];
 return item?{ok:true,move:item.move,count:item.count,alternatives:item.alternatives}:{ok:false};
});
app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createWindow();});
app.on('before-quit',stopEngine);
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
