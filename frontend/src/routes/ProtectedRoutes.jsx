import { Navigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

function ProtectedRoutes({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <h2>Loading...</h2>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallback = user.role === "Member" ? "/member/dashboard" : "/dashboard";
    return <Navigate to={fallback} replace />;
  }

  return children;
}

export default ProtectedRoutes;