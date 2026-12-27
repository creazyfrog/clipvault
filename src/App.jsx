import { useState, useEffect, useCallback } from 'react'
import History from './components/History.jsx'
import Pinned from './components/Pinned.jsx'
import Snippets from './components/Snippets.jsx'
import './App.css'

const TABS = ['History', 'Pinned', 'Snippets']

export default function App() {
  const [tab, setTab] = useState('History')
  const [search, setSearch] = useState('')
  const [history, setHistory] = useState([])
  const [pinned, setPinned] = useState([])
  const [snippets, setSnippets] = useState([])
  const [toast, setToast] = useState(null)

  // Load data on mount
  useEffect(() => {
    window.pb?.getAllData().then(data => {
      setHistory(data.history)
      setPinned(data.pinned)
      setSnippets(data.snippets)
    })

    // Listen for real-time clipboard updates
    const unsubscribe = window.pb?.onHistoryUpdated(data => setHistory(data))
    return unsubscribe
  }, [])

  const showToast = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 1800)
  }, [])

  const handleCopy = useCallback(async (content) => {
    await window.pb?.copyToClipboard(content)
    showToast('Copied!')
  }, [showToast])

  const handlePin = useCallback(async (item) => {
    const updated = await window.pb?.pinItem(item)
    setPinned(updated)
    showToast('Pinned!')
  }, [showToast])

  const handleUnpin = useCallback(async (id) => {
    const updated = await window.pb?.unpinItem(id)
    setPinned(updated)
  }, [])

  const handleDeleteHistory = useCallback(async (id) => {
    const updated = await window.pb?.deleteHistoryItem(id)
    setHistory(updated)
  }, [])

  const handleClearHistory = useCallback(async () => {
    const updated = await window.pb?.clearHistory()
    setHistory(updated)
    showToast('History cleared')
  }, [showToast])

  const handleAddSnippet = useCallback(async (snippet) => {
    const updated = await window.pb?.addSnippet(snippet)
    setSnippets(updated)
    showToast('Snippet saved!')
  }, [showToast])

  const handleDeleteSnippet = useCallback(async (id) => {
    const updated = await window.pb?.deleteSnippet(id)
    setSnippets(updated)
  }, [])

  const handleTransform = useCallback(async (content, transform) => {
    const result = await window.pb?.transformText(content, transform)
    await window.pb?.copyToClipboard(result)
    showToast(`Copied as ${transform}!`)
  }, [showToast])

  const q = search.toLowerCase()
  const filteredHistory = history.filter(i => i.content.toLowerCase().includes(q))
  const filteredPinned  = pinned.filter(i => i.content.toLowerCase().includes(q))
  const filteredSnippets = snippets.filter(i =>
    i.title.toLowerCase().includes(q) || i.content.toLowerCase().includes(q)
  )

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <span className="logo">📋</span>
          <span className="app-name">ClipVault</span>
        </div>
        <button className="close-btn" onClick={() => window.pb?.hideWindow()} title="Close (⌘W)">
          ✕
        </button>
      </header>

      {/* Tabs */}
      <nav className="tabs">
        {TABS.map(t => (
          <button
            key={t}
            className={`tab-btn ${tab === t ? 'active' : ''}`}
            onClick={() => { setTab(t); setSearch('') }}
          >
            {t === 'History'  && <span className="tab-icon">🕐</span>}
            {t === 'Pinned'   && <span className="tab-icon">📌</span>}
            {t === 'Snippets' && <span className="tab-icon">✂️</span>}
            {t}
            {t === 'History'  && history.length  > 0 && <span className="badge">{history.length}</span>}
            {t === 'Pinned'   && pinned.length   > 0 && <span className="badge">{pinned.length}</span>}
            {t === 'Snippets' && snippets.length > 0 && <span className="badge">{snippets.length}</span>}
          </button>
        ))}
      </nav>

      {/* Search */}
      <div className="search-bar">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder={`Search ${tab.toLowerCase()}...`}
          value={search}
          onChange={e => setSearch(e.target.value)}
          autoFocus
        />
        {search && (
          <button className="clear-search" onClick={() => setSearch('')}>✕</button>
        )}
      </div>

      {/* Tab content */}
      <div className="content">
        {tab === 'History' && (
          <History
            items={filteredHistory}
            pinned={pinned}
            onCopy={handleCopy}
            onPin={handlePin}
            onDelete={handleDeleteHistory}
            onClear={handleClearHistory}
            onTransform={handleTransform}
          />
        )}
        {tab === 'Pinned' && (
          <Pinned
            items={filteredPinned}
            onCopy={handleCopy}
            onUnpin={handleUnpin}
            onTransform={handleTransform}
          />
        )}
        {tab === 'Snippets' && (
          <Snippets
            items={filteredSnippets}
            onCopy={handleCopy}
            onAdd={handleAddSnippet}
            onDelete={handleDeleteSnippet}
          />
        )}
      </div>

      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
