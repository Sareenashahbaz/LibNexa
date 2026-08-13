import { FaBan } from "react-icons/fa";
import ResourcePage from "../../components/common/ResourcePage";
import Button from "../../components/ui/Button";
import memberService from "../../services/memberService";

const fields = ["full_name", "email", "phone", "address", "membership_date"].map((name) => ({
  name,
  label: name.replace(/_/g, " ").replace(/\b\w/g, (x) => x.toUpperCase()),
  required: ["full_name", "email", "membership_date"].includes(name),
  type: name === "email" ? "email" : name === "membership_date" ? "date" : "text",
}));

function Members() {
  return (
    <ResourcePage
      title="Members"
      description="Manage membership records and keep the community engaged."
      load={memberService.getAll}
      create={memberService.create}
      update={memberService.update}
      fields={fields}
      actionLabel="Add member"
      columns={[
        { key: "full_name", label: "Member" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Phone" },
        { key: "membership_date", label: "Joined" },
        { key: "status", label: "Status" },
      ]}
      renderActions={(row, refresh) =>
        row.status === "Active" && (
          <Button
            variant="outline"
            size="small"
            onClick={async () => {
              if (!window.confirm(`Deactivate ${row.full_name}?`)) return;
              try {
                await memberService.deactivate(row.member_id);
                refresh();
              } catch (err) {
                alert(err.response?.data?.message || "Couldn't deactivate this member.");
              }
            }}
          >
            <FaBan /> Deactivate
          </Button>
        )
      }
    />
  );
}

export default Members;