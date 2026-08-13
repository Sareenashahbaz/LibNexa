import {
  createContext,
  useCallback,
  useEffect,
  useState,
} from "react";
import memberPortalService from "../services/memberPortalService";

export const MemberContext = createContext(null);

function MemberProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshProfile = useCallback(async ({ silent = false } = {}) => {
    try {
      if (!silent) {
        setLoading(true);
      }

      setError("");

      const data = await memberPortalService.getProfile();
      setProfile(data);

      return data;
    } catch (err) {
      console.error("Member profile fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load member profile."
      );

      setProfile(null);
      throw err;
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  return (
    <MemberContext.Provider
      value={{
        profile,
        loading,
        error,
        refreshProfile,
      }}
    >
      {children}
    </MemberContext.Provider>
  );
}

export default MemberProvider;
