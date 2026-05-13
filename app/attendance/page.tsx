"use client";

import { useState, useEffect, useCallback } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import toast from "react-hot-toast";

interface Class { 
  _id: string; 
  className: string; 
  subject: string; 
  subjectCode: string; 
  semester: number; 
  branch: string; 
  division: string; 
}
interface Student {
  _id: string;
  fullName: string;
  enrollmentNumber: string;
  branch: string;
  semester: number;
  division: string;
  status?: 'Present' | 'Absent' | 'Late' | null;
}

type AttendanceStatus = 'Present' | 'Absent' | 'Late' | null;

export default function AttendancePage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});
  
  // Filters
  const [selectedClass, setSelectedClass] = useState<Class | null>(null);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [search, setSearch] = useState<string>('');
  
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [classError, setClassError] = useState<string | null>(null);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Load classes
  useEffect(() => {
    setLoadingClasses(true);
    setClassError(null);
    fetch('/api/classes?limit=100', { credentials: 'include' })
      .then(async r => {
        if (!r.ok) {
          const err = await r.json().catch(() => ({}));
          throw new Error(err.error || `Server error ${r.status}`);
        }
        return r.json();
      })
      .then(d => {
        const list: Class[] = d.classes || [];
        setClasses(list);
        if (list.length > 0) setSelectedClass(list[0]);
        else setClassError('No classes found. Please create a class first.');
      })
      .catch((e: Error) => {
        const msg = e.message.includes('Unauthorized')
          ? 'Session expired — please log in again.'
          : 'Failed to load classes. Please refresh.';
        setClassError(msg);
        toast.error(msg);
      })
      .finally(() => setLoadingClasses(false));
  }, []);

  // Load students based on filters
  const loadStudents = useCallback(async () => {
    if (!selectedClass) return;
    setLoadingStudents(true);

    try {
      const query = new URLSearchParams({ limit: '100', classId: selectedClass._id });
      if (search) query.append('search', search);

      const [studentRes, attRes] = await Promise.all([
        fetch(`/api/students?${query.toString()}`).then(r => r.json()),
        fetch(`/api/attendance?classId=${selectedClass._id}&date=${date}`).then(r => r.json()),
      ]);

      const studentList: Student[] = studentRes.students || [];
      setStudents(studentList);

      const existingMap: Record<string, AttendanceStatus> = {};
      for (const rec of (attRes.records || [])) {
        const sid = rec.studentId?._id?.toString() || rec.studentId?.toString();
        if (sid) existingMap[sid] = rec.status as AttendanceStatus;
      }
      setAttendance(existingMap);
    } catch {
      toast.error('Failed to load student data');
    } finally {
      setLoadingStudents(false);
    }
  }, [selectedClass, date, search]);

  useEffect(() => {
    // Debounce search slightly
    const timer = setTimeout(() => {
      loadStudents();
    }, 300);
    return () => clearTimeout(timer);
  }, [loadStudents]);

  const toggle = (id: string, status: AttendanceStatus) => {
    setAttendance(prev => ({ ...prev, [id]: prev[id] === status ? null : status }));
    setSaved(false);
  };

  const markAll = (status: AttendanceStatus) => {
    const next: Record<string, AttendanceStatus> = {};
    students.forEach(s => { next[s._id] = status; });
    setAttendance(next);
    setSaved(false);
  };

  const handleSave = async () => {
    if (!selectedClass) return toast.error('Please select a class');
    const records = students.map(s => ({
      studentId: s._id,
      status: attendance[s._id] || 'Absent',
    }));
    setSaving(true);
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classId: selectedClass._id, date, records }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || 'Attendance saved!');
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } else {
        toast.error(data.error || 'Failed to save attendance');
      }
    } catch {
      toast.error('Network error');
    } finally {
      setSaving(false);
    }
  };

  const presentCount = students.filter(s => attendance[s._id] === 'Present').length;
  const absentCount  = students.filter(s => attendance[s._id] === 'Absent').length;
  const lateCount    = students.filter(s => attendance[s._id] === 'Late').length;
  const unmarked     = students.filter(s => !attendance[s._id]).length;

  return (
    <div className="portal-layout">
      <Sidebar />
      <div className="portal-main">
        <TopBar
          title="Attendance Management"
          subtitle="Mark attendance by class"
          actions={
            <button
              id="save-attendance-btn"
              className="btn btn-primary btn-sm"
              onClick={handleSave}
              disabled={saving || students.length === 0}
            >
              {saving ? '⏳ Saving…' : saved ? '✓ Saved!' : '💾 Save Attendance'}
            </button>
          }
        />

        <div className="portal-content animate-fade-in">
          {/* Modern Filters */}
          <div className="card" style={{ padding: '24px', marginBottom: '24px', background: 'linear-gradient(to right bottom, var(--surface), var(--surface-container))' }}>
            <h3 style={{ marginBottom: 16, fontSize: 16, fontWeight: 600 }}>Select Class</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', alignItems: 'end' }}>
              <div style={{ gridColumn: 'span 2' }}>
                <label className="input-label">Class</label>
                {loadingClasses ? (
                  <div style={{ height: 42, background: 'var(--surface-container)', borderRadius: 8, animation: 'pulse 1.5s infinite', display: 'flex', alignItems: 'center', paddingLeft: 12, fontSize: 13, color: 'var(--on-surface-variant)' }}>
                    ⏳ Loading classes…
                  </div>
                ) : classError ? (
                  <div style={{ height: 42, background: '#fce8e6', borderRadius: 8, display: 'flex', alignItems: 'center', paddingLeft: 12, fontSize: 13, color: '#ba1a1a', gap: 8 }}>
                    ⚠ {classError}
                  </div>
                ) : classes.length === 0 ? (
                  <div style={{ height: 42, background: 'var(--surface-container)', borderRadius: 8, display: 'flex', alignItems: 'center', paddingLeft: 12, fontSize: 13, color: 'var(--on-surface-variant)' }}>
                    No classes available
                  </div>
                ) : (
                  <select
                    className="select"
                    value={selectedClass?._id || ''}
                    onChange={e => {
                      const cls = classes.find(c => c._id === e.target.value);
                      if (cls) {
                        setSelectedClass(cls);
                      }
                    }}
                  >
                    {classes.map(c => (
                      <option key={c._id} value={c._id}>{c.className} ({c.subjectCode} - {c.subject}) | {c.branch} Sem {c.semester} Div {c.division}</option>
                    ))}
                  </select>
                )}
              </div>
              
              <div>
                <label className="input-label">Date</label>
                <input
                  type="date"
                  className="input"
                  value={date}
                  max={new Date().toISOString().split('T')[0]}
                  onChange={e => setDate(e.target.value)}
                />
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: 12, marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--outline-variant)', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
               <div style={{ display: 'flex', gap: 12 }}>
                  <div className="search-bar" style={{ minWidth: 280, display: 'flex', alignItems: 'center', background: 'var(--surface-container)', padding: '0 12px', borderRadius: 8 }}>
                    <span>🔍</span>
                    <input 
                      type="text" 
                      placeholder="Search student by name or roll no..." 
                      style={{ border: 'none', background: 'transparent', padding: '10px', width: '100%', outline: 'none', fontSize: 14 }}
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                    />
                  </div>
               </div>
               <div style={{ display: 'flex', gap: 12 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => markAll('Present')} style={{ background: '#e6f4ea', color: '#1a6b35', border: '1px solid #1a6b35' }}>✓ Mark All Present</button>
                  <button className="btn btn-secondary btn-sm" onClick={() => markAll('Absent')} style={{ background: '#fce8e6', color: '#ba1a1a', border: '1px solid #ba1a1a' }}>✗ Mark All Absent</button>
               </div>
            </div>
          </div>

          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 16, marginBottom: 24 }}>
            {[
              { label: 'Total Students', value: students.length, color: 'var(--on-surface)' },
              { label: 'Present', value: presentCount, color: '#1a6b35' },
              { label: 'Absent', value: absentCount, color: '#ba1a1a' },
              { label: 'Late', value: lateCount, color: '#8b5a00' },
              { label: 'Unmarked', value: unmarked, color: 'var(--on-surface-variant)' },
            ].map(c => (
              <div key={c.label} className="stat-card" style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'var(--surface)' }}>
                <div className="stat-label" style={{ marginBottom: 4 }}>{c.label}</div>
                <div className="stat-value" style={{ color: c.color, fontSize: 28 }}>{c.value}</div>
              </div>
            ))}
          </div>

          {/* Better Attendance Table */}
          <div className="card shadow-sm" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--outline-variant)', background: 'var(--surface-container-low)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="text-headline-sm" style={{ margin: 0 }}>Class Roster & Attendance</h2>
              {selectedClass && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <span className="badge badge-primary">{selectedClass.subjectCode}</span>
                  <span className="badge badge-neutral">{selectedClass.branch} - {selectedClass.semester}{selectedClass.division}</span>
                </div>
              )}
            </div>

            {loadingStudents ? (
              <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {Array(6).fill(0).map((_, i) => (
                  <div key={i} style={{ height: 60, background: 'var(--surface-container)', borderRadius: 12, animation: 'pulse 1.5s infinite' }} />
                ))}
              </div>
            ) : students.length === 0 ? (
              <div style={{ padding: '64px 24px', textAlign: 'center', color: 'var(--on-surface-variant)' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🧑‍🎓</div>
                <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--on-surface)' }}>No students match these criteria</div>
                <div style={{ fontSize: 14, marginTop: 8 }}>Try adjusting your branch, semester, or division filters.</div>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table" style={{ width: '100%', minWidth: 800 }}>
                  <thead style={{ background: 'var(--surface-container-low)' }}>
                    <tr>
                      <th style={{ padding: '16px 24px', width: 60 }}>#</th>
                      <th style={{ padding: '16px 24px' }}>Student Details</th>
                      <th style={{ padding: '16px 24px' }}>Roll Number</th>
                      <th style={{ padding: '16px 24px' }}>Class</th>
                      <th style={{ padding: '16px 24px' }}>Current Status</th>
                      <th style={{ padding: '16px 24px', textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student, idx) => {
                      const st = attendance[student._id];
                      return (
                        <tr key={student._id} style={{ transition: 'background 0.2s', borderBottom: '1px solid var(--surface-container)' }} className="hover:bg-gray-50">
                          <td style={{ padding: '16px 24px', color: 'var(--on-surface-variant)', fontSize: 14, fontWeight: 500 }}>{idx + 1}</td>
                          <td style={{ padding: '16px 24px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              <div className="avatar" style={{ width: 36, height: 36, fontSize: 14, background: 'var(--primary-container)', color: 'var(--on-primary-container)' }}>
                                {student.fullName.split(' ').map(n => n[0]).join('')}
                              </div>
                              <span style={{ fontWeight: 600, fontSize: 14 }}>{student.fullName}</span>
                            </div>
                          </td>
                          <td style={{ padding: '16px 24px', fontFamily: 'monospace', fontSize: 14, fontWeight: 500, color: 'var(--on-surface-variant)' }}>
                            {student.enrollmentNumber}
                          </td>
                          <td style={{ padding: '16px 24px' }}>
                            <span className="badge badge-neutral" style={{ fontSize: 12 }}>{student.branch} {student.semester}{student.division}</span>
                          </td>
                          <td style={{ padding: '16px 24px' }}>
                            {st === 'Present' ? <span className="badge badge-success" style={{ padding: '6px 12px' }}>Present</span>
                              : st === 'Absent' ? <span className="badge badge-error" style={{ padding: '6px 12px' }}>Absent</span>
                              : st === 'Late'   ? <span className="badge badge-warning" style={{ padding: '6px 12px' }}>Late</span>
                              : <span className="badge badge-neutral" style={{ padding: '6px 12px', background: 'var(--surface-container)' }}>Unmarked</span>}
                          </td>
                          <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: 8, background: 'var(--surface-container-low)', padding: 4, borderRadius: 8 }}>
                              {(['Present', 'Absent', 'Late'] as AttendanceStatus[]).map(s => (
                                <button
                                  key={s as string}
                                  id={`${(s as string).toLowerCase()}-${student.enrollmentNumber}`}
                                  className="btn btn-sm"
                                  onClick={() => toggle(student._id, s)}
                                  style={{
                                    padding: '6px 16px',
                                    background: st === s
                                      ? (s === 'Present' ? '#1a6b35' : s === 'Absent' ? '#ba1a1a' : '#8b5a00')
                                      : 'transparent',
                                    color: st === s ? 'white'
                                      : 'var(--on-surface-variant)',
                                    border: 'none',
                                    borderRadius: 6,
                                    fontSize: 13,
                                    fontWeight: st === s ? 600 : 500,
                                    boxShadow: st === s ? '0 2px 4px rgba(0,0,0,0.1)' : 'none',
                                    transition: 'all 0.2s'
                                  }}
                                >
                                  {s === 'Present' ? 'P' : s === 'Absent' ? 'A' : 'L'}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
