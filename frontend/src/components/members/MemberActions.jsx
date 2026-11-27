import { useState } from "react";
import Button from "../ui/Button";
import ConfirmDialog from "../ui/ConfirmDialog";
import Modal from "../ui/Modal";
import { useFeedback } from "../../context/FeedbackContext";
import memberService from "../../services/memberService";

function MemberActions({ member, refresh }) {
  const { notify } = useFeedback();
  const [statusConfirm, setStatusConfirm] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const isInactive = member.status === "Inactive";

  const updateStatus = async () => {
    try {
      setProcessing(true);
      await (isInactive ? memberService.activate(member.member_id) : memberService.deactivate(member.member_id));
      await refresh();
      notify(`Member ${isInactive ? "activated" : "deactivated"} successfully.`);
      setStatusConfirm(false);
    } catch (error) {
      notify(error.response?.data?.message || "Unable to update member status.", "error");
    } finally {
      setProcessing(false);
    }
  };

  const sendEmail = async (event) => {
    event.preventDefault();
    try {
      setProcessing(true);
      await memberService.email(member.member_id, { subject, message });
      notify("Email sent successfully.");
      setEmailOpen(false);
      setSubject("");
      setMessage("");
    } catch (error) {
      notify(error.response?.data?.message || "Unable to send email.", "error");
    } finally {
      setProcessing(false);
    }
  };

  return <>
    <Button size="small" variant="outline" onClick={() => setEmailOpen(true)}>Email</Button>
    <Button size="small" variant={isInactive ? "primary" : "danger"} onClick={() => setStatusConfirm(true)}>
      {isInactive ? "Activate" : "Deactivate"}
    </Button>
    <ConfirmDialog
      isOpen={statusConfirm}
      onClose={() => !processing && setStatusConfirm(false)}
      onConfirm={updateStatus}
      loading={processing}
      title={isInactive ? "Activate Member" : "Deactivate Member"}
      message={isInactive ? "Are you sure you want to reactivate this member's account?" : "Are you sure you want to deactivate this member?\nThey will no longer be able to access their account,\nbut their library history will be preserved."}
      confirmLabel={isInactive ? "Activate" : "Deactivate"}
      variant={isInactive ? "primary" : "danger"}
    />
    <Modal isOpen={emailOpen} onClose={() => !processing && setEmailOpen(false)} title="Send Email to Member" size="default">
      <form className="resource-page__form resource-page__form--single" onSubmit={sendEmail}>
        <div className="input-group"><label className="input-label">Recipient</label><input className="input-field" value={`${member.full_name} (${member.email || "No email"})`} readOnly /></div>
        <div className="input-group"><label className="input-label">Subject</label><input className="input-field" value={subject} onChange={(event) => setSubject(event.target.value)} required maxLength="200" /></div>
        <div className="input-group"><label className="input-label">Message</label><textarea className="input-field" value={message} onChange={(event) => setMessage(event.target.value)} required maxLength="10000" rows="6" /></div>
        <div className="resource-page__form-actions"><Button type="button" variant="outline" onClick={() => setEmailOpen(false)} disabled={processing}>Cancel</Button><Button type="submit" disabled={processing}>{processing ? "Sending…" : "Send Email"}</Button></div>
      </form>
    </Modal>
  </>;
}

export default MemberActions;
