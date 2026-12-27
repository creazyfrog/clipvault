import ItemCard from './ItemCard.jsx'

export default function History({ items, pinned, onCopy, onPin, onDelete, onClear, onTransform }) {
  if (items.length === 0) {
    return (
      <div className="empty">
        <div className="empty-icon">🕐</div>
        <p>Nothing copied yet.<br />Copy something and it will appear here.</p>
      </div>
    )
  }

  const pinnedIds = new Set(pinned.map(p => p.id))

  return (
    <>
      <div className="list-header">
        <span>{items.length} item{items.length !== 1 ? 's' : ''}</span>
        <button className="clear-btn" onClick={onClear}>Clear all</button>
      </div>
      {items.map(item => (
        <ItemCard
          key={item.id}
          item={item}
          isPinned={pinnedIds.has(item.id)}
          showPin
          onCopy={onCopy}
          onPin={onPin}
          onUnpin={id => onPin({ ...item })}
          onDelete={onDelete}
          onTransform={onTransform}
        />
      ))}
    </>
  )
}
