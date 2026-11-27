import ResourcePage from "../../components/common/ResourcePage";
import memberService from "../../services/memberService";
import { formatDateTime } from "../../utils/dateUtils";
import MemberActions from "../../components/members/MemberActions";
import MemberRecordIdentity from "../../components/members/MemberRecordIdentity";
import { getProfileImageUrl } from "../../utils/profileImage";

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

fields.push({
  name: "official_photo",
  label: "Official Member Photo",
  type: "file",
  preview: "official_photo",
  getPreviewUrl: getProfileImageUrl,
});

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
      modalSize="medium"
      columns={[
        { key: "full_name", label: "Member", render: (_, member) => <MemberRecordIdentity member={member} /> },
        { key: "email", label: "Email" },
        { key: "phone", label: "Phone" },
        { key: "membership_date", label: "Joined", render: (val, row) => formatDateTime(row.created_at || val) },
        { key: "status", label: "Status" },
      ]}
      renderActions={(member, refresh) => <MemberActions member={member} refresh={refresh} />}
    />
  );
}

export default LibrarianMembers;
