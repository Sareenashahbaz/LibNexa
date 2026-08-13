import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { FaEnvelope, FaLock, FaPhone, FaUser } from "react-icons/fa";

import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import authService from "../../services/authService";

import "./Login.css";

function Register() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
  };

  const submit = async (event) => {
    event.preventDefault();

    console.log("REGISTER SUBMIT FIRED");

    setError("");

    if (form.password.length < 6) {
      return setError("Password must be at least 6 characters.");
    }

    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match.");
    }

    setLoading(true);

    try {
      const { confirmPassword, ...registration } = form;

      console.log("REGISTRATION DATA:", registration);

      const result = await authService.register(registration);

      console.log("REGISTRATION RESPONSE:", result);

      navigate("/login", {
        replace: true,
        state: {
          message: "Registration successful. Please sign in.",
        },
      });
    } catch (err) {
      console.error("REGISTRATION ERROR:", err);
      console.error("STATUS:", err.response?.status);
      console.error("RESPONSE:", err.response?.data);

      setError(
        err.response?.data?.message ||
          "Unable to create your account."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="login-card register-card">
      <h2 className="login-title">Create Account</h2>

      <p className="login-subtitle">
        Join the library as a member
      </p>

      {error && (
        <p className="login-error" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={submit}>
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
        />

        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="At least 6 characters"
          icon={<FaLock />}
          value={form.password}
          onChange={change}
          required
        />

        <Input
          label="Confirm password"
          name="confirmPassword"
          type="password"
          placeholder="Re-enter password"
          icon={<FaLock />}
          value={form.confirmPassword}
          onChange={change}
          required
        />

        <Button type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="register-link">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </Card>
  );
}

export default Register;