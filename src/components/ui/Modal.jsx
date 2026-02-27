export function Modal({ title, onClose, children, footer }) {
  return (
    <div
      className="overlay"
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div className="modal">
        <div className="modal-title">{title}</div>
        {children}
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  )
}
