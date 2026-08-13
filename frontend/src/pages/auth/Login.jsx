import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { FaUser, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";

import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import useAuth from "../../hooks/useAuth";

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

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
    const response = await login(formData);
navigate(response.user.role === "Member" ? "/member/dashboard" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid username or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="login-card">
      <h2 className="login-title">Welcome Back</h2>
      <p className="login-subtitle">Login to continue</p>

      {error && <p className="login-error">{error}</p>}
      {state?.message && <p className="login-success">{state.message}</p>}

      <form onSubmit={handleSubmit}>
        <Input
          label="Username"
          name="username"
          placeholder="Enter username"
          icon={<FaUser />}
          value={formData.username}
          onChange={handleChange}
          required
        />

        <div className="password-wrapper">
          <Input
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter password"
            icon={<FaLock />}
            value={formData.password}
            onChange={handleChange}
            required
          />

          <button
            type="button"
            className="toggle-password"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </button>
        </div>

        <Button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </Button>
      </form>

      <p className="register-link">
        Don't have an account? <Link to="/register">Register</Link>
      </p>
    </Card>
  );
}

export default Login;
