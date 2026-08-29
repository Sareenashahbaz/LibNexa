// Reusable application modal component.
import "./Modal.css";
import { FaTimes, FaArrowLeft } from "react-icons/fa";

function Modal({
  isOpen,
  onClose,
  onBack,
  title,
  children,
  className = "",
  size = "default",
  width,
  maxHeight,
}) {
  if (!isOpen) return null;

  const modalStyle = {
    ...(width
      ? {
          "--modal-width": width,
        }
      : {}),
    ...(maxHeight
      ? {
          "--modal-max-height": maxHeight,
        }
      : {}),
  };

  return (
    <div className="modal-overlay">
      <div
        className={`modal modal--${size} ${className}`.trim()}
        style={modalStyle}
      >
        <div className="modal-header">

          <div className="modal-header__left">

            {onBack && (
              <button
                className="modal-back"
                onClick={onBack}
                type="button"
                aria-label="Go back"
              >
                <FaArrowLeft />
              </button>
            )}

            <h2>{title}</h2>

          </div>

          <button
            className="modal-close"
            onClick={onClose}
            type="button"
            aria-label="Close modal"
          >
            <FaTimes />
          </button>

        </div>

        <div className="modal-body">
          {children}
        </div>

      </div>
    </div>
  );
}

export default Modal;