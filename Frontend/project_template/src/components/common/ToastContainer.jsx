import { useToast } from '../../context/ToastContext';

const TYPE_STYLES = {
  success: {
    backgroundColor: '#166534',
    borderLeft: '5px solid #22c55e',
    icon: '✓',
  },
  error: {
    backgroundColor: '#991b1b',
    borderLeft: '5px solid #ef4444',
    icon: '✕',
  },
  warning: {
    backgroundColor: '#92400e',
    borderLeft: '5px solid #f59e0b',
    icon: '⚠',
  },
  info: {
    backgroundColor: '#1e40af',
    borderLeft: '5px solid #3b82f6',
    icon: 'ℹ',
  },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        maxWidth: '380px',
        width: 'calc(100% - 40px)',
      }}
    >
      {toasts.map((toast) => {
        const style = TYPE_STYLES[toast.type] || TYPE_STYLES.info;
        return (
          <div
            key={toast.id}
            style={{
              backgroundColor: style.backgroundColor,
              borderLeft: style.borderLeft,
              color: '#ffffff',
              padding: '12px 16px',
              borderRadius: '8px',
              boxShadow: '0 8px 20px rgba(0, 0, 0, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              fontSize: '0.92rem',
              lineHeight: 1.4,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{style.icon}</span>
              <span>{toast.message}</span>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              aria-label="Cerrar notificación"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#ffffff',
                fontSize: '1.2rem',
                cursor: 'pointer',
                opacity: 0.8,
                padding: '0 4px',
              }}
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}