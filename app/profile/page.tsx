"use client";

import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

interface Subject {
  _id: string;
  subjectName: string;
  code: string;
  semester: number;
}

interface FacultyProfile {
  _id: string; facultyId: string; fullName: string; email: string;
  department: string; phoneNumber?: string; profileImage?: string;
  role: string; createdAt: string;
  subjectsAssigned: Subject[];
}

export default function ProfilePage() {
  const { refetch } = useAuth();
  const [profile, setProfile] = useState<FacultyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [allSubjects, setAllSubjects] = useState<Subject[]>([]);
  const [form, setForm] = useState({ fullName: '', phoneNumber: '', department: '', profileImage: '', subjectsAssigned: [] as string[] });

  useEffect(() => {
    fetch('/api/faculty/profile')
      .then(r => r.json())
      .then(d => {
        setProfile(d.faculty);
        setForm({ 
          fullName: d.faculty?.fullName || '', 
          phoneNumber: d.faculty?.phoneNumber || '', 
          department: d.faculty?.department || '', 
          profileImage: d.faculty?.profileImage || '',
          subjectsAssigned: d.faculty?.subjectsAssigned?.map((s: Subject) => s._id) || []
        });
        setLoading(false);
      })
      .catch(() => { toast.error('Failed to load profile'); setLoading(false); });

    fetch('/api/subjects?all=true')
      .then(r => r.json())
      .then(d => setAllSubjects(d.subjects || []))
      .catch(console.error);
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/faculty/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Profile updated!');
        setProfile(data.faculty);
        setEditing(false);
        await refetch();
      } else {
        toast.error(data.error || 'Failed to update');
      }
    } catch { toast.error('Network error'); }
    finally { setSaving(false); }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Image size should be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm(prev => ({ ...prev, profileImage: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubjectToggle = (subjectId: string) => {
    setForm(prev => ({
      ...prev,
      subjectsAssigned: prev.subjectsAssigned.includes(subjectId)
        ? prev.subjectsAssigned.filter(id => id !== subjectId)
        : [...prev.subjectsAssigned, subjectId]
    }));
  };

  const initials = profile?.fullName?.split(' ').map(n => n[0]).join('') || '?';

  return (
    <div className="portal-layout">
      <Sidebar />
      <div className="portal-main">
        <TopBar
          title="My Profile"
          subtitle="Manage your account and preferences"
          actions={
            editing ? (
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" onClick={() => {
                  setEditing(false);
                  if (profile) {
                    setForm({
                      fullName: profile.fullName || '',
                      phoneNumber: profile.phoneNumber || '',
                      department: profile.department || '',
                      profileImage: profile.profileImage || '',
                      subjectsAssigned: profile.subjectsAssigned?.map(s => s._id) || []
                    });
                  }
                }}>Cancel</button>
                <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
                  {saving ? 'Saving…' : '💾 Save Changes'}
                </button>
              </div>
            ) : (
              <button id="edit-profile-btn" className="btn btn-primary btn-sm" onClick={() => setEditing(true)}>
                ✏️ Edit Profile
              </button>
            )
          }
        />

        <div className="portal-content animate-fade-in">
          {loading ? (
            <div style={{ display: 'grid', gap: 16 }}>
              {Array(3).fill(0).map((_, i) => <div key={i} style={{ height: 120, background: 'var(--surface-container)', borderRadius: 12, animation: 'pulse 1.5s infinite' }} />)}
            </div>
          ) : !profile ? (
            <div className="card" style={{ padding: '48px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>👤</div>
              <div style={{ fontWeight: 500, color: 'var(--on-surface-variant)' }}>Profile not found</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 20 }}>

              {/* Left Column — Avatar + Role */}
              <div>
                <div className="card" style={{ padding: 28, textAlign: 'center', marginBottom: 16 }}>
                  <div style={{
                    position: 'relative', width: 96, height: 96, margin: '0 auto 16px'
                  }}>
                    <div style={{
                      width: '100%', height: '100%', borderRadius: '50%', background: 'var(--primary-gradient)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 32, fontWeight: 700, color: 'white', boxShadow: '0 4px 16px rgba(0,82,204,0.3)',
                      ...(form.profileImage ? { backgroundImage: `url(${form.profileImage})`, backgroundSize: 'cover', backgroundPosition: 'center', color: 'transparent' } : 
                          (profile.profileImage ? { backgroundImage: `url(${profile.profileImage})`, backgroundSize: 'cover', backgroundPosition: 'center', color: 'transparent' } : {}))
                    }}>
                      {(form.profileImage || profile.profileImage) ? '' : initials}
                    </div>
                    {editing && (
                      <label style={{
                        position: 'absolute', bottom: -5, right: -5, background: 'var(--primary)', color: 'white',
                        width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                      }}>
                        📷
                        <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                      </label>
                    )}
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--on-surface)' }}>{profile.fullName}</div>
                  <div style={{ fontSize: 13, color: 'var(--on-surface-variant)', marginTop: 4 }}>{profile.email}</div>
                  <div style={{ marginTop: 12 }}>
                    <span className={`badge ${profile.role === 'admin' ? 'badge-primary' : 'badge-success'}`} style={{ fontSize: 12, padding: '4px 14px' }}>
                      {profile.role === 'admin' ? '⭐ Admin' : '👨‍🏫 Faculty'}
                    </span>
                  </div>
                </div>

                <div className="card" style={{ padding: '16px 20px' }}>
                  <h3 className="text-headline-sm" style={{ marginBottom: 12 }}>Account Info</h3>
                  {[
                    { label: 'Faculty ID', value: profile.facultyId || profile._id },
                    { label: 'Joined', value: new Date(profile.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) },
                    { label: 'Role', value: profile.role.charAt(0).toUpperCase() + profile.role.slice(1) },
                  ].map(({ label, value }) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--surface-container)' }}>
                      <span style={{ fontSize: 13, color: 'var(--on-surface-variant)' }}>{label}</span>
                      <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--on-surface)' }}>{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column — Editable Details + Subjects */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                <div className="card" style={{ padding: 24 }}>
                  <h3 className="text-headline-sm" style={{ marginBottom: 20 }}>Personal Details</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    {[
                      { label: 'Full Name', key: 'fullName', value: form.fullName, type: 'text' },
                      { label: 'Department', key: 'department', value: form.department, type: 'text' },
                      { label: 'Phone Number', key: 'phoneNumber', value: form.phoneNumber, type: 'tel' },
                      { label: 'Email Address', key: 'email', value: profile.email, type: 'email', disabled: true },
                    ].map(field => (
                      <div key={field.key}>
                        <label className="input-label">{field.label}</label>
                        <input
                          type={field.type}
                          className="input"
                          value={field.key === 'email' ? field.value : (form as any)[field.key] || ''}
                          disabled={!editing || field.disabled}
                          onChange={e => setForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                          style={{ background: (!editing || field.disabled) ? 'var(--surface-container)' : undefined, cursor: (!editing || field.disabled) ? 'default' : 'text' }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Subjects Assigned */}
                <div className="card" style={{ padding: 24 }}>
                  <h3 className="text-headline-sm" style={{ marginBottom: 16 }}>Subjects Assigned ({editing ? form.subjectsAssigned.length : (profile.subjectsAssigned || []).length})</h3>
                  
                  {editing ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                      {allSubjects.map(sub => (
                        <label key={sub._id} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--surface-container)', background: form.subjectsAssigned.includes(sub._id) ? 'rgba(0,82,204,0.05)' : 'transparent' }}>
                          <input 
                            type="checkbox" 
                            checked={form.subjectsAssigned.includes(sub._id)}
                            onChange={() => handleSubjectToggle(sub._id)}
                            style={{ width: 16, height: 16, accentColor: 'var(--primary)' }}
                          />
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--on-surface)' }}>{sub.code} - {sub.subjectName}</div>
                            <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>Sem {sub.semester}</div>
                          </div>
                        </label>
                      ))}
                      {allSubjects.length === 0 && (
                        <div style={{ color: 'var(--on-surface-variant)', fontSize: 13, gridColumn: 'span 2' }}>No subjects found in database.</div>
                      )}
                    </div>
                  ) : (
                    <>
                      {(profile.subjectsAssigned || []).length === 0 ? (
                        <div style={{ color: 'var(--on-surface-variant)', fontSize: 13 }}>No subjects assigned yet.</div>
                      ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
                          {profile.subjectsAssigned.map(sub => (
                            <div key={sub._id} style={{
                              padding: '12px 14px', borderRadius: 10, background: 'rgba(0,82,204,0.06)',
                              border: '1px solid rgba(0,82,204,0.15)',
                            }}>
                              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary-container)' }}>{sub.code}</div>
                              <div style={{ fontSize: 12, color: 'var(--on-surface)', marginTop: 3 }}>{sub.subjectName}</div>
                              <div style={{ fontSize: 11, color: 'var(--on-surface-variant)', marginTop: 3 }}>Semester {sub.semester}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
