"use client";

import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import toast from "react-hot-toast";

interface Notification {
  _id: string; title: string; message: string;
  type: 'alert' | 'info' | 'success' | 'warning';
  readStatus: boolean; createdAt: string;
}

const TYPE_CONFIG: Record<string, { icon: string; color: string; badge: string }> = {
  alert:   { icon: '🚨', color: '#ba1a1a', badge: 'badge-error' },
  warning: { icon: '⚠️', color: '#8b5a00', badge: 'badge-warning' },
  success: { icon: '✅', color: '#1a6b35', badge: 'badge-success' },
  info:    { icon: 'ℹ️', color: '#0052cc', badge: 'badge-primary' },
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchNotifications = (p = 1, unreadOnly = false) => {
    setLoading(true);
    fetch(`/api/notifications?page=${p}&limit=10${unreadOnly ? '&unread=true' : ''}`)
      .then(r => r.json())
      .then(d => {
        setNotifications(d.notifications || []);
        setUnreadCount(d.unreadCount || 0);
        setTotalPages(d.pages || 1);
        setLoading(false);
      })
      .catch(() => { toast.error('Failed to load notifications'); setLoading(false); });
  };

  useEffect(() => { fetchNotifications(1, filter === 'unread'); }, [filter]);

  const markRead = async (id: string) => {
    const res = await fetch(`/api/notifications/${id}`, { method: 'PUT' });
    if (res.ok) {
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, readStatus: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  const markAllRead = async () => {
    const res = await fetch('/api/notifications/all', { method: 'PUT' });
    if (res.ok) {
      toast.success('All marked as read');
      setNotifications(prev => prev.map(n => ({ ...n, readStatus: true })));
      setUnreadCount(0);
    }
  };

  return (
    <div className="portal-layout">
      <Sidebar />
      <div className="portal-main">
        <TopBar
          title="Notifications"
          subtitle="Stay updated with all alerts and updates"
          actions={
            <button className="btn btn-secondary btn-sm" onClick={markAllRead} disabled={unreadCount === 0}>
              ✓ Mark All Read {unreadCount > 0 && `(${unreadCount})`}
            </button>
          }
        />

        <div className="portal-content animate-fade-in">
          {/* Filter */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            {(['all', 'unread'] as const).map(f => (
              <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '5px 18px' }} onClick={() => { setFilter(f); setPage(1); }}>
                {f === 'all' ? 'All' : `Unread (${unreadCount})`}
              </button>
            ))}
          </div>

          <div className="card">
            {loading ? (
              <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {Array(6).fill(0).map((_, i) => <div key={i} style={{ height: 76, background: 'var(--surface-container)', borderRadius: 8, animation: 'pulse 1.5s infinite' }} />)}
              </div>
            ) : notifications.length === 0 ? (
              <div style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--on-surface-variant)' }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🔔</div>
                <div style={{ fontWeight: 500 }}>No notifications</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>You&apos;re all caught up!</div>
              </div>
            ) : (
              notifications.map((n, i) => {
                const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.info;
                return (
                  <div
                    key={n._id}
                    style={{
                      display: 'flex', gap: 14, padding: '16px 20px',
                      borderBottom: i < notifications.length - 1 ? '1px solid var(--outline-variant)' : 'none',
                      background: !n.readStatus ? `${cfg.color}06` : 'transparent',
                      cursor: !n.readStatus ? 'pointer' : 'default',
                      transition: 'background 0.15s',
                    }}
                    onClick={() => !n.readStatus && markRead(n._id)}
                  >
                    <div style={{
                      width: 44, height: 44, borderRadius: 12, background: `${cfg.color}15`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 20, flexShrink: 0,
                    }}>
                      {cfg.icon}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <span style={{ fontSize: 14, fontWeight: n.readStatus ? 400 : 600, color: 'var(--on-surface)' }}>
                          {n.title}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                          <span className={`badge ${cfg.badge}`}>{n.type}</span>
                          <span style={{ fontSize: 11, color: 'var(--outline)' }}>{timeAgo(n.createdAt)}</span>
                          {!n.readStatus && (
                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: cfg.color }} />
                          )}
                        </div>
                      </div>
                      <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', lineHeight: '18px' }}>{n.message}</p>
                      {!n.readStatus && (
                        <button
                          className="btn btn-ghost btn-sm"
                          style={{ marginTop: 6, fontSize: 12, padding: '3px 10px', color: cfg.color }}
                          onClick={e => { e.stopPropagation(); markRead(n._id); }}
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ padding: '12px 20px', borderTop: '1px solid var(--outline-variant)', display: 'flex', justifyContent: 'center', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => { setPage(p => p - 1); fetchNotifications(page - 1, filter === 'unread'); }}>← Prev</button>
                <span style={{ display: 'flex', alignItems: 'center', fontSize: 13, color: 'var(--on-surface-variant)' }}>Page {page} of {totalPages}</span>
                <button className="btn btn-secondary btn-sm" disabled={page >= totalPages} onClick={() => { setPage(p => p + 1); fetchNotifications(page + 1, filter === 'unread'); }}>Next →</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
