function ConfirmDialog({ title, message, onConfirm, onCancel, confirmText = 'Delete', isLoading = false }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
        <div className="modal-body">
          <div className="confirm-body">
            <div className="confirm-icon">🗑️</div>
            <h4>{title}</h4>
            <p>{message}</p>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onCancel} disabled={isLoading}>
            Cancel
          </button>
          <button
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isLoading}
            style={{ background: 'var(--accent-danger)', color: 'white', border: 'none' }}
          >
            {isLoading ? 'Deleting...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
