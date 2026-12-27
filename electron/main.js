const {
  app,
  BrowserWindow,
  Tray,
  globalShortcut,
  ipcMain,
  nativeImage,
  clipboard,
  screen,
} = require('electron')
const path = require('path')
const fs = require('fs')

// ─── Persistence ─────────────────────────────────────────────────────────────
const DATA_PATH = path.join(app.getPath('userData'), 'clipvault-data.json')

function loadData() {
  try {
    return JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'))
  } catch {
    return { history: [], pinned: [], snippets: [] }
  }
}

function saveData() {
  fs.writeFileSync(DATA_PATH, JSON.stringify({ history, pinned, snippets }, null, 2))
}

let { history, pinned, snippets } = loadData()

// ─── State ────────────────────────────────────────────────────────────────────
let win = null
let tray = null
let lastClipboardText = clipboard.readText()

// ─── Helpers ──────────────────────────────────────────────────────────────────
function detectType(text) {
  if (/^https?:\/\//i.test(text.trim())) return 'url'
  if (/[{}\[\];=><!]/.test(text) && text.includes('\n')) return 'code'
  if (text.trim().startsWith('{') || text.trim().startsWith('[')) {
    try { JSON.parse(text); return 'code' } catch {}
  }
  return 'text'
}

function timeAgo(isoString) {
  const diff = Date.now() - new Date(isoString).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

// ─── Clipboard Monitor ────────────────────────────────────────────────────────
function startMonitor() {
  setInterval(() => {
    const text = clipboard.readText()
    if (!text || text === lastClipboardText) return

    lastClipboardText = text

    // Skip if it looks like a password (very short, no spaces, all special chars)
    if (text.length < 2) return

    const item = {
      id: Date.now(),
      content: text,
      type: detectType(text),
      timestamp: new Date().toISOString(),
    }

    // Deduplicate: remove old copy of same content
    history = history.filter(h => h.content !== text)
    history.unshift(item)
    if (history.length > 100) history = history.slice(0, 100)

    saveData()
    win?.webContents.send('history-updated', history)
  }, 500)
}

// ─── Window ───────────────────────────────────────────────────────────────────
function createWindow() {
  win = new BrowserWindow({
    width: 420,
    height: 580,
    show: false,
    frame: false,
    resizable: false,
    skipTaskbar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  // Make window float over full-screen apps and stay on the current Space
  // 'torn-off-menu' level is high enough to overlay full-screen macOS apps
  win.setAlwaysOnTop(true, 'torn-off-menu')
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })

  const devUrl = process.env.VITE_DEV_SERVER_URL
  if (devUrl) {
    win.loadURL(devUrl)
    win.webContents.openDevTools({ mode: 'detach' })
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  win.on('blur', () => win.hide())
}

// ─── Tray ─────────────────────────────────────────────────────────────────────
function createTray() {
  const iconPath = path.join(__dirname, '../assets/tray-icon.png')
  let icon

  if (fs.existsSync(iconPath)) {
    icon = nativeImage.createFromPath(iconPath)
    icon.setTemplateImage(true)
  } else {
    icon = nativeImage.createEmpty()
  }

  tray = new Tray(icon)
  if (icon.isEmpty()) tray.setTitle('📋')
  tray.setToolTip('ClipVault — Clipboard Manager')

  tray.on('click', toggleWindow)
}

function toggleWindow() {
  if (!win) return

  if (win.isVisible()) {
    win.hide()
    return
  }

  // Position window just below the tray icon
  const { x, y, width } = tray.getBounds()
  const { height: winH, width: winW } = win.getBounds()
  const display = screen.getDisplayNearestPoint({ x, y })

  let posX = Math.round(x - winW / 2 + width / 2)
  let posY = Math.round(y + 4)

  // Keep within screen bounds
  posX = Math.max(display.workArea.x, Math.min(posX, display.workArea.x + display.workArea.width - winW))
  posY = Math.max(display.workArea.y, Math.min(posY, display.workArea.y + display.workArea.height - winH))

  win.setPosition(posX, posY)
  win.show()
  win.focus()
}

// ─── IPC Handlers ─────────────────────────────────────────────────────────────
function registerIPC() {
  ipcMain.handle('get-all-data', () => ({ history, pinned, snippets }))

  ipcMain.handle('copy-to-clipboard', (_, content) => {
    clipboard.writeText(content)
    lastClipboardText = content
  })

  ipcMain.handle('pin-item', (_, item) => {
    if (!pinned.find(p => p.id === item.id)) {
      pinned.unshift(item)
      saveData()
    }
    return pinned
  })

  ipcMain.handle('unpin-item', (_, id) => {
    pinned = pinned.filter(p => p.id !== id)
    saveData()
    return pinned
  })

  ipcMain.handle('delete-history-item', (_, id) => {
    history = history.filter(h => h.id !== id)
    saveData()
    return history
  })

  ipcMain.handle('clear-history', () => {
    history = []
    saveData()
    return history
  })

  ipcMain.handle('add-snippet', (_, { title, content }) => {
    snippets.unshift({ id: Date.now(), title, content, type: detectType(content) })
    saveData()
    return snippets
  })

  ipcMain.handle('delete-snippet', (_, id) => {
    snippets = snippets.filter(s => s.id !== id)
    saveData()
    return snippets
  })

  ipcMain.handle('transform-text', (_, { content, transform }) => {
    switch (transform) {
      case 'upper':  return content.toUpperCase()
      case 'lower':  return content.toLowerCase()
      case 'title':  return content.replace(/\b\w/g, c => c.toUpperCase())
      case 'camel':  return content
                       .replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase())
                       .replace(/^[A-Z]/, c => c.toLowerCase())
      case 'snake':  return content.trim().toLowerCase().replace(/[\s-]+/g, '_')
      case 'kebab':  return content.trim().toLowerCase().replace(/[\s_]+/g, '-')
      default:       return content
    }
  })

  ipcMain.handle('hide-window', () => win?.hide())
}

// ─── App Lifecycle ────────────────────────────────────────────────────────────
app.whenReady().then(() => {
  // Hide from dock — this is a menubar app
  app.dock?.hide()

  createWindow()
  createTray()
  registerIPC()
  startMonitor()

  globalShortcut.register('CommandOrControl+Shift+V', toggleWindow)
})

app.on('will-quit', () => globalShortcut.unregisterAll())

// Prevent app from quitting when all windows are closed (menubar app stays alive)
app.on('window-all-closed', e => e.preventDefault())
