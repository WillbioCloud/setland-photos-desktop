import { contextBridge, ipcRenderer } from 'electron';

const api = {
  selectFiles: () => ipcRenderer.invoke('dialog:selectFiles'),
  processAndUpload: (payload: {
    filePaths: string[];
    coverPhoto: string;
    clientCpf: string;
    clientName: string;
    clientPhone: string;
    photographer: string;
  }) => ipcRenderer.invoke('photos:processAndUpload', payload),
  onProgress: (callback: (progress: number) => void) => {
    ipcRenderer.on('upload-progress', (_, value) => callback(value));
  },
  uploadToDrive: (payload: any) => ipcRenderer.invoke('drive:uploadPurchased', payload),
  onDriveProgress: (callback: (progress: number) => void) => {
    ipcRenderer.on('drive-upload-progress', (_, value) => callback(value));
  },
  onDrivePhotoProgress: (callback: (data: any) => void) => {
    const listener = (_: any, data: any) => callback(data);
    ipcRenderer.on('drive:photo-progress', listener);
    return () => ipcRenderer.removeListener('drive:photo-progress', listener);
  },
  getPrinters: () => ipcRenderer.invoke('printer:getPrinters'),
  printPhotos: (payload: { photos: any[]; printerName?: string }) => ipcRenderer.invoke('printer:printPhotos', payload),
  appendPhotos: (payload: { sessionId: string; filePaths: string[]; clientName?: string }) => ipcRenderer.invoke('photos:appendPhotos', payload),
  // Abre links de WhatsApp / Drive / vitrine no navegador padrão do sistema operacional
  openExternal: (url: string) => ipcRenderer.invoke('shell:openExternal', url),
  deleteLocalSessionDir: (localCacheDir: string) => 
    ipcRenderer.invoke('photos:deleteLocalSessionDir', localCacheDir),

  // Auto-Updater (GitHub Releases)
  onUpdateAvailable: (callback: (info: any) => void) => {
    const listener = (_: any, info: any) => callback(info);
    ipcRenderer.on('updater:available', listener);
    return () => ipcRenderer.removeListener('updater:available', listener);
  },
  onUpdateNotAvailable: (callback: (info: any) => void) => {
    const listener = (_: any, info: any) => callback(info);
    ipcRenderer.on('updater:not-available', listener);
    return () => ipcRenderer.removeListener('updater:not-available', listener);
  },
  onUpdateProgress: (callback: (progress: any) => void) => {
    const listener = (_: any, progress: any) => callback(progress);
    ipcRenderer.on('updater:progress', listener);
    return () => ipcRenderer.removeListener('updater:progress', listener);
  },
  onUpdateDownloaded: (callback: (info: any) => void) => {
    const listener = (_: any, info: any) => callback(info);
    ipcRenderer.on('updater:downloaded', listener);
    return () => ipcRenderer.removeListener('updater:downloaded', listener);
  },
  onUpdateError: (callback: (err: any) => void) => {
    const listener = (_: any, err: any) => callback(err);
    ipcRenderer.on('updater:error', listener);
    return () => ipcRenderer.removeListener('updater:error', listener);
  },
  startUpdateDownload: () => ipcRenderer.invoke('updater:startDownload'),
  quitAndInstall: () => ipcRenderer.invoke('updater:quitAndInstall'),
  checkForUpdates: () => ipcRenderer.invoke('updater:checkForUpdates'),

  // Window Controls
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  maximizeWindow: () => ipcRenderer.invoke('window:maximize'),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  isMaximized: () => ipcRenderer.invoke('window:isMaximized'),
  setTitleBarOverlay: (options: { color: string; symbolColor: string; height?: number }) =>
    ipcRenderer.invoke('window:setTitleBarOverlay', options),

  // Notificações Nativas do Sistema Operacional (Windows Pop-up)
  showNotification: (payload: { title: string; body: string; silent?: boolean }) =>
    ipcRenderer.invoke('notification:show', payload),

  // Auto-Launch (Inicialização com o Windows)
  getAutoLaunch: () => ipcRenderer.invoke('app:getAutoLaunch'),
  setAutoLaunch: (enable: boolean) => ipcRenderer.invoke('app:setAutoLaunch', enable),
};

contextBridge.exposeInMainWorld('electronAPI', api);
contextBridge.exposeInMainWorld('electron', api);