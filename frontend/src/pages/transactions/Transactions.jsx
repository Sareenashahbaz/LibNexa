import Button from "../../components/ui/Button";
import ResourcePage from "../../components/common/ResourcePage";
import transactionService from "../../services/transactionService";

function Transactions() {
  const handleIssue = async (row, refresh) => {
    if (!window.confirm(`Issue "${row.title}" to ${row.full_name}?`)) return;
    try { await transactionService.issue(row.transaction_id); refresh(); }
    catch (err) { alert(err.response?.data?.message || "Couldn't issue this request."); }
  };

  const handleReturn = async (row, refresh) => {
    if (!window.confirm(`Mark "${row.title}" as returned for ${row.full_name}?`)) return;
    try {
      await transactionService.returnBook(row.transaction_id);
      refresh();
    } catch (err) {
      alert(err.response?.data?.message || "Couldn't process this return.");
    }
  };

  return (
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
          <Button size="small" onClick={() => handleIssue(row, refresh)}>Issue</Button>
        ) : ["Issued", "Overdue"].includes(row.status) && (
          <Button size="small" variant="outline" onClick={() => handleReturn(row, refresh)}>
            Return
          </Button>
        )
      }
    />
  );
}

export default Transactions;
