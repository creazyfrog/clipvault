# Contributing to ClipVault

Thank you for your interest in contributing! Here's how to get started.

## Getting Started

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/yourusername/clipvault.git
   cd clipvault
   npm install
   npm run dev
   ```

## Project Structure

- `electron/main.js` — clipboard monitoring, tray, IPC, persistence
- `electron/preload.js` — secure Electron ↔ React bridge
- `src/` — all React UI code
- `src/components/` — reusable components

## Making Changes

1. Create a branch: `git checkout -b feature/your-feature`
2. Make your changes
3. Test in dev mode: `npm run dev`
4. Test the built app: `npm run build` → install the DMG
5. Commit and push
6. Open a Pull Request

## Ideas for Contributions

- [ ] Images in clipboard history (not just text)
- [ ] Export/import snippets as JSON
- [ ] Sync snippets via iCloud
- [ ] Light mode support
- [ ] Configurable history limit
- [ ] Configurable keyboard shortcut
- [ ] Privacy mode (ignore password manager content)
- [ ] Windows/Linux support

## Reporting Bugs

Open an issue with:
- macOS version
- Steps to reproduce
- What you expected vs what happened
