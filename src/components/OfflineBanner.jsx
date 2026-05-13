// src/components/OfflineBanner.jsx
// ─────────────────────────────────────────────────────────────
// Shows a sticky top banner when offline.
// Shows a "Syncing…" / "All synced!" toast when coming back online.
// Also handles the PWA "update available" prompt.
// ─────────────────────────────────────────────────────────────
import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import { useSyncQueue }    from "../hooks/useSyncQueue";

export default function OfflineBanner() {
  const { isOnline, wasOffline } = useOnlineStatus();
  const toastId = useRef(null);

  /* ── Offline toast ─────────────────────────────────────── */
  useEffect(() => {
    if (!isOnline) {
      toastId.current = toast(
        () => (
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontSize:18 }}>📡</span>
            <div>
              <div style={{ fontWeight:600, fontSize:13, marginBottom:2 }}>You're offline</div>
              <div style={{ fontSize:12, color:"var(--text-3)" }}>Changes save locally — synced when reconnected.</div>
            </div>
          </div>
        ),
        {
          id: "offline-toast",
          duration: Infinity,
          style: {
            background:"#1a1020",
            border:"1px solid #3a1a50",
            color:"var(--text)",
            borderRadius:12,
            padding:"12px 16px",
          },
        }
      );
    } else {
      toast.dismiss("offline-toast");
    }
  }, [isOnline]);

  /* ── Sync queue ────────────────────────────────────────── */
  useSyncQueue({
    isOnline,
    onSyncStart: (count) => {
      toast.loading(`Syncing ${count} change${count>1?"s":""}…`, {
        id: "sync-toast",
        style: { background:"var(--bg-3)", border:"1px solid var(--border-2)", color:"var(--text)", borderRadius:12 },
      });
    },
    onSyncDone: ({ total, failed }) => {
      if (failed === 0) {
        toast.success(`All ${total} change${total>1?"s":""} synced!`, {
          id: "sync-toast",
          duration: 3000,
        });
      }
    },
    onSyncError: (failed) => {
      toast.error(`${failed} change${failed>1?"s":""} couldn't sync. Will retry.`, {
        id: "sync-toast",
        duration: 5000,
      });
    },
  });

  /* ── PWA update prompt ─────────────────────────────────── */
  useEffect(() => {
    // vite-plugin-pwa exposes this event
    const handler = (e) => {
      const { updateSW } = e.detail;
      toast(
        (t) => (
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <span style={{ fontSize:20 }}>🔄</span>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:600, fontSize:13 }}>Update available</div>
              <div style={{ fontSize:12, color:"var(--text-3)", marginTop:2 }}>A new version of DocVault is ready.</div>
            </div>
            <button
              onClick={() => { updateSW(true); toast.dismiss(t.id); }}
              style={{ background:"var(--accent)", border:"none", color:"#fff", borderRadius:8, padding:"7px 14px", fontSize:13, fontWeight:600, cursor:"pointer" }}
            >Update</button>
          </div>
        ),
        {
          id: "pwa-update",
          duration: Infinity,
          style: { background:"var(--bg-3)", border:"1px solid var(--border-2)", color:"var(--text)", borderRadius:12, padding:"12px 16px" },
        }
      );
    };
    document.addEventListener("pwa-update", handler);
    return () => document.removeEventListener("pwa-update", handler);
  }, []);

  /* ── Sticky banner (rendered in DOM, not just toast) ───── */
  if (isOnline) return null;

  return (
    <div style={{
      position: "fixed",
      top: 56,           // below the nav
      left: 0, right: 0,
      zIndex: 999,
      background: "#1a1020",
      borderBottom: "1px solid #3a1a50",
      padding: "8px 20px",
      display: "flex",
      alignItems: "center",
      gap: 10,
      fontSize: 13,
      color: "#c8a0e8",
      animation: "fadeIn 0.25s ease",
    }}>
      <span style={{ fontSize:16 }}>📡</span>
      <span>
        <strong>Offline mode</strong> — typing saves locally.
        Changes will sync automatically when you're back online.
      </span>
      <span style={{ marginLeft:"auto", fontSize:11, color:"var(--text-3)" }}>
        ● Local
      </span>
    </div>
  );
}