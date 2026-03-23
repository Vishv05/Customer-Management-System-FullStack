// ============================================
// WELCOME MODAL COMPONENT
// ============================================
// Simple modal for welcome messages

const WelcomeModal = ({ isOpen, title, message, actionText = 'OK', onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="modal-actions">
          <button onClick={onClose} className="btn-primary">
            {actionText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeModal;
