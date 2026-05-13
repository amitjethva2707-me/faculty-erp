"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const DEPARTMENTS = [
  "Computer Science",
  "Electronics & Communication",
  "Mechanical Engineering",
  "Civil Engineering",
  "Electrical Engineering",
  "Information Technology",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Management Studies",
  "Other",
];

export default function SignupPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    facultyId: "",
    department: "",
    role: "faculty",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const set = (key: string, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setFieldErrors((e) => ({ ...e, [key]: "" }));
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!form.fullName.trim()) errors.fullName = "Full name is required";
    if (!form.email.trim()) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = "Invalid email format";
    if (!form.department) errors.department = "Please select a department";
    if (!form.role) errors.role = "Please select a role";
    if (!form.password) errors.password = "Password is required";
    else if (form.password.length < 8) errors.password = "Password must be at least 8 characters";
    if (!form.confirmPassword) errors.confirmPassword = "Please confirm your password";
    else if (form.password !== form.confirmPassword) errors.confirmPassword = "Passwords do not match";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          email: form.email.trim().toLowerCase(),
          facultyId: form.facultyId.trim(),
          department: form.department,
          role: form.role,
          phoneNumber: form.phoneNumber.trim(),
          password: form.password,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        import("react-hot-toast").then(({ toast }) =>
          toast.success("Account created successfully! Redirecting...")
        );
        window.location.href = "/dashboard";
      } else {
        setErrorMsg(data.error || "Registration failed. Please try again.");
        setLoading(false);
      }
    } catch {
      setErrorMsg("Network error. Please check your connection.");
      setLoading(false);
    }
  };

  const inputStyle = (field: string) => ({
    borderColor: fieldErrors[field] ? "#dc2626" : undefined,
  });

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #e8f0fe 0%, #f0f4ff 40%, #e3eeff 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 24px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background blobs */}
      <div style={{ position: "absolute", top: "-20%", right: "-10%", width: "600px", height: "600px", borderRadius: "50%", background: "radial-gradient(circle, rgba(0,82,204,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "-20%", left: "-10%", width: "500px", height: "500px", borderRadius: "50%", background: "radial-gradient(circle, rgba(0,61,155,0.05) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div style={{ width: "100%", maxWidth: "520px", position: "relative", zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{ width: "52px", height: "52px", borderRadius: "14px", background: "var(--primary-gradient)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", boxShadow: "0 8px 24px rgba(0,82,204,0.28)" }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>
          <h1 style={{ fontSize: "22px", fontWeight: 700, color: "var(--on-surface)", marginBottom: "4px" }}>
            Create Faculty Account
          </h1>
          <p style={{ fontSize: "13px", color: "var(--on-surface-variant)" }}>
            Join the Smart Academic ERP Portal
          </p>
        </div>

        <div className="card" style={{ padding: "32px" }}>
          {errorMsg && (
            <div role="alert" style={{ marginBottom: "20px", padding: "10px 14px", borderRadius: "8px", background: "rgba(220,38,38,0.08)", border: "1px solid rgba(220,38,38,0.25)", color: "#dc2626", fontSize: "13px", display: "flex", alignItems: "center", gap: "8px" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Row 1: Full Name */}
            <div style={{ marginBottom: "16px" }}>
              <label className="input-label" htmlFor="fullName">
                Full Name <span style={{ color: "#dc2626" }}>*</span>
              </label>
              <input
                id="fullName"
                type="text"
                className="input"
                placeholder="Dr. Rajesh Kumar"
                value={form.fullName}
                onChange={(e) => set("fullName", e.target.value)}
                disabled={loading}
                style={inputStyle("fullName")}
              />
              {fieldErrors.fullName && <p style={{ fontSize: "12px", color: "#dc2626", marginTop: "4px" }}>{fieldErrors.fullName}</p>}
            </div>

            {/* Row 2: Email */}
            <div style={{ marginBottom: "16px" }}>
              <label className="input-label" htmlFor="reg-email">
                Email Address <span style={{ color: "#dc2626" }}>*</span>
              </label>
              <input
                id="reg-email"
                type="email"
                className="input"
                placeholder="faculty@university.edu"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                disabled={loading}
                autoComplete="email"
                style={inputStyle("email")}
              />
              {fieldErrors.email && <p style={{ fontSize: "12px", color: "#dc2626", marginTop: "4px" }}>{fieldErrors.email}</p>}
            </div>

            {/* Row 3: Faculty ID + Phone (side by side) */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
              <div>
                <label className="input-label" htmlFor="facultyId">Faculty ID</label>
                <input
                  id="facultyId"
                  type="text"
                  className="input"
                  placeholder="FAC-2026-001"
                  value={form.facultyId}
                  onChange={(e) => set("facultyId", e.target.value)}
                  disabled={loading}
                />
                <p style={{ fontSize: "11px", color: "var(--outline)", marginTop: "3px" }}>Auto-generated if left blank</p>
              </div>
              <div>
                <label className="input-label" htmlFor="phoneNumber">Phone Number</label>
                <input
                  id="phoneNumber"
                  type="tel"
                  className="input"
                  placeholder="+91-9876543210"
                  value={form.phoneNumber}
                  onChange={(e) => set("phoneNumber", e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            {/* Row 4: Department & Role */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
              <div>
                <label className="input-label" htmlFor="department">
                  Department <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <select
                  id="department"
                  className="input"
                  value={form.department}
                  onChange={(e) => set("department", e.target.value)}
                  disabled={loading}
                  style={{ ...inputStyle("department"), cursor: "pointer" }}
                >
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                {fieldErrors.department && <p style={{ fontSize: "12px", color: "#dc2626", marginTop: "4px" }}>{fieldErrors.department}</p>}
              </div>
              <div>
                <label className="input-label" htmlFor="role">
                  Role <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <select
                  id="role"
                  className="input"
                  value={form.role}
                  onChange={(e) => set("role", e.target.value)}
                  disabled={loading}
                  style={{ ...inputStyle("role"), cursor: "pointer" }}
                >
                  <option value="faculty">Faculty</option>
                  <option value="hod">HOD</option>
                  <option value="admin">Admin</option>
                </select>
                {fieldErrors.role && <p style={{ fontSize: "12px", color: "#dc2626", marginTop: "4px" }}>{fieldErrors.role}</p>}
              </div>
            </div>

            {/* Divider */}
            <div style={{ height: "1px", background: "var(--outline-variant)", margin: "20px 0" }} />

            {/* Row 5: Password */}
            <div style={{ marginBottom: "16px" }}>
              <label className="input-label" htmlFor="reg-password">
                Password <span style={{ color: "#dc2626" }}>*</span>
              </label>
              <div style={{ position: "relative" }}>
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  className="input"
                  placeholder="Minimum 8 characters"
                  value={form.password}
                  onChange={(e) => set("password", e.target.value)}
                  disabled={loading}
                  autoComplete="new-password"
                  style={{ ...inputStyle("password"), paddingRight: "44px" }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--on-surface-variant)", padding: "4px", display: "flex" }}>
                  <EyeIcon show={showPassword} />
                </button>
              </div>
              {fieldErrors.password && <p style={{ fontSize: "12px", color: "#dc2626", marginTop: "4px" }}>{fieldErrors.password}</p>}

              {/* Password strength bar */}
              {form.password && (
                <div style={{ marginTop: "8px" }}>
                  <div style={{ display: "flex", gap: "4px", marginBottom: "4px" }}>
                    {[1,2,3,4].map((i) => {
                      const strength = form.password.length >= 12 ? 4 : form.password.length >= 10 ? 3 : form.password.length >= 8 ? 2 : 1;
                      const colors = ["#dc2626","#f97316","#eab308","#16a34a"];
                      return <div key={i} style={{ flex: 1, height: "3px", borderRadius: "99px", background: i <= strength ? colors[strength-1] : "var(--outline-variant)", transition: "background 0.3s" }} />;
                    })}
                  </div>
                  <p style={{ fontSize: "11px", color: "var(--outline)" }}>
                    {form.password.length < 8 ? "Too short" : form.password.length < 10 ? "Fair" : form.password.length < 12 ? "Good" : "Strong"}
                  </p>
                </div>
              )}
            </div>

            {/* Row 6: Confirm Password */}
            <div style={{ marginBottom: "24px" }}>
              <label className="input-label" htmlFor="confirmPassword">
                Confirm Password <span style={{ color: "#dc2626" }}>*</span>
              </label>
              <div style={{ position: "relative" }}>
                <input
                  id="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  className="input"
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={(e) => set("confirmPassword", e.target.value)}
                  disabled={loading}
                  autoComplete="new-password"
                  style={{ ...inputStyle("confirmPassword"), paddingRight: "44px" }}
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--on-surface-variant)", padding: "4px", display: "flex" }}>
                  <EyeIcon show={showConfirm} />
                </button>
              </div>
              {fieldErrors.confirmPassword && <p style={{ fontSize: "12px", color: "#dc2626", marginTop: "4px" }}>{fieldErrors.confirmPassword}</p>}
              {form.confirmPassword && form.password === form.confirmPassword && (
                <p style={{ fontSize: "12px", color: "#16a34a", marginTop: "4px", display: "flex", alignItems: "center", gap: "4px" }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                  Passwords match
                </p>
              )}
            </div>

            <button
              id="register-btn"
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
                  Creating Account…
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>
        </div>

        <p style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "var(--on-surface-variant)" }}>
          Already have an account?{" "}
          <Link href="/" style={{ color: "var(--primary-container)", fontWeight: 600, textDecoration: "none" }}>
            Sign In
          </Link>
        </p>

        <p style={{ textAlign: "center", marginTop: "12px", fontSize: "12px", color: "var(--outline)" }}>
          © 2026 Academic ERP Portal. All rights reserved.
        </p>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        select.input option { background: white; }
      `}</style>
    </div>
  );
}

function EyeIcon({ show }: { show: boolean }) {
  return show ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
