"use client";

import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import toast from "react-hot-toast";

interface Subject { _id: string; subjectName: string; code: string; }
interface Assignment {
  _id: string; title: string; description: string;
  subjectId: { _id: string; subjectName: string; code: string } | string;
  dueDate: string; submissionStatus: 'active' | 'closed' | 'draft';
  totalStudents: number; submittedCount: number; maxMarks: number;
  fileUrl?: string; fileName?: string; fileType?: string; uploadedAt?: string;
}

const STATUS_COLORS: Record<string, string> = { active: '#1a6b35', closed: '#ba1a1a', draft: '#8b5a00' };
const STATUS_BADGE: Record<string, string>  = { active: 'badge-success', closed: 'badge-error', draft: 'badge-warning' };

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function isDue(d: string) {
  return new Date(d) < new Date();
}

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', subjectId: '', dueDate: '', maxMarks: '10', totalStudents: '0' });
  const [creating, setCreating] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fetchSubjects = () => {
    setLoadingSubjects(true);
    fetch('/api/subjects?all=true')
      .then(r => r.json())
      .then(d => { setSubjects(d.subjects || []); setLoadingSubjects(false); })
      .catch(() => { toast.error('Failed to load subjects'); setLoadingSubjects(false); });
  };

  const fetchAssignments = () => {
    const params = new URLSearchParams();
    if (statusFilter !== 'all') params.set('status', statusFilter);
    fetch(`/api/assignments?${params}`)
      .then(r => r.json())
      .then(d => { setAssignments(d.assignments || []); setLoading(false); })
      .catch(() => { toast.error('Failed to load assignments'); setLoading(false); });
  };

  useEffect(() => {
    fetchAssignments();
  }, [statusFilter]);

  useEffect(() => {
    if (showModal) {
      fetchSubjects();
    }
  }, [showModal]);

  const handleCreate = async () => {
    if (!form.title || !form.subjectId || !form.dueDate) return toast.error('Please fill all required fields');
    setCreating(true);
    let uploadedFileData = null;

    if (file) {
      const formData = new FormData();
      formData.append('file', file);
      try {
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        if (!uploadRes.ok) throw new Error('Upload failed');
        uploadedFileData = await uploadRes.json();
      } catch (err) {
        setCreating(false);
        return toast.error('Failed to upload document');
      }
    }

    try {
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          maxMarks: Number(form.maxMarks),
          totalStudents: Number(form.totalStudents),
          ...(uploadedFileData && {
            fileUrl: uploadedFileData.url,
            fileName: uploadedFileData.name,
            fileType: uploadedFileData.type,
            uploadedAt: new Date().toISOString()
          })
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Assignment created!');
        setShowModal(false);
        setForm({ title: '', description: '', subjectId: '', dueDate: '', maxMarks: '10', totalStudents: '0' });
        setFile(null);
        fetchAssignments();
      } else {
        toast.error(data.error || 'Failed to create');
      }
    } catch { toast.error('Network error'); }
    finally { setCreating(false); }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    const allowedTypes = [
      'application/pdf', 
      'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 
      'application/vnd.ms-powerpoint', 
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ];
    if (!allowedTypes.includes(selectedFile.type)) {
      return toast.error('Only PDF, DOC, and PPT files are allowed');
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      return toast.error('File size must be less than 5MB');
    }
    setFile(selectedFile);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this assignment?')) return;
    const res = await fetch(`/api/assignments/${id}`, { method: 'DELETE' });
    if (res.ok) { toast.success('Deleted!'); fetchAssignments(); }
    else toast.error('Failed to delete');
  };

  const handleStatusChange = async (id: string, status: string) => {
    const res = await fetch(`/api/assignments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ submissionStatus: status }),
    });
    if (res.ok) { toast.success('Status updated'); fetchAssignments(); }
    else toast.error('Failed to update status');
  };

  const filtered = statusFilter === 'all' ? assignments : assignments.filter(a => a.submissionStatus === statusFilter);

  return (
    <div className="portal-layout">
      <Sidebar />
      <div className="portal-main">
        <TopBar
          title="Assignments"
          subtitle="Manage and track assignment submissions"
          actions={
            <button id="create-assignment-btn" className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
              + New Assignment
            </button>
          }
        />

        <div className="portal-content animate-fade-in">

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 16 }}>
            {[
              { label: 'Total',   value: assignments.length, color: 'var(--on-surface)' },
              { label: 'Active',  value: assignments.filter(a => a.submissionStatus === 'active').length, color: '#1a6b35' },
              { label: 'Closed',  value: assignments.filter(a => a.submissionStatus === 'closed').length, color: '#ba1a1a' },
              { label: 'Draft',   value: assignments.filter(a => a.submissionStatus === 'draft').length, color: '#8b5a00' },
            ].map(s => (
              <div key={s.label} className="stat-card" style={{ padding: '14px 16px' }}>
                <div className="stat-label">{s.label}</div>
                <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Filter */}
          <div className="card" style={{ padding: '12px 20px', marginBottom: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
            {['all', 'active', 'closed', 'draft'].map(f => (
              <button key={f} className={`btn btn-sm ${statusFilter === f ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '5px 16px' }} onClick={() => setStatusFilter(f)}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          {/* Cards Grid */}
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 16 }}>
              {Array(4).fill(0).map((_, i) => <div key={i} style={{ height: 180, background: 'var(--surface-container)', borderRadius: 12, animation: 'pulse 1.5s infinite' }} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="card" style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--on-surface-variant)' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>📝</div>
              <div style={{ fontWeight: 500 }}>No assignments found</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>Create your first assignment using the button above</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 16 }}>
              {filtered.map(a => {
                const subject = typeof a.subjectId === 'object' ? a.subjectId : null;
                const submitRate = a.totalStudents > 0 ? Math.round((a.submittedCount / a.totalStudents) * 100) : 0;
                const overdue = isDue(a.dueDate) && a.submissionStatus === 'active';
                return (
                  <div key={a._id} className="card card-hoverable" style={{ padding: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                      <div style={{ flex: 1, paddingRight: 12 }}>
                        <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 4 }}>{a.title}</h3>
                        <div style={{ fontSize: 12, color: 'var(--on-surface-variant)' }}>
                          {subject ? `${subject.code} — ${subject.subjectName}` : 'Unknown Subject'}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                        <span className={`badge ${STATUS_BADGE[a.submissionStatus]}`}>{a.submissionStatus}</span>
                        {overdue && <span className="badge badge-error">Overdue</span>}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--on-surface-variant)', marginBottom: 2 }}>Due Date</div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: overdue ? '#ba1a1a' : 'var(--on-surface)' }}>{formatDate(a.dueDate)}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--on-surface-variant)', marginBottom: 2 }}>Max Marks</div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{a.maxMarks}</div>
                      </div>
                    </div>

                    {a.fileUrl && (
                      <div style={{ marginBottom: 14, padding: '8px 12px', background: 'var(--surface-container-high)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 16 }}>📎</span>
                        <div style={{ flex: 1, overflow: 'hidden' }}>
                          <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--on-surface)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.fileName}</div>
                        </div>
                        <a href={a.fileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm" style={{ padding: '4px 8px', fontSize: 12 }}>View</a>
                      </div>
                    )}

                    {a.totalStudents > 0 && (
                      <div style={{ marginBottom: 14 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span style={{ fontSize: 12, color: 'var(--on-surface-variant)' }}>Submissions</span>
                          <span style={{ fontSize: 12, fontWeight: 600 }}>{a.submittedCount}/{a.totalStudents} ({submitRate}%)</span>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-bar-fill" style={{
                            width: `${submitRate}%`,
                            background: submitRate >= 80 ? 'linear-gradient(90deg,#1a6b35,#2e9e57)'
                              : submitRate >= 50 ? 'linear-gradient(90deg,#8b5a00,#c4830a)'
                              : 'linear-gradient(90deg,#0052cc,#0747a6)',
                          }} />
                        </div>
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: 8 }}>
                      {a.submissionStatus === 'draft' && (
                        <button className="btn btn-primary btn-sm" onClick={() => handleStatusChange(a._id, 'active')}>Publish</button>
                      )}
                      {a.submissionStatus === 'active' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => handleStatusChange(a._id, 'closed')}>Close</button>
                      )}
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--error)', marginLeft: 'auto' }} onClick={() => handleDelete(a._id)}>Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div className="card" style={{ width: '100%', maxWidth: 500, padding: 28 }}>
            <h2 className="text-headline-sm" style={{ marginBottom: 20 }}>New Assignment</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div><label className="input-label">Title *</label>
                <input className="input" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Binary Search Tree Implementation" />
              </div>
              <div><label className="input-label">Subject *</label>
                <select className="select" value={form.subjectId} onChange={e => setForm(p => ({ ...p, subjectId: e.target.value }))} disabled={loadingSubjects}>
                  <option value="">{loadingSubjects ? 'Loading subjects...' : 'Select a subject'}</option>
                  {!loadingSubjects && subjects.length === 0 && <option value="" disabled>No subjects found</option>}
                  {subjects.map(s => <option key={s._id} value={s._id}>{s.code} — {s.subjectName}</option>)}
                </select>
              </div>
              <div><label className="input-label">Description</label>
                <textarea className="input" rows={3} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Assignment instructions…" style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                <div><label className="input-label">Due Date *</label>
                  <input type="date" className="input" value={form.dueDate} min={new Date().toISOString().split('T')[0]} onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))} />
                </div>
                <div><label className="input-label">Max Marks</label>
                  <input type="number" className="input" value={form.maxMarks} min={1} onChange={e => setForm(p => ({ ...p, maxMarks: e.target.value }))} />
                </div>
                <div><label className="input-label">Total Students</label>
                  <input type="number" className="input" value={form.totalStudents} min={0} onChange={e => setForm(p => ({ ...p, totalStudents: e.target.value }))} />
                </div>
              </div>

              <div>
                <label className="input-label">Attachment (Optional)</label>
                {!file ? (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    style={{
                      border: `2px dashed ${isDragging ? 'var(--primary)' : 'var(--outline-variant)'}`,
                      borderRadius: 12,
                      padding: '24px 16px',
                      textAlign: 'center',
                      background: isDragging ? 'var(--surface-container-high)' : 'var(--surface-container)',
                      transition: 'all 0.2s',
                      cursor: 'pointer'
                    }}
                    onClick={() => document.getElementById('file-upload')?.click()}
                  >
                    <input
                      id="file-upload"
                      type="file"
                      style={{ display: 'none' }}
                      accept=".pdf,.doc,.docx,.ppt,.pptx"
                      onChange={e => {
                        if (e.target.files && e.target.files.length > 0) validateAndSetFile(e.target.files[0]);
                      }}
                    />
                    <div style={{ fontSize: 24, marginBottom: 8 }}>📄</div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--on-surface)' }}>
                      Click to upload or drag & drop
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--on-surface-variant)', marginTop: 4 }}>
                      PDF, DOC, PPT (Max 5MB)
                    </div>
                  </div>
                ) : (
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
                    border: '1px solid var(--outline-variant)', borderRadius: 12, background: 'var(--surface-container)'
                  }}>
                    <div style={{ fontSize: 24 }}>📎</div>
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <div style={{ fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {file.name}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--on-surface-variant)' }}>
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </div>
                    </div>
                    {creating && <div style={{ width: 16, height: 16, border: '2px solid var(--primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />}
                    {!creating && (
                      <button className="btn btn-ghost btn-sm" style={{ padding: '4px 8px', color: 'var(--error)' }} onClick={(e) => { e.stopPropagation(); setFile(null); }}>
                        Remove
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleCreate} disabled={creating}>
                {creating ? 'Creating…' : 'Create Assignment'}
              </button>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
