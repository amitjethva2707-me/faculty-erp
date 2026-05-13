'use client';

import { useState, useEffect, FormEvent } from 'react';
import { 
  Plus, Search, Edit2, Trash2, BookOpen, Users, MapPin, 
  Clock, MoreVertical, X, Check, BookMarked, UserCheck, CheckCircle2
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';

export default function ClassesPage() {
  const [classes, setClasses] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, active: 0, upcomingToday: 0, totalStudents: 0 });
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState('');
  const [semester, setSemester] = useState('');
  const [division, setDivision] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form state
  const initialForm = {
    className: '', subject: '', subjectCode: '', semester: '', 
    division: '', branch: '', totalStudents: '', classroom: '', 
    academicYear: '', classType: 'Lecture', status: 'Active'
  };
  const [formData, setFormData] = useState(initialForm);

  // Fetch data
  const fetchData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (semester) params.append('semester', semester);
      if (division) params.append('division', division);
      
      const [resClasses, resStats] = await Promise.all([
        fetch(`/api/classes?${params.toString()}`).then(r => r.json()),
        fetch('/api/classes/stats').then(r => r.json())
      ]);

      if (resClasses.success) setClasses(resClasses.classes || []);
      if (resStats.success) setStats(resStats.stats || stats);
    } catch (err) {
      toast.error('Failed to load classes data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, semester, division]);

  const handleOpenModal = (classItem: any = null) => {
    if (classItem) {
      setEditingId(classItem._id);
      setFormData({
        className: classItem.className || '',
        subject: classItem.subject || '',
        subjectCode: classItem.subjectCode || '',
        semester: classItem.semester?.toString() || '',
        division: classItem.division || '',
        branch: classItem.branch || '',
        totalStudents: classItem.totalStudents?.toString() || '',
        classroom: classItem.classroom || '',
        academicYear: classItem.academicYear || '',
        classType: classItem.classType || 'Lecture',
        status: classItem.status || 'Active'
      });
    } else {
      setEditingId(null);
      setFormData(initialForm);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData(initialForm);
    setEditingId(null);
  };

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Parse numeric fields
    const payload = {
      ...formData,
      semester: parseInt(formData.semester),
      totalStudents: parseInt(formData.totalStudents) || 0
    };

    try {
      const url = editingId ? `/api/classes/${editingId}` : '/api/classes';
      const method = editingId ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const result = await res.json();
      
      if (result.success) {
        toast.success(result.message || 'Class saved successfully');
        handleCloseModal();
        fetchData();
      } else {
        toast.error(result.error || 'Operation failed');
      }
    } catch (err) {
      toast.error('Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this class? This cannot be undone.')) return;
    
    try {
      const res = await fetch(`/api/classes/${id}`, { method: 'DELETE' });
      const result = await res.json();
      if (result.success) {
        toast.success('Class deleted');
        fetchData();
      } else {
        toast.error(result.error || 'Failed to delete');
      }
    } catch (err) {
      toast.error('Failed to delete class');
    }
  };

  return (
    <div className="portal-layout">
      <Toaster position="top-right" />
      <Sidebar />
      <div className="portal-main">
        <TopBar title="Classes Management" subtitle="Manage your academic classes and sections" />
        
        <div className="portal-content">
          {/* Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 32 }}>
            <div className="stat-card">
              <div className="stat-label">Total Classes</div>
              <div className="stat-value">{stats.total}</div>
              <div className="stat-sub">Across all semesters</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Active Classes</div>
              <div className="stat-value" style={{ color: 'var(--primary-container)' }}>{stats.active}</div>
              <div className="stat-sub">Currently running</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Students</div>
              <div className="stat-value" style={{ color: '#0d9488' }}>{stats.totalStudents}</div>
              <div className="stat-sub">Enrolled in your classes</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Upcoming Today</div>
              <div className="stat-value" style={{ color: '#8b5a00' }}>{stats.upcomingToday}</div>
              <div className="stat-sub">Lectures scheduled today</div>
            </div>
          </div>

          {/* Toolbar */}
          <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 12, flex: 1, minWidth: 300 }}>
              <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
                <Search size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--outline)' }} />
                <input 
                  type="text" 
                  className="input" 
                  placeholder="Search classes..." 
                  style={{ paddingLeft: 36 }}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select className="select" style={{ width: 140 }} value={semester} onChange={e => setSemester(e.target.value)}>
                <option value="">All Semesters</option>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
              <select className="select" style={{ width: 140 }} value={division} onChange={e => setDivision(e.target.value)}>
                <option value="">All Divisions</option>
                <option value="A">Div A</option>
                <option value="B">Div B</option>
                <option value="C">Div C</option>
              </select>
            </div>
            <button className="btn btn-primary" onClick={() => handleOpenModal()}>
              <Plus size={18} /> Add New Class
            </button>
          </div>

          {/* Classes Grid */}
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid var(--surface-container-high)', borderTopColor: 'var(--primary)', animation: 'spin 1s linear infinite' }} />
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          ) : classes.length === 0 ? (
            <div className="card" style={{ padding: '60px 20px', textAlign: 'center' }}>
              <div style={{ display: 'inline-flex', padding: 20, background: 'var(--surface-container)', borderRadius: '50%', marginBottom: 16 }}>
                <BookOpen size={32} color="var(--outline)" />
              </div>
              <h3 className="text-headline-md" style={{ marginBottom: 8 }}>No classes found</h3>
              <p className="text-body-base" style={{ color: 'var(--on-surface-variant)', maxWidth: 400, margin: '0 auto', marginBottom: 24 }}>
                You haven't created any classes yet or no classes match your search criteria.
              </p>
              <button className="btn btn-primary" onClick={() => handleOpenModal()}>
                <Plus size={18} /> Create Your First Class
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 }}>
              {classes.map((cls) => (
                <div key={cls._id} className="card card-hoverable" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ padding: 20, borderBottom: '1px solid var(--outline-variant)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                      <div>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                          <span className={`badge ${cls.status === 'Active' ? 'badge-success' : cls.status === 'Completed' ? 'badge-neutral' : 'badge-warning'}`}>
                            {cls.status}
                          </span>
                          <span className="badge badge-primary">{cls.classType}</span>
                        </div>
                        <h3 className="text-headline-md" style={{ margin: 0 }}>{cls.className}</h3>
                      </div>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn-ghost btn-icon" onClick={() => handleOpenModal(cls)} title="Edit Class">
                          <Edit2 size={16} />
                        </button>
                        <button className="btn-ghost btn-icon" style={{ color: 'var(--error)' }} onClick={() => handleDelete(cls._id)} title="Delete Class">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--on-surface-variant)', fontSize: 13, marginBottom: 4 }}>
                      <BookMarked size={14} />
                      <span style={{ fontWeight: 500, color: 'var(--on-surface)' }}>{cls.subjectCode}</span> - {cls.subject}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--on-surface-variant)', fontSize: 13 }}>
                        <Users size={14} /> {cls.totalStudents} Students
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--on-surface-variant)', fontSize: 13 }}>
                        <MapPin size={14} /> {cls.classroom}
                      </div>
                      {cls.schedule && cls.schedule.length > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--on-surface-variant)', fontSize: 13, width: '100%', marginTop: -4 }}>
                          <Clock size={14} /> {cls.schedule.map((s: any) => `${s.day.slice(0,3)} ${s.startTime}-${s.endTime}`).join(', ')}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div style={{ padding: '12px 20px', background: 'var(--surface-container-low)', flex: 1 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
                      <div>
                        <div style={{ color: 'var(--on-surface-variant)', marginBottom: 2 }}>Semester & Div</div>
                        <div style={{ fontWeight: 500 }}>Sem {cls.semester} • Div {cls.division}</div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--on-surface-variant)', marginBottom: 2 }}>Branch</div>
                        <div style={{ fontWeight: 500 }}>{cls.branch}</div>
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: 16, borderTop: '1px solid var(--outline-variant)', display: 'flex', gap: 10 }}>
                    <a href={`/attendance?classId=${cls._id}`} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                      <UserCheck size={16} /> Attendance
                    </a>
                    <a href={`/marks?classId=${cls._id}`} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                      <CheckCircle2 size={16} /> Marks
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="tt-modal-overlay">
          <div className="tt-modal">
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--outline-variant)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: 'var(--surface-container-lowest)', zIndex: 10 }}>
              <h2 className="text-headline-md">{editingId ? 'Edit Class' : 'Create New Class'}</h2>
              <button className="btn-ghost btn-icon" onClick={handleCloseModal}><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit} style={{ padding: 24 }}>
              <div className="tt-form-grid">
                <div style={{ gridColumn: '1 / -1' }}>
                  <label className="input-label">Class Name *</label>
                  <input required name="className" value={formData.className} onChange={handleChange} className="input" placeholder="e.g. SE COMPS A - Advanced Web" />
                </div>
                
                <div>
                  <label className="input-label">Subject Name *</label>
                  <input required name="subject" value={formData.subject} onChange={handleChange} className="input" placeholder="e.g. Advanced Web Programming" />
                </div>
                <div>
                  <label className="input-label">Subject Code *</label>
                  <input required name="subjectCode" value={formData.subjectCode} onChange={handleChange} className="input" placeholder="e.g. CSC403" />
                </div>
                
                <div>
                  <label className="input-label">Semester *</label>
                  <input required type="number" min="1" max="8" name="semester" value={formData.semester} onChange={handleChange} className="input" placeholder="e.g. 4" />
                </div>
                <div>
                  <label className="input-label">Division *</label>
                  <input required name="division" value={formData.division} onChange={handleChange} className="input" placeholder="e.g. A" />
                </div>

                <div>
                  <label className="input-label">Branch *</label>
                  <input required name="branch" value={formData.branch} onChange={handleChange} className="input" placeholder="e.g. Computer Engineering" />
                </div>
                <div>
                  <label className="input-label">Academic Year *</label>
                  <input required name="academicYear" value={formData.academicYear} onChange={handleChange} className="input" placeholder="e.g. 2023-2024" />
                </div>

                <div>
                  <label className="input-label">Total Students</label>
                  <input type="number" min="0" name="totalStudents" value={formData.totalStudents} onChange={handleChange} className="input" placeholder="e.g. 60" />
                </div>
                <div>
                  <label className="input-label">Classroom / Lab *</label>
                  <input required name="classroom" value={formData.classroom} onChange={handleChange} className="input" placeholder="e.g. Room 402" />
                </div>

                <div>
                  <label className="input-label">Class Type</label>
                  <select name="classType" value={formData.classType} onChange={handleChange} className="select">
                    <option value="Lecture">Lecture</option>
                    <option value="Lab">Lab</option>
                    <option value="Tutorial">Tutorial</option>
                    <option value="Seminar">Seminar</option>
                  </select>
                </div>
                <div>
                  <label className="input-label">Status</label>
                  <select name="status" value={formData.status} onChange={handleChange} className="select">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              
              <div style={{ marginTop: 32, display: 'flex', gap: 12, justifyContent: 'flex-end', borderTop: '1px solid var(--outline-variant)', paddingTop: 20 }}>
                <button type="button" className="btn btn-ghost" onClick={handleCloseModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : (editingId ? 'Save Changes' : 'Create Class')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
