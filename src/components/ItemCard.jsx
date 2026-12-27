const TRANSFORMS = [
  { key: 'upper', label: 'UPPER' },
  { key: 'lower', label: 'lower' },
  { key: 'title', label: 'Title Case' },
  { key: 'camel', label: 'camelCase' },
  { key: 'snake', label: 'snake_case' },
  { key: 'kebab', label: 'kebab-case' },
]

function timeAgo(isoString) {
  const diff = Date.now() - new Date(isoString).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function ItemCard({
  item,
  isPinned = false,
  showPin = true,
  showUnpin = false,
  onCopy,
  onPin,
  onUnpin,
  onDelete,
  onTransform,
}) {
  const contentClass = `item-content ${item.type === 'code' ? 'code-preview' : item.type === 'url' ? 'url-preview' : ''}`

  return (
    <div className="item-card" onClick={() => onCopy(item.content)}>
      <div className="item-top">
        <div className={contentClass}>{item.content}</div>
        <div className="item-actions" onClick={e => e.stopPropagation()}>
          {showPin && (
            <button
              className={`action-btn ${isPinned ? 'pin-active' : ''}`}
              onClick={() => isPinned ? onUnpin?.(item.id) : onPin?.(item)}
              title={isPinned ? 'Unpin' : 'Pin'}
            >
              📌
            </button>
          )}
          {showUnpin && (
            <button className="action-btn" onClick={() => onUnpin?.(item.id)} title="Unpin">
              📌
            </button>
          )}
          <button
            className="action-btn"
            onClick={() => onCopy(item.content)}
            title="Copy"
          >
            📋
          </button>
          {onDelete && (
            <button
              className="action-btn danger"
              onClick={() => onDelete(item.id)}
              title="Delete"
            >
              🗑
            </button>
          )}
        </div>
      </div>

      <div className="item-meta">
        <span className={`type-badge ${item.type}`}>{item.type}</span>
        {item.timestamp && (
          <span className="item-time">{timeAgo(item.timestamp)}</span>
        )}
      </div>

      {onTransform && (
        <div className="transform-menu" onClick={e => e.stopPropagation()}>
          {TRANSFORMS.map(t => (
            <button
              key={t.key}
              className="transform-btn"
              onClick={() => onTransform(item.content, t.key)}
              title={`Copy as ${t.label}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
