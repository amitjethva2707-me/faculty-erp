"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../context/AuthContext";

const navItems = [
  {
    section: "MAIN",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: HomeIcon },
      { href: "/schedule", label: "My Schedule", icon: CalendarIcon },
      { href: "/attendance", label: "Attendance", icon: CheckCircleIcon },
    ],
  },
  {
    section: "ACADEMIC",
    items: [
      { href: "/classes", label: "Classes", icon: BookOpenIcon },
      { href: "/students", label: "Students", icon: UsersIcon },
      { href: "/marks", label: "Marks & Results", icon: ClipboardIcon },
      { href: "/assignments", label: "Assignments", icon: FileTextIcon },
    ],
  },
  {
    section: "ASSESSMENTS",
    items: [
      { href: "/research", label: "Quizzes & Tests", icon: FileTextIcon },
      { href: "/publications", label: "Publications", icon: BookmarkIcon },
    ],
  },
  {
    section: "SETTINGS",
    items: [
      { href: "/profile", label: "My Profile", icon: UserIcon },
      { href: "/notifications", label: "Notifications", icon: BellIcon },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();

  const displayName = user?.name || (loading ? "Loading…" : "Faculty");
  const displayDept = user ? "" : "";
  // Attempt to show department from JWT — currently JWT doesn't include it,
  // so we show role with a capital first letter as fallback
  const displayRole = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : "";

  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid var(--outline-variant)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "var(--primary-gradient)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <AcademicCapIcon />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--on-surface)" }}>FacultyERP</div>
            <div style={{ fontSize: "11px", color: "var(--on-surface-variant)" }}>Academic Portal</div>
          </div>
        </div>
      </div>

      {/* Faculty Info */}
      <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--outline-variant)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {loading ? (
            <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "var(--surface-container)", animation: "pulse 1.5s infinite" }} />
          ) : user?.profileImage ? (
            <div style={{ width: "40px", height: "40px", borderRadius: "50%", backgroundSize: "cover", backgroundPosition: "center", backgroundImage: `url(${user.profileImage})`, flexShrink: 0 }} />
          ) : (
            <div className="avatar" style={{ width: "40px", height: "40px", fontSize: "14px", flexShrink: 0 }}>
              {initials || "?"}
            </div>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            {loading ? (
              <>
                <div style={{ height: "12px", width: "100px", background: "var(--surface-container)", borderRadius: "6px", animation: "pulse 1.5s infinite", marginBottom: "6px" }} />
                <div style={{ height: "10px", width: "70px", background: "var(--surface-container)", borderRadius: "6px", animation: "pulse 1.5s infinite" }} />
              </>
            ) : (
              <>
                <div style={{ fontWeight: 600, fontSize: "13px", color: "var(--on-surface)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {displayName}
                </div>
                <div style={{ fontSize: "11px", color: "var(--on-surface-variant)" }}>
                  {displayRole || "Faculty"}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
        {navItems.map((section) => (
          <div key={section.section} style={{ marginBottom: "4px" }}>
            <div style={{ padding: "8px 24px 4px", fontSize: "11px", fontWeight: 600, color: "var(--outline)", letterSpacing: "0.06em" }}>
              {section.section}
            </div>
            {section.items.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className={`sidebar-nav-item ${isActive ? "active" : ""}`}>
                  <Icon size={18} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom — Sign Out */}
      <div style={{ padding: "12px 8px", borderTop: "1px solid var(--outline-variant)" }}>
        <button
          onClick={handleLogout}
          className="sidebar-nav-item"
          style={{ color: "var(--error)", width: "100%", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}
        >
          <LogOutIcon size={18} />
          <span>Sign Out</span>
        </button>
      </div>

      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </aside>
  );
}

/* ── SVG Icons ─────────────────────────────────────────────────────────── */
function AcademicCapIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  );
}
function HomeIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><path d="M9 22V12h6v10" />
    </svg>
  );
}
function CalendarIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}
function CheckCircleIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
function BookOpenIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z" /><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z" />
    </svg>
  );
}
function UsersIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
    </svg>
  );
}
function ClipboardIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2" /><rect x="8" y="2" width="8" height="4" rx="1" ry="1" /><line x1="9" y1="12" x2="15" y2="12" /><line x1="9" y1="16" x2="15" y2="16" />
    </svg>
  );
}
function FileTextIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  );
}
function BeakerIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 3h6M9 3v8L4.5 18A2 2 0 006 21h12a2 2 0 001.5-3L15 11V3" /><line x1="6" y1="15" x2="18" y2="15" />
    </svg>
  );
}
function BookmarkIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
    </svg>
  );
}
function UserIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
  );
}
function BellIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
    </svg>
  );
}
function LogOutIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
    </svg>
  );
}
