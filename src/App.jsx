// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useRegisterSW } from "virtual:pwa-register/react";  // from vite-plugin-pwa
import { AuthProvider }   from "./context/AuthContext";
import OfflineBanner       from "./components/OfflineBanner";

import Home      from "./pages/Home";
import Login     from "./pages/Login";
import Signup    from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Editor    from "./pages/Editor";
import Settings  from "./pages/Settings";

// ── Protected route ──────────────────────────────────────────
function PrivateRoute({ children }) {
  return localStorage.getItem("token")
    ? children
    : <Navigate to="/login" replace />;
}

// ── SW update notifier ───────────────────────────────────────
function PWAUpdater() {
  useRegisterSW({
    onNeedRefresh(updateSW) {
      // Fire a custom DOM event — OfflineBanner listens to it
      document.dispatchEvent(new CustomEvent("pwa-update", { detail: { updateSW } }));
    },
    onOfflineReady() {
      // App is fully cached and ready for offline use
      console.log("DocVault is ready for offline use ✓");
    },
  });
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>

        {/* PWA service-worker updater (renders nothing) */}
        <PWAUpdater />

        {/* Offline sticky banner + sync queue flusher */}
        <OfflineBanner />

        {/* Toast container */}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#111120",
              color: "#e8e6ff",
              border: "1px solid #2e2e4e",
              borderRadius: "10px",
              fontSize: "14px",
              fontFamily: "'DM Sans', sans-serif",
            },
            success: { iconTheme: { primary: "#4ade80", secondary: "#111120" } },
            error:   { iconTheme: { primary: "#f87171", secondary: "#111120" } },
          }}
        />

        <Routes>
          {/* Public */}
          <Route path="/"        element={<Home />} />
          <Route path="/login"   element={<Login />} />
          <Route path="/signup"  element={<Signup />} />

          {/* Protected */}
          <Route path="/dashboard"    element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/editor/:id"   element={<PrivateRoute><Editor /></PrivateRoute>} />
          <Route path="/settings"     element={<PrivateRoute><Settings /></PrivateRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

      </BrowserRouter>
    </AuthProvider>
  );
}