import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authAPI } from "../services/api";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password) return setError("Please fill in all fields.");
    if (!/\S+@\S+\.\S+/.test(form.email)) return setError("Enter a valid email address.");

    setLoading(true);
    try {
      const res = await authAPI.login(form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <div style={styles.logoRow}>
          <span style={styles.logoMark}>⬡</span>
          <span style={styles.logoText}>DocVault</span>
        </div>
        <h1 style={styles.title}>Welcome back</h1>
        <p style={styles.subtitle}>Sign in to continue to your documents</p>
        {error && <div style={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              style={styles.input}
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <div style={styles.passWrap}>
              <input
                name="password"
                type={showPass ? "text" : "password"}
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                style={{ ...styles.input, paddingRight: 48 }}
              />
              <button type="button" style={styles.eyeBtn} onClick={() => setShowPass(!showPass)}>
                {showPass ? "🙈" : "👁️"}
              </button>
            </div>
          </div>
          <button type="submit" style={styles.submitBtn} disabled={loading}>
            {loading ? "Signing in..." : "Sign In →"}
          </button>
        </form>

        <p style={styles.switchText}>
          Don't have an account?{" "}
          <Link to="/signup" style={styles.link}>
            Sign up free
          </Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  wrapper: { minHeight: "100vh", background: "#0a0a0f", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', system-ui, sans-serif" },
  card: { background: "#111120", border: "1px solid #1e1e2e", borderRadius: 16, padding: "48px 40px", width: "100%", maxWidth: 420 },
  logoRow: { display: "flex", alignItems: "center", gap: 8, marginBottom: 32 },
  logoMark: { fontSize: 22, color: "#7c6ff7" },
  logoText: { fontWeight: 700, fontSize: 18, color: "#e8e6ff" },
  title: { fontSize: 26, fontWeight: 700, color: "#f0eeff", marginBottom: 8, letterSpacing: "-0.5px" },
  subtitle: { fontSize: 14, color: "#7a7a9a", marginBottom: 28 },
  errorBox: { background: "#1f0d0d", border: "1px solid #3a1a1a", borderRadius: 8, padding: "10px 14px", color: "#ef5350", fontSize: 13, marginBottom: 20 },
  form: { display: "flex", flexDirection: "column", gap: 20 },
  field: { display: "flex", flexDirection: "column", gap: 8 },
  label: { fontSize: 13, color: "#9d99c9", fontWeight: 500 },
  input: { background: "#0d0d1a", border: "1px solid #2e2e4e", borderRadius: 10, padding: "12px 14px", color: "#e8e6ff", fontSize: 15, outline: "none", width: "100%", boxSizing: "border-box" },
  passWrap: { position: "relative" },
  eyeBtn: { position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", cursor: "pointer", fontSize: 16 },
  submitBtn: { background: "#7c6ff7", color: "#fff", border: "none", borderRadius: 10, padding: "14px", fontSize: 16, fontWeight: 600, cursor: "pointer", marginTop: 4 },
  switchText: { textAlign: "center", marginTop: 24, fontSize: 14, color: "#7a7a9a" },
  link: { color: "#7c6ff7", textDecoration: "none", fontWeight: 600 },
};