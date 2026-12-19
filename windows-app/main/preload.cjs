'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('mashahirDesktop',Object.freeze({
 platform:process.platform,
 masters:Object.freeze({findMove:(id,fen)=>ipcRenderer.invoke('masters:find-move',{id,fen})}),
 version:process.env.npm_package_version||'0.2.1',
 engine:Object.freeze({
  start:()=>ipcRenderer.invoke('engine:start'),
  configure:options=>ipcRenderer.invoke('engine:configure',options),
  search:position=>ipcRenderer.invoke('engine:search',position),
  stop:()=>ipcRenderer.invoke('engine:stop'),
  onLine:callback=>{if(typeof callback!=='function')return()=>{};const listener=(_,line)=>callback(line);ipcRenderer.on('engine:line',listener);return()=>ipcRenderer.removeListener('engine:line',listener);},
  onStatus:callback=>{if(typeof callback!=='function')return()=>{};const listener=(_,status)=>callback(status);ipcRenderer.on('engine:status',listener);return()=>ipcRenderer.removeListener('engine:status',listener);}
 })
}));
