import { useState } from "react";
import Button from "../../components/ui/Button";
import ResourcePage from "../../components/common/ResourcePage";
import transactionService from "../../services/transactionService";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { useFeedback } from "../../context/FeedbackContext";

function Transactions() {
  const { notify } = useFeedback();
  const [action, setAction] = useState(null);
  const [processing, setProcessing] = useState(false);
  const confirm = async () => {
    try { setProcessing(true); if (action.type === "issue") await transactionService.issue(action.row.transaction_id); else await transactionService.returnBook(action.row.transaction_id); await action.refresh(); notify(action.type === "issue" ? "Book issued successfully." : "Book returned successfully."); setAction(null); }
    catch (err) { notify(err.response?.data?.message || "The transaction could not be processed.", "error"); }
    finally { setProcessing(false); }
  };

  return (<>
    <ResourcePage
      title="Transactions"
      description="Review pending requests, issue physical books, and close returned loans."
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
    <ConfirmDialog isOpen={Boolean(action)} onClose={() => setAction(null)} onConfirm={confirm} loading={processing} title={action?.type === "issue" ? "Issue book" : "Return book"} message={action?.type === "issue" ? `Issue “${action?.row.title}” to ${action?.row.full_name}?` : `Return “${action?.row.title}” borrowed by ${action?.row.full_name}?`} details={action?.row?.due_date && <>Due date: {new Date(action.row.due_date).toLocaleDateString()}</>} confirmLabel={action?.type === "issue" ? "Confirm issue" : "Confirm return"} />
  </>);
}

export default Transactions;
