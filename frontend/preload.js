const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  selectImageFile: () => ipcRenderer.invoke('select-image-file'),
  selectMultipleImages: () => ipcRenderer.invoke('select-multiple-images'),
  saveResultFile: (data) => ipcRenderer.invoke('save-result-file', data),
  
  // Platform info
  platform: process.platform,
  
  // App info
  appVersion: process.env.npm_package_version || '1.0.0'
});



