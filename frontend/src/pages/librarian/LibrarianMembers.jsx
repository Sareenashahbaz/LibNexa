import ResourcePage from "../../components/common/ResourcePage";
import memberService from "../../services/memberService";

const fields = [
  "full_name",
  "email",
  "phone",
  "address",
  "membership_date",
].map((name) => ({
  name,
  label: name
    .replace(/_/g, " ")
    .replace(/\b\w/g, (x) => x.toUpperCase()),
  required: ["full_name", "email", "membership_date"].includes(name),
  type:
    name === "email"
      ? "email"
      : name === "membership_date"
      ? "date"
      : "text",
}));

function LibrarianMembers() {
  return (
    <ResourcePage
      title="Members"
      description="Manage membership records and keep the library community organized."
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
    />
  );
}

export default LibrarianMembers;