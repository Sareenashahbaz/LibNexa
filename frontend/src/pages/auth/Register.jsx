import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  FaArrowLeft,
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaPhone,
  FaUser,
} from "react-icons/fa";

import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import authService from "../../services/authService";
import libnexaLogo from "../../assets/images/libnexa-logo.png";

import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [form, setForm] = useState({
    full_name: "",
    username: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
  });

  const change = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));

    if (error) {
      setError("");
    }
  };

  const submit = async (event) => {
    event.preventDefault();

    setError("");

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...registration } = form;

      await authService.register(registration);

      navigate("/login", {
        replace: true,
        state: {
          message:
            "Registration successful. Please sign in.",
        },
      });
    } catch (err) {
      console.error("Registration error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to create your account."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-page__background" />

      <main className="register-page__main">
        <div className="register-container">

          {/* ========================================
              BACK TO HOME
          ======================================== */}

          <Link
            to="/"
            className="register-back-home"
          >
            <FaArrowLeft />
            <span>Back to Home</span>
          </Link>

          {/* ========================================
              REGISTRATION CARD
          ======================================== */}

          <Card className="register-card">

            <div className="register-brand">
              <img
                src={libnexaLogo}
                alt="LibNexa"
                className="register-brand__logo"
              />

              <span className="register-brand__name">
                LIBNEXA
              </span>
            </div>

            <div className="register-header">
              <span className="register-eyebrow">
                MEMBER REGISTRATION
              </span>

              <h1 className="register-title">
                Create your account.
              </h1>

              <p className="register-subtitle">
                Join LibNexa and start exploring the library.
              </p>
            </div>

            {/* ========================================
                ERROR
            ======================================== */}

            {error && (
              <div
                className="register-message register-message--error"
                role="alert"
              >
                {error}
              </div>
            )}

            {/* ========================================
                FORM
            ======================================== */}

            <form
              className="register-form"
              onSubmit={submit}
            >
              <Input
                label="Full name"
                name="full_name"
                placeholder="Enter your full name"
                icon={<FaUser />}
                value={form.full_name}
                onChange={change}
                required
              />

              <Input
                label="Username"
                name="username"
                placeholder="Choose a username"
                icon={<FaUser />}
                value={form.username}
                onChange={change}
                required
              />

              <Input
                label="Email"
                name="email"
                type="email"
                placeholder="you@example.com"
                icon={<FaEnvelope />}
                value={form.email}
                onChange={change}
                required
              />

              <Input
                label="Phone"
                name="phone"
                placeholder="Optional"
                icon={<FaPhone />}
                value={form.phone}
                onChange={change}
              />

              <Input
                label="Address"
                name="address"
                placeholder="Optional"
                value={form.address}
                onChange={change}
                className="register-field--full"
              />

              {/* Password */}

              <div className="register-password-wrapper">
                <Input
                  label="Password"
                  name="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="At least 6 characters"
                  icon={<FaLock />}
                  value={form.password}
                  onChange={change}
                  required
                />

                <button
                  type="button"
                  className="register-toggle-password"
                  onClick={() =>
                    setShowPassword(
                      (previous) => !previous
                    )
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

              {/* Confirm Password */}

              <div className="register-password-wrapper">
                <Input
                  label="Confirm password"
                  name="confirmPassword"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Re-enter your password"
                  icon={<FaLock />}
                  value={form.confirmPassword}
                  onChange={change}
                  required
                />

                <button
                  type="button"
                  className="register-toggle-password"
                  onClick={() =>
                    setShowConfirmPassword(
                      (previous) => !previous
                    )
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showConfirmPassword ? (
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
                  ? "Creating account..."
                  : "Create Account"}
              </Button>
            </form>

            {/* ========================================
                LOGIN
            ======================================== */}

            <div className="register-footer">
              <p>
                Already have an account?
                <Link to="/login">
                  Sign in
                </Link>
              </p>
            </div>

          </Card>
        </div>
      </main>
    </div>
  );
}

export default Register;