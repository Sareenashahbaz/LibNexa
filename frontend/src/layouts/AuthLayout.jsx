import { Outlet } from "react-router-dom";
import "./AuthLayout.css";

function AuthLayout() {
  return (
    <div className="auth-layout">

      <div className="auth-left">

        <div className="overlay">

          <h1>Library Management System</h1>

          <p>
            Smart Library Solution for
            Administrators, Librarians and Members.
          </p>

        </div>

      </div>

      <div className="auth-right">

        <Outlet />

      </div>

    </div>
  );
}

export default AuthLayout;