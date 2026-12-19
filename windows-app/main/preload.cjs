'use strict';
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('mashahirDesktop', Object.freeze({
  platform: process.platform,
  version: process.env.npm_package_version || '0.1.0'
}));
