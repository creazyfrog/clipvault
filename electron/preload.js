const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('pb', {
  // Load all data at once
  getAllData: () => ipcRenderer.invoke('get-all-data'),

  // Clipboard
  copyToClipboard: (content) => ipcRenderer.invoke('copy-to-clipboard', content),

  // History
  deleteHistoryItem: (id) => ipcRenderer.invoke('delete-history-item', id),
  clearHistory: () => ipcRenderer.invoke('clear-history'),

  // Pinned
  pinItem: (item) => ipcRenderer.invoke('pin-item', item),
  unpinItem: (id) => ipcRenderer.invoke('unpin-item', id),

  // Snippets
  addSnippet: (snippet) => ipcRenderer.invoke('add-snippet', snippet),
  deleteSnippet: (id) => ipcRenderer.invoke('delete-snippet', id),

  // Text transforms
  transformText: (content, transform) =>
    ipcRenderer.invoke('transform-text', { content, transform }),

  // Window control
  hideWindow: () => ipcRenderer.invoke('hide-window'),

  // Real-time clipboard events from main process
  onHistoryUpdated: (callback) => {
    const handler = (_, data) => callback(data)
    ipcRenderer.on('history-updated', handler)
    return () => ipcRenderer.removeListener('history-updated', handler)
  },
})
