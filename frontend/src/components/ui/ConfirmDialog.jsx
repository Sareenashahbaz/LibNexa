import Button from "./Button";
import Modal from "./Modal";

function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, details, confirmLabel = "Confirm", variant = "primary", loading = false, size = "default" }) {
  return <Modal isOpen={isOpen} onClose={loading ? undefined : onClose} title={title} size={size} className="confirm-dialog-modal">
    <div className="confirm-dialog">
      <p className="confirm-dialog__message">{message}</p>
      {details && <div className="confirm-dialog__details">{details}</div>}
      <div className="confirm-dialog__actions">
        <Button variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
        <Button variant={variant} onClick={onConfirm} disabled={loading}>{loading ? "Processing…" : confirmLabel}</Button>
      </div>
    </div>
  </Modal>;
}
export default ConfirmDialog;
