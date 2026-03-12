function ErrorState({ message, onRetry }) {
  return (
    <div className="error-banner">
      <span style={{ fontSize: '1.25rem' }}>⚠️</span>
      <p>{message}</p>
      {onRetry && (
        <button className="btn btn-ghost btn-sm" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}

export default ErrorState;
