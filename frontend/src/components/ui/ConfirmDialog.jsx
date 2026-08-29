import Button from "./Button";
import Modal from "./Modal";

function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, details, confirmLabel = "Confirm", variant = "primary", loading = false }) {
  return <Modal isOpen={isOpen} onClose={loading ? undefined : onClose} title={title}>
    <div className="confirm-dialog">
      <p>{message}</p>
      {details && <div className="confirm-dialog__details">{details}</div>}
      <div className="confirm-dialog__actions">
        <Button variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
        <Button variant={variant} onClick={onConfirm} disabled={loading}>{loading ? "Processing…" : confirmLabel}</Button>
      </div>
    </div>
  </Modal>;
}
export default ConfirmDialog;
