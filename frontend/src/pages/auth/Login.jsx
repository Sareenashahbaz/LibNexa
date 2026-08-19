import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  FaArrowLeft,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaUser,
} from "react-icons/fa";

import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import useAuth from "../../hooks/useAuth";
import libnexaLogo from "../../assets/images/libnexa-logo.png";

import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const handleChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));

    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await login(formData);

      const role = response.user.role;

      if (role === "Member") {
        navigate("/member/dashboard");
      } else if (role === "Librarian") {
        navigate("/librarian/dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Invalid username or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-page__background" />

      <main className="auth-page__main">
        <div className="auth-container">

          {/* ========================================
              BACK TO HOME
          ======================================== */}

          <Link
            to="/"
            className="auth-back-home"
          >
            <FaArrowLeft />
            <span>Back to Home</span>
          </Link>

          {/* ========================================
              LOGIN CARD
          ======================================== */}

          <Card className="login-card">

            <div className="login-brand">
              <img
                src={libnexaLogo}
                alt="LibNexa"
                className="login-brand__logo"
              />

              <span className="login-brand__name">
                LIBNEXA
              </span>
            </div>

            <div className="login-header">
              <span className="login-eyebrow">
                MEMBER ACCESS
              </span>

              <h1 className="login-title">
                Welcome back.
              </h1>

              <p className="login-subtitle">
                Sign in to continue to your library account.
              </p>
            </div>

            {/* ========================================
                MESSAGES
            ======================================== */}

            {error && (
              <div
                className="login-message login-message--error"
                role="alert"
              >
                {error}
              </div>
            )}

            {state?.message && !error && (
              <div
                className="login-message login-message--success"
                role="status"
              >
                {state.message}
              </div>
            )}

            {/* ========================================
                FORM
            ======================================== */}

            <form
              className="login-form"
              onSubmit={handleSubmit}
            >
              <Input
                label="Username"
                name="username"
                placeholder="Enter your username"
                icon={<FaUser />}
                value={formData.username}
                onChange={handleChange}
                required
              />

              <div className="login-password-wrapper">
                <Input
                  label="Password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  icon={<FaLock />}
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="login-toggle-password"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword ? (
                    <FaEyeSlash />
                  ) : (
                    <FaEye />
                  )}
                </button>
              </div>

              <Button
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Signing in..."
                  : "Sign In"}
              </Button>
            </form>

            {/* ========================================
                REGISTER
            ======================================== */}

            <div className="login-footer">
              <p>
                Don't have an account?
                <Link to="/register">
                  Create an account
                </Link>
              </p>
            </div>

          </Card>
        </div>
      </main>
    </div>
  );
}

export default Login;