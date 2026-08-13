import { useEffect, useState } from "react";
import Button from "../../components/ui/Button";
import ResourcePage from "../../components/common/ResourcePage";
import transactionService from "../../services/transactionService";
import bookService from "../../services/bookService";
import memberService from "../../services/memberService";

function Transactions() {
  const [bookOptions, setBookOptions] = useState([]);
  const [memberOptions, setMemberOptions] = useState([]);

  useEffect(() => {
    bookService.getAll().then((books) => {
      setBookOptions(
        books
          .filter((b) => b.available_copies > 0)
          .map((b) => ({ value: b.book_id, label: `${b.title} (${b.available_copies} available)` }))
      );
    });
    memberService.getAll().then((members) => {
      setMemberOptions(
        members.map((m) => ({ value: m.member_id, label: `${m.full_name} (${m.email})` }))
      );
    });
  }, []);

  const fields = [
    {
      name: "member_id",
      label: "Member",
      type: "select",
      required: true,
      options: memberOptions,
      placeholder: memberOptions.length ? "Select a member" : "Loading members...",
    },
    {
      name: "book_id",
      label: "Book",
      type: "select",
      required: true,
      options: bookOptions,
      placeholder: bookOptions.length ? "Select a book" : "Loading available books...",
    },
  ];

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
      description="Issue books, track due dates, and close returned loans."
      load={transactionService.getAll}
      create={transactionService.issue}
      fields={fields}
      actionLabel="Issue book"
      columns={[
        { key: "full_name", label: "Member" },
        { key: "title", label: "Book" },
        { key: "issue_date", label: "Issued" },
        { key: "due_date", label: "Due" },
        { key: "status", label: "Status" },
      ]}
      renderActions={(row, refresh) =>
        ["Issued", "Overdue"].includes(row.status) && (
          <Button size="small" variant="outline" onClick={() => handleReturn(row, refresh)}>
            Return
          </Button>
        )
      }
    />
  );
}

export default Transactions;
