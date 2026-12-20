
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import "./globals.css";

type User = {
  name: string;
  email: string;
  phone: string;
  password: string;
};

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleReset(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const users: User[] = JSON.parse(
        localStorage.getItem("veloraUsers") || "[]"
      );

      const normalizedEmail = email.trim().toLowerCase();

      const userIndex = users.findIndex(
        (user) => user.email.toLowerCase() === normalizedEmail
      );

      if (userIndex === -1) {
        setError("No account found with this email address.");
        return;
      }

      users[userIndex].password = newPassword;

      localStorage.setItem("veloraUsers", JSON.stringify(users));

      setSuccess("Password updated successfully! Redirecting to login...");

      setEmail("");
      setNewPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch {
      setError("Unable to reset password. Please try again.");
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
        <div className="auth-visual forgot-visual">
          <div className="auth-visual-content">
            <span>YOUR STYLE. YOUR ACCOUNT.</span>
            <h1>A fresh start begins with you.</h1>
            <p>
              Get back to discovering timeless menswear and modern essentials.
            </p>
          </div>
        </div>

        <div className="auth-form-section">
          <div className="auth-form-wrapper">
            <span className="auth-eyebrow">ACCOUNT RECOVERY</span>
            <h2>Reset Password.</h2>
            <p className="auth-description">
              Enter your registered email and choose a new password.
            </p>

            <form onSubmit={handleReset}>
              <label>Registered Email Address</label>
              <input
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>New Password</label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>

              <label>Confirm New Password</label>
              <input
                type="password"
                placeholder="Confirm your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={8}
                required
              />

              {error && <p className="auth-error">{error}</p>}

              {success && <p className="auth-success">{success}</p>}

              <button type="submit" className="auth-submit">
                RESET PASSWORD <span>→</span>
              </button>
            </form>

            <p className="auth-switch">
              Remember your password? <Link href="/login">Back to Login</Link>
            </p>

            <div className="auth-bottom">
              <span>ACCOUNT RECOVERY</span>
              <span>© 2026 VELORA</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
