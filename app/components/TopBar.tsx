"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

interface TopBarProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export default function TopBar({ title, subtitle, actions }: TopBarProps) {
  const { user, loading, logout } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchClick = () => {
    setIsSearchOpen(true);
    setIsNotificationsOpen(false);
    setIsProfileOpen(false);
    setTimeout(() => { searchInputRef.current?.focus(); }, 100);
  };

  const handleLogout = async () => {
    setIsProfileOpen(false);
    try {
      await logout();
      toast.success("Logged out successfully");
    } catch {
      toast.error("Logout failed");
    }
  };

  // Derive initials and display name from auth context
  const displayName = user?.name || (loading ? "…" : "Faculty");
  const displayEmail = user?.email || "";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const sampleNotifications = [
    { id: 1, type: "warning", title: "Low Attendance Alert", desc: "3 students in CS301 have attendance below 75%", time: "2 hours ago", unread: true },
    { id: 2, type: "info", title: "Assignment Submission", desc: "12 new submissions received for CS401 Algorithm Analysis", time: "4 hours ago", unread: true },
    { id: 3, type: "success", title: "Results Published", desc: "Mid-term results for CS302 successfully published", time: "1 day ago", unread: false },
  ];

  return (
    <header className="topbar">
      <div style={{ display: "flex", flexDirection: "column", gap: "1px" }}>
        <h1 style={{ fontSize: "16px", fontWeight: 600, color: "var(--on-surface)", lineHeight: "22px" }}>{title}</h1>
        {subtitle && <p style={{ fontSize: "12px", color: "var(--on-surface-variant)" }}>{subtitle}</p>}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        {actions}

        {/* Search */}
        <div ref={searchRef} style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <div className={`search-container ${isSearchOpen ? "open" : ""}`}>
            <SearchIcon size={16} className="search-icon-inner" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search students, classes, subjects..."
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="search-clear" onClick={() => setSearchQuery("")}>&times;</button>
            )}
          </div>
          {!isSearchOpen && (
            <button className="btn btn-ghost btn-icon" aria-label="Search" title="Search" onClick={handleSearchClick}>
              <SearchIcon size={18} />
            </button>
          )}
          {isSearchOpen && searchQuery && (
            <div className="dropdown-menu open" style={{ top: "calc(100% + 12px)", right: 0, width: "300px" }}>
              <div style={{ padding: "12px", fontSize: "13px", color: "var(--on-surface-variant)" }}>
                Press Enter to search for &quot;{searchQuery}&quot;
              </div>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div ref={notifRef} style={{ position: "relative" }}>
          <button
            className="btn btn-ghost btn-icon"
            style={{ position: "relative", background: isNotificationsOpen ? "var(--surface-container)" : "transparent" }}
            aria-label="Notifications"
            onClick={() => { setIsNotificationsOpen(!isNotificationsOpen); setIsProfileOpen(false); setIsSearchOpen(false); }}
          >
            <BellIcon size={18} />
            {sampleNotifications.some((n) => n.unread) && <span className="notification-dot" />}
          </button>

          <div className={`dropdown-menu ${isNotificationsOpen ? "open" : ""}`} style={{ width: "320px" }}>
            <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--outline-variant)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 600, fontSize: "14px" }}>Notifications</span>
              <span style={{ fontSize: "12px", color: "var(--primary-container)", cursor: "pointer", fontWeight: 500 }}>Mark all as read</span>
            </div>
            <div style={{ maxHeight: "300px", overflowY: "auto" }}>
              {sampleNotifications.map((n) => (
                <div key={n.id} className="dropdown-item" style={{ alignItems: "flex-start", padding: "12px 16px", background: n.unread ? "rgba(0,82,204,0.04)" : "transparent", borderBottom: "1px solid var(--surface-container-high)" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                      <span style={{ fontWeight: n.unread ? 600 : 500, fontSize: "13px" }}>{n.title}</span>
                      {n.unread && <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--primary-container)", marginTop: "6px" }} />}
                    </div>
                    <p style={{ fontSize: "12px", color: "var(--on-surface-variant)", margin: "0 0 4px 0", lineHeight: "1.4" }}>{n.desc}</p>
                    <span style={{ fontSize: "11px", color: "var(--outline)" }}>{n.time}</span>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ padding: "10px", textAlign: "center", borderTop: "1px solid var(--outline-variant)" }}>
              <Link href="/notifications" style={{ fontSize: "13px", color: "var(--primary-container)", textDecoration: "none", fontWeight: 500 }} onClick={() => setIsNotificationsOpen(false)}>
                View all notifications
              </Link>
            </div>
          </div>
        </div>

        {/* Help */}
        <button className="btn btn-ghost btn-icon" aria-label="Help">
          <HelpIcon size={18} />
        </button>

        {/* Profile */}
        <div ref={profileRef} style={{ position: "relative" }}>
          {user?.profileImage ? (
            <div
              style={{ width: "36px", height: "36px", borderRadius: "50%", backgroundSize: "cover", backgroundPosition: "center", backgroundImage: `url(${user.profileImage})`, cursor: "pointer", boxShadow: isProfileOpen ? "0 0 0 2px var(--primary-container)" : "none", transition: "box-shadow 0.2s ease" }}
              title={displayName}
              onClick={() => { setIsProfileOpen(!isProfileOpen); setIsNotificationsOpen(false); setIsSearchOpen(false); }}
            />
          ) : (
            <div
              className="avatar"
              style={{ cursor: "pointer", fontSize: "13px", boxShadow: isProfileOpen ? "0 0 0 2px var(--primary-container)" : "none", transition: "box-shadow 0.2s ease" }}
              title={displayName}
              onClick={() => { setIsProfileOpen(!isProfileOpen); setIsNotificationsOpen(false); setIsSearchOpen(false); }}
            >
              {loading ? "…" : initials}
            </div>
          )}

          <div className={`dropdown-menu ${isProfileOpen ? "open" : ""}`} style={{ width: "220px", padding: "8px 0" }}>
            <div style={{ padding: "8px 16px", marginBottom: "4px" }}>
              <div style={{ fontWeight: 600, fontSize: "14px", color: "var(--on-surface)" }}>{displayName}</div>
              <div style={{ fontSize: "12px", color: "var(--on-surface-variant)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{displayEmail}</div>
              {user?.role && (
                <div style={{ fontSize: "11px", color: "var(--primary-container)", marginTop: "2px", fontWeight: 500, textTransform: "capitalize" }}>
                  {user.role}
                </div>
              )}
            </div>
            <div className="dropdown-divider" />
            <Link href="/profile" className="dropdown-item" onClick={() => setIsProfileOpen(false)}>
              <UserIcon size={16} />
              View Profile
            </Link>
            <button className="dropdown-item" onClick={() => setIsProfileOpen(false)}>
              <SettingsIcon size={16} />
              Settings
            </button>
            <div className="dropdown-divider" />
            <button className="dropdown-item" style={{ color: "var(--error)" }} onClick={handleLogout}>
              <LogOutIcon size={16} />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

function SearchIcon({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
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
function HelpIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3M12 17h.01" />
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
function SettingsIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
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
