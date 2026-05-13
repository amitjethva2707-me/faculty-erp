"use client";

import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import toast from "react-hot-toast";

interface Subject { _id: string; subjectName: string; code: string; }
interface Student { _id: string; fullName: string; enrollmentNumber: string; }
interface MarkEntry { studentId: string; enrollmentNumber: string; name: string; internalMarks: string; externalMarks: string; totalObtained: string; }

const EXAM_TYPES = ['Internal', 'Midterm', 'Final', 'Practical', 'Quiz'];

function computeGrade(obtained: number, total: number): { g: string; color: string } {
  const pct = total > 0 ? (obtained / total) * 100 : 0;
  if (pct >= 90) return { g: 'O',  color: '#1a6b35' };
  if (pct >= 80) return { g: 'A+', color: '#1a6b35' };
  if (pct >= 70) return { g: 'A',  color: '#0052cc' };
  if (pct >= 60) return { g: 'B+', color: '#0052cc' };
  if (pct >= 50) return { g: 'B',  color: '#8b5a00' };
  if (pct >= 40) return { g: 'C',  color: '#8b5a00' };
  return { g: 'F', color: '#ba1a1a' };
}

export default function MarksPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [examType, setExamType] = useState('Internal');
  const [maxMarks, setMaxMarks] = useState(100);
  const [marks, setMarks] = useState<MarkEntry[]>([]);
  const [existingMarks, setExistingMarks] = useState<Record<string, { internal: number; external: number; obtained: number }>>({});
  const [loading, setLoading] = useState(true);
  const [loadingMarks, setLoadingMarks] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishState, setPublishState] = useState<'idle' | 'saved' | 'published'>('idle');

  // Load subjects
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const r = await fetch('/api/subjects?all=true');
        if (!r.ok) throw new Error('Failed to fetch subjects');
        const d = await r.json();
        const fetchedSubjects = d.subjects || [];
        setSubjects(fetchedSubjects);
        setSelectedSubject(prev => {
          if (!prev && fetchedSubjects.length > 0) return fetchedSubjects[0];
          if (prev && !fetchedSubjects.some((s: Subject) => s._id === prev._id)) {
            return fetchedSubjects.length > 0 ? fetchedSubjects[0] : null;
          }
          return prev;
        });
      } catch (err) {
        toast.error('Failed to load subjects');
        setSubjects([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSubjects();

    const handleFocus = () => fetchSubjects();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  // Load students and existing marks
  useEffect(() => {
    if (!selectedSubject) return;
    setLoadingMarks(true);

    Promise.all([
      fetch('/api/marks').then(r => r.json()),
      fetch(`/api/marks?subjectId=${selectedSubject._id}&examType=${examType}`).then(r => r.json()),
    ]).then(([studentData, marksData]) => {
      const studentList: Student[] = studentData.students || [];
      const marksMap: Record<string, { internal: number; external: number; obtained: number }> = {};

      for (const m of (marksData.marks || [])) {
        const sid = m.studentId?._id?.toString() || m.studentId?.toString();
        if (sid) marksMap[sid] = { internal: m.internalMarks, external: m.externalMarks, obtained: m.obtainedMarks };
      }

      setExistingMarks(marksMap);
      setMarks(studentList.map(s => ({
        studentId: s._id,
        enrollmentNumber: s.enrollmentNumber,
        name: s.fullName,
        internalMarks: marksMap[s._id]?.internal?.toString() || '',
        externalMarks: marksMap[s._id]?.external?.toString() || '',
        totalObtained: marksMap[s._id]?.obtained?.toString() || '',
      })));
    }).finally(() => setLoadingMarks(false));
  }, [selectedSubject, examType]);

  const updateEntry = (studentId: string, field: keyof MarkEntry, value: string) => {
    setMarks(prev => prev.map(m => m.studentId === studentId ? { ...m, [field]: value } : m));
    setPublishState('idle');
  };

  const handleSubmit = async (publish: boolean) => {
    if (!selectedSubject) return toast.error('Select a subject first');

    const entries = marks
      .filter(m => m.totalObtained !== '')
      .map(m => ({
        studentId:     m.studentId,
        internalMarks: Number(m.internalMarks) || 0,
        externalMarks: Number(m.externalMarks) || 0,
        totalMarks:    maxMarks,
        obtainedMarks: Number(m.totalObtained),
        remarks:       '',
      }));

    if (entries.length === 0) return toast.error('Enter marks for at least one student');

    setSaving(true);
    try {
      const res = await fetch('/api/marks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subjectId: selectedSubject._id, examType, entries }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`Marks ${publish ? 'published' : 'saved'} for ${entries.length} students!`);
        setPublishState(publish ? 'published' : 'saved');
      } else {
        toast.error(data.error || 'Failed to save marks');
      }
    } catch {
      toast.error('Network error');
    } finally {
      setSaving(false);
    }
  };

  const validEntries = marks.filter(m => m.totalObtained !== '' && !isNaN(Number(m.totalObtained)));
  const avg = validEntries.length ? (validEntries.reduce((s, m) => s + Number(m.totalObtained), 0) / validEntries.length).toFixed(1) : '—';
  const passCount = validEntries.filter(m => Number(m.totalObtained) >= maxMarks * 0.4).length;

  return (
    <div className="portal-layout">
      <Sidebar />
      <div className="portal-main">
        <TopBar
          title="Marks & Result Entry"
          subtitle="Enter and publish student examination results"
          actions={
            <div style={{ display: 'flex', gap: 8 }}>
              <button id="save-draft-btn" className="btn btn-secondary btn-sm" onClick={() => handleSubmit(false)} disabled={saving}>
                💾 Save Draft
              </button>
              <button id="publish-btn" className="btn btn-primary btn-sm" onClick={() => handleSubmit(true)} disabled={saving}>
                🚀 Publish Results
              </button>
            </div>
          }
        />

        <div className="portal-content animate-fade-in">

          {publishState !== 'idle' && (
            <div style={{
              marginBottom: 16, padding: '12px 16px', borderRadius: 8,
              background: publishState === 'published' ? 'rgba(26,107,53,0.10)' : 'rgba(0,82,204,0.08)',
              border: `1px solid ${publishState === 'published' ? 'rgba(26,107,53,0.25)' : 'rgba(0,82,204,0.2)'}`,
              color: publishState === 'published' ? '#1a6b35' : 'var(--primary-container)',
              fontWeight: 500, fontSize: 14,
            }}>
              {publishState === 'published' ? '✅ Results published! Students can view their marks.' : '💾 Draft saved. Not yet published.'}
            </div>
          )}

          {/* Filters */}
          <div className="card" style={{ padding: 20, marginBottom: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <div>
                <label className="input-label">Subject</label>
                {loading ? (
                  <div style={{ padding: '8px 12px', background: 'var(--surface-container)', borderRadius: 8, color: 'var(--on-surface-variant)', fontSize: 14 }}>
                    Loading subjects...
                  </div>
                ) : subjects.length === 0 ? (
                  <div style={{ padding: '8px 12px', background: 'rgba(186, 26, 26, 0.1)', borderRadius: 8, color: 'var(--error)', fontSize: 14 }}>
                    No subjects found
                  </div>
                ) : (
                  <select className="select" value={selectedSubject?._id || ''} onChange={e => {
                    const sub = subjects.find(s => s._id === e.target.value);
                    if (sub) { setSelectedSubject(sub); setPublishState('idle'); }
                  }}>
                    {subjects.map(s => <option key={s._id} value={s._id}>{s.code} — {s.subjectName}</option>)}
                  </select>
                )}
              </div>
              <div>
                <label className="input-label">Exam Type</label>
                <select className="select" value={examType} onChange={e => { setExamType(e.target.value); setPublishState('idle'); }}>
                  {EXAM_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="input-label">Maximum Marks</label>
                <input type="number" className="input" value={maxMarks} min={1} max={200} onChange={e => setMaxMarks(Number(e.target.value))} />
              </div>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 16 }}>
            {[
              { label: 'Class Average', value: avg, sub: `out of ${maxMarks}`, color: 'var(--primary-container)' },
              { label: 'Pass Count', value: passCount, sub: `${validEntries.length > 0 ? Math.round((passCount/validEntries.length)*100) : 0}% pass rate`, color: '#1a6b35' },
              { label: 'Entries Done', value: `${validEntries.length}/${marks.length}`, sub: 'students entered', color: '#8b5a00' },
              { label: 'Fail Count', value: validEntries.length - passCount, sub: 'below 40%', color: '#ba1a1a' },
            ].map(s => (
              <div key={s.label} className="stat-card" style={{ padding: '14px 16px' }}>
                <div className="stat-label">{s.label}</div>
                <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                <div className="stat-sub">{s.sub}</div>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="card">
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--outline-variant)' }}>
              <h2 className="text-headline-sm">{examType} Marks — {selectedSubject?.code}</h2>
              <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', marginTop: 2 }}>
                Max: {maxMarks} · Pass mark: {Math.ceil(maxMarks * 0.4)}
              </p>
            </div>

            {loadingMarks ? (
              <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {Array(6).fill(0).map((_, i) => <div key={i} style={{ height: 50, background: 'var(--surface-container)', borderRadius: 8, animation: 'pulse 1.5s infinite' }} />)}
              </div>
            ) : marks.length === 0 ? (
              <div style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--on-surface-variant)' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📊</div>
                <div style={{ fontWeight: 500 }}>No students found</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>Run /api/seed to populate data</div>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th><th>Roll No.</th><th>Name</th>
                    <th>Internal (/40)</th><th>External (/60)</th><th>Total (/{maxMarks})</th>
                    <th>%</th><th>Grade</th><th>Result</th>
                  </tr>
                </thead>
                <tbody>
                  {marks.map((m, idx) => {
                    const obtained = Number(m.totalObtained);
                    const pct = m.totalObtained !== '' && !isNaN(obtained) ? Math.round((obtained / maxMarks) * 100) : null;
                    const grade = pct !== null ? computeGrade(obtained, maxMarks) : null;
                    const invalid = m.totalObtained !== '' && (isNaN(obtained) || obtained < 0 || obtained > maxMarks);
                    return (
                      <tr key={m.studentId}>
                        <td style={{ color: 'var(--on-surface-variant)', fontSize: 13 }}>{idx + 1}</td>
                        <td style={{ fontFamily: 'monospace', fontSize: 13, fontWeight: 500 }}>{m.enrollmentNumber}</td>
                        <td style={{ fontWeight: 500 }}>{m.name}</td>
                        <td>
                          <input id={`internal-${m.enrollmentNumber}`} type="number" className="input" style={{ width: 70, padding: '6px 8px' }}
                            value={m.internalMarks} min={0} max={40} placeholder="—"
                            onChange={e => updateEntry(m.studentId, 'internalMarks', e.target.value)} />
                        </td>
                        <td>
                          <input id={`external-${m.enrollmentNumber}`} type="number" className="input" style={{ width: 70, padding: '6px 8px' }}
                            value={m.externalMarks} min={0} max={60} placeholder="—"
                            onChange={e => updateEntry(m.studentId, 'externalMarks', e.target.value)} />
                        </td>
                        <td>
                          <input id={`total-${m.enrollmentNumber}`} type="number" className="input"
                            style={{ width: 80, padding: '6px 8px', borderColor: invalid ? 'var(--error)' : undefined }}
                            value={m.totalObtained} min={0} max={maxMarks} placeholder="—"
                            onChange={e => updateEntry(m.studentId, 'totalObtained', e.target.value)} />
                          {invalid && <div style={{ fontSize: 10, color: 'var(--error)', marginTop: 2 }}>Invalid</div>}
                        </td>
                        <td>{pct !== null ? `${pct}%` : '—'}</td>
                        <td>
                          {grade ? <span style={{ fontWeight: 700, fontSize: 15, color: grade.color }}>{grade.g}</span> : '—'}
                        </td>
                        <td>
                          {m.totalObtained === '' ? <span className="badge badge-neutral">Pending</span>
                            : pct !== null && pct >= 40 ? <span className="badge badge-success">Pass</span>
                            : <span className="badge badge-error">Fail</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
