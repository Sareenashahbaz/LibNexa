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
    let fallback = "/login";

    if (user.role === "Admin") {
      fallback = "/dashboard";
    } else if (user.role === "Librarian") {
      fallback = "/librarian/dashboard";
    } else if (user.role === "Member") {
      fallback = "/member/dashboard";
    }

    return <Navigate to={fallback} replace />;
  }

  return children;
}

export default ProtectedRoutes;