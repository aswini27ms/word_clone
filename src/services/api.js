// src/services/api.js
// ─────────────────────────────────────────────────────────────
// Offline-first API layer for DocVault.
//
// Online  → calls real backend (or mock), then mirrors result
//           into IndexedDB for future offline access.
// Offline → reads from IndexedDB; queues writes for later sync.
//
// The sync queue is flushed by useSyncQueue.js when back online.
// ─────────────────────────────────────────────────────────────
import axios from "axios";
import {
  saveDocOffline, getDocOffline, getAllDocsOffline, deleteDocOffline,
  saveVersionsOffline, getVersionsOffline,
  enqueueSync,
} from "../hooks/useOfflineDB";

// ── Helpers ──────────────────────────────────────────────────
const isOnline = () => navigator.onLine;
const delay    = (ms = 380) => new Promise(r => setTimeout(r, ms));

// ── Mock state (used when VITE_API_URL is not set) ──────────
const USE_MOCKS = !import.meta.env.VITE_API_URL;

/* ═══════════════════════════════════════════════════════════
   AUTH API
   Auth is always online-only (login / register require server).
   We just expose it cleanly here.
═══════════════════════════════════════════════════════════ */
let _authAPI;
let _realDocsAPI; // the raw network-only docs API

if (USE_MOCKS) {
  // ── Mock auth ─────────────────────────────────────────────
  let mockUser  = { _id: "u1", name: "Test User", email: "user@example.com" };
  const mockTok = "mock-jwt-token-xyz123";

  _authAPI = {
    login:         async (d) => { await delay(); mockUser = { ...mockUser, email: d.email }; return { data: { token: mockTok, user: mockUser } }; },
    register:      async (d) => { await delay(); mockUser = { _id: Date.now().toString(), name: d.name, email: d.email }; return { data: { token: mockTok, user: mockUser } }; },
    updateProfile: async (d) => { await delay(); mockUser = { ...mockUser, ...d }; return { data: { user: mockUser } }; },
    changePassword:async ()  => { await delay(); return { data: { message: "Password changed" } }; },
  };

  // ── Mock docs (in-memory, then mirrored to IDB) ───────────
  let mockDocs = [
    { _id: "doc1", title: "Welcome Document",  content: "<p>This is your first document.</p><p>Edit it and save to create version history.</p>", updatedAt: new Date(Date.now()-86400000).toISOString(), versionCount: 2 },
    { _id: "doc2", title: "Getting Started",   content: "<p>DocVault helps you track every change.</p><p>Click Save to snapshot a version.</p>",  updatedAt: new Date(Date.now()-3600000).toISOString(),  versionCount: 3 },
  ];
  let mockVersions = {
    doc1: [
      { versionNumber:1, timestamp:new Date(Date.now()-86400000).toISOString(), summary:"Initial version",      content:"<p>This is your first document.</p>",                                                                              title:"Welcome Document" },
      { versionNumber:2, timestamp:new Date(Date.now()-43200000).toISOString(), summary:"Added intro paragraph", content:"<p>This is your first document.</p><p>Edit it and save to create version history.</p>",                            title:"Welcome Document" },
    ],
    doc2: [
      { versionNumber:1, timestamp:new Date(Date.now()-7200000).toISOString(),  summary:"Initial version",      content:"<p>DocVault helps you track every change.</p>",                                                                     title:"Getting Started" },
      { versionNumber:2, timestamp:new Date(Date.now()-3600000).toISOString(),  summary:"Added save tip",        content:"<p>DocVault helps you track every change.</p><p>Click Save to snapshot a version.</p>",                            title:"Getting Started" },
      { versionNumber:3, timestamp:new Date(Date.now()-1800000).toISOString(),  summary:"Minor edits",           content:"<p>DocVault helps you track every change.</p><p>Click Save to snapshot a version.</p><p>History is preserved.</p>", title:"Getting Started" },
    ],
  };

  _realDocsAPI = {
    getAll:    async () => { await delay(); return { data: mockDocs }; },
    getOne:    async (id) => { await delay(); const d = mockDocs.find(d=>d._id===id)||mockDocs[0]; return { data: d }; },
    create:    async (data) => {
      await delay();
      const nd = { _id:"doc_"+Date.now(), title:data.title||"Untitled", content:data.content||"", updatedAt:new Date().toISOString(), versionCount:1 };
      mockDocs.unshift(nd);
      mockVersions[nd._id] = [{ versionNumber:1, timestamp:new Date().toISOString(), summary:"Initial version", content:nd.content, title:nd.title }];
      return { data: nd };
    },
    update:    async (id, data) => {
      await delay();
      const doc = mockDocs.find(d=>d._id===id);
      if (!doc) throw { response:{ data:{ message:"Not found" } } };
      if (!mockVersions[id]) mockVersions[id]=[];
      const next = (mockVersions[id].at(-1)?.versionNumber||0)+1;
      mockVersions[id].push({ versionNumber:next, timestamp:new Date().toISOString(), summary:data.summary||`Version ${next}`, content:data.content??doc.content, title:data.title??doc.title });
      Object.assign(doc, { title:data.title??doc.title, content:data.content??doc.content, updatedAt:new Date().toISOString(), versionCount:mockVersions[id].length });
      return { data: doc };
    },
    delete:    async (id) => { await delay(); mockDocs=mockDocs.filter(d=>d._id!==id); delete mockVersions[id]; return { data:{ message:"Deleted" } }; },
    getVersions: async (id) => { await delay(); return { data: [...(mockVersions[id]||[])].reverse() }; },
    getVersion:  async (docId,vNum) => { await delay(); const v=(mockVersions[docId]||[]).find(v=>v.versionNumber===vNum); if(!v) throw {response:{data:{message:"Not found"}}}; return {data:v}; },
    restore:   async (docId, vNum) => {
      await delay();
      const vers = mockVersions[docId]||[];
      const target = vers.find(v=>v.versionNumber===vNum);
      if (!target) throw { response:{ data:{ message:"Not found" } } };
      const doc = mockDocs.find(d=>d._id===docId);
      const next = (vers.at(-1)?.versionNumber||0)+1;
      mockVersions[docId].push({ versionNumber:next, timestamp:new Date().toISOString(), summary:`Auto-saved before restore to v${vNum}`, content:doc.content, title:doc.title });
      doc.content=target.content; doc.title=target.title; doc.updatedAt=new Date().toISOString(); doc.versionCount=mockVersions[docId].length;
      return { data:{ restoredContent:target.content, restoredTitle:target.title, doc } };
    },
    compare:   async (docId, v1n, v2n) => {
      await delay();
      const vers=mockVersions[docId]||[];
      const v1=vers.find(v=>v.versionNumber===v1n), v2=vers.find(v=>v.versionNumber===v2n);
      if(!v1||!v2) throw {response:{data:{message:"Not found"}}};
      const lines1=(v1.content||"").split("\n"), lines2=(v2.content||"").split("\n");
      const diffs=[];
      for(let i=0;i<Math.max(lines1.length,lines2.length);i++){
        if(lines1[i]===undefined) diffs.push({type:"added",text:lines2[i],line:i+1});
        else if(lines2[i]===undefined) diffs.push({type:"removed",text:lines1[i],line:i+1});
        else if(lines1[i]!==lines2[i]){diffs.push({type:"removed",text:lines1[i],line:i+1});diffs.push({type:"added",text:lines2[i],line:i+1});}
      }
      return { data:{ v1:{number:v1n,timestamp:v1.timestamp,summary:v1.summary}, v2:{number:v2n,timestamp:v2.timestamp,summary:v2.summary}, differences:diffs, identical:diffs.length===0 } };
    },
  };

} else {
  // ── Real Axios API ────────────────────────────────────────
  const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || "/api" });
  API.interceptors.request.use(cfg => {
    const tok = localStorage.getItem("token");
    if (tok) cfg.headers.Authorization = `Bearer ${tok}`;
    return cfg;
  });

  _authAPI = {
    login:         (d) => API.post("/auth/login", d),
    register:      (d) => API.post("/auth/register", d),
    updateProfile: (d) => API.put("/auth/profile", d),
    changePassword:(d) => API.put("/auth/password", d),
  };

  _realDocsAPI = {
    getAll:      ()          => API.get("/documents"),
    getOne:      (id)        => API.get(`/documents/${id}`),
    create:      (data)      => API.post("/documents", data),
    update:      (id, data)  => API.put(`/documents/${id}`, data),
    delete:      (id)        => API.delete(`/documents/${id}`),
    getVersions: (id)        => API.get(`/documents/${id}/versions`),
    getVersion:  (id, vNum)  => API.get(`/documents/${id}/versions/${vNum}`),
    restore:     (id, vNum)  => API.post(`/documents/${id}/restore/${vNum}`),
    compare:     (id, v1,v2) => API.get(`/documents/${id}/compare?v1=${v1}&v2=${v2}`),
  };
}

/* ═══════════════════════════════════════════════════════════
   OFFLINE-AWARE DOCS API
   This wraps _realDocsAPI with IndexedDB fallback.
═══════════════════════════════════════════════════════════ */
export const docsAPI = {

  /* getAll — try network, mirror to IDB; fall back to IDB */
  getAll: async () => {
    if (isOnline()) {
      try {
        const res = await _realDocsAPI.getAll();
        // Mirror each doc to IDB
        for (const doc of res.data) saveDocOffline(doc).catch(()=>{});
        return res;
      } catch { /* fall through to offline */ }
    }
    // Offline: read from IndexedDB
    const docs = await getAllDocsOffline();
    docs.sort((a,b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    return { data: docs };
  },

  /* getOne */
  getOne: async (id) => {
    if (isOnline()) {
      try {
        const res = await _realDocsAPI.getOne(id);
        saveDocOffline(res.data).catch(()=>{});
        return res;
      } catch { /* fall through */ }
    }
    const doc = await getDocOffline(id);
    if (!doc) throw { response:{ data:{ message:"Document not available offline." } } };
    return { data: doc };
  },

  /* create */
  create: async (data) => {
    if (isOnline()) {
      const res = await _realDocsAPI.create(data);
      saveDocOffline(res.data).catch(()=>{});
      return res;
    }
    // Offline: create a local doc with a temp id
    const tempDoc = { _id:"offline_"+Date.now(), ...data, updatedAt:new Date().toISOString(), versionCount:0, _isOffline:true };
    await saveDocOffline(tempDoc);
    await enqueueSync({ type:"create", docId:tempDoc._id, payload:data });
    return { data: tempDoc };
  },

  /* update — the most important one for the editor */
  update: async (id, data) => {
    // Always save locally first (instant feedback)
    const existing = await getDocOffline(id).catch(()=>null);
    if (existing) {
      await saveDocOffline({ ...existing, ...data, updatedAt:new Date().toISOString() });
    }

    if (isOnline()) {
      try {
        const res = await _realDocsAPI.update(id, data);
        saveDocOffline(res.data).catch(()=>{});
        return res;
      } catch {
        // Server error but we're online — still queue it
        await enqueueSync({ type:"update", docId:id, payload:data });
        throw new Error("Server error. Changes saved locally.");
      }
    }

    // Offline: queue it
    await enqueueSync({ type:"update", docId:id, payload:data });
    // Return a fake response so the editor doesn't crash
    const fakeDoc = existing
      ? { ...existing, ...data, updatedAt:new Date().toISOString() }
      : { _id:id, ...data, updatedAt:new Date().toISOString() };
    return { data: fakeDoc };
  },

  /* delete */
  delete: async (id) => {
    await deleteDocOffline(id).catch(()=>{});
    if (isOnline()) {
      try { return await _realDocsAPI.delete(id); } catch { /* queue */ }
    }
    await enqueueSync({ type:"delete", docId:id, payload:{} });
    return { data:{ message:"Deleted locally." } };
  },

  /* getVersions — cache in IDB */
  getVersions: async (id) => {
    if (isOnline()) {
      try {
        const res = await _realDocsAPI.getVersions(id);
        const arr = Array.isArray(res.data) ? res.data : (res.data?.versions||[]);
        saveVersionsOffline(id, arr).catch(()=>{});
        return res;
      } catch { /* fall through */ }
    }
    const versions = await getVersionsOffline(id);
    return { data: versions };
  },

  /* getVersion — read from IDB cache */
  getVersion: async (docId, vNum) => {
    if (isOnline()) {
      try { return await _realDocsAPI.getVersion(docId, vNum); } catch { /* fall through */ }
    }
    const versions = await getVersionsOffline(docId);
    const v = versions.find(v=>v.versionNumber===vNum);
    if (!v) throw { response:{ data:{ message:"Version not available offline." } } };
    return { data: v };
  },

  /* restore — online only (needs server to create the restore version) */
  restore: async (docId, vNum) => {
    if (!isOnline()) throw { response:{ data:{ message:"Restore requires an internet connection." } } };
    const res = await _realDocsAPI.restore(docId, vNum);
    if (res.data?.doc) saveDocOffline(res.data.doc).catch(()=>{});
    return res;
  },

  /* compare — online only */
  compare: async (docId, v1, v2) => {
    if (!isOnline()) throw { response:{ data:{ message:"Diff comparison requires an internet connection." } } };
    return _realDocsAPI.compare(docId, v1, v2);
  },
};

export const authAPI = _authAPI;
export default {};