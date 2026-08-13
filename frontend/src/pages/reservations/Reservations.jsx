import { useEffect, useState } from "react";
import Button from "../../components/ui/Button";
import ResourcePage from "../../components/common/ResourcePage";
import reservationService from "../../services/reservationService";
import bookService from "../../services/bookService";
import memberService from "../../services/memberService";

function Reservations() {
  const [bookOptions, setBookOptions] = useState([]);
  const [memberOptions, setMemberOptions] = useState([]);

  useEffect(() => {
    bookService.getAll().then((books) => {
      setBookOptions(
        books
          .filter((b) => b.available_copies === 0)
          .map((b) => ({ value: b.book_id, label: `${b.title} (out of stock)` }))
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
      placeholder: bookOptions.length
        ? "Select a book"
        : "No out-of-stock books to reserve",
    },
  ];

  const handleCancel = async (row, refresh) => {
    if (!window.confirm(`Cancel reservation for "${row.title}"?`)) return;
    try {
      await reservationService.cancel(row.reservation_id);
      refresh();
    } catch (err) {
      alert(err.response?.data?.message || "Couldn't cancel this reservation.");
    }
  };

  return (
    <ResourcePage
      title="Reservations"
      description="Monitor the reservation queue and respond to reader demand."
      load={reservationService.getAll}
      create={reservationService.create}
      fields={fields}
      actionLabel="Create reservation"
      columns={[
        { key: "full_name", label: "Member" },
        { key: "title", label: "Book" },
        { key: "reservation_date", label: "Reserved" },
        { key: "status", label: "Status" },
      ]}
      renderActions={(row, refresh) =>
        row.status === "Pending" && (
          <Button size="small" variant="outline" onClick={() => handleCancel(row, refresh)}>
            Cancel
          </Button>
        )
      }
    />
  );
}

export default Reservations;