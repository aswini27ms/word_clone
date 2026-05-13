import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { docsAPI } from "../services/api";

const formatDate = (d) => {
  if (!d) return "";
  const date = new Date(d);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");
  const [docs, setDocs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    if (!token) return navigate("/login");
    fetchDocs();
  }, []);

  const fetchDocs = async () => {
    try {
      const res = await docsAPI.getAll();
      setDocs(res.data);
    } catch (error) {
      console.error("Failed to fetch docs", error);
    } finally {
      setLoading(false);
    }
  };

  const createDoc = async () => {
    setCreating(true);
    try {
      const res = await docsAPI.create({ title: "Untitled Document", content: "" });
      navigate(`/editor/${res.data._id}`);
    } catch (error) {
      console.error("Failed to create doc", error);
      setCreating(false);
    }
  };

  const deleteDoc = async (id) => {
    try {
      await docsAPI.delete(id);
      setDocs(docs.filter((d) => d._id !== id));
    } catch (error) {
      console.error("Failed to delete doc", error);
    }
    setDeleteId(null);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const filtered = docs.filter((d) => d.title?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={styles.wrapper}>
      {/* Navbar */}
      <nav style={styles.nav}>
        <div style={styles.navLeft}>
          <span style={styles.logoMark}>⬡</span>
          <span style={styles.logoText}>DocVault</span>
        </div>
        <div style={styles.navRight}>
          <span style={styles.userLabel}>👤 {user.name || "User"}</span>
          <button style={styles.settingsBtn} onClick={() => navigate("/settings")}>
            ⚙️ Settings
          </button>
          <button style={styles.logoutBtn} onClick={logout}>
            Logout
          </button>
        </div>
      </nav>

      <div style={styles.content}>
        {/* Header row */}
        <div style={styles.headerRow}>
          <div>
            <h1 style={styles.heading}>My Documents</h1>
            <p style={styles.subheading}>
              {docs.length} document{docs.length !== 1 ? "s" : ""} in your workspace
            </p>
          </div>
          <button style={styles.newBtn} onClick={createDoc} disabled={creating}>
            {creating ? "Creating..." : "+ New Document"}
          </button>
        </div>

        {/* Search */}
        <div style={styles.searchWrap}>
          <span style={styles.searchIcon}>🔍</span>
          <input
            type="text"
            placeholder="Search documents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        {/* Stats */}
        <div style={styles.statsRow}>
          {[
            { label: "Total Documents", value: docs.length },
            { label: "Last Modified", value: docs.length ? formatDate(docs[0]?.updatedAt) : "—" },
            { label: "Total Versions", value: docs.reduce((a, d) => a + (d.versionCount || 0), 0) },
          ].map((s, i) => (
            <div key={i} style={styles.statCard}>
              <div style={styles.statValue}>{s.value}</div>
              <div style={styles.statLabel}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Docs grid */}
        {loading ? (
          <div style={styles.emptyState}>Loading your documents...</div>
        ) : filtered.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>📄</div>
            <div style={styles.emptyText}>
              {search ? "No documents match your search." : "No documents yet. Create your first one!"}
            </div>
            {!search && (
              <button style={styles.newBtn} onClick={createDoc}>
                + Create First Document
              </button>
            )}
          </div>
        ) : (
          <div style={styles.docGrid}>
            {filtered.map((doc) => (
              <div key={doc._id} style={styles.docCard} onClick={() => navigate(`/editor/${doc._id}`)}>
                <div style={styles.docIcon}>📝</div>
                <div style={styles.docTitle}>{doc.title || "Untitled"}</div>
                <div style={styles.docMeta}>
                  <span>Modified {formatDate(doc.updatedAt)}</span>
                  <span>{doc.versionCount || 0} versions</span>
                </div>
                <div style={styles.docActions} onClick={(e) => e.stopPropagation()}>
                  <button style={styles.actionBtn} onClick={() => navigate(`/editor/${doc._id}`)}>
                    Open
                  </button>
                  <button style={{ ...styles.actionBtn, ...styles.deleteBtn }} onClick={() => setDeleteId(doc._id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete confirmation modal */}
      {deleteId && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>Delete Document?</h3>
            <p style={styles.modalText}>This action cannot be undone. All versions will be permanently deleted.</p>
            <div style={styles.modalActions}>
              <button style={styles.cancelBtn} onClick={() => setDeleteId(null)}>
                Cancel
              </button>
              <button style={styles.confirmDeleteBtn} onClick={() => deleteDoc(deleteId)}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  wrapper: { minHeight: "100vh", background: "#0a0a0f", color: "#e8e6ff", fontFamily: "'Segoe UI', system-ui, sans-serif" },
  nav: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem 2.5rem", borderBottom: "1px solid #1e1e2e", position: "sticky", top: 0, background: "#0a0a0f", zIndex: 100 },
  navLeft: { display: "flex", alignItems: "center", gap: 10 },
  logoMark: { fontSize: 20, color: "#7c6ff7" },
  logoText: { fontWeight: 700, fontSize: 17, color: "#e8e6ff" },
  navRight: { display: "flex", alignItems: "center", gap: 16 },
  userLabel: { fontSize: 14, color: "#9d99c9" },
  logoutBtn: { background: "transparent", border: "1px solid #2e2e4e", color: "#9d99c9", borderRadius: 8, padding: "7px 16px", cursor: "pointer", fontSize: 13 },
  settingsBtn: { background: "transparent", border: "1px solid #2e2e4e", color: "#9d99c9", borderRadius: 8, padding: "7px 16px", cursor: "pointer", fontSize: 13 },
  content: { maxWidth: 1100, margin: "0 auto", padding: "2.5rem 2rem" },
  headerRow: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 },
  heading: { fontSize: 28, fontWeight: 700, color: "#f0eeff", letterSpacing: "-1px", margin: 0 },
  subheading: { fontSize: 14, color: "#7a7a9a", marginTop: 6 },
  newBtn: { background: "#7c6ff7", color: "#fff", border: "none", borderRadius: 10, padding: "12px 22px", fontSize: 14, fontWeight: 600, cursor: "pointer" },
  searchWrap: { position: "relative", marginBottom: 28 },
  searchIcon: { position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 16 },
  searchInput: { width: "100%", background: "#111120", border: "1px solid #2e2e4e", borderRadius: 10, padding: "12px 14px 12px 42px", color: "#e8e6ff", fontSize: 15, outline: "none", boxSizing: "border-box" },
  statsRow: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 32 },
  statCard: { background: "#111120", border: "1px solid #1e1e2e", borderRadius: 12, padding: "18px 20px" },
  statValue: { fontSize: 28, fontWeight: 700, color: "#7c6ff7", marginBottom: 4 },
  statLabel: { fontSize: 13, color: "#7a7a9a" },
  docGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 },
  docCard: { background: "#111120", border: "1px solid #1e1e2e", borderRadius: 12, padding: "20px", cursor: "pointer", transition: "border-color 0.2s" },
  docIcon: { fontSize: 28, marginBottom: 12 },
  docTitle: { fontWeight: 600, fontSize: 16, color: "#f0eeff", marginBottom: 8, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  docMeta: { display: "flex", justifyContent: "space-between", fontSize: 12, color: "#5a5a7a", marginBottom: 16 },
  docActions: { display: "flex", gap: 8 },
  actionBtn: { flex: 1, background: "#1a1a2e", border: "1px solid #2e2e4e", color: "#e8e6ff", borderRadius: 8, padding: "8px", fontSize: 13, cursor: "pointer" },
  deleteBtn: { color: "#ef5350", borderColor: "#3a1a1a" },
  emptyState: { textAlign: "center", padding: "80px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 },
  emptyIcon: { fontSize: 48 },
  emptyText: { fontSize: 16, color: "#7a7a9a" },
  modalOverlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 },
  modal: { background: "#111120", border: "1px solid #2e2e4e", borderRadius: 14, padding: "32px", maxWidth: 380, width: "90%" },
  modalTitle: { fontSize: 20, fontWeight: 700, color: "#f0eeff", marginBottom: 10 },
  modalText: { fontSize: 14, color: "#9d99c9", lineHeight: 1.6, marginBottom: 24 },
  modalActions: { display: "flex", gap: 12 },
  cancelBtn: { flex: 1, background: "transparent", border: "1px solid #2e2e4e", color: "#e8e6ff", borderRadius: 8, padding: "12px", cursor: "pointer", fontSize: 14 },
  confirmDeleteBtn: { flex: 1, background: "#ef5350", border: "none", color: "#fff", borderRadius: 8, padding: "12px", cursor: "pointer", fontSize: 14, fontWeight: 600 },
};