// src/hooks/useOnlineStatus.js
// ─────────────────────────────────────────────────────────────
// Returns { isOnline, wasOffline }
// wasOffline = true for 4 seconds after coming back online
// (lets you show a "syncing…" toast once)
// ─────────────────────────────────────────────────────────────
import { useState, useEffect, useRef } from "react";

export function useOnlineStatus() {
  const [isOnline, setIsOnline]   = useState(navigator.onLine);
  const [wasOffline, setWasOffline] = useState(false);
  const clearTimer = useRef(null);

  useEffect(() => {
    const goOnline = () => {
      setIsOnline(true);
      setWasOffline(true);
      clearTimeout(clearTimer.current);
      clearTimer.current = setTimeout(() => setWasOffline(false), 4000);
    };
    const goOffline = () => {
      setIsOnline(false);
      setWasOffline(false);
    };

    window.addEventListener("online",  goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online",  goOnline);
      window.removeEventListener("offline", goOffline);
      clearTimeout(clearTimer.current);
    };
  }, []);

  return { isOnline, wasOffline };
}