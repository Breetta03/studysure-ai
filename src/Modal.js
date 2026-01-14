import "./Modal.css";

function Modal({ open, title, message, onClose, onConfirm }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <h3>{title}</h3>

        <pre style={{ whiteSpace: "pre-wrap" }}>
          {message}
        </pre>

        <div className="modal-actions">
          {/* ✅ If onConfirm exists → show Yes + No */}
          {onConfirm ? (
            <>
              <button
                className="primary-btn"
                onClick={onConfirm}
              >
                Yes
              </button>

              <button
                className="secondary-btn"
                onClick={onClose}
              >
                No
              </button>
            </>
          ) : (
            /* ✅ Default behavior (UNCHANGED) */
            <button
              onClick={onClose}
              className="primary-btn"
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Modal;