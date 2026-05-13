import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../services/api";

export default function Settings() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

  const [profile, setProfile] = useState({ name: storedUser.name || "", email: storedUser.email || "" });
  const [passwords, setPasswords] = useState({ current: "", newPass: "", confirm: "" });
  const [showPasses, setShowPasses] = useState({ current: false, newPass: false, confirm: false });
  const [profileMsg, setProfileMsg] = useState("");
  const [passMsg, setPassMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");
  const [passErr, setPassErr] = useState("");
  const [activeSection, setActiveSection] = useState("profile");

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileErr("");
    setProfileMsg("");
    if (!profile.name || !profile.email) return setProfileErr("Name and email are required.");

    try {
      const res = await authAPI.updateProfile(profile);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setProfileMsg("Profile updated successfully.");
    } catch (err) {
      setProfileErr(err.response?.data?.message || "Failed to update profile.");
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPassErr("");
    setPassMsg("");
    if (!passwords.current || !passwords.newPass || !passwords.confirm) return setPassErr("All fields are required.");
    if (passwords.newPass.length < 6) return setPassErr("New password must be at least 6 characters.");
    if (passwords.newPass !== passwords.confirm) return setPassErr("Passwords do not match.");

    try {
      await authAPI.changePassword({
        currentPassword: passwords.current,
        newPassword: passwords.newPass,
      });
      setPassMsg("Password changed successfully.");
      setPasswords({ current: "", newPass: "", confirm: "" });
    } catch (err) {
      setPassErr(err.response?.data?.message || "Failed to change password.");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const sections = [
    { id: "profile", label: "Profile", icon: "👤" },
    { id: "password", label: "Password", icon: "🔒" },
    { id: "account", label: "Account", icon: "⚙️" },
  ];

  const toggleEye = (field) => setShowPasses((p) => ({ ...p, [field]: !p[field] }));

  return (
    <div style={styles.wrapper}>
      {/* Navbar */}
      <nav style={styles.nav}>
        <div style={styles.navLeft}>
          <button style={styles.backBtn} onClick={() => navigate("/dashboard")}>
            ← Back
          </button>
          <span style={styles.logoMark}>⬡</span>
          <span style={styles.logoText}>DocVault</span>
        </div>
      </nav>

      <div style={styles.layout}>
        {/* Sidebar */}
        <div style={styles.settingsSidebar}>
          <div style={styles.sidebarTitle}>Settings</div>
          {sections.map((s) => (
            <button
              key={s.id}
              style={{ ...styles.sideLink, ...(activeSection === s.id ? styles.sideLinkActive : {}) }}
              onClick={() => setActiveSection(s.id)}
            >
              <span>{s.icon}</span> {s.label}
            </button>
          ))}
          <div style={styles.sideDivider} />
          <button style={styles.logoutLink} onClick={logout}>
            🚪 Logout
          </button>
        </div>

        {/* Content */}
        <div style={styles.mainContent}>
          {activeSection === "profile" && (
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>Profile Information</h2>
              <p style={styles.sectionDesc}>Update your name and email address.</p>
              {profileMsg && <div style={styles.successBox}>{profileMsg}</div>}
              {profileErr && <div style={styles.errorBox}>{profileErr}</div>}
              <form onSubmit={saveProfile} style={styles.form}>
                <div style={styles.field}>
                  <label style={styles.label}>Full Name</label>
                  <input
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    style={styles.input}
                    placeholder="Jane Doe"
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Email Address</label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    style={styles.input}
                    placeholder="you@example.com"
                  />
                </div>
                <button type="submit" style={styles.saveBtn}>
                  Save Changes
                </button>
              </form>
            </div>
          )}

          {activeSection === "password" && (
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>Change Password</h2>
              <p style={styles.sectionDesc}>Choose a strong password for your account.</p>
              {passMsg && <div style={styles.successBox}>{passMsg}</div>}
              {passErr && <div style={styles.errorBox}>{passErr}</div>}
              <form onSubmit={changePassword} style={styles.form}>
                {[
                  { key: "current", label: "Current Password" },
                  { key: "newPass", label: "New Password" },
                  { key: "confirm", label: "Confirm New Password" },
                ].map(({ key, label }) => (
                  <div key={key} style={styles.field}>
                    <label style={styles.label}>{label}</label>
                    <div style={styles.passWrap}>
                      <input
                        type={showPasses[key] ? "text" : "password"}
                        value={passwords[key]}
                        onChange={(e) => setPasswords({ ...passwords, [key]: e.target.value })}
                        style={{ ...styles.input, paddingRight: 48 }}
                        placeholder="••••••••"
                      />
                      <button type="button" style={styles.eyeBtn} onClick={() => toggleEye(key)}>
                        {showPasses[key] ? "🙈" : "👁️"}
                      </button>
                    </div>
                  </div>
                ))}
                <button type="submit" style={styles.saveBtn}>
                  Update Password
                </button>
              </form>
            </div>
          )}

          {activeSection === "account" && (
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>Account</h2>
              <p style={styles.sectionDesc}>Manage your account settings.</p>
              <div style={styles.infoCard}>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Name</span>
                  <span style={styles.infoVal}>{storedUser.name}</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Email</span>
                  <span style={styles.infoVal}>{storedUser.email}</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Plan</span>
                  <span style={styles.infoVal}>Free</span>
                </div>
              </div>
              <div style={styles.dangerZone}>
                <h3 style={styles.dangerTitle}>Danger Zone</h3>
                <p style={styles.sectionDesc}>
                  Once you delete your account, all of your documents and version history will be permanently removed.
                </p>
                <button style={styles.deleteAccountBtn}>Delete Account</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: { minHeight: "100vh", background: "#0a0a0f", color: "#e8e6ff", fontFamily: "'Segoe UI', system-ui, sans-serif" },
  nav: { display: "flex", alignItems: "center", padding: "1rem 2rem", borderBottom: "1px solid #1e1e2e", background: "#0d0d1a" },
  navLeft: { display: "flex", alignItems: "center", gap: 12 },
  backBtn: { background: "transparent", border: "1px solid #2e2e4e", color: "#9d99c9", borderRadius: 8, padding: "6px 14px", cursor: "pointer", fontSize: 13 },
  logoMark: { fontSize: 20, color: "#7c6ff7" },
  logoText: { fontWeight: 700, fontSize: 17, color: "#e8e6ff" },
  layout: { display: "flex", maxWidth: 1000, margin: "0 auto", padding: "3rem 2rem", gap: 40 },
  settingsSidebar: { width: 200, flexShrink: 0 },
  sidebarTitle: { fontSize: 11, color: "#5a5a7a", letterSpacing: 1, marginBottom: 16 },
  sideLink: { display: "flex", alignItems: "center", gap: 10, width: "100%", background: "transparent", border: "none", color: "#9d99c9", padding: "10px 14px", borderRadius: 8, cursor: "pointer", fontSize: 14, textAlign: "left", marginBottom: 4 },
  sideLinkActive: { background: "#1e1e3a", color: "#7c6ff7" },
  sideDivider: { height: 1, background: "#1e1e2e", margin: "16px 0" },
  logoutLink: { display: "flex", alignItems: "center", gap: 10, width: "100%", background: "transparent", border: "none", color: "#ef5350", padding: "10px 14px", borderRadius: 8, cursor: "pointer", fontSize: 14, textAlign: "left" },
  mainContent: { flex: 1 },
  section: {},
  sectionTitle: { fontSize: 22, fontWeight: 700, color: "#f0eeff", marginBottom: 8, letterSpacing: "-0.5px" },
  sectionDesc: { fontSize: 14, color: "#7a7a9a", marginBottom: 24, lineHeight: 1.6 },
  successBox: { background: "#0d1f12", border: "1px solid #1a3a22", borderRadius: 8, padding: "10px 14px", color: "#4caf50", fontSize: 13, marginBottom: 20 },
  errorBox: { background: "#1f0d0d", border: "1px solid #3a1a1a", borderRadius: 8, padding: "10px 14px", color: "#ef5350", fontSize: 13, marginBottom: 20 },
  form: { display: "flex", flexDirection: "column", gap: 20 },
  field: { display: "flex", flexDirection: "column", gap: 8 },
  label: { fontSize: 13, color: "#9d99c9", fontWeight: 500 },
  input: { background: "#0d0d1a", border: "1px solid #2e2e4e", borderRadius: 10, padding: "12px 14px", color: "#e8e6ff", fontSize: 15, outline: "none", boxSizing: "border-box" },
  passWrap: { position: "relative" },
  eyeBtn: { position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", cursor: "pointer", fontSize: 16 },
  saveBtn: { background: "#7c6ff7", color: "#fff", border: "none", borderRadius: 10, padding: "12px 24px", fontSize: 15, fontWeight: 600, cursor: "pointer", alignSelf: "flex-start" },
  infoCard: { background: "#111120", border: "1px solid #1e1e2e", borderRadius: 12, padding: "20px", marginBottom: 32 },
  infoRow: { display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #1e1e2e" },
  infoLabel: { fontSize: 13, color: "#7a7a9a" },
  infoVal: { fontSize: 13, color: "#e8e6ff", fontWeight: 500 },
  dangerZone: { background: "#1a0d0d", border: "1px solid #3a1a1a", borderRadius: 12, padding: "24px" },
  dangerTitle: { fontSize: 16, fontWeight: 600, color: "#ef5350", marginBottom: 8 },
  deleteAccountBtn: { background: "#ef5350", border: "none", color: "#fff", borderRadius: 8, padding: "10px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer" },
};