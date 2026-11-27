import { useMemo, useState } from "react";
import Button from "../../components/ui/Button";
import ResourcePage from "../../components/common/ResourcePage";
import reservationService from "../../services/reservationService";
import bookService from "../../services/bookService";
import memberService from "../../services/memberService";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { useFeedback } from "../../context/FeedbackContext";
import { formatDateTime } from "../../utils/dateUtils";

const searchOutOfStockBooks = async (keyword) => (await bookService.search(keyword)).filter((book) => book.available_copies === 0);

function Reservations() {
  const [confirmation, setConfirmation] = useState(null);
  const [issueConfirm, setIssueConfirm] = useState(null);
  const [processing, setProcessing] = useState(false);
  const { notify } = useFeedback();

  const fields = useMemo(() => [
    {
      name: "member_id",
      type: "searchable",
      valueKey: "member_id",
      search: memberService.search,
      getOptionLabel: (member) => `${member.full_name} (${member.email})`,
      placeholder: "Search name, email, or member ID...",
      label: "Member",
      required: true,
    },
    {
      name: "book_id",
      type: "searchable",
      valueKey: "book_id",
      search: searchOutOfStockBooks,
      getOptionLabel: (book) => `${book.title} by ${book.author} (out of stock)`,
      label: "Book",
      placeholder: "Search title, author, or category...",
      required: true,
    },
  ], []);

  const handleCancel = async (row, refresh) => {
    setConfirmation({ row, refresh });
  };

  const confirmCancel = async () => {
    if (!confirmation) return;
    try {
      setProcessing(true);
      await reservationService.cancel(confirmation.row.reservation_id);
      await confirmation.refresh();
      notify(`Reservation for "${confirmation.row.title}" was cancelled.`);
      setConfirmation(null);
    } catch (err) {
      notify(err.response?.data?.message || "Couldn't cancel this reservation.", "error");
    } finally {
      setProcessing(false);
    }
  };

  const handleIssue = (row, refresh) => {
    setIssueConfirm({ row, refresh });
  };

  const confirmIssue = async () => {
    if (!issueConfirm) return;
    try {
      setProcessing(true);
      await reservationService.issue(issueConfirm.row.reservation_id);
      await issueConfirm.refresh();
      notify(`Book "${issueConfirm.row.title}" successfully issued to ${issueConfirm.row.full_name}.`);
      setIssueConfirm(null);
    } catch (err) {
      notify(err.response?.data?.message || "Couldn't issue this reservation.", "error");
    } finally {
      setProcessing(false);
    }
  };

  return (<>
    <ResourcePage
      title="Reservations"
      description="Monitor the reservation queue and respond to reader demand."
      load={reservationService.getAll}
      create={reservationService.create}
      fields={fields}
      actionLabel="Create reservation"
      modalSize="compact"
      columns={[
        { key: "full_name", label: "Member" },
        { key: "title", label: "Book" },
        { key: "reservation_date", label: "Reserved", render: (val, row) => formatDateTime(row.reservation_date || row.created_at || val) },
        { key: "status", label: "Status" },
      ]}
      renderActions={(row, refresh) => {
        if (row.status !== "Pending") return null;
        const canIssue = Boolean(row.can_issue);
        return (
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            {canIssue && (
              <Button size="small" variant="primary" onClick={() => handleIssue(row, refresh)}>
                Issue Book
              </Button>
            )}
            <Button size="small" variant="outline" onClick={() => handleCancel(row, refresh)}>
              Cancel
            </Button>
          </div>
        );
      }}
    />
    <ConfirmDialog
      isOpen={Boolean(confirmation)}
      onClose={() => !processing && setConfirmation(null)}
      onConfirm={confirmCancel}
      loading={processing}
      title="Cancel reservation"
      message={`Cancel reservation for "${confirmation?.row?.title}"?`}
      details={<p>This will remove the reservation from the active queue.</p>}
      confirmLabel="Cancel reservation"
      variant="danger"
    />
    <ConfirmDialog
      isOpen={Boolean(issueConfirm)}
      onClose={() => !processing && setIssueConfirm(null)}
      onConfirm={confirmIssue}
      loading={processing}
      title="Issue Reserved Book"
      message="Issuing the book will complete the reservation and create an active loan for the member."
      confirmLabel="Issue Book"
      variant="primary"
    />
  </>);
}

export default Reservations;
