import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./LoginPage.css";

import { API } from "../config/api";

export default function LoginPage({ onAuthSuccess }) {
  const navigate = useNavigate();
  // Role Mode: "customer" | "admin"
  const [roleMode, setRoleMode] = useState("customer");
  // Tab for customer: "login" | "register"
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = (roleMode === "admin" || tab === "login") ? "/user/login" : "/user/register";
      const payload =
        (roleMode === "admin" || tab === "login")
          ? { email: form.email, password: form.password }
          : { name: form.name, email: form.email, password: form.password };

      const res = await axios.post(`${API}${endpoint}`, payload);
      if (res.data.success) {
        const { token, user } = res.data;

        // Verify admin role if signing in through admin portal
        if (roleMode === "admin" && user.role !== "admin") {
          setError("Access denied: This account does not have administrator privileges.");
          setLoading(false);
          return;
        }

        localStorage.setItem("scent_token", token);
        localStorage.setItem("scent_user", JSON.stringify(user));
        if (onAuthSuccess) onAuthSuccess(user);

        if (user.role === "admin") {
          navigate("/admin");
        } else {
          navigate("/account");
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const switchToAdmin = () => {
    setRoleMode("admin");
    setTab("login");
    setError("");
  };

  const switchToCustomer = () => {
    setRoleMode("customer");
    setError("");
  };

  return (
    <div className="login-page">
      {/* Top Bar */}
      <header className="login-top-bar">
        <div className="login-brand" onClick={() => navigate("/")}>
          <span className="login-brand-main">SCENTSAMPLE</span>
          <span className="login-brand-sub">.NP</span>
        </div>
        <button className="login-back-btn" onClick={() => navigate("/")}>
          Back to the store ↗
        </button>
      </header>

      {/* Main Container Card */}
      <div className="login-card-wrapper">
        <div className="login-card">
          {/* Team / Client Tag */}
          <div className="login-badge-tag">
            {roleMode === "admin" ? "SCENTSAMPLE TEAM" : "SCENTSAMPLE CLIENT"}
          </div>

          {/* Heading */}
          <h1 className="login-title">
            {roleMode === "admin"
              ? "Admin sign in"
              : tab === "login"
              ? "Customer sign in"
              : "Create account"}
          </h1>

          {/* Subtitle */}
          <p className="login-subtitle">
            {roleMode === "admin"
              ? "Sign in with an administrator account to manage orders, products, and customers."
              : tab === "login"
              ? "Sign in to view your orders, saved decants, and personalized fragrance profile."
              : "Create an account to order authentic luxury decants delivered across Nepal."}
          </p>

          {/* Customer Tabs (Sign in / Create Account) */}
          {roleMode === "customer" && (
            <div className="login-tabs">
              <button
                type="button"
                className={`login-tab ${tab === "login" ? "active" : ""}`}
                onClick={() => { setTab("login"); setError(""); }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`login-tab ${tab === "register" ? "active" : ""}`}
                onClick={() => { setTab("register"); setError(""); }}
              >
                Create Account
              </button>
            </div>
          )}

          {/* Form */}
          <form className="login-form" onSubmit={handleSubmit}>
            {roleMode === "customer" && tab === "register" && (
              <div className="login-field">
                <label>Full name</label>
                <input
                  name="name"
                  type="text"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                />
              </div>
            )}

            <div className="login-field">
              <label>Email address</label>
              <input
                name="email"
                type="email"
                placeholder={roleMode === "admin" ? "admin@scentsample.np" : "you@example.com"}
                value={form.email}
                onChange={handleChange}
                required
                autoComplete="email"
              />
            </div>

            <div className="login-field">
              <label>Password</label>
              <input
                name="password"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
              />
            </div>

            {error && <p className="login-error">{error}</p>}

            <button
              className={`login-submit ${roleMode === "admin" ? "admin-mode-btn" : ""}`}
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : roleMode === "admin"
                ? "Sign in to admin ↗"
                : tab === "login"
                ? "Sign in to account ↗"
                : "Create customer account ↗"}
            </button>
          </form>

          {/* Divider with Brand Statement */}
          <div className="login-divider">
            <span className="login-divider-text">AUTHENTIC PERFUME DECANTS</span>
          </div>

          {/* Role Switcher Link */}
          <div className="login-role-switch">
            {roleMode === "admin" ? (
              <p>
                Customer?{" "}
                <button type="button" className="login-switch-link" onClick={switchToCustomer}>
                  Go to customer sign in
                </button>
              </p>
            ) : (
              <p>
                Store administrator?{" "}
                <button type="button" className="login-switch-link" onClick={switchToAdmin}>
                  Go to admin sign in
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
