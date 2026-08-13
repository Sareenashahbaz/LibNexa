import Button from "../../components/ui/Button";
import ResourcePage from "../../components/common/ResourcePage";
import fineService from "../../services/fineService";

function Fines() {
  return (
    <ResourcePage
      title="Fines"
      description="Track outstanding balances and record payments accurately."
      load={fineService.getAll}
      columns={[
        {
          key: "member_name",
          label: "Member",
          render: (value, row) => value || row.full_name || "—",
        },
        {
          key: "book_title",
          label: "Book",
          render: (value, row) => value || row.title || "—",
        },
        {
          key: "fine_amount",
          label: "Amount",
          render: (value) => `Rs. ${Number(value || 0).toLocaleString()}`,
        },
        {
          key: "paid_status",
          label: "Payment status",
        },
      ]}
      renderActions={(row, refresh) =>
        row.paid_status !== "Paid" && (
          <Button
            size="small"
            onClick={async () => {
              await fineService.pay(row.fine_id);
              refresh();
            }}
          >
            Mark paid
          </Button>
        )
      }
    />
  );
}

export default Fines;
