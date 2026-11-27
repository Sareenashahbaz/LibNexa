// Reusable application modal component.
import "./Modal.css";
import { FaTimes, FaArrowLeft } from "react-icons/fa";
import { useEffect, useRef } from "react";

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
  const closeButton = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return undefined;
    const previouslyFocused = document.activeElement;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && onCloseRef.current) {
        onCloseRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    closeButton.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);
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
    <div className="modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget && onClose) onClose(); }}>
      <div
        className={`modal modal--${size} ${className}`.trim()}
        style={modalStyle}
        role="dialog" aria-modal="true" aria-label={title}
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
            ref={closeButton}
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
