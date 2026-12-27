import { useState } from 'react'
import ItemCard from './ItemCard.jsx'

export default function Snippets({ items, onCopy, onAdd, onDelete }) {
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    onAdd({ title: title.trim(), content: content.trim() })
    setTitle('')
    setContent('')
    setShowForm(false)
  }

  return (
    <>
      {/* Add button or form */}
      {!showForm ? (
        <button className="add-snippet-btn" onClick={() => setShowForm(true)}>
          + New Snippet
        </button>
      ) : (
        <form className="add-snippet-form" onSubmit={handleSubmit}>
          <div className="form-title">New Snippet</div>
          <input
            className="form-field"
            placeholder="Title (e.g. GraphQL boilerplate)"
            value={title}
            onChange={e => setTitle(e.target.value)}
            autoFocus
          />
          <textarea
            className="form-field"
            placeholder="Paste your snippet here..."
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={5}
          />
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Snippet
            </button>
          </div>
        </form>
      )}

      {items.length === 0 && !showForm ? (
        <div className="empty">
          <div className="empty-icon">✂️</div>
          <p>No snippets yet.<br />Save templates, boilerplate, and frequently used text.</p>
        </div>
      ) : (
        <>
          {items.length > 0 && (
            <div className="list-header">
              <span>{items.length} snippet{items.length !== 1 ? 's' : ''}</span>
            </div>
          )}
          {items.map(item => (
            <div key={item.id}>
              <div className="snippet-title">{item.title}</div>
              <ItemCard
                item={item}
                showPin={false}
                onCopy={onCopy}
                onDelete={onDelete}
              />
            </div>
          ))}
        </>
      )}
    </>
  )
}
