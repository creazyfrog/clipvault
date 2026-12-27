# ClipVault 📋

> A lightweight, beautiful clipboard manager for macOS — built with Electron + React.

ClipVault lives in your menu bar and silently saves everything you copy. Search your history, pin important items, save permanent snippets, and transform text — all with a single keyboard shortcut.

---

## Preview

<div align="center">
  <img src="assets/screenshots/app-icon.png" alt="ClipVault App Icon" width="160" />
  <br/><br/>
  <img src="assets/screenshots/app-ui.png" alt="ClipVault UI — History Tab" width="420" />
  <br/>
  <sub>ClipVault lives in your menu bar. Click the icon to open the panel.</sub>
</div>

---

## Features

### 🕐 Clipboard History
- Automatically captures everything you copy (up to 100 items)
- Instant search across all history
- Smart type detection — items are tagged as **Text**, **URL**, or **Code**
- Timestamps show when each item was copied
- Click any item to instantly copy it back

### 📌 Pinned Items
- Pin important clips so they never get pushed out of history
- Pinned items persist across app restarts
- Unpin anytime

### ✂️ Snippets
- Save permanent templates you use repeatedly
- Great for: boilerplate code, email signatures, SQL queries, API keys
- Give each snippet a title for easy searching

### 🔤 Text Transforms
Hover over any item and copy it in a different case — instantly:

| Transform | Example |
|-----------|---------|
| UPPER CASE | `HELLO WORLD` |
| lower case | `hello world` |
| Title Case | `Hello World` |
| camelCase  | `helloWorld` |
| snake_case | `hello_world` |
| kebab-case | `hello-world` |

### ⚡️ App
- **Menubar app** — never clutters your Dock
- **Global shortcut** `⌘ + Shift + V` — open from anywhere, anytime
- **Clicks outside** the panel auto-close it
- **Dark UI** — easy on the eyes
- **Data persists** across restarts — nothing is lost

---

## Installation

### Option 1 — Download DMG (Recommended for most users)

👉 **[Download from Releases](https://github.com/creazyfrog/clipvault/releases/latest)**

| File | For |
|------|-----|
| `ClipVault-1.0.0-arm64.dmg` | Apple Silicon (M1, M2, M3) |
| `ClipVault-1.0.0.dmg` | Intel Mac |

**Steps:**
1. Download the `.dmg` for your Mac from the link above
2. Open the DMG → drag **ClipVault** to **Applications**
3. **Right-click** (or Control+click) ClipVault in Applications → click **"Open"**
4. A dialog appears saying it's from an unidentified developer → click **"Open"** again
5. Look for **📋** in your menu bar — ClipVault is running!

> **Why the right-click step?** ClipVault is not yet signed with an Apple Developer certificate ($99/year). This one-time right-click tells macOS you trust it. You'll never need to do it again.

### Option 2 — Build from Source (For developers)

```bash
git clone https://github.com/creazyfrog/clipvault.git
cd clipvault
npm install
npm run dev       # run in development mode
npm run build     # build your own DMG
```

---

## Development

### Prerequisites
- macOS
- Node.js 18+
- npm 9+

### Setup

```bash
git clone https://github.com/creazyfrog/clipvault.git
cd clipvault
npm install
npm run dev
```

This starts the Vite dev server and Electron together with hot reload.

### Build DMG for Distribution

```bash
npm run build
```

Outputs to `release/`:
- `ClipVault-1.0.0-arm64.dmg` — Apple Silicon
- `ClipVault-1.0.0.dmg` — Intel

---

## Project Structure

```
clipvault/
├── electron/
│   ├── main.js        # Main process: tray, clipboard monitor, IPC, persistence
│   └── preload.js     # Secure bridge between Electron and React
├── src/
│   ├── App.jsx        # Root component: tabs, search, toast notifications
│   ├── App.css        # All styles (dark theme)
│   ├── index.css      # CSS variables and resets
│   ├── main.jsx       # React entry point
│   └── components/
│       ├── History.jsx   # Clipboard history tab
│       ├── Pinned.jsx    # Pinned items tab
│       ├── Snippets.jsx  # Saved snippets tab + add form
│       └── ItemCard.jsx  # Reusable item card with actions
├── assets/
│   └── tray-icon.png  # Menu bar icon
├── build/             # electron-builder assets (app icon)
├── index.html         # HTML entry point
├── vite.config.js     # Vite configuration
└── package.json       # Dependencies + electron-builder config
```

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| [Electron](https://www.electronjs.org/) | Desktop app framework (Node.js + Chromium) |
| [React 18](https://react.dev/) | UI components |
| [Vite](https://vitejs.dev/) | Fast build tool + dev server |
| [electron-builder](https://www.electron.build/) | DMG packaging + distribution |

---

## How it Works

```
┌─────────────────────────────────────────────┐
│              Electron Main Process           │
│                                             │
│  clipboard.readText()  ←── polling (500ms)  │
│         ↓                                   │
│   detect type (text/url/code)               │
│         ↓                                   │
│   save to userData/clipvault-data.json     │
│         ↓                                   │
│   ipcMain → renderer (live update)          │
└─────────────────────────────────────────────┘
                    ↕ IPC (preload bridge)
┌─────────────────────────────────────────────┐
│           React Renderer (UI)               │
│                                             │
│   History | Pinned | Snippets tabs          │
│   Search → filter items                     │
│   Click item → copy back to clipboard       │
└─────────────────────────────────────────────┘
```

---

## Adding a Custom App Icon

1. Prepare a **1024×1024px PNG** of your icon
2. Create the iconset:
   ```bash
   mkdir icon.iconset
   sips -z 16 16     your-icon.png --out icon.iconset/icon_16x16.png
   sips -z 32 32     your-icon.png --out icon.iconset/icon_16x16@2x.png
   sips -z 32 32     your-icon.png --out icon.iconset/icon_32x32.png
   sips -z 64 64     your-icon.png --out icon.iconset/icon_32x32@2x.png
   sips -z 128 128   your-icon.png --out icon.iconset/icon_128x128.png
   sips -z 256 256   your-icon.png --out icon.iconset/icon_128x128@2x.png
   sips -z 256 256   your-icon.png --out icon.iconset/icon_256x256.png
   sips -z 512 512   your-icon.png --out icon.iconset/icon_256x256@2x.png
   sips -z 512 512   your-icon.png --out icon.iconset/icon_512x512.png
   cp your-icon.png icon.iconset/icon_512x512@2x.png
   iconutil -c icns icon.iconset -o build/icon.icns
   ```
3. Run `npm run build` — your custom icon will be in the DMG

---

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md).

---

## License

MIT © [Your Name](https://github.com/creazyfrog)
