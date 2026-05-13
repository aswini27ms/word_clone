import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  const features = [
    {
      icon: "📝",
      title: "Rich Text Editor",
      desc: "TipTap-powered editor with formatting, headings, lists, and auto-save.",
    },
    {
      icon: "🕒",
      title: "Version History",
      desc: "Every edit is tracked. Browse a full timeline of your document's life.",
    },
    {
      icon: "🔍",
      title: "Diff Comparison",
      desc: "See exactly what changed between versions — additions in green, deletions in red.",
    },
    {
      icon: "⏪",
      title: "One-Click Restore",
      desc: "Roll back to any previous version instantly, without losing current work.",
    },
    {
      icon: "📊",
      title: "Timeline View",
      desc: "Visual timeline of your document evolution, like Git for your writing.",
    },
    {
      icon: "☁️",
      title: "Auto-Save",
      desc: "Never lose work. Your document saves automatically as you type.",
    },
  ];

  return (
    <div style={styles.wrapper}>
      {/* Navbar */}
      <nav style={styles.nav}>
        <div style={styles.navLogo}>
          <span style={styles.logoMark}>⬡</span>
          <span style={styles.logoText}>DocVault</span>
        </div>
        <div style={styles.navLinks}>
          <a href="#features" style={styles.navLink}>Features</a>
          <a href="#about" style={styles.navLink}>About</a>
          <button style={styles.navBtn} onClick={() => navigate("/login")}>Login</button>
          <button style={styles.navBtnPrimary} onClick={() => navigate("/signup")}>Sign Up</button>
        </div>
      </nav>

      {/* Hero */}
      <section style={styles.hero}>
        <div style={styles.heroBadge}>✦ Git-inspired version control for documents</div>
        <h1 style={styles.heroTitle}>
          Your documents,<br />
          <span style={styles.heroAccent}>version controlled.</span>
        </h1>
        <p style={styles.heroSub}>
          Write freely. Every keystroke is tracked. Travel back in time across your document's full history — compare, restore, and evolve your work.
        </p>
        <div style={styles.heroCta}>
          <button style={styles.ctaPrimary} onClick={() => navigate("/signup")}>
            Start Writing Free →
          </button>
          <button style={styles.ctaSecondary} onClick={() => navigate("/login")}>
            Sign In
          </button>
        </div>
        {/* Fake editor preview */}
        <div style={styles.heroPreview}>
          <div style={styles.previewBar}>
            <span style={{ ...styles.dot, background: "#ff5f57" }} />
            <span style={{ ...styles.dot, background: "#febc2e" }} />
            <span style={{ ...styles.dot, background: "#28c840" }} />
            <span style={styles.previewTitle}>Research Paper v7 — DocVault</span>
          </div>
          <div style={styles.previewBody}>
            <div style={styles.previewSidebar}>
              <div style={styles.sidebarLabel}>VERSION HISTORY</div>
              {["v7 – Added Conclusion", "v6 – Edited Abstract", "v5 – New References", "v4 – Draft Body"].map((v, i) => (
                <div key={i} style={{ ...styles.versionItem, ...(i === 0 ? styles.versionActive : {}) }}>
                  <div style={styles.versionDot} />
                  <div>
                    <div style={styles.versionName}>{v}</div>
                    <div style={styles.versionTime}>{`${10 + i}:${30 - i * 5 < 10 ? "0" : ""}${30 - i * 5} AM`}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={styles.previewEditor}>
              <div style={styles.editorTitle}>Research Paper</div>
              <div style={styles.editorLine} />
              <div style={styles.editorText}>The proposed system is a smart document editing platform integrated with an advanced version control mechanism...</div>
              <div style={styles.diffAdd}>+ Added: "Future enhancements may include AI-powered edit summarization."</div>
              <div style={styles.diffRemove}>- Removed: "This remains a limitation of the current system."</div>
              <div style={styles.savedBadge}>✓ Saved</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" style={styles.features}>
        <div style={styles.sectionLabel}>WHAT YOU GET</div>
        <h2 style={styles.sectionTitle}>Everything a writer needs</h2>
        <div style={styles.featureGrid}>
          {features.map((f, i) => (
            <div key={i} style={styles.featureCard}>
              <div style={styles.featureIcon}>{f.icon}</div>
              <div style={styles.featureTitle}>{f.title}</div>
              <div style={styles.featureDesc}>{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* About */}
      <section id="about" style={styles.about}>
        <div style={styles.aboutInner}>
          <div style={styles.sectionLabel}>ABOUT THE PROJECT</div>
          <h2 style={styles.sectionTitle}>Built for students, researchers & writers</h2>
          <p style={styles.aboutText}>
            DocVault was built as an academic project to solve a real problem — traditional editors offer no meaningful way to track document history. Using React, Node.js, TipTap, and MongoDB, it brings Git-level version control into a beautiful, approachable document editing experience.
          </p>
          <button style={styles.ctaPrimary} onClick={() => navigate("/signup")}>
            Try DocVault →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={styles.footer}>
        <span style={styles.logoText}>⬡ DocVault</span>
        <span style={styles.footerText}>Smart document version control · Built with React + TipTap + MongoDB</span>
      </footer>
    </div>
  );
}

const styles = {
  wrapper: { fontFamily: "'Segoe UI', system-ui, sans-serif", background: "#0a0a0f", color: "#e8e6ff", minHeight: "100vh" },
  nav: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.2rem 4rem", borderBottom: "1px solid #1e1e2e", position: "sticky", top: 0, background: "#0a0a0f", zIndex: 100 },
  navLogo: { display: "flex", alignItems: "center", gap: 10 },
  logoMark: { fontSize: 22, color: "#7c6ff7" },
  logoText: { fontWeight: 700, fontSize: 18, color: "#e8e6ff", letterSpacing: "-0.5px" },
  navLinks: { display: "flex", alignItems: "center", gap: 24 },
  navLink: { color: "#9d99c9", textDecoration: "none", fontSize: 14 },
  navBtn: { background: "transparent", border: "1px solid #2e2e4e", color: "#e8e6ff", borderRadius: 8, padding: "8px 18px", cursor: "pointer", fontSize: 14 },
  navBtnPrimary: { background: "#7c6ff7", border: "none", color: "#fff", borderRadius: 8, padding: "8px 18px", cursor: "pointer", fontSize: 14, fontWeight: 600 },
  hero: { padding: "6rem 4rem 4rem", maxWidth: 1200, margin: "0 auto" },
  heroBadge: { display: "inline-block", background: "#1a1a2e", border: "1px solid #2e2e4e", borderRadius: 20, padding: "6px 16px", fontSize: 13, color: "#9d99c9", marginBottom: 28 },
  heroTitle: { fontSize: "clamp(2.5rem, 5vw, 4rem)", fontWeight: 800, lineHeight: 1.1, marginBottom: 20, letterSpacing: "-2px", color: "#f0eeff" },
  heroAccent: { color: "#7c6ff7" },
  heroSub: { fontSize: 18, color: "#9d99c9", maxWidth: 580, lineHeight: 1.7, marginBottom: 36 },
  heroCta: { display: "flex", gap: 16, marginBottom: 60 },
  ctaPrimary: { background: "#7c6ff7", color: "#fff", border: "none", borderRadius: 10, padding: "14px 28px", fontSize: 16, fontWeight: 600, cursor: "pointer" },
  ctaSecondary: { background: "transparent", color: "#e8e6ff", border: "1px solid #2e2e4e", borderRadius: 10, padding: "14px 28px", fontSize: 16, cursor: "pointer" },
  heroPreview: { background: "#111120", border: "1px solid #2e2e4e", borderRadius: 14, overflow: "hidden" },
  previewBar: { display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", background: "#0d0d1a", borderBottom: "1px solid #1e1e2e" },
  dot: { width: 12, height: 12, borderRadius: "50%", display: "inline-block" },
  previewTitle: { marginLeft: "auto", marginRight: "auto", fontSize: 13, color: "#5a5a7a" },
  previewBody: { display: "flex", minHeight: 240 },
  previewSidebar: { width: 220, borderRight: "1px solid #1e1e2e", padding: "16px 12px", background: "#0d0d1a" },
  sidebarLabel: { fontSize: 10, color: "#5a5a7a", letterSpacing: 1, marginBottom: 12 },
  versionItem: { display: "flex", gap: 10, padding: "8px 10px", borderRadius: 8, marginBottom: 4, alignItems: "flex-start", cursor: "pointer" },
  versionActive: { background: "#1e1e3a" },
  versionDot: { width: 8, height: 8, borderRadius: "50%", background: "#7c6ff7", marginTop: 5, flexShrink: 0 },
  versionName: { fontSize: 12, color: "#c8c4f0" },
  versionTime: { fontSize: 11, color: "#5a5a7a" },
  previewEditor: { flex: 1, padding: "20px 24px", position: "relative" },
  editorTitle: { fontSize: 20, fontWeight: 700, color: "#f0eeff", marginBottom: 12 },
  editorLine: { height: 1, background: "#1e1e2e", marginBottom: 12 },
  editorText: { fontSize: 13, color: "#7a7a9a", lineHeight: 1.7, marginBottom: 14 },
  diffAdd: { fontSize: 12, background: "#0d1f12", border: "1px solid #1a3a22", borderRadius: 6, padding: "6px 10px", color: "#4caf50", marginBottom: 6 },
  diffRemove: { fontSize: 12, background: "#1f0d0d", border: "1px solid #3a1a1a", borderRadius: 6, padding: "6px 10px", color: "#ef5350" },
  savedBadge: { position: "absolute", bottom: 16, right: 20, fontSize: 12, color: "#4caf50" },
  features: { padding: "6rem 4rem", maxWidth: 1200, margin: "0 auto" },
  sectionLabel: { fontSize: 11, color: "#7c6ff7", letterSpacing: 2, marginBottom: 16 },
  sectionTitle: { fontSize: "clamp(1.8rem, 3vw, 2.5rem)", fontWeight: 700, color: "#f0eeff", marginBottom: 48, letterSpacing: "-1px" },
  featureGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 },
  featureCard: { background: "#111120", border: "1px solid #1e1e2e", borderRadius: 12, padding: "24px" },
  featureIcon: { fontSize: 28, marginBottom: 14 },
  featureTitle: { fontWeight: 600, fontSize: 16, color: "#f0eeff", marginBottom: 8 },
  featureDesc: { fontSize: 14, color: "#7a7a9a", lineHeight: 1.6 },
  about: { background: "#0d0d1a", borderTop: "1px solid #1e1e2e", borderBottom: "1px solid #1e1e2e", padding: "6rem 4rem" },
  aboutInner: { maxWidth: 680, margin: "0 auto" },
  aboutText: { fontSize: 16, color: "#9d99c9", lineHeight: 1.8, marginBottom: 32 },
  footer: { display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "2rem", borderTop: "1px solid #1e1e2e" },
  footerText: { fontSize: 12, color: "#5a5a7a" },
};