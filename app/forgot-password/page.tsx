"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    // Simulate network request (email integration is out of scope)
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setSubmitted(true);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #e8f0fe 0%, #f0f4ff 40%, #e3eeff 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background blobs */}
      <div style={{ position: "absolute", top: "-20%", right: "-10%", width: "600px", height: "600px", borderRadius: "50%", background: "radial-gradient(circle, rgba(0,82,204,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "-20%", left: "-10%", width: "500px", height: "500px", borderRadius: "50%", background: "radial-gradient(circle, rgba(0,61,155,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div style={{ width: "100%", maxWidth: "420px", position: "relative", zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ width: "56px", height: "56px", borderRadius: "16px", background: "var(--primary-gradient)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", boxShadow: "0 8px 24px rgba(0,82,204,0.30)" }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>
          <h1 style={{ fontSize: "22px", fontWeight: 700, color: "var(--on-surface)", marginBottom: "4px" }}>
            Reset Password
          </h1>
          <p style={{ fontSize: "13px", color: "var(--on-surface-variant)" }}>
            We&apos;ll send a reset link to your email
          </p>
        </div>

        <div className="card" style={{ padding: "32px" }}>
          {!submitted ? (
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: "24px" }}>
                <label className="input-label" htmlFor="forgot-email">
                  Registered Email Address
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  className="input"
                  placeholder="faculty@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  autoComplete="email"
                />
                <p style={{ fontSize: "12px", color: "var(--on-surface-variant)", marginTop: "6px" }}>
                  Enter the email linked to your faculty account.
                </p>
              </div>

              <button
                id="reset-btn"
                type="submit"
                className="btn btn-primary"
                style={{ width: "100%", justifyContent: "center", padding: "13px" }}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: "spin 1s linear infinite" }}>
                      <path d="M21 12a9 9 0 11-6.219-8.56" />
                    </svg>
                    Sending Link…
                  </>
                ) : (
                  "Send Reset Link"
                )}
              </button>
            </form>
          ) : (
            /* Success state */
            <div style={{ textAlign: "center", padding: "8px 0" }}>
              <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "rgba(22,163,74,0.1)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
              </div>
              <h2 style={{ fontSize: "18px", fontWeight: 700, color: "var(--on-surface)", marginBottom: "10px" }}>
                Check Your Inbox
              </h2>
              <p style={{ fontSize: "13px", color: "var(--on-surface-variant)", lineHeight: 1.6, marginBottom: "8px" }}>
                If an account exists for <strong>{email}</strong>, a password reset link has been sent.
              </p>
              <p style={{ fontSize: "12px", color: "var(--outline)" }}>
                Didn&apos;t receive it? Check your spam folder or{" "}
                <button
                  onClick={() => { setSubmitted(false); setEmail(""); }}
                  style={{ background: "none", border: "none", color: "var(--primary-container)", cursor: "pointer", fontWeight: 600, padding: 0, fontSize: "12px" }}
                >
                  try again
                </button>.
              </p>
            </div>
          )}
        </div>

        <p style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "var(--on-surface-variant)" }}>
          Remember your password?{" "}
          <Link href="/" style={{ color: "var(--primary-container)", fontWeight: 600, textDecoration: "none" }}>
            Back to Sign In
          </Link>
        </p>

        <p style={{ textAlign: "center", marginTop: "12px", fontSize: "12px", color: "var(--outline)" }}>
          © 2026 Academic ERP Portal. All rights reserved.
        </p>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
