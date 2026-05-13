import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";

export default function PublicationsPage() {
  return (
    <div className="portal-layout">
      <Sidebar />
      <div className="portal-main">
        <TopBar title="Publications" subtitle="Manage your academic publications" />
        <div className="portal-content">
          <div className="card" style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--on-surface-variant)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📑</div>
            <div style={{ fontWeight: 500 }}>Publications Module Coming Soon</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>This feature is planned for Phase 2.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
