import Modal from './Modal';

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'danger',
  isLoading = false,
}) {
  const confirmBg = variant === 'warning' ? '#d97706' : '#dc2626';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="440px">
      <p style={{ margin: '0 0 24px 0', color: '#cbd5e1', lineHeight: 1.5 }}>{message}</p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          style={{
            padding: '10px 16px',
            borderRadius: '8px',
            border: '1px solid #475569',
            backgroundColor: 'transparent',
            color: '#e2e8f0',
            cursor: 'pointer',
            fontWeight: 500,
          }}
        >
          {cancelText}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isLoading}
          style={{
            padding: '10px 18px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: confirmBg,
            color: '#ffffff',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            fontWeight: 600,
            opacity: isLoading ? 0.7 : 1,
          }}
        >
          {isLoading ? 'Procesando...' : confirmText}
        </button>
      </div>
    </Modal>
  );
}