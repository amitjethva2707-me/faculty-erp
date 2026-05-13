"use client";

import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import Link from "next/link";
import { useEffect, useState } from "react";
import AttendanceAnalyticsChart from "../components/AttendanceAnalyticsChart";

interface DashboardData {
  stats: {
    totalClasses: number;
    totalStudents: number;
    avgAttendance: number;
    avgSyllabusProgress: number;
    weakStudentsCount: number;
    criticalStudents: number;
    activeAssignments: number;
    classAvgMarks: number;
    passRate: number;
    assignmentSubmitRate: number;
    totalQuizzes: number;
    activeQuizzes: number;
    avgQuizScore: number;
  };
  upcomingQuizzes: { id: string; title: string; dueDate: string; subject: string }[];
  subjects: { id: string; name: string; code: string; progress: number; total: number; done: number }[];
  attendanceTrend: { month: string; percentage: number; present: number; total: number }[];
  weakStudents: { id: string; name: string; enrollment: string; attendance: number; performance: number; status: string; branch: string; semester: number }[];
  recentNotifications: { id: string; title: string; message: string; type: string; read: boolean; time: string }[];
}

const COLORS = {
  primary: '#0052cc',
  success: '#1a6b35',
  warning: '#8b5a00',
  error:   '#ba1a1a',
  purple:  '#6E40C9',
};

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [facultyName, setFacultyName] = useState('Faculty');

  useEffect(() => {
    const fetchData = () => {
      Promise.all([
        fetch('/api/dashboard', { cache: 'no-store' }).then(r => r.json()),
        fetch('/api/auth/me', { cache: 'no-store' }).then(r => r.json()),
      ]).then(([dashData, meData]) => {
        setData(dashData);
        if (meData?.user?.name) setFacultyName(meData.user.name);
        setLoading(false);
      }).catch(() => setLoading(false));
    };

    fetchData();

    const handleFocus = () => fetchData();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const chartH = 140;

  const statCards = data ? [
    { label: 'Total Classes', value: data.stats.totalClasses, sub: 'This Semester', icon: '📚', color: COLORS.primary },
    { label: 'Avg Attendance', value: `${data.stats.avgAttendance}%`, sub: `${data.stats.totalStudents} students`, icon: '✅', color: COLORS.success },
    { label: 'Syllabus Done', value: `${data.stats.avgSyllabusProgress}%`, sub: `${data.stats.totalClasses} subjects avg`, icon: '📋', color: COLORS.warning },
    { label: 'Weak Students', value: data.stats.weakStudentsCount, sub: `${data.stats.criticalStudents} critical`, icon: '⚠️', color: COLORS.error },
  ] : [];

  return (
    <div className="portal-layout">
      <Sidebar />
      <div className="portal-main">
        <TopBar
          title="Dashboard"
          subtitle={`Welcome back, ${facultyName} — Real-time ERP Analytics`}
          actions={
            <Link href="/attendance" className="btn btn-primary btn-sm">+ Mark Attendance</Link>
          }
        />

        <div className="portal-content animate-fade-in">

          {/* ── Stat Cards ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
            {loading
              ? Array(4).fill(0).map((_, i) => (
                  <div key={i} className="stat-card" style={{ height: '100px', animation: 'pulse 1.5s infinite' }} />
                ))
              : statCards.map(s => (
                  <div key={s.label} className="stat-card card-hoverable">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div className="stat-label">{s.label}</div>
                        <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                        <div className="stat-sub">{s.sub}</div>
                      </div>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: `${s.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{s.icon}</div>
                    </div>
                  </div>
                ))
            }
          </div>

          {/* ── Secondary Stats ── */}
          {data && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
              {[
                { label: 'Class Avg Marks', value: `${data.stats.classAvgMarks}%`, color: COLORS.purple, icon: '📊' },
                { label: 'Pass Rate', value: `${data.stats.passRate}%`, color: COLORS.success, icon: '🎓' },
                { label: 'Assignment Submission', value: `${data.stats.assignmentSubmitRate}%`, color: COLORS.primary, icon: '📝' },
                { label: 'Avg Quiz Score', value: `${data.stats.avgQuizScore}%`, color: COLORS.warning, icon: '⚡' },
              ].map(s => (
                <div key={s.label} className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{s.icon}</div>
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
                    <div style={{ fontSize: 12, color: 'var(--on-surface-variant)', fontWeight: 500 }}>{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── Main Grid: Attendance Trend + Syllabus ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>

            {/* Attendance Analytics Interactive Chart */}
            <AttendanceAnalyticsChart />

            {/* Syllabus Progress */}
            <div className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <h2 className="text-headline-sm">Syllabus Progress</h2>
                  <p style={{ fontSize: 12, color: 'var(--on-surface-variant)', marginTop: 2 }}>Per subject completion</p>
                </div>
                <Link href="/schedule" style={{ fontSize: 12, color: 'var(--primary-container)', textDecoration: 'none', fontWeight: 500 }}>
                  View All →
                </Link>
              </div>

              {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {Array(4).fill(0).map((_, i) => (
                    <div key={i} style={{ height: 40, background: 'var(--surface-container)', borderRadius: 8, animation: 'pulse 1.5s infinite' }} />
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {(data?.subjects || []).map((s, i) => (
                    <div key={i}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <div>
                          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--on-surface)' }}>{s.code}</span>
                          <span style={{ fontSize: 12, color: 'var(--on-surface-variant)', marginLeft: 8 }}>{s.name.length > 22 ? s.name.slice(0, 22) + '…' : s.name}</span>
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 700, color: s.progress >= 80 ? COLORS.success : s.progress >= 60 ? COLORS.warning : COLORS.error }}>
                          {s.progress}%
                        </span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-bar-fill" style={{
                          width: `${s.progress}%`,
                          background: s.progress >= 80
                            ? 'linear-gradient(90deg,#1a6b35,#2e9e57)'
                            : s.progress >= 60
                            ? 'linear-gradient(90deg,#8b5a00,#c4830a)'
                            : 'linear-gradient(90deg,#0052cc,#0747a6)',
                        }} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3 }}>
                        <span style={{ fontSize: 10, color: 'var(--outline)' }}>{s.done} / {s.total} lectures</span>
                        <span style={{ fontSize: 10, color: 'var(--outline)' }}>{s.total - s.done} remaining</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Upcoming Quizzes */}
            <div className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <h2 className="text-headline-sm">Upcoming Quizzes</h2>
                  <p style={{ fontSize: 12, color: 'var(--on-surface-variant)', marginTop: 2 }}>Next 3 active quizzes</p>
                </div>
                <Link href="/research" style={{ fontSize: 12, color: 'var(--primary-container)', textDecoration: 'none', fontWeight: 500 }}>
                  View All →
                </Link>
              </div>

              {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {Array(3).fill(0).map((_, i) => (
                    <div key={i} style={{ height: 50, background: 'var(--surface-container)', borderRadius: 8, animation: 'pulse 1.5s infinite' }} />
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {(data?.upcomingQuizzes || []).length === 0 ? (
                    <div style={{ padding: '20px', textAlign: 'center', color: 'var(--on-surface-variant)', background: 'var(--surface-container)', borderRadius: 8 }}>
                      <div style={{ fontSize: 24, marginBottom: 8 }}>👍</div>
                      <div style={{ fontSize: 13 }}>No upcoming quizzes</div>
                    </div>
                  ) : (
                    (data?.upcomingQuizzes || []).map((q, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'var(--surface-container)', borderRadius: 8 }}>
                        <div style={{ width: 40, height: 40, borderRadius: 8, background: `${COLORS.warning}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                          📝
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--on-surface)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{q.title}</div>
                          <div style={{ fontSize: 11, color: 'var(--on-surface-variant)', marginTop: 2 }}>{q.subject}</div>
                        </div>
                        <div style={{ textAlign: 'right', fontSize: 11, fontWeight: 500, color: COLORS.error }}>
                          Due:<br />{new Date(q.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ── Weak Students + Notifications ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>

            {/* Weak Students */}
            <div className="card">
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--outline-variant)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 className="text-headline-sm">⚠️ Weak Student Alerts</h2>
                  <p style={{ fontSize: 12, color: 'var(--on-surface-variant)', marginTop: 2 }}>Students needing attention</p>
                </div>
                <Link href="/students?status=Warning" className="btn btn-secondary btn-sm">View All</Link>
              </div>
              {loading ? (
                <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {Array(4).fill(0).map((_, i) => <div key={i} style={{ height: 44, background: 'var(--surface-container)', borderRadius: 8, animation: 'pulse 1.5s infinite' }} />)}
                </div>
              ) : (
                <div style={{ padding: '8px 0' }}>
                  {(data?.weakStudents || []).length === 0 ? (
                    <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--on-surface-variant)' }}>
                      <div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>No weak students!</div>
                      <div style={{ fontSize: 12, marginTop: 4 }}>All students are performing well</div>
                    </div>
                  ) : (
                    (data?.weakStudents || []).map((s, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 20px', borderBottom: i < (data!.weakStudents.length - 1) ? '1px solid var(--surface-container)' : 'none' }}>
                        <div className="avatar" style={{ width: 36, height: 36, fontSize: 12, flexShrink: 0, background: s.status === 'Critical' ? '#ba1a1a' : '#8b5a00' }}>
                          {s.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--on-surface)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>{s.enrollment} · {s.branch} Sem {s.semester}</div>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: s.attendance < 60 ? COLORS.error : COLORS.warning }}>Att: {s.attendance}%</div>
                          <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>Perf: {s.performance}%</div>
                        </div>
                        <span className={`badge ${s.status === 'Critical' ? 'badge-error' : 'badge-warning'}`}>{s.status}</span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Recent Notifications */}
            <div className="card">
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--outline-variant)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 className="text-headline-sm">🔔 Recent Notifications</h2>
                  <p style={{ fontSize: 12, color: 'var(--on-surface-variant)', marginTop: 2 }}>Latest updates</p>
                </div>
                <Link href="/notifications" className="btn btn-secondary btn-sm">View All</Link>
              </div>
              {loading ? (
                <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {Array(4).fill(0).map((_, i) => <div key={i} style={{ height: 52, background: 'var(--surface-container)', borderRadius: 8, animation: 'pulse 1.5s infinite' }} />)}
                </div>
              ) : (
                <div style={{ padding: '8px 0' }}>
                  {(data?.recentNotifications || []).length === 0 ? (
                    <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--on-surface-variant)' }}>
                      <div style={{ fontSize: 32, marginBottom: 8 }}>📭</div>
                      <div style={{ fontSize: 14 }}>No notifications</div>
                    </div>
                  ) : (
                    (data?.recentNotifications || []).map((n, i) => {
                      const typeColors: Record<string, string> = { alert: COLORS.error, warning: COLORS.warning, success: COLORS.success, info: COLORS.primary };
                      const typeIcons: Record<string, string> = { alert: '🚨', warning: '⚠️', success: '✅', info: 'ℹ️' };
                      return (
                        <div key={i} style={{
                          display: 'flex', gap: 12, padding: '12px 20px',
                          borderBottom: i < (data!.recentNotifications.length - 1) ? '1px solid var(--surface-container)' : 'none',
                          background: !n.read ? `${typeColors[n.type]}06` : 'transparent',
                        }}>
                          <div style={{ width: 32, height: 32, borderRadius: 8, background: `${typeColors[n.type]}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                            {typeIcons[n.type]}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: n.read ? 400 : 600, color: 'var(--on-surface)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.title}</div>
                            <div style={{ fontSize: 11, color: 'var(--on-surface-variant)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.message}</div>
                          </div>
                          {!n.read && <div style={{ width: 8, height: 8, borderRadius: '50%', background: typeColors[n.type], flexShrink: 0, marginTop: 6 }} />}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
