
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import "./globals.css";

const API_URL = "http://localhost:8080/api/auth";

type AuthResponse = {
  message: string;
  token: string;
  fullName: string;
  email: string;
  role: string;
};

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(
          data?.message ||
          data?.error ||
          "Invalid email or password. Please try again."
        );
        return;
      }

      const authData = data as AuthResponse;

      if (!authData.token || !authData.email || !authData.role) {
        setError("Invalid login response from server.");
        return;
      }

      const userRole = authData.role.trim().toUpperCase();

      if (userRole !== "ADMIN" && userRole !== "CUSTOMER") {
        setError("Invalid user role.");
        return;
      }

      // Store JWT token
      localStorage.setItem("veloraToken", authData.token);

      // Store logged-in user details
      localStorage.setItem(
        "veloraUser",
        JSON.stringify({
          name: authData.fullName,
          email: authData.email,
          role: userRole,
        })
      );

      // Redirect based on role
      if (userRole === "ADMIN") {
        router.push("/admin/dashboard");
      } else {
        router.push("/");
      }

    } catch (err) {
      console.error("Login error:", err);
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <nav className="auth-navbar">
        <Link href="/" className="auth-logo">
          VELORA<span>.</span>
        </Link>

        <Link href="/shop" className="auth-back">
          Continue Shopping →
        </Link>
      </nav>

      <section className="auth-container">
        <div className="auth-visual login-visual">
          <div className="auth-visual-content">
            <span>THE ART OF DRESSING WELL</span>
            <h1>Style is a way to say who you are.</h1>
            <p>
              Discover timeless menswear. Refined essentials. Modern classics.
            </p>
          </div>
        </div>

        <div className="auth-form-section">
          <div className="auth-form-wrapper">
            <span className="auth-eyebrow">WELCOME BACK</span>

            <h2>Sign in.</h2>

            <p className="auth-description">
              Enter your details to access your VELORA account.
            </p>

            <form onSubmit={handleLogin}>
              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <div className="auth-label-row">
                <label>Password</label>

                <Link href="/forgot-password">
                  Forgot Password?
                </Link>
              </div>

              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>

              {error && (
                <p className="auth-error">{error}</p>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading ? "SIGNING IN..." : "SIGN IN"}
                {!loading && <span> →</span>}
              </button>
            </form>

            <p className="auth-switch">
              Don't have an account?{" "}
              <Link href="/register">Create Account</Link>
            </p>

            <div className="auth-bottom">
              <span>SECURE EXPERIENCE</span>
              <span>© 2026 VELORA</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
