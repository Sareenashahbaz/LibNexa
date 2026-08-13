import { useContext } from "react";
import { MemberContext } from "../context/MemberContext";

const defaultValue = {
  profile: null,
  loading: false,
  error: "",
  refreshProfile: async () => null,
};

function useMemberProfile() {
  const context = useContext(MemberContext);

  return context ?? defaultValue;
}

export default useMemberProfile;
