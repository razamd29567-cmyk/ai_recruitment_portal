export default function Toast({ message, type = 'info', onClose }) {
  return (
    <div className={`toast toast-${type}`}>
      <span>{message}</span>
      <button type="button" onClick={onClose} aria-label="Close toast">
        
      </button>
    </div>
  )
}
