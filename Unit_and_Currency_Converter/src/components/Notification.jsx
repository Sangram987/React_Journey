import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function Notification({ notification, onDismiss }) {
  if (!notification) return null;

  const isError = notification.type === 'error';

  return (
    <div
      className={`toast ${isError ? 'toast-error' : 'toast-success'}`}
      role="status"
      aria-live="polite"
    >
      {isError ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
      <span>{notification.message}</span>
      <button type="button" className="toast-close" onClick={onDismiss} aria-label="Dismiss">
        <X size={14} />
      </button>
    </div>
  );
}