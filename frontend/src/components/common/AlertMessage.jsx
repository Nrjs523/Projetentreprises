
function AlertMessage({ message, className = "", type }) {
  if (!message) return null;

  const messageType =
    type || (className.includes("success") ? "success" : "error");

  return (
    <div
      className={`alert-message alert-${messageType} ${className}`}
      role={messageType === "error" ? "alert" : "status"}
      aria-live="polite"
    >
      <span className="alert-icon" aria-hidden="true">
        {messageType === "success"
          ? "✓"
          : messageType === "info"
          ? "ℹ"
          : "!"}
      </span>

      <span className="alert-text">{message}</span>
    </div>
  );
}

export default AlertMessage;
