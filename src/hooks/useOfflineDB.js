// src/hooks/useOfflineDB.js
// ─────────────────────────────────────────────────────────────
// Thin IndexedDB wrapper for DocVault offline storage.
// Stores: documents, versions, pending sync queue.
// ─────────────────────────────────────────────────────────────

const DB_NAME    = "docvault_offline";
const DB_VERSION = 1;

// Store names
export const STORE_DOCS     = "documents";
export const STORE_VERSIONS = "versions";
export const STORE_QUEUE    = "sync_queue";   // pending writes to server

/* ── Open / init DB ──────────────────────────────────────── */
let _db = null;

function openDB() {
  if (_db) return Promise.resolve(_db);

  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (e) => {
      const db = e.target.result;

      // Documents store  —  key: _id
      if (!db.objectStoreNames.contains(STORE_DOCS)) {
        const docs = db.createObjectStore(STORE_DOCS, { keyPath: "_id" });
        docs.createIndex("updatedAt", "updatedAt");
      }

      // Versions store  —  key: composite "docId::versionNumber"
      if (!db.objectStoreNames.contains(STORE_VERSIONS)) {
        const vers = db.createObjectStore(STORE_VERSIONS, { keyPath: "compositeKey" });
        vers.createIndex("docId", "docId");
      }

      // Sync queue  —  auto-increment key
      if (!db.objectStoreNames.contains(STORE_QUEUE)) {
        db.createObjectStore(STORE_QUEUE, { keyPath: "id", autoIncrement: true });
      }
    };

    req.onsuccess  = (e) => { _db = e.target.result; resolve(_db); };
    req.onerror    = (e) => reject(e.target.error);
  });
}

/* ── Generic helpers ─────────────────────────────────────── */
function tx(storeName, mode = "readonly") {
  return openDB().then(db => {
    const t = db.transaction(storeName, mode);
    return t.objectStore(storeName);
  });
}

function promisify(req) {
  return new Promise((res, rej) => {
    req.onsuccess = e => res(e.target.result);
    req.onerror   = e => rej(e.target.error);
  });
}

/* ═══════════════════════════════════════════════════════════
   DOCUMENTS
═══════════════════════════════════════════════════════════ */

/** Save (upsert) a document locally */
export async function saveDocOffline(doc) {
  const store = await tx(STORE_DOCS, "readwrite");
  return promisify(store.put({ ...doc, _offlineUpdatedAt: Date.now() }));
}

/** Get a single document by id */
export async function getDocOffline(id) {
  const store = await tx(STORE_DOCS);
  return promisify(store.get(id));
}

/** Get all documents */
export async function getAllDocsOffline() {
  const store = await tx(STORE_DOCS);
  return promisify(store.getAll());
}

/** Delete a document */
export async function deleteDocOffline(id) {
  const store = await tx(STORE_DOCS, "readwrite");
  return promisify(store.delete(id));
}

/* ═══════════════════════════════════════════════════════════
   VERSIONS
═══════════════════════════════════════════════════════════ */

/** Save versions for a doc (replaces all versions for that doc) */
export async function saveVersionsOffline(docId, versions) {
  const store = await tx(STORE_VERSIONS, "readwrite");
  // Delete existing versions for this doc first
  const index = store.index("docId");
  const existing = await promisify(index.getAll(docId));
  for (const v of existing) {
    store.delete(v.compositeKey);
  }
  // Insert new ones
  for (const v of versions) {
    store.put({ ...v, docId, compositeKey: `${docId}::${v.versionNumber}` });
  }
}

/** Get all versions for a doc */
export async function getVersionsOffline(docId) {
  const store = await tx(STORE_VERSIONS);
  const index = store.index("docId");
  const results = await promisify(index.getAll(docId));
  // Sort newest first (same as server)
  return results.sort((a, b) => b.versionNumber - a.versionNumber);
}

/* ═══════════════════════════════════════════════════════════
   SYNC QUEUE  — pending writes when offline
═══════════════════════════════════════════════════════════ */

/**
 * Queue an operation to be synced when back online.
 * @param {object} op  { type: 'update'|'create'|'delete', docId, payload }
 */
export async function enqueueSync(op) {
  const store = await tx(STORE_QUEUE, "readwrite");
  return promisify(store.add({ ...op, enqueuedAt: Date.now() }));
}

/** Get all pending sync operations */
export async function getPendingQueue() {
  const store = await tx(STORE_QUEUE);
  return promisify(store.getAll());
}

/** Remove a completed sync operation by id */
export async function dequeueSync(id) {
  const store = await tx(STORE_QUEUE, "readwrite");
  return promisify(store.delete(id));
}

/** Clear the entire sync queue (e.g. after full sync) */
export async function clearQueue() {
  const store = await tx(STORE_QUEUE, "readwrite");
  return promisify(store.clear());
}