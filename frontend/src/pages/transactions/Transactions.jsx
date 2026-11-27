import { useMemo, useState } from "react";
import Button from "../../components/ui/Button";
import ResourcePage from "../../components/common/ResourcePage";
import transactionService from "../../services/transactionService";
import memberService from "../../services/memberService";
import bookService from "../../services/bookService";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { useFeedback } from "../../context/FeedbackContext";
import extensionRequestService from "../../services/extensionRequestService";
import Badge from "../../components/ui/Badge";
import { formatDate, formatDateTime } from "../../utils/dateUtils";

function Transactions() {
  const { notify } = useFeedback();
  const [action, setAction] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [feedback, setFeedback] = useState("");

  const fields = useMemo(
    () => [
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
        search: bookService.search,
        getOptionLabel: (book) =>
          `${book.title} by ${book.author} (${book.available_copies ?? 0} available)`,
        label: "Book",
        placeholder: "Search title, author, or category...",
        required: true,
      },
    ],
    []
  );

  const handleIssueBook = async (payload) => {
    const memberId = payload.member_id;
    const bookId = payload.book_id;
    if (!memberId || !bookId) {
      throw new Error("Please select both a member and a book.");
    }

    await transactionService.create({
      member_id: Number(memberId),
      book_id: Number(bookId),
    });
    setFeedback("Book successfully issued.");
  };

  const confirm = async () => {
    try {
      setProcessing(true);
      if (action.type === "issue") {
        await transactionService.issue(action.row.transaction_id);
        await action.refresh();
        setFeedback("Book successfully issued.");
      } else if (action.type === "return") {
        await transactionService.returnBook(action.row.transaction_id);
        await action.refresh();
        setFeedback("Book returned successfully.");
      } else if (action.type === "rejectReturn") {
        await transactionService.cancelReturnRequest(action.row.transaction_id);
        await action.refresh();
        setFeedback("Return request rejected.");
      } else if (action.type === "approve") {
        await extensionRequestService.approve(action.row.extension_request_id, {
          reviewer_reason: rejectionReason,
        });
        await action.refresh();
        setFeedback("Extension request approved.");
      } else if (action.type === "reject") {
        await extensionRequestService.reject(action.row.extension_request_id, {
          reviewer_reason: rejectionReason,
        });
        await action.refresh();
        setFeedback("Extension request rejected.");
      }
      setAction(null);
      setRejectionReason("");
    } catch (err) {
      notify(err.response?.data?.message || "The transaction could not be processed.", "error");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <>
      {feedback && (
        <div className="resource-page__success" role="status">
          <span>{feedback}</span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setFeedback("")}
          >
            ×
          </button>
        </div>
      )}
      <div className="transactions-page-wrapper">
        <ResourcePage
          className="admin-transactions"
          title="Transactions"
          description="Review pending requests, issue physical books, process returns, and handle extension requests."
          load={transactionService.getAll}
          create={handleIssueBook}
          fields={fields}
          actionLabel="Issue Book"
          modalSize="default"
          columns={[
            { key: "full_name", label: "Member" },
            { key: "title", label: "Book" },
            {
              key: "issue_date",
              label: "Issued",
              render: (val, row) =>
                row.requested_at
                  ? formatDateTime(row.requested_at)
                  : val
                  ? formatDateTime(val)
                  : "—",
            },
            {
              key: "due_date",
              label: "Due",
              render: (val) => (val ? formatDate(val) : "—"),
            },
            { key: "status", label: "Status" },
            {
              key: "return_request_status",
              label: "Return",
              render: (val) => (val === "Pending" ? <Badge text="Pending" variant="warning" /> : "—"),
            },
            {
              key: "extension_status",
              label: "Extension",
              render: (val) =>
                val ? (
                  <Badge
                    text={val}
                    variant={val === "Pending" ? "warning" : val === "Approved" ? "success" : "danger"}
                  />
                ) : (
                  "—"
                ),
            },
          ]}
          renderActions={(row, refresh) => {
            if (row.status === "Pending") {
              return (
                <Button size="small" onClick={() => setAction({ type: "issue", row, refresh })}>
                  Issue
                </Button>
              );
            }
            if (row.return_request_status === "Pending") {
              return (
                <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                  <Button size="small" onClick={() => setAction({ type: "return", row, refresh })}>
                    Confirm Return
                  </Button>
                  <Button
                    size="small"
                    variant="danger"
                    onClick={() => setAction({ type: "rejectReturn", row, refresh })}
                  >
                    Reject Return
                  </Button>
                </div>
              );
            }
            if (row.extension_status === "Pending") {
              return (
                <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                  <Button size="small" onClick={() => setAction({ type: "approve", row, refresh })}>
                    Approve Ext
                  </Button>
                  <Button
                    size="small"
                    variant="danger"
                    onClick={() => setAction({ type: "reject", row, refresh })}
                  >
                    Reject Ext
                  </Button>
                </div>
              );
            }
            if (["Issued", "Overdue"].includes(row.status)) {
              return (
                <Button
                  size="small"
                  variant="outline"
                  onClick={() => setAction({ type: "return", row, refresh })}
                >
                  Return
                </Button>
              );
            }
            return null;
          }}
        />
      </div>
      <ConfirmDialog
        size="default"
        isOpen={Boolean(action)}
        onClose={() => {
          setAction(null);
          setRejectionReason("");
        }}
        onConfirm={confirm}
        loading={processing}
        title={
          action?.type === "issue"
            ? "Issue book"
            : action?.type === "return"
            ? "Return book"
            : action?.type === "rejectReturn"
            ? "Reject return request"
            : action?.type === "approve"
            ? "Approve extension"
            : "Reject extension"
        }
        message={
          action?.type === "issue"
            ? `Issue “${action?.row.title}” to this member?`
            : action?.type === "return"
            ? `Return “${action?.row.title}” borrowed by ${action?.row.full_name}?`
            : action?.type === "rejectReturn"
            ? `Reject the return request for “${action?.row.title}” from ${action?.row.full_name}?`
            : `${action?.type === "approve" ? "Approve" : "Reject"} the extension request for “${
                action?.row.title
              }” from ${action?.row.full_name}?`
        }
        details={
          <>
            {action?.type === "issue" && (
              <>
                <p>Member: {action?.row?.full_name}</p>
                <p>Book: {action?.row?.title}</p>
                <p>Status: {action?.row?.status}</p>
              </>
            )}
            {action?.row?.due_date && (
              <p>Current due date: {formatDate(action.row.due_date)}</p>
            )}
            {action?.row?.requested_due_date && (
              <p>Requested due date: {formatDate(action.row.requested_due_date)}</p>
            )}
            {action?.type === "reject" && (
              <label className="input-group">
                Reason (optional)
                <textarea
                  className="input-field"
                  value={rejectionReason}
                  onChange={(event) => setRejectionReason(event.target.value)}
                  placeholder="Enter a reason for the member"
                />
              </label>
            )}
          </>
        }
        confirmLabel={
          action?.type === "issue"
            ? "Confirm issue"
            : action?.type === "return"
            ? "Confirm return"
            : action?.type === "rejectReturn"
            ? "Reject return"
            : action?.type === "approve"
            ? "Confirm approval"
            : "Reject request"
        }
        variant={['reject', 'rejectReturn'].includes(action?.type) ? "danger" : "primary"}
      />
    </>
  );
}

export default Transactions;
