"use client";
import { useState, useEffect, useCallback, Fragment } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import Link from "next/link";
import toast from "react-hot-toast";

type LectureType = "Lecture" | "Lab" | "Tutorial";
type Day = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
type ViewMode = "weekly" | "day" | "list";

interface Entry {
  _id: string;
  subjectName: string;
  facultyName: string;
  dayOfWeek: Day;
  startTime: string;
  endTime: string;
  classroom: string;
  lectureType: LectureType;
  semester: number;
  division: string;
  studentCount: number;
  status?: "current" | "upcoming" | "completed";
}

const DAYS: Day[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const HOURS = Array.from({ length: 11 }, (_, i) => `${(i + 8).toString().padStart(2, "0")}:00`);
const TYPE_COLOR: Record<LectureType, string> = { Lecture: "#0052cc", Lab: "#7c3aed", Tutorial: "#0d9488" };
const STATUS_LABEL: Record<string, string> = { current: "🔵 Now", upcoming: "⏳ Upcoming", completed: "✅ Done" };

const BLANK = { subjectName: "", dayOfWeek: "Monday" as Day, startTime: "09:00", endTime: "10:00", classroom: "", lectureType: "Lecture" as LectureType, semester: 3, division: "A", studentCount: 60, facultyName: "" };

function todayName(): Day {
  return (["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][new Date().getDay()] || "Monday") as Day;
}

export default function SchedulePage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<ViewMode>("weekly");
  const [selectedDay, setSelectedDay] = useState<Day>(todayName());
  const [search, setSearch] = useState("");
  const [filterSem, setFilterSem] = useState("");
  const [filterDiv, setFilterDiv] = useState("");
  const [filterType, setFilterType] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editEntry, setEditEntry] = useState<Entry | null>(null);
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);
  const [conflict, setConflict] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filterSem) params.set("semester", filterSem);
    if (filterDiv) params.set("division", filterDiv);
    if (filterType) params.set("lectureType", filterType);
    if (search) params.set("search", search);
    try {
      const r = await fetch(`/api/timetable?${params}`);
      const d = await r.json();
      setEntries(d.entries || []);
    } catch { toast.error("Failed to load timetable"); }
    finally { setLoading(false); }
  }, [filterSem, filterDiv, filterType, search]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setEditEntry(null); setForm(BLANK); setConflict(""); setShowModal(true); };
  const openEdit = (e: Entry) => { setEditEntry(e); setForm({ subjectName: e.subjectName, dayOfWeek: e.dayOfWeek, startTime: e.startTime, endTime: e.endTime, classroom: e.classroom, lectureType: e.lectureType, semester: e.semester, division: e.division, studentCount: e.studentCount, facultyName: e.facultyName }); setConflict(""); setShowModal(true); };

  const handleSave = async () => {
    if (!form.subjectName || !form.classroom || !form.division) return toast.error("Fill all required fields");
    if (form.startTime >= form.endTime) return toast.error("Start time must be before end time");
    setSaving(true); setConflict("");
    try {
      const url = editEntry ? `/api/timetable/${editEntry._id}` : "/api/timetable";
      const method = editEntry ? "PUT" : "POST";
      const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const d = await r.json();
      if (r.status === 409) { setConflict(d.error); return; }
      if (!r.ok) { toast.error(d.error || "Failed"); return; }
      toast.success(editEntry ? "Updated!" : "Lecture added!");
      setShowModal(false);
      load();
    } catch { toast.error("Network error"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this lecture?")) return;
    setDeleting(id);
    try {
      const r = await fetch(`/api/timetable/${id}`, { method: "DELETE" });
      if (r.ok) { toast.success("Deleted"); load(); }
      else toast.error("Failed to delete");
    } catch { toast.error("Network error"); }
    finally { setDeleting(null); }
  };

  // filtered entries for day/list views
  const dayEntries = entries.filter(e => e.dayOfWeek === selectedDay).sort((a, b) => a.startTime.localeCompare(b.startTime));
  const today = todayName();

  return (
    <div className="portal-layout">
      <Sidebar />
      <div className="portal-main">
        <TopBar
          title="My Schedule"
          subtitle="Faculty Timetable & Weekly Schedule"
          actions={
            <button id="add-lecture-btn" className="btn btn-primary btn-sm" onClick={openAdd}>
              + Add Lecture
            </button>
          }
        />

        <div className="portal-content animate-fade-in">

          {/* ── Controls ── */}
          <div className="card" style={{ padding: 16, marginBottom: 20, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            {/* View Tabs */}
            <div style={{ display: "flex", gap: 6 }}>
              {(["weekly", "day", "list"] as ViewMode[]).map(v => (
                <button key={v} className={`view-tab ${view === v ? "active" : ""}`} onClick={() => setView(v)}>
                  {v === "weekly" ? "📅 Weekly" : v === "day" ? "📆 Day" : "📋 List"}
                </button>
              ))}
            </div>

            <div style={{ flex: 1 }} />

            {/* Search */}
            <input className="input" style={{ width: 200 }} placeholder="🔍 Search subject, room…" value={search} onChange={e => setSearch(e.target.value)} />

            {/* Filters */}
            <select className="select" style={{ width: 110 }} value={filterSem} onChange={e => setFilterSem(e.target.value)}>
              <option value="">All Sem</option>
              {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Sem {s}</option>)}
            </select>
            <select className="select" style={{ width: 110 }} value={filterDiv} onChange={e => setFilterDiv(e.target.value)}>
              <option value="">All Div</option>
              {["A","B","C","D"].map(d => <option key={d} value={d}>Div {d}</option>)}
            </select>
            <select className="select" style={{ width: 120 }} value={filterType} onChange={e => setFilterType(e.target.value)}>
              <option value="">All Types</option>
              <option value="Lecture">Lecture</option>
              <option value="Lab">Lab</option>
              <option value="Tutorial">Tutorial</option>
            </select>
          </div>

          {/* Day selector for Day View */}
          {view === "day" && (
            <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
              {DAYS.map(d => (
                <button key={d} className={`view-tab ${selectedDay === d ? "active" : ""}`} onClick={() => setSelectedDay(d)}
                  style={d === today && selectedDay !== d ? { borderColor: "#0052cc", color: "#0052cc" } : {}}>
                  {d === today ? "📍 " : ""}{d.slice(0,3)}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {Array(4).fill(0).map((_, i) => <div key={i} style={{ height: 56, background: "var(--surface-container)", borderRadius: 8, animation: "pulse 1.5s infinite" }} />)}
            </div>
          ) : entries.length === 0 ? (
            <div className="card" style={{ padding: "64px 20px", textAlign: "center", color: "var(--on-surface-variant)" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📅</div>
              <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No lectures scheduled yet</div>
              <div style={{ fontSize: 14, marginBottom: 24 }}>Add your first lecture to build your timetable</div>
              <button className="btn btn-primary" onClick={openAdd}>+ Add First Lecture</button>
            </div>
          ) : view === "weekly" ? (
            <WeeklyGrid entries={entries} today={today} onEdit={openEdit} onDelete={handleDelete} deleting={deleting} />
          ) : view === "day" ? (
            <DayView entries={dayEntries} day={selectedDay} today={today} onEdit={openEdit} onDelete={handleDelete} deleting={deleting} />
          ) : (
            <ListView entries={entries} onEdit={openEdit} onDelete={handleDelete} deleting={deleting} />
          )}
        </div>
      </div>

      {/* ── Modal ── */}
      {showModal && (
        <div className="tt-modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="tt-modal">
            <div style={{ padding: "24px 28px", borderBottom: "1px solid var(--outline-variant)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 700 }}>{editEntry ? "Edit Lecture" : "Add Lecture"}</h2>
                <p style={{ fontSize: 13, color: "var(--on-surface-variant)", marginTop: 2 }}>Fill in the lecture details below</p>
              </div>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)} style={{ fontSize: 20 }}>×</button>
            </div>

            <div style={{ padding: "24px 28px", display: "flex", flexDirection: "column", gap: 16 }}>
              {conflict && (
                <div className="conflict-banner">
                  <span>⚠️</span>
                  <span>{conflict}</span>
                </div>
              )}

              {/* Lecture type segmented */}
              <div>
                <label className="input-label">Lecture Type</label>
                <div style={{ display: "flex", gap: 8 }}>
                  {(["Lecture","Lab","Tutorial"] as LectureType[]).map(t => (
                    <button key={t} className={`tt-type-btn active-${form.lectureType === t ? t : ""}`}
                      style={form.lectureType !== t ? { borderColor: "var(--outline-variant)", color: "var(--on-surface-variant)" } : {}}
                      onClick={() => setForm(f => ({ ...f, lectureType: t }))}>
                      {t === "Lecture" ? "📖" : t === "Lab" ? "🔬" : "📝"} {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="tt-form-grid">
                <div>
                  <label className="input-label">Subject Name *</label>
                  <input className="input" placeholder="e.g. Data Structures" value={form.subjectName} onChange={e => setForm(f => ({ ...f, subjectName: e.target.value }))} />
                </div>
                <div>
                  <label className="input-label">Day of Week *</label>
                  <select className="select" value={form.dayOfWeek} onChange={e => setForm(f => ({ ...f, dayOfWeek: e.target.value as Day }))}>
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="input-label">Start Time *</label>
                  <input type="time" className="input" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} />
                </div>
                <div>
                  <label className="input-label">End Time *</label>
                  <input type="time" className="input" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} />
                </div>
                <div>
                  <label className="input-label">Classroom / Lab *</label>
                  <input className="input" placeholder="e.g. Room 301 / Lab A" value={form.classroom} onChange={e => setForm(f => ({ ...f, classroom: e.target.value }))} />
                </div>
                <div>
                  <label className="input-label">Division *</label>
                  <input className="input" placeholder="e.g. A" value={form.division} onChange={e => setForm(f => ({ ...f, division: e.target.value }))} />
                </div>
                <div>
                  <label className="input-label">Semester *</label>
                  <select className="select" value={form.semester} onChange={e => setForm(f => ({ ...f, semester: Number(e.target.value) }))}>
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="input-label">No. of Students *</label>
                  <input type="number" className="input" min={1} max={300} value={form.studentCount} onChange={e => setForm(f => ({ ...f, studentCount: Number(e.target.value) }))} />
                </div>
              </div>

              <div>
                <label className="input-label">Faculty Name</label>
                <input className="input" placeholder="Auto-filled from profile" value={form.facultyName} onChange={e => setForm(f => ({ ...f, facultyName: e.target.value }))} />
              </div>
            </div>

            <div style={{ padding: "16px 28px 24px", display: "flex", gap: 10, justifyContent: "flex-end", borderTop: "1px solid var(--outline-variant)" }}>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving} id="save-lecture-btn">
                {saving ? "⏳ Saving…" : editEntry ? "💾 Update Lecture" : "✅ Add Lecture"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Weekly Grid View ─────────────────────────────────────────────────── */
function WeeklyGrid({ entries, today, onEdit, onDelete, deleting }: { entries: Entry[]; today: Day; onEdit: (e: Entry) => void; onDelete: (id: string) => void; deleting: string | null }) {
  const byDayHour = (day: Day, hour: string) =>
    entries.filter(e => e.dayOfWeek === day && e.startTime >= hour && e.startTime < `${(parseInt(hour) + 1).toString().padStart(2,"0")}:00`);

  return (
    <div className="card" style={{ overflow: "hidden" }}>
      <div className="tt-grid">
        {/* Header row */}
        <div className="tt-grid-header" />
        {DAYS.map(d => (
          <div key={d} className={`tt-grid-header ${d === today ? "today-col" : ""}`}>
            {d.slice(0,3)}{d === today && <div style={{ fontSize: 9, fontWeight: 700, marginTop: 2, color: "#0052cc" }}>TODAY</div>}
          </div>
        ))}

        {/* Time rows */}
        {HOURS.map(hour => (
          <Fragment key={`hour-row-${hour}`}>
            <div key={`t-${hour}`} className="tt-time-col">{hour}</div>
            {DAYS.map(day => {
              const cards = byDayHour(day, hour);
              return (
                <div key={`${day}-${hour}`} className={`tt-cell ${day === today ? "today-col" : ""}`}>
                  {cards.map(entry => (
                    <div key={`lecture-${entry._id}`} className={`lecture-card type-${entry.lectureType}`}>
                      <div style={{ fontWeight: 700, fontSize: 11, marginBottom: 2 }}>{entry.subjectName}</div>
                      <div style={{ fontSize: 10, opacity: 0.8 }}>{entry.startTime}–{entry.endTime}</div>
                      <div style={{ fontSize: 10, opacity: 0.7 }}>{entry.classroom} · Div {entry.division}</div>
                      <div className="lecture-card-actions">
                        <button className="lc-btn" title="Edit" onClick={() => onEdit(entry)}>✏️</button>
                        <button className="lc-btn" title="Delete" disabled={deleting === entry._id} onClick={() => onDelete(entry._id)}>🗑️</button>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

/* ── Day View ─────────────────────────────────────────────────────────── */
function DayView({ entries, day, today, onEdit, onDelete, deleting }: { entries: Entry[]; day: Day; today: Day; onEdit: (e: Entry) => void; onDelete: (id: string) => void; deleting: string | null }) {
  const now = new Date();
  const currentMin = now.getHours() * 60 + now.getMinutes();
  const classify = (e: Entry) => {
    if (day !== today) return "upcoming";
    const s = parseInt(e.startTime) * 60 + parseInt(e.startTime.split(":")[1]);
    const en = parseInt(e.endTime) * 60 + parseInt(e.endTime.split(":")[1]);
    return currentMin >= en ? "completed" : currentMin >= s ? "current" : "upcoming";
  };

  if (entries.length === 0) {
    return (
      <div className="card" style={{ padding: "48px 20px", textAlign: "center", color: "var(--on-surface-variant)" }}>
        <div style={{ fontSize: 36, marginBottom: 12 }}>🏖️</div>
        <div style={{ fontWeight: 500 }}>No lectures on {day}</div>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: "24px 28px" }}>
      <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 24, color: "var(--on-surface)" }}>
        {day}{day === today ? " — Today" : ""} · {entries.length} lecture{entries.length !== 1 ? "s" : ""}
      </h2>
      <div style={{ paddingLeft: 56 }}>
        {entries.map((e, i) => {
          const status = classify(e);
          const color = TYPE_COLOR[e.lectureType];
          return (
            <div key={e._id} className="day-timeline-item">
              <div style={{ position: "absolute", left: -56, width: 44, textAlign: "right" }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "var(--on-surface-variant)" }}>{e.startTime}</div>
                <div style={{ fontSize: 10, color: "var(--outline)" }}>{e.endTime}</div>
              </div>
              <div className="day-timeline-dot" style={{ borderColor: color, left: -12, background: status === "current" ? color : "white" }} />
              <div className="card" style={{ flex: 1, padding: "14px 16px", borderLeft: `4px solid ${color}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: "var(--on-surface)" }}>{e.subjectName}</div>
                    <div style={{ fontSize: 12, color: "var(--on-surface-variant)", marginTop: 4 }}>
                      {e.classroom} · Sem {e.semester} Div {e.division} · {e.studentCount} students
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <span className={`badge status-${status}`}>{STATUS_LABEL[status]}</span>
                    <span className="badge" style={{ background: `${color}15`, color }}>{e.lectureType}</span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => onEdit(e)}>✏️ Edit</button>
                  <button className="btn btn-sm" style={{ background: "rgba(186,26,26,0.08)", color: "var(--error)", border: "1px solid rgba(186,26,26,0.2)" }} disabled={deleting === e._id} onClick={() => onDelete(e._id)}>
                    {deleting === e._id ? "…" : "🗑️ Delete"}
                  </button>
                  <Link href="/attendance" className="btn btn-sm" style={{ background: "rgba(0,82,204,0.08)", color: "var(--primary-container)", border: "1px solid rgba(0,82,204,0.2)", textDecoration: "none" }}>
                    📋 Attendance
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── List View ─────────────────────────────────────────────────────────── */
function ListView({ entries, onEdit, onDelete, deleting }: { entries: Entry[]; onEdit: (e: Entry) => void; onDelete: (id: string) => void; deleting: string | null }) {
  const grouped = DAYS.reduce((acc, d) => { acc[d] = entries.filter(e => e.dayOfWeek === d).sort((a, b) => a.startTime.localeCompare(b.startTime)); return acc; }, {} as Record<Day, Entry[]>);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {DAYS.map(day => {
        const list = grouped[day];
        if (!list.length) return null;
        return (
          <div key={day} className="card">
            <div style={{ padding: "12px 20px", borderBottom: "1px solid var(--outline-variant)", display: "flex", justifyContent: "space-between" }}>
              <h3 style={{ fontSize: 14, fontWeight: 700 }}>{day}</h3>
              <span className="badge badge-neutral">{list.length} lecture{list.length !== 1 ? "s" : ""}</span>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Time</th><th>Subject</th><th>Type</th><th>Room</th><th>Sem / Div</th><th>Students</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map(e => {
                  const color = TYPE_COLOR[e.lectureType];
                  return (
                    <tr key={e._id}>
                      <td style={{ fontWeight: 600, fontSize: 13, fontFamily: "monospace", color: "var(--on-surface-variant)" }}>{e.startTime}–{e.endTime}</td>
                      <td style={{ fontWeight: 600 }}>{e.subjectName}</td>
                      <td><span className="badge" style={{ background: `${color}15`, color }}>{e.lectureType}</span></td>
                      <td>{e.classroom}</td>
                      <td>Sem {e.semester} / {e.division}</td>
                      <td>{e.studentCount}</td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => onEdit(e)}>✏️</button>
                          <button className="btn btn-ghost btn-sm" style={{ color: "var(--error)" }} disabled={deleting === e._id} onClick={() => onDelete(e._id)}>
                            {deleting === e._id ? "…" : "🗑️"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
