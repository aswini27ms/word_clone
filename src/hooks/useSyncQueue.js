// src/hooks/useSyncQueue.js
// ─────────────────────────────────────────────────────────────
// When the device comes back online, this hook reads the
// IndexedDB sync queue and replays each pending operation
// against the real API. Runs once on mount + on every
// "online" event.
// ─────────────────────────────────────────────────────────────
import { useEffect, useCallback, useRef } from "react";
import { getPendingQueue, dequeueSync } from "./useOfflineDB";
import { docsAPI } from "../services/api";

export function useSyncQueue({ isOnline, onSyncStart, onSyncDone, onSyncError }) {
  const isSyncing = useRef(false);

  const flush = useCallback(async () => {
    if (!isOnline || isSyncing.current) return;

    const queue = await getPendingQueue();
    if (queue.length === 0) return;

    isSyncing.current = true;
    onSyncStart?.(queue.length);

    let failed = 0;
    for (const op of queue) {
      try {
        if (op.type === "update") {
          await docsAPI.update(op.docId, op.payload);
        } else if (op.type === "create") {
          await docsAPI.create(op.payload);
        } else if (op.type === "delete") {
          await docsAPI.delete(op.docId);
        }
        await dequeueSync(op.id);
      } catch {
        failed++;
        // Leave failed ops in queue; retry on next sync
      }
    }

    isSyncing.current = false;
    onSyncDone?.({ total: queue.length, failed });
    if (failed > 0) onSyncError?.(failed);
  }, [isOnline, onSyncStart, onSyncDone, onSyncError]);

  // Run flush when component mounts (handles page refresh after offline session)
  useEffect(() => { flush(); }, [flush]);

  // Also flush whenever we come back online
  useEffect(() => {
    if (isOnline) flush();
  }, [isOnline, flush]);

  return { flush };
}