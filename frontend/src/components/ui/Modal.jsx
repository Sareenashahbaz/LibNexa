import "./Modal.css";
import { FaTimes, FaArrowLeft } from "react-icons/fa";

function Modal({ isOpen, onClose, onBack, title, children }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div className="modal-header__left">
            {onBack && (
              <button className="modal-back" onClick={onBack} type="button">
                <FaArrowLeft />
              </button>
            )}
            <h2>{title}</h2>
          </div>
          <button className="modal-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export default Modal;