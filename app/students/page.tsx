"use client";

import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import toast from "react-hot-toast";

interface Student {
  _id: string; fullName: string; enrollmentNumber: string; branch: string;
  semester: number; division: string; attendancePercentage: number; overallPerformance: number;
  status: 'Active' | 'Warning' | 'Critical';
  classId?: { _id: string; className: string };
  email: string;
  contactInfo?: { phone?: string };
}

interface ClassData {
  _id: string; className: string; subject: string; semester: number; division: string; branch: string;
}

interface Pagination { page: number; limit: number; total: number; pages: number; hasNext: boolean; hasPrev: boolean; }

const STATUS_CONFIG: Record<string, { label: string; badge: string }> = {
  Active:   { label: 'Active',    badge: 'badge-success' },
  Warning:  { label: 'Warning',   badge: 'badge-warning' },
  Critical: { label: 'At Risk',   badge: 'badge-error' },
};

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  
  // Filters
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // status
  const [branch, setBranch] = useState('');
  const [semester, setSemester] = useState('');
  const [division, setDivision] = useState('');
  const [classId, setClassId] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Add Student Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const initialFormState = {
    fullName: '', enrollmentNumber: '', email: '', phone: '',
    semester: '', division: '', branch: '', classId: '', batch: '2023-2027'
  };
  const [formData, setFormData] = useState(initialFormState);

  const fetchStudents = (p = 1, s = search, f = filter, b = branch, sem = semester, div = division, cid = classId) => {
    setLoading(true);
    const params = new URLSearchParams({ page: p.toString(), limit: '15' });
    if (s) params.set('search', s);
    if (f !== 'all') params.set('status', f);
    if (b) params.set('branch', b);
    if (sem) params.set('semester', sem);
    if (div) params.set('division', div);
    if (cid) params.set('classId', cid);

    fetch(`/api/students?${params}`)
      .then(r => r.json())
      .then(d => {
        setStudents(d.students || []);
        setPagination(d.pagination || null);
        setLoading(false);
      })
      .catch(() => { toast.error('Failed to load students'); setLoading(false); });
  };

  const fetchClassesAndStats = () => {
    fetch('/api/classes?limit=100').then(r => r.json()).then(d => setClasses(d.classes || []));
    fetch('/api/students/stats').then(r => r.json()).then(d => setStats(d));
  };

  useEffect(() => {
    fetchStudents(1, search, filter, branch, semester, division, classId);
    fetchClassesAndStats();
  }, []);

  const handleSearch = (val: string) => {
    setSearch(val); setPage(1);
    setTimeout(() => fetchStudents(1, val, filter, branch, semester, division, classId), 300);
  };

  const applyFilters = (updates: any) => {
    const newFilters = { search, filter, branch, semester, division, classId, ...updates };
    setPage(1);
    if (updates.filter !== undefined) setFilter(updates.filter);
    if (updates.branch !== undefined) setBranch(updates.branch);
    if (updates.semester !== undefined) setSemester(updates.semester);
    if (updates.division !== undefined) setDivision(updates.division);
    if (updates.classId !== undefined) setClassId(updates.classId);
    fetchStudents(1, newFilters.search, newFilters.filter, newFilters.branch, newFilters.semester, newFilters.division, newFilters.classId);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload: any = {
        ...formData,
        semester: Number(formData.semester),
        contactInfo: { phone: formData.phone }
      };
      if (!payload.classId) delete payload.classId;

      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add student');
      toast.success('Student added successfully!');
      setIsAddModalOpen(false);
      setFormData(initialFormState);
      fetchStudents(page, search, filter, branch, semester, division, classId);
      fetchClassesAndStats();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClassSelectionInForm = (cid: string) => {
    const cls = classes.find(c => c._id === cid);
    if (cls) {
      setFormData({ ...formData, classId: cid, semester: cls.semester.toString(), division: cls.division, branch: cls.branch });
    } else {
      setFormData({ ...formData, classId: cid, semester: '', division: '', branch: '' });
    }
  };

  return (
    <div className="portal-layout">
      <Sidebar />
      <div className="portal-main">
        <TopBar
          title="Students Management"
          subtitle="View and manage students class-wise"
          actions={
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => toast('Export coming soon!')}>
                ↓ Export
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => { setFormData(initialFormState); setIsAddModalOpen(true); }}>
                + Add Student
              </button>
            </div>
          }
        />

        <div className="portal-content animate-fade-in">
          {/* Stats Dashboard Integration */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 20 }}>
            <div className="stat-card">
              <div className="stat-label">Total Students</div>
              <div className="stat-value" style={{ color: 'var(--primary)' }}>{stats?.total || 0}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Avg Attendance</div>
              <div className="stat-value" style={{ color: '#0052cc' }}>{stats?.avgAttendance || 0}%</div>
            </div>
            <div className="stat-card" style={{ gridColumn: 'span 2' }}>
              <div className="stat-label">Class-wise Distribution</div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
                {stats?.classWise?.length ? stats.classWise.map((cw: any) => (
                  <span key={cw._id} className="badge badge-neutral" style={{ fontSize: 12 }}>
                    {cw._id}: <b>{cw.count}</b>
                  </span>
                )) : <span style={{ fontSize: 13, color: 'var(--on-surface-variant)' }}>No class data</span>}
              </div>
            </div>
            <div className="stat-card" style={{ gridColumn: 'span 2' }}>
              <div className="stat-label">Semester-wise Analytics</div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
                {stats?.semesterWise?.length ? stats.semesterWise.map((sw: any) => (
                  <span key={sw._id} className="badge badge-secondary" style={{ fontSize: 12 }}>
                    Sem {sw._id}: <b>{sw.count}</b>
                  </span>
                )) : <span style={{ fontSize: 13, color: 'var(--on-surface-variant)' }}>No semester data</span>}
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="card" style={{ padding: '14px 20px', marginBottom: 12, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="text"
              className="input"
              placeholder="Search student..."
              value={search}
              onChange={e => handleSearch(e.target.value)}
              style={{ width: 220 }}
            />
            
            <select className="select" style={{ width: 140 }} value={classId} onChange={e => applyFilters({ classId: e.target.value })}>
              <option value="">All Classes</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.className}</option>)}
            </select>

            <select className="select" style={{ width: 120 }} value={semester} onChange={e => applyFilters({ semester: e.target.value })}>
              <option value="">All Sem</option>
              {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Sem {s}</option>)}
            </select>

            <select className="select" style={{ width: 120 }} value={division} onChange={e => applyFilters({ division: e.target.value })}>
              <option value="">All Div</option>
              {['A','B','C'].map(d => <option key={d} value={d}>Div {d}</option>)}
            </select>
            
            <div style={{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
              {['all', 'Active', 'Warning', 'Critical'].map(f => (
                <button
                  key={f}
                  className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => applyFilters({ filter: f })}
                  style={{ padding: '5px 14px' }}
                >
                  {f === 'all' ? 'All' : f}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="card" style={{ overflowX: 'auto' }}>
            {loading ? (
              <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {Array(8).fill(0).map((_, i) => <div key={i} style={{ height: 48, background: 'var(--surface-container)', borderRadius: 8, animation: 'pulse 1.5s infinite' }} />)}
              </div>
            ) : students.length === 0 ? (
              <div style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--on-surface-variant)' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>👨‍🎓</div>
                <div style={{ fontWeight: 500 }}>No students found</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>Try adjusting filters or add a new student</div>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Roll No.</th><th>Name</th><th>Class</th><th>Sem & Div</th>
                    <th>Attendance</th><th>Performance</th><th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(s => {
                    const cfg = STATUS_CONFIG[s.status] || STATUS_CONFIG.Active;
                    return (
                      <tr key={s._id}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 500, fontSize: 13 }}>{s.enrollmentNumber}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div className="avatar" style={{ width: 32, height: 32, fontSize: 12, flexShrink: 0,
                              background: s.status === 'Critical' ? '#ba1a1a' : s.status === 'Warning' ? '#8b5a00' : 'var(--primary-gradient)',
                            }}>
                              {s.fullName.split(' ').map(n => n[0]).join('')}
                            </div>
                            <span style={{ fontWeight: 500 }}>{s.fullName}</span>
                          </div>
                        </td>
                        <td>
                          {s.classId ? (
                            <span className="badge badge-neutral" style={{ whiteSpace: 'nowrap' }}>{s.classId.className}</span>
                          ) : (
                            <span style={{ color: 'var(--on-surface-variant)' }}>-</span>
                          )}
                        </td>
                        <td>Sem {s.semester} • Div {s.division}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div className="progress-bar" style={{ width: 60 }}>
                              <div className="progress-bar-fill" style={{
                                width: `${s.attendancePercentage}%`,
                                background: s.attendancePercentage < 75 ? 'var(--error)' : 'var(--primary-gradient)',
                              }} />
                            </div>
                            <span style={{ fontSize: 13, fontWeight: 500 }}>{s.attendancePercentage}%</span>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div className="progress-bar" style={{ width: 60 }}>
                              <div className="progress-bar-fill" style={{
                                width: `${s.overallPerformance}%`,
                                background: s.overallPerformance < 50 ? 'var(--error)' : 'linear-gradient(90deg,#1a6b35,#2e9e57)',
                              }} />
                            </div>
                            <span style={{ fontSize: 13, fontWeight: 600 }}>{s.overallPerformance}%</span>
                          </div>
                        </td>
                        <td><span className={`badge ${cfg.badge}`}>{cfg.label}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {/* Pagination */}
            {pagination && pagination.pages > 1 && (
              <div style={{ padding: '12px 20px', borderTop: '1px solid var(--outline-variant)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, color: 'var(--on-surface-variant)' }}>
                  Page {pagination.page} of {pagination.pages} ({pagination.total} total)
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" disabled={!pagination.hasPrev} onClick={() => applyFilters({ page: page - 1 })}>← Prev</button>
                  {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => i + 1).map(p => (
                    <button
                      key={p}
                      className={`btn btn-sm ${p === pagination.page ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => applyFilters({ page: p })}
                      style={{ width: 36, padding: 0, justifyContent: 'center' }}
                    >{p}</button>
                  ))}
                  <button className="btn btn-secondary btn-sm" disabled={!pagination.hasNext} onClick={() => applyFilters({ page: page + 1 })}>Next →</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Student Modal */}
      {isAddModalOpen && (
        <div className="tt-modal-overlay" onClick={() => setIsAddModalOpen(false)}>
          <div className="tt-modal" onClick={e => e.stopPropagation()} style={{ padding: 24, maxWidth: 500 }}>
            <h2 style={{ marginBottom: 20 }}>Add New Student</h2>
            <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label className="label">Full Name</label>
                  <input required className="input" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} />
                </div>
                <div>
                  <label className="label">Enrollment Number</label>
                  <input required className="input" value={formData.enrollmentNumber} onChange={e => setFormData({...formData, enrollmentNumber: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label className="label">Email</label>
                  <input required type="email" className="input" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div>
                  <label className="label">Phone Number</label>
                  <input className="input" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="label">Assign to Class (Optional)</label>
                <select className="select" value={formData.classId} onChange={e => handleClassSelectionInForm(e.target.value)}>
                  <option value="">-- Select Class --</option>
                  {classes.map(c => <option key={c._id} value={c._id}>{c.className}</option>)}
                </select>
                <p style={{ fontSize: 12, color: 'var(--on-surface-variant)', marginTop: 4 }}>Selecting a class will auto-fill semester, division, and branch.</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                <div>
                  <label className="label">Semester</label>
                  <input required type="number" min="1" max="8" className="input" value={formData.semester} onChange={e => setFormData({...formData, semester: e.target.value})} />
                </div>
                <div>
                  <label className="label">Division</label>
                  <input required className="input" value={formData.division} onChange={e => setFormData({...formData, division: e.target.value})} />
                </div>
                <div>
                  <label className="label">Branch</label>
                  <input required className="input" value={formData.branch} onChange={e => setFormData({...formData, branch: e.target.value})} />
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsAddModalOpen(false)} disabled={isSubmitting}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Save Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
