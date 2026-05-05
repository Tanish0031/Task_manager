import { AlertCircle, CheckCircle, X } from 'lucide-react';

// Loading spinner
export const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };
  return (
    <div className={`${sizes[size]} border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin ${className}`} />
  );
};

// Alert
export const Alert = ({ type = 'error', message, onDismiss }) => {
  if (!message) return null;
  const styles = {
    error: 'bg-red-50 text-red-700 border-red-200',
    success: 'bg-green-50 text-green-700 border-green-200',
  };
  const Icon = type === 'error' ? AlertCircle : CheckCircle;
  return (
    <div className={`flex items-start gap-2.5 px-4 py-3 rounded-lg border text-sm animate-in ${styles[type]}`}>
      <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
      <p className="flex-1">{message}</p>
      {onDismiss && (
        <button onClick={onDismiss} className="opacity-60 hover:opacity-100 transition-opacity">
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

// Modal
export const Modal = ({ open, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative z-10 ${maxWidth} w-full bg-white rounded-2xl shadow-2xl animate-in`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-2">
          <h2 className="text-base font-semibold text-ink">{title}</h2>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-md -mr-1">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

// Status badge
const STATUS_STYLES = {
  todo: 'bg-gray-100 text-gray-600',
  in_progress: 'bg-blue-100 text-blue-700',
  done: 'bg-green-100 text-green-700',
};
const STATUS_LABELS = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };

export const StatusBadge = ({ status }) => (
  <span className={`badge ${STATUS_STYLES[status] || 'bg-gray-100 text-gray-600'}`}>
    {STATUS_LABELS[status] || status}
  </span>
);

const PRIORITY_STYLES = {
  low: 'bg-emerald-50 text-emerald-700',
  medium: 'bg-amber-50 text-amber-700',
  high: 'bg-red-50 text-red-700',
};

export const PriorityBadge = ({ priority }) => (
  <span className={`badge ${PRIORITY_STYLES[priority] || ''}`}>
    {priority?.charAt(0).toUpperCase() + priority?.slice(1)}
  </span>
);

// Empty state
export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="w-16 h-16 rounded-2xl bg-surface-2 flex items-center justify-center mb-4">
      <Icon className="w-8 h-8 text-ink-faint" />
    </div>
    <h3 className="text-sm font-semibold text-ink mb-1">{title}</h3>
    {description && <p className="text-sm text-ink-muted mb-4">{description}</p>}
    {action}
  </div>
);

// Confirm dialog
export const ConfirmDialog = ({ open, onClose, onConfirm, title, message, loading }) => (
  <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-sm">
    <p className="text-sm text-ink-muted mb-6">{message}</p>
    <div className="flex gap-3 justify-end">
      <button onClick={onClose} className="btn-secondary">Cancel</button>
      <button onClick={onConfirm} disabled={loading} className="btn-danger">
        {loading ? <Spinner size="sm" /> : 'Delete'}
      </button>
    </div>
  </Modal>
);
