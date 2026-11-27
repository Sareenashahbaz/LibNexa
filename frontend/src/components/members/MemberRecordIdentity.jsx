import { useState } from "react";
import { FaUser } from "react-icons/fa";
import { getProfileImageUrl } from "../../utils/profileImage";
import "./MemberRecordIdentity.css";

function MemberRecordIdentity({ member }) {
  const photoUrl = getProfileImageUrl(member.official_photo);
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <span className="member-record-identity">
      {photoUrl && !photoFailed ? (
        <img
          className="member-record-identity__photo"
          src={photoUrl}
          alt=""
          onError={() => setPhotoFailed(true)}ss
        />
      ) : (
        <span className="member-record-identity__placeholder" aria-hidden="true"><FaUser /></span>
      )}
      <span>{member.full_name || "—"}</span>
    </span>
  );
}

export default MemberRecordIdentity;
