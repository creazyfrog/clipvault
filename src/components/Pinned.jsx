import ItemCard from './ItemCard.jsx'

export default function Pinned({ items, onCopy, onUnpin, onTransform }) {
  if (items.length === 0) {
    return (
      <div className="empty">
        <div className="empty-icon">📌</div>
        <p>No pinned items yet.<br />Pin items from History to keep them forever.</p>
      </div>
    )
  }

  return (
    <>
      <div className="list-header">
        <span>{items.length} pinned</span>
      </div>
      {items.map(item => (
        <ItemCard
          key={item.id}
          item={item}
          showPin={false}
          showUnpin
          onCopy={onCopy}
          onUnpin={onUnpin}
          onTransform={onTransform}
        />
      ))}
    </>
  )
}
