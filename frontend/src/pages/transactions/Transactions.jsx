import { useEffect, useState } from "react";
import Button from "../../components/ui/Button";
import ResourcePage from "../../components/common/ResourcePage";
import transactionService from "../../services/transactionService";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { useFeedback } from "../../context/FeedbackContext";
import extensionRequestService from "../../services/extensionRequestService";
import Card from "../../components/ui/Card";
import { FaPlus } from "react-icons/fa";
import Modal from "../../components/ui/Modal";

function Transactions() {
  const { notify } = useFeedback();
  const [action, setAction] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [extensions, setExtensions] = useState([]);
  const [extensionsLoading, setExtensionsLoading] = useState(true);
  const [rejectionReason, setRejectionReason] = useState("");
  const [issueHelpOpen, setIssueHelpOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const loadExtensions = async () => { try { const response = await extensionRequestService.getPending(); setExtensions(response.extension_requests || []); } catch { notify("Unable to load pending extension requests.", "error"); } finally { setExtensionsLoading(false); } };
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await extensionRequestService.getPending();
        if (!cancelled) setExtensions(response.extension_requests || []);
      } catch {
        if (!cancelled) notify("Unable to load pending extension requests.", "error");
      } finally {
        if (!cancelled) setExtensionsLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [notify]);
  const confirm = async () => {
    try { setProcessing(true); if (action.type === "issue") { await transactionService.issue(action.row.transaction_id); await action.refresh(); setFeedback("Book issued successfully."); } else if (action.type === "return") { await transactionService.returnBook(action.row.transaction_id); await action.refresh(); setFeedback("Book returned successfully."); } else { await extensionRequestService[action.type](action.row.extension_request_id, { reviewer_reason: rejectionReason }); await loadExtensions(); setFeedback(action.type === "approve" ? "Extension request approved." : "Extension request rejected."); } setAction(null); setRejectionReason(""); }
    catch (err) { notify(err.response?.data?.message || "The transaction could not be processed.", "error"); }
    finally { setProcessing(false); }
  };

  return (<>
    <ResourcePage
      className="admin-transactions"
      title="Transactions"
      description="Review pending requests, issue physical books, and close returned loans."
      toolbarAction={<Button onClick={() => setIssueHelpOpen(true)}><FaPlus /> Issue Book</Button>}
      load={transactionService.getAll}
      columns={[
        { key: "full_name", label: "Member" },
        { key: "title", label: "Book" },
        { key: "issue_date", label: "Issued" },
        { key: "due_date", label: "Due" },
        { key: "status", label: "Status" },
      ]}
      renderActions={(row, refresh) =>
        row.status === "Pending" ? (
          <Button size="small" onClick={() => setAction({ type: "issue", row, refresh })}>Issue</Button>
        ) : ["Issued", "Overdue"].includes(row.status) && (
          <Button size="small" variant="outline" onClick={() => setAction({ type: "return", row, refresh })}>
            Return
          </Button>
        )
      }
    />
    {feedback && <div className="resource-page__success" role="status">{feedback}<button type="button" aria-label="Dismiss message" onClick={() => setFeedback("")}>×</button></div>}
    <Card title="Pending Extension Requests">
      {extensionsLoading ? <p>Loading extension requests…</p> : extensions.length === 0 ? <p>No extension requests are awaiting review.</p> : <div className="resource-page__table-wrap"><table className="resource-page__table"><thead><tr><th>Member</th><th>Book</th><th>Current due</th><th>Requested due</th><th>Requested</th><th>Actions</th></tr></thead><tbody>{extensions.map((request) => <tr key={request.extension_request_id}><td>{request.full_name}</td><td>{request.title}</td><td>{new Date(request.due_date).toLocaleDateString()}</td><td>{new Date(request.requested_due_date).toLocaleDateString()}</td><td>{new Date(request.requested_at).toLocaleDateString()}</td><td className="resource-page__actions"><Button size="small" onClick={() => setAction({ type: "approve", row: request })}>Approve</Button><Button size="small" variant="danger" onClick={() => setAction({ type: "reject", row: request })}>Reject</Button></td></tr>)}</tbody></table></div>}
    </Card>
      <ConfirmDialog size="default" isOpen={Boolean(action)} onClose={() => { setAction(null); setRejectionReason(""); }} onConfirm={confirm} loading={processing} title={action?.type === "issue" ? "Issue book" : action?.type === "return" ? "Return book" : action?.type === "approve" ? "Approve extension" : "Reject extension"} message={action?.type === "issue" ? `Issue “${action?.row.title}” to this member?` : action?.type === "return" ? `Return “${action?.row.title}” borrowed by ${action?.row.full_name}?` : `${action?.type === "approve" ? "Approve" : "Reject"} the extension request for “${action?.row.title}” from ${action?.row.full_name}?`} details={<>{action?.type === "issue" && <><p>Member: {action?.row?.full_name}</p><p>Book: {action?.row?.title}</p><p>Status: {action?.row?.status}</p></>}{action?.row?.due_date && <p>Current due date: {new Date(action.row.due_date).toLocaleDateString()}</p>}{action?.row?.requested_due_date && <p>Requested due date: {new Date(action.row.requested_due_date).toLocaleDateString()}</p>}{action?.type === "reject" && <label className="input-group">Reason (optional)<textarea className="input-field" value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} placeholder="Enter a reason for the member" /></label>}</>} confirmLabel={action?.type === "issue" ? "Confirm issue" : action?.type === "return" ? "Confirm return" : action?.type === "approve" ? "Confirm approval" : "Reject request"} variant={action?.type === "reject" ? "danger" : "primary"} />
    <Modal isOpen={issueHelpOpen} onClose={() => setIssueHelpOpen(false)} title="Issue Book" size="default">
      <div className="admin-transactions__issue-help">
        <p>Choose a pending borrow request below to issue its attached member and book.</p>
        <Button onClick={() => { setIssueHelpOpen(false); document.querySelector(".admin-transactions .resource-page__table-wrap")?.scrollIntoView({ behavior: "smooth" }); }}>View pending requests</Button>
      </div>
    </Modal>
  </>);
}

export default Transactions;
