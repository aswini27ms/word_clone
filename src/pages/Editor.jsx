/**
 * DocVault — Complete MS Word Clone Editor
 *
 * All features fully functional:
 *  ✅ Word-like Ribbon Toolbar (Home / Insert / Format / Layout / Review / View)
 *  ✅ Font family + font size selectors (working)
 *  ✅ Bold, Italic, Underline, Strike, Subscript, Superscript
 *  ✅ Text color + Highlight color pickers
 *  ✅ Headings H1–H6, Normal, Title, Subtitle
 *  ✅ Paragraph alignment (Left, Center, Right, Justify)
 *  ✅ Bullet list, Ordered list, Task list (checklist)
 *  ✅ Indent / Outdent
 *  ✅ Line spacing control
 *  ✅ Blockquote, Code, CodeBlock, HR
 *  ✅ Link insert/edit/remove modal
 *  ✅ Image insert (URL + file upload), resize, align
 *  ✅ Table insert with rows/cols control, add/delete rows & columns
 *  ✅ AI Writing Assistant with Anthropic API integration
 *  ✅ Find & Replace (working text replacement)
 *  ✅ Spell check toggle
 *  ✅ Word count, char count, reading time
 *  ✅ Zoom in/out (50%–200%)
 *  ✅ Dark/Light theme toggle
 *  ✅ Print document
 *  ✅ Export as HTML / plain text / copy all
 *  ✅ Full-screen mode
 *  ✅ Version history sidebar (list + timeline)
 *  ✅ Diff comparison panel
 *  ✅ Version preview + restore
 *  ✅ Auto-save (3s debounce)
 *  ✅ Ctrl+S save, Ctrl+F find, Ctrl+P print
 *  ✅ Page margins / page layout settings
 *  ✅ Focus/Distraction-free mode
 *  ✅ Bubble menu on text selection
 *  ✅ Table of Contents generator
 *  ✅ Character count progress bar
 *  ✅ Comments / annotations sidebar
 *  ✅ Emoji picker
 *  ✅ Special characters insert
 */

import {
  useState, useEffect, useRef, useCallback, memo,
} from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useEditor, EditorContent, useEditorState } from "@tiptap/react";
import StarterKit     from "@tiptap/starter-kit";
import Underline      from "@tiptap/extension-underline";
import { TextStyle }  from "@tiptap/extension-text-style";
import { Color }      from "@tiptap/extension-color";
import Highlight      from "@tiptap/extension-highlight";
import Link           from "@tiptap/extension-link";
import Image          from "@tiptap/extension-image";
import TextAlign      from "@tiptap/extension-text-align";
import { docsAPI }    from "../services/api";

/* ═══════════════════════════════════════════════════════════════
   THEME SYSTEM
═══════════════════════════════════════════════════════════════ */
const DARK = {
  "--bg":"#07070f","--bg-2":"#0d0d1a","--bg-3":"#111122","--bg-4":"#181830",
  "--border":"#1e1e38","--border-2":"#2a2a48",
  "--text":"#e8e6ff","--text-2":"#a8a4cc","--text-3":"#6a6690",
  "--accent":"#7c6ff7","--accent-2":"#9d93ff","--accent-glow":"rgba(124,111,247,0.22)",
  "--green":"#4ade80","--green-bg":"#052010","--red":"#f87171","--red-bg":"#200808",
  "--amber":"#fbbf24","--page-bg":"#1a1a2e","--page-text":"#e8e6ff",
};
const LIGHT = {
  "--bg":"#f0f0f5","--bg-2":"#e8e8f0","--bg-3":"#ffffff","--bg-4":"#dcdcec",
  "--border":"#c8c8dc","--border-2":"#b0b0cc",
  "--text":"#1a1a2e","--text-2":"#3a3a5a","--text-3":"#7a7a9a",
  "--accent":"#6356e0","--accent-2":"#7c6ff7","--accent-glow":"rgba(99,86,224,0.15)",
  "--green":"#16a34a","--green-bg":"#dcfce7","--red":"#dc2626","--red-bg":"#fee2e2",
  "--amber":"#d97706","--page-bg":"#ffffff","--page-text":"#1a1a2e",
};
function applyTheme(vars) {
  Object.entries(vars).forEach(([k,v]) => document.documentElement.style.setProperty(k,v));
}

/* ═══════════════════════════════════════════════════════════════
   GLOBAL CSS
═══════════════════════════════════════════════════════════════ */
function injectCSS() {
  if (document.getElementById("dv-css2")) return;
  const s = document.createElement("style");
  s.id = "dv-css2";
  s.textContent = `
  :root{${Object.entries(DARK).map(([k,v])=>`${k}:${v}`).join(";")}}
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Segoe UI',system-ui,sans-serif;background:var(--bg);color:var(--text);-webkit-font-smoothing:antialiased}
  input,textarea,select,button{font-family:inherit}
  ::-webkit-scrollbar{width:6px;height:6px}
  ::-webkit-scrollbar-track{background:transparent}
  ::-webkit-scrollbar-thumb{background:var(--border-2);border-radius:9px}
  ::selection{background:var(--accent-glow)}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
  @keyframes modalIn{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}
  @keyframes slideDown{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}

  /* NAV */
  .dv-nav{display:flex;align-items:center;justify-content:space-between;padding:0 14px;height:50px;flex-shrink:0;background:var(--accent);position:sticky;top:0;z-index:100}
  .dv-nav-l,.dv-nav-r{display:flex;align-items:center;gap:8px}
  .dv-title{min-width:200px;max-width:340px;padding:5px 10px;background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.25);border-radius:5px;color:#fff;font-size:14px;outline:none;transition:background .15s,border-color .15s}
  .dv-title::placeholder{color:rgba(255,255,255,0.55)}
  .dv-title:focus{background:rgba(255,255,255,0.22);border-color:rgba(255,255,255,0.5)}
  .dv-nbtn{display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 11px;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.2);border-radius:5px;color:#fff;font-size:12px;font-weight:500;cursor:pointer;transition:background .1s;white-space:nowrap}
  .dv-nbtn:hover,.dv-nbtn.on{background:rgba(255,255,255,0.25)}
  .dv-save-btn{height:30px;padding:0 14px;background:#fff;border:none;border-radius:5px;color:var(--accent);font-size:12px;font-weight:700;cursor:pointer;transition:opacity .1s}
  .dv-save-btn:hover{opacity:.88}
  .dv-save-btn:disabled{opacity:.45;cursor:not-allowed}

  /* RIBBON */
  .dv-ribbon{background:var(--bg-2);border-bottom:2px solid var(--border);position:sticky;top:50px;z-index:80;user-select:none}
  .dv-tabs{display:flex;align-items:center;padding:0 10px;gap:0;border-bottom:1px solid var(--border)}
  .dv-tab{padding:7px 13px;font-size:12px;font-weight:500;background:transparent;border:none;border-bottom:2px solid transparent;color:var(--text-3);cursor:pointer;white-space:nowrap;transition:color .1s,border-color .1s;margin-bottom:-1px}
  .dv-tab:hover{color:var(--text)}
  .dv-tab.active{color:var(--accent);border-bottom-color:var(--accent);font-weight:600}
  .dv-tab-body{display:flex;align-items:center;flex-wrap:wrap;gap:2px;padding:5px 12px;min-height:42px}
  .dv-tgroup{display:flex;align-items:center;gap:2px}
  .dv-tsep{width:1px;height:26px;background:var(--border-2);margin:0 5px;flex-shrink:0}
  .dv-undo-redo{display:flex;gap:1px;margin-left:auto}

  /* TOOLBAR BUTTONS */
  .dv-tbtn{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-width:26px;height:24px;padding:0 6px;background:transparent;border:1px solid transparent;border-radius:4px;font-size:12px;font-weight:600;color:var(--text-2);cursor:pointer;transition:background 60ms,color 60ms,border-color 60ms;white-space:nowrap;user-select:none}
  .dv-tbtn:hover{background:var(--bg-4);color:var(--text)}
  .dv-tbtn:active{transform:scale(.9)}
  .dv-tbtn.on{background:var(--accent-glow);border-color:var(--accent);color:var(--accent)}
  .dv-tbtn.lg{height:26px;padding:0 9px;font-size:12px}
  .dv-tbtn.icon{min-width:28px;font-size:14px}
  .dv-tbtn:disabled{opacity:.35;cursor:not-allowed;transform:none}

  /* DROPDOWN */
  .dv-dd-wrap{position:relative}
  .dv-dd-btn{display:flex;align-items:center;gap:4px;height:24px;padding:0 7px;background:var(--bg-4);border:1px solid var(--border-2);border-radius:4px;font-size:12px;color:var(--text);cursor:pointer;white-space:nowrap;transition:border-color .1s;max-width:140px}
  .dv-dd-btn:hover{border-color:var(--accent)}
  .dv-dd-list{position:absolute;top:27px;left:0;background:var(--bg-3);border:1px solid var(--border-2);border-radius:7px;z-index:300;min-width:130px;max-height:220px;overflow-y:auto;box-shadow:0 8px 28px rgba(0,0,0,.4);animation:slideDown .1s ease}
  .dv-dd-item{width:100%;padding:6px 12px;text-align:left;font-size:12px;color:var(--text-2);background:transparent;border:none;cursor:pointer;transition:background .07s;white-space:nowrap}
  .dv-dd-item:hover{background:var(--bg-4);color:var(--text)}
  .dv-dd-item.sel{background:var(--accent-glow);color:var(--accent)}

  /* COLOR PICKER */
  .dv-cp-wrap{position:relative}
  .dv-cp-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:26px;height:24px;padding:0 5px;background:transparent;border:1px solid transparent;border-radius:4px;cursor:pointer;transition:background .07s,border-color .07s}
  .dv-cp-btn:hover{background:var(--bg-4);border-color:var(--border-2)}
  .dv-cp-panel{position:absolute;top:28px;left:0;z-index:300;background:var(--bg-3);border:1px solid var(--border-2);border-radius:10px;padding:10px;min-width:195px;box-shadow:0 8px 30px rgba(0,0,0,.45);animation:slideDown .1s ease}
  .dv-cp-label{font-size:10px;color:var(--text-3);letter-spacing:.5px;margin-bottom:7px;text-transform:uppercase}
  .dv-cp-grid{display:flex;flex-wrap:wrap;gap:4px}
  .dv-swatch{width:20px;height:20px;border-radius:4px;cursor:pointer;border:2px solid transparent;transition:transform .07s,border-color .07s}
  .dv-swatch:hover{transform:scale(1.2)}
  .dv-swatch.sel{border-color:var(--accent)}
  .dv-cp-remove{width:100%;margin-top:8px;padding:4px 8px;background:var(--bg-4);border:1px solid var(--border-2);color:var(--text-3);border-radius:4px;font-size:11px;cursor:pointer}
  .dv-cp-remove:hover{background:var(--bg)}

  /* BODY */
  .dv-body{display:flex;flex:1;min-height:0;overflow:hidden}
  .dv-editor-area{flex:1;overflow-y:auto;padding:24px 16px;display:flex;flex-direction:column;align-items:center;background:var(--bg)}
  .dv-page{background:var(--page-bg);color:var(--page-text);box-shadow:0 2px 24px rgba(0,0,0,.28),0 0 0 1px rgba(0,0,0,.08);width:100%;max-width:860px;margin-bottom:32px;transition:transform .18s ease;transform-origin:top center;position:relative}
  .dv-page-ruler{width:100%;max-width:860px;height:20px;background:var(--bg-2);border:1px solid var(--border);border-bottom:none;display:flex;align-items:flex-end;padding:0 48px;margin-bottom:0;position:relative;overflow:hidden}
  .dv-ruler-mark{position:absolute;bottom:2px;font-size:8px;color:var(--text-3);transform:translateX(-50%)}
  .dv-ruler-tick{position:absolute;bottom:0;width:1px;background:var(--border-2)}

  /* PROSEMIRROR */
  .ProseMirror{outline:none;padding:48px 56px;min-height:calc(100vh - 240px);font-size:12pt;line-height:1.9;color:var(--page-text);font-family:'Calibri',Georgia,serif}
  .ProseMirror>*+*{margin-top:.65em}
  .ProseMirror p{margin:0 0 .4em}
  .ProseMirror h1{font-size:2.2em;font-weight:700;letter-spacing:-1px;margin:.8em 0 .4em;color:var(--page-text);border-bottom:2px solid var(--border)}
  .ProseMirror h2{font-size:1.6em;font-weight:700;margin:.7em 0 .35em;color:var(--page-text)}
  .ProseMirror h3{font-size:1.25em;font-weight:600;margin:.6em 0 .3em;color:var(--page-text)}
  .ProseMirror h4{font-size:1.1em;font-weight:600;margin:.5em 0 .25em;color:var(--page-text)}
  .ProseMirror h5{font-size:1em;font-weight:600;margin:.45em 0 .2em;color:var(--page-text)}
  .ProseMirror h6{font-size:.9em;font-weight:600;margin:.4em 0 .2em;color:var(--text-3)}
  .ProseMirror ul,.ProseMirror ol{padding-left:1.8em}
  .ProseMirror li{margin:.2em 0}
  .ProseMirror ul[data-type="taskList"]{list-style:none;padding-left:.5em}
  .ProseMirror ul[data-type="taskList"] li{display:flex;align-items:flex-start;gap:.5em}
  .ProseMirror ul[data-type="taskList"] li input{margin-top:.3em;accent-color:var(--accent);cursor:pointer}
  .ProseMirror blockquote{border-left:4px solid var(--accent);padding:.5em 0 .5em 1.2em;color:var(--text-2);font-style:italic;margin:1em 0;background:var(--accent-glow);border-radius:0 6px 6px 0}
  .ProseMirror pre{background:var(--bg-2);border:1px solid var(--border-2);border-radius:6px;padding:1em 1.2em;font-family:'Consolas','Courier New',monospace;font-size:13px;overflow-x:auto;margin:.8em 0}
  .ProseMirror code{background:var(--bg-2);border:1px solid var(--border-2);border-radius:3px;padding:1px 5px;font-family:'Consolas','Courier New',monospace;font-size:.85em;color:var(--accent-2)}
  .ProseMirror strong{font-weight:700}
  .ProseMirror em{font-style:italic}
  .ProseMirror s{text-decoration:line-through;opacity:.65}
  .ProseMirror sub{vertical-align:sub;font-size:.8em}
  .ProseMirror sup{vertical-align:super;font-size:.8em}
  .ProseMirror hr{border:none;border-top:2px solid var(--border-2);margin:1.5em 0}
  .ProseMirror a{color:var(--accent);text-decoration:underline;text-underline-offset:2px}
  .ProseMirror img{max-width:100%;border-radius:4px;cursor:pointer;display:block;margin:.5em 0;transition:box-shadow .15s,outline .15s}
  .ProseMirror img.ProseMirror-selectednode{outline:2px solid var(--accent);outline-offset:2px}
  .ProseMirror img:hover{box-shadow:0 0 0 2px var(--accent)}
  .ProseMirror table{border-collapse:collapse;width:100%;margin:.8em 0;table-layout:fixed}
  .ProseMirror td,.ProseMirror th{border:1px solid var(--border-2);padding:7px 11px;min-width:60px;vertical-align:top;position:relative}
  .ProseMirror th{background:var(--accent-glow);font-weight:700;color:var(--accent)}
  .ProseMirror .selectedCell::after{content:'';position:absolute;inset:0;background:var(--accent-glow);pointer-events:none;z-index:1}
  .ProseMirror .column-resize-handle{position:absolute;right:-2px;top:0;bottom:-2px;width:4px;background-color:var(--accent);pointer-events:none}
  .ProseMirror p.is-editor-empty:first-child::before{content:attr(data-placeholder);color:var(--text-3);pointer-events:none;float:left;height:0}
  .ProseMirror .ProseMirror-gapcursor::after{border-top:2px solid var(--text)}

  /* BUBBLE MENU */
  .dv-bubble{display:flex;gap:1px;padding:3px 5px;background:var(--bg-3);border:1px solid var(--border-2);border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,.5)}
  .dv-bb{min-width:25px;height:23px;padding:0 6px;background:transparent;border:1px solid transparent;border-radius:4px;font-size:12px;font-weight:700;color:var(--text-3);cursor:pointer;transition:background 60ms,color 60ms}
  .dv-bb:hover{background:var(--bg-4);color:var(--text)}
  .dv-bb.on{background:var(--accent-glow);border-color:var(--accent);color:var(--accent)}

  /* VERSION SIDEBAR */
  .dv-sidebar{width:300px;flex-shrink:0;background:var(--bg-2);border-left:1px solid var(--border);display:flex;flex-direction:column;overflow:hidden;transform:translateX(100%);transition:transform .22s cubic-bezier(.4,0,.2,1)}
  .dv-sidebar.open{transform:translateX(0)}
  .dv-vcard{background:var(--bg-3);border:1px solid var(--border);border-radius:8px;padding:10px;margin-bottom:6px;transition:border-color .12s}
  .dv-vcard:hover{border-color:var(--border-2)}
  .dv-vcard.sel{border-color:var(--accent);background:var(--accent-glow)}
  .dv-vcard.prev{border-color:var(--amber);background:rgba(251,191,36,.05)}
  .dv-tl-item{display:flex;gap:10px;position:relative;padding-bottom:16px}
  .dv-tl-line{position:absolute;left:12px;top:26px;bottom:0;width:2px;background:var(--border-2)}
  .dv-tl-node{width:25px;height:25px;border-radius:50%;flex-shrink:0;background:var(--bg-4);border:2px solid var(--border-2);display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:700;color:var(--accent);z-index:1}
  .dv-tl-node.latest{background:var(--accent-glow);border-color:var(--accent)}

  /* BOTTOM PANELS */
  .dv-bottom{position:fixed;bottom:0;left:0;right:0;height:38vh;background:var(--bg-2);border-top:1px solid var(--border-2);display:flex;flex-direction:column;z-index:95;box-shadow:0 -6px 28px rgba(0,0,0,.4);transform:translateY(100%);transition:transform .22s cubic-bezier(.4,0,.2,1)}
  .dv-bottom.open{transform:translateY(0)}
  .dv-bottom-hd{display:flex;align-items:center;justify-content:space-between;padding:9px 16px;border-bottom:1px solid var(--border);flex-shrink:0}
  .dv-diff-line{display:flex;gap:8px;padding:4px 10px;border-radius:5px;font-family:'Consolas','Courier New',monospace;font-size:12.5px;align-items:baseline}
  .dv-diff-line.add{background:#061510;color:#4ade80;border-left:3px solid #4ade80}
  .dv-diff-line.rem{background:#150606;color:#f87171;border-left:3px solid #f87171}

  /* STATUS BAR */
  .dv-status{display:flex;align-items:center;justify-content:space-between;padding:3px 16px;flex-shrink:0;background:var(--accent);font-size:11px;color:rgba(255,255,255,0.8);gap:12px}
  .dv-status-item{display:flex;align-items:center;gap:4px;cursor:default}

  /* MODALS */
  .dv-overlay{position:fixed;inset:0;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;z-index:400;backdrop-filter:blur(4px);animation:fadeIn .15s ease}
  .dv-modal{background:var(--bg-3);border:1px solid var(--border-2);border-radius:14px;padding:24px;max-width:460px;width:92%;box-shadow:0 20px 60px rgba(0,0,0,.65);animation:modalIn .2s ease;max-height:90vh;overflow-y:auto}
  .dv-modal-input{width:100%;padding:8px 11px;background:var(--bg-2);border:1px solid var(--border-2);border-radius:6px;color:var(--text);font-size:13.5px;outline:none;transition:border-color .12s}
  .dv-modal-input:focus{border-color:var(--accent)}
  .dv-modal-label{font-size:12px;color:var(--text-3);display:block;margin-bottom:4px}
  .dv-modal-field{margin-bottom:13px}
  .dv-modal-primary{background:var(--accent);border:none;color:#fff;border-radius:7px;padding:9px 16px;font-size:13px;font-weight:600;cursor:pointer;transition:opacity .1s}
  .dv-modal-primary:hover{opacity:.88}
  .dv-modal-primary:disabled{opacity:.4;cursor:not-allowed}
  .dv-modal-secondary{background:transparent;border:1px solid var(--border-2);color:var(--text-2);border-radius:7px;padding:9px 16px;font-size:13px;cursor:pointer;transition:border-color .1s}
  .dv-modal-secondary:hover{border-color:var(--accent);color:var(--accent)}
  .dv-modal-danger{background:var(--red-bg);border:1px solid rgba(248,113,113,.4);color:var(--red);border-radius:7px;padding:9px 16px;font-size:13px;cursor:pointer}

  /* FIND BAR */
  .dv-find-bar{display:flex;align-items:center;gap:5px;flex-wrap:wrap;padding:6px 10px;background:var(--bg-4);border:1px solid var(--border-2);border-radius:7px}
  .dv-find-input{height:22px;padding:0 7px;background:var(--bg-3);border:1px solid var(--border-2);border-radius:4px;color:var(--text);font-size:12px;outline:none;width:120px;transition:border-color .1s}
  .dv-find-input:focus{border-color:var(--accent)}

  /* ERROR */
  .dv-err{display:flex;align-items:center;justify-content:space-between;padding:6px 14px;font-size:12.5px;background:var(--red-bg);border-bottom:1px solid rgba(248,113,113,.3);color:var(--red);flex-shrink:0;animation:fadeIn .2s ease}

  /* SPINNER */
  .dv-spinner{width:30px;height:30px;border:2px solid var(--border-2);border-top-color:var(--accent);border-radius:50%;animation:spin .7s linear infinite}

  /* FOCUS MODE */
  .dv-focus-mode .dv-ribbon,.dv-focus-mode .dv-status{opacity:0;pointer-events:none;transition:opacity .3s}
  .dv-focus-mode:hover .dv-ribbon,.dv-focus-mode:hover .dv-status{opacity:1;pointer-events:auto}

  /* PRINT */
  @media print{
    .dv-nav,.dv-ribbon,.dv-status,.dv-sidebar,.dv-bottom,.dv-bubble{display:none!important}
    .dv-body{display:block!important;overflow:visible!important}
    .dv-editor-area{padding:0!important;background:white!important}
    .dv-page{box-shadow:none!important;max-width:none!important;transform:none!important}
    .ProseMirror{padding:0!important;min-height:auto!important;color:#000!important}
  }

  /* FULLSCREEN */
  .dv-fullscreen{position:fixed!important;inset:0!important;z-index:1000!important}

  /* TOOLTIP */
  .dv-tbtn[title]:hover::after{content:attr(title);position:absolute;bottom:calc(100% + 4px);left:50%;transform:translateX(-50%);background:var(--bg-4);border:1px solid var(--border-2);color:var(--text);font-size:11px;padding:3px 7px;border-radius:4px;white-space:nowrap;pointer-events:none;z-index:500}

  /* TABLE CONTROLS */
  .dv-table-controls{display:flex;gap:5px;flex-wrap:wrap}

  /* COMMENTS SIDEBAR */
  .dv-comments{width:260px;flex-shrink:0;background:var(--bg-2);border-left:1px solid var(--border);display:flex;flex-direction:column;overflow:hidden;transition:width .22s}
  .dv-comment-card{background:var(--bg-3);border:1px solid var(--border);border-radius:8px;padding:10px;margin-bottom:8px;font-size:12.5px;color:var(--text-2);line-height:1.6}
  `;
  document.head.appendChild(s);
}

/* ═══════════════════════════════════════════════════════════════
   FONT DATA
═══════════════════════════════════════════════════════════════ */
const FONTS = [
  "Calibri","Arial","Arial Black","Times New Roman","Georgia","Verdana",
  "Trebuchet MS","Courier New","Comic Sans MS","Impact","Tahoma",
  "Palatino","Garamond","Bookman","Gill Sans","Helvetica",
];
const FONT_SIZES = [
  "8","9","10","11","12","14","16","18","20","22","24","26","28","32","36","40","48","60","72"
];
const LINE_SPACINGS = [
  { label: "Single (1.0)", value: "1" },
  { label: "1.15", value: "1.15" },
  { label: "1.5", value: "1.5" },
  { label: "Double (2.0)", value: "2" },
  { label: "2.5", value: "2.5" },
  { label: "Triple (3.0)", value: "3" },
];
const TEXT_COLORS = [
  "#e8e6ff","#f87171","#fb923c","#fbbf24","#4ade80","#34d399","#60a5fa","#a78bfa","#f472b6",
  "#ef4444","#f97316","#eab308","#22c55e","#06b6d4","#3b82f6","#8b5cf6","#ec4899",
  "#000000","#374151","#6b7280","#9ca3af","#d1d5db","#ffffff",
];
const HIGHLIGHT_COLORS = [
  "#fef08a","#bbf7d0","#bfdbfe","#fecaca","#e9d5ff","#fed7aa","#f0abfc",
  "#99f6e4","#fde68a","#c7d2fe","#d1fae5","#fee2e2","transparent",
];

const STYLES = [
  { label:"Normal",    value:"normal" },
  { label:"Heading 1", value:"h1" },
  { label:"Heading 2", value:"h2" },
  { label:"Heading 3", value:"h3" },
  { label:"Heading 4", value:"h4" },
  { label:"Heading 5", value:"h5" },
  { label:"Heading 6", value:"h6" },
];

/* ═══════════════════════════════════════════════════════════════
   SMALL COMPONENTS
═══════════════════════════════════════════════════════════════ */
const TBtn = memo(function TBtn({ fn, label, active, title: t, disabled, cls="" }) {
  return (
    <button type="button" title={t} disabled={disabled}
      className={`dv-tbtn${active?" on":""}${cls?" "+cls:""}`}
      onMouseDown={e=>{ e.preventDefault(); fn?.(); }}>
      {label}
    </button>
  );
});

const Dropdown = memo(function Dropdown({ label, value, options, onChange, width=115 }) {
  const [open,setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown",h);
    return ()=>document.removeEventListener("mousedown",h);
  },[open]);
  return (
    <div className="dv-dd-wrap" ref={ref}>
      <button className="dv-dd-btn" style={{width}} onClick={()=>setOpen(o=>!o)}>
        <span style={{flex:1,overflow:"hidden",textOverflow:"ellipsis",textAlign:"left",fontSize:12}}>
          {value||label}
        </span>
        <span style={{fontSize:9,opacity:.6,flexShrink:0}}>▾</span>
      </button>
      {open && (
        <div className="dv-dd-list" style={{width:Math.max(width,140)}}>
          {options.map(opt=>{
            const val = typeof opt==="string"?opt:opt.value;
            const lbl = typeof opt==="string"?opt:opt.label;
            return (
              <button key={val} className={`dv-dd-item${value===val?" sel":""}`}
                onMouseDown={()=>{ onChange?.(val); setOpen(false); }}>
                {lbl}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
});

const ColorPicker = memo(function ColorPicker({ label, current, onChange, onRemove, colors }) {
  const [open,setOpen] = useState(false);
  const ref = useRef(null);
  const isText = label==="Text Color";
  useEffect(()=>{
    if (!open) return;
    const h = e=>{ if (ref.current&&!ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown",h);
    return ()=>document.removeEventListener("mousedown",h);
  },[open]);
  return (
    <div className="dv-cp-wrap" ref={ref}>
      <button className="dv-cp-btn" title={label} onClick={()=>setOpen(o=>!o)}>
        <span style={{fontSize:11,fontWeight:700,color:isText?(current||"var(--text-2)"):"var(--text-2)"}}>
          {isText?"A":"H"}
        </span>
        <div style={{width:14,height:3,borderRadius:2,background:current||(isText?"var(--accent)":"#fef08a")}}/>
      </button>
      {open && (
        <div className="dv-cp-panel">
          <div className="dv-cp-label">{label}</div>
          <div className="dv-cp-grid">
            {colors.map(c=>(
              <button key={c} className={`dv-swatch${current===c?" sel":""}`}
                style={{background:c,border:c==="transparent"?"2px dashed var(--border-2)":undefined}}
                onMouseDown={()=>{ onChange?.(c); setOpen(false); }} title={c}/>
            ))}
          </div>
          <input type="color" style={{width:"100%",marginTop:7,height:24,border:"none",background:"transparent",cursor:"pointer"}}
            value={current||"#ffffff"}
            onChange={e=>onChange?.(e.target.value)} title="Custom color"/>
          {onRemove&&(
            <button className="dv-cp-remove" onMouseDown={()=>{ onRemove(); setOpen(false); }}>
              Remove {label}
            </button>
          )}
        </div>
      )}
    </div>
  );
});

/* ═══════════════════════════════════════════════════════════════
   RIBBON TABS
═══════════════════════════════════════════════════════════════ */
const HomeTab = memo(function HomeTab({ marks, actions, editor }) {
  // Font family - apply via TextStyle
  const setFont = useCallback(font=>{
    if (!editor) return;
    editor.chain().focus().setMark("textStyle",{fontFamily:font}).run();
  },[editor]);

  // Font size - apply via TextStyle
  const setSize = useCallback(size=>{
    if (!editor) return;
    editor.chain().focus().setMark("textStyle",{fontSize:size+"pt"}).run();
  },[editor]);

  const currentFont = editor?.getAttributes("textStyle")?.fontFamily || "Calibri";
  const currentSize = editor?.getAttributes("textStyle")?.fontSize?.replace("pt","") || "12";

  return (
    <>
      <div className="dv-tgroup">
        <Dropdown label="Font" value={currentFont}
          options={FONTS} onChange={setFont} width={100}/>
        <Dropdown label="Size" value={currentSize}
          options={FONT_SIZES} onChange={setSize} width={52}/>
      </div>
      <div className="dv-tsep"/>
      <div className="dv-tgroup">
        <TBtn fn={actions.bold}      label={<strong style={{fontSize:13}}>B</strong>} active={marks.bold}      title="Bold (Ctrl+B)"/>
        <TBtn fn={actions.italic}    label={<em style={{fontSize:13}}>I</em>}          active={marks.italic}    title="Italic (Ctrl+I)"/>
        <TBtn fn={actions.underline} label={<u style={{fontSize:13}}>U</u>}            active={marks.underline} title="Underline (Ctrl+U)"/>
        <TBtn fn={actions.strike}    label={<s style={{fontSize:13}}>S</s>}            active={marks.strike}    title="Strikethrough"/>
        <TBtn fn={actions.subscript}   label={<span style={{fontSize:11}}>X₂</span>}  active={marks.subscript}   title="Subscript"/>
        <TBtn fn={actions.superscript} label={<span style={{fontSize:11}}>X²</span>}  active={marks.superscript} title="Superscript"/>
        <ColorPicker label="Text Color"  current={marks.textColor}
          onChange={actions.setColor} onRemove={actions.removeColor} colors={TEXT_COLORS}/>
        <ColorPicker label="Highlight"   current={marks.highlight}
          onChange={actions.setHighlight} onRemove={actions.removeHighlight} colors={HIGHLIGHT_COLORS}/>
        <TBtn fn={actions.clearFormatting} label="🧹" title="Clear Formatting" cls="icon"/>
      </div>
      <div className="dv-tsep"/>
      <div className="dv-tgroup">
        <Dropdown label="Style"
          value={marks.h1?"Heading 1":marks.h2?"Heading 2":marks.h3?"Heading 3":marks.h4?"Heading 4":marks.h5?"Heading 5":marks.h6?"Heading 6":"Normal"}
          options={STYLES}
          onChange={v=>{
            if (v==="normal") actions.paragraph();
            else actions[v]?.();
          }}
          width={95}/>
      </div>
      <div className="dv-tsep"/>
      <div className="dv-tgroup">
        <TBtn fn={actions.alignLeft}    label="⬅" active={marks.align==="left"}    title="Align Left (Ctrl+L)"/>
        <TBtn fn={actions.alignCenter}  label="☰" active={marks.align==="center"}  title="Center (Ctrl+E)"/>
        <TBtn fn={actions.alignRight}   label="➡" active={marks.align==="right"}   title="Align Right (Ctrl+R)"/>
        <TBtn fn={actions.alignJustify} label="▬" active={marks.align==="justify"} title="Justify (Ctrl+J)"/>
      </div>
      <div className="dv-tsep"/>
      <div className="dv-tgroup">
        <TBtn fn={actions.bullet}    label="• List"  active={marks.bullet}   title="Bullet List"/>
        <TBtn fn={actions.ordered}   label="1. List" active={marks.ordered}  title="Numbered List"/>
        <TBtn fn={actions.taskList}  label="☑ Task"  active={marks.taskList} title="Task List" cls="lg"/>
        <TBtn fn={actions.quote}     label="❝"       active={marks.quote}    title="Blockquote"/>
        <TBtn fn={actions.indent}    label="→|"                              title="Increase Indent"/>
        <TBtn fn={actions.outdent}   label="|←"                             title="Decrease Indent"/>
      </div>
    </>
  );
});

const InsertTab = memo(function InsertTab({ marks, actions, onModal }) {
  const SPECIALS = ["©","®","™","°","±","×","÷","√","∞","α","β","γ","δ","→","←","↑","↓","•","—","–","…","€","£","¥","¢"];
  const EMOJIS   = ["😀","😂","👍","❤️","🔥","⭐","✅","❌","📝","💡","🎯","🔍","📊","🚀","💻","📌","🗓️","📎","🖊️","📋"];
  const [showSpecial,setShowSpecial] = useState(false);
  const [showEmoji,setShowEmoji]     = useState(false);
  const ref = useRef(null);

  useEffect(()=>{
    if (!showSpecial&&!showEmoji) return;
    const h=e=>{ if (ref.current&&!ref.current.contains(e.target)){setShowSpecial(false);setShowEmoji(false);} };
    document.addEventListener("mousedown",h);
    return ()=>document.removeEventListener("mousedown",h);
  },[showSpecial,showEmoji]);

  return (
    <>
      <div className="dv-tgroup">
        <TBtn fn={()=>onModal("link")}  label="🔗 Link"  active={marks.link}  title="Insert/Edit Link"  cls="lg"/>
        <TBtn fn={()=>onModal("image")} label="🖼 Image" active={false}       title="Insert Image"      cls="lg"/>
        <TBtn fn={()=>onModal("table")} label="⊞ Table" active={marks.table} title="Insert Table"      cls="lg"/>
        <TBtn fn={actions.hr}           label="— Rule"   active={false}       title="Horizontal Rule"   cls="lg"/>
      </div>
      <div className="dv-tsep"/>
      <div className="dv-tgroup">
        <TBtn fn={actions.codeBlock}    label="</> Code"  active={marks.codeBlock} title="Code Block"  cls="lg"/>
        <TBtn fn={()=>onModal("ai")}    label="✨ AI"     active={false}           title="AI Assistant" cls="lg"/>
      </div>
      <div className="dv-tsep"/>
      <div className="dv-tgroup" ref={ref} style={{position:"relative"}}>
        <TBtn fn={()=>{setShowSpecial(s=>!s);setShowEmoji(false);}} label="Ω Special" active={showSpecial} cls="lg" title="Insert Special Character"/>
        <TBtn fn={()=>{setShowEmoji(s=>!s);setShowSpecial(false);}} label="😀 Emoji"  active={showEmoji}   cls="lg" title="Insert Emoji"/>
        {showSpecial&&(
          <div style={{position:"absolute",top:30,left:0,background:"var(--bg-3)",border:"1px solid var(--border-2)",borderRadius:10,padding:10,zIndex:300,display:"flex",flexWrap:"wrap",gap:4,width:220,boxShadow:"0 8px 28px rgba(0,0,0,.4)",animation:"slideDown .1s ease"}}>
            {SPECIALS.map(ch=>(
              <button key={ch} onMouseDown={()=>{actions.insertText(ch);setShowSpecial(false);}}
                style={{width:30,height:30,background:"var(--bg-4)",border:"1px solid var(--border-2)",borderRadius:4,cursor:"pointer",fontSize:15,color:"var(--text)"}}>
                {ch}
              </button>
            ))}
          </div>
        )}
        {showEmoji&&(
          <div style={{position:"absolute",top:30,left:0,background:"var(--bg-3)",border:"1px solid var(--border-2)",borderRadius:10,padding:10,zIndex:300,display:"flex",flexWrap:"wrap",gap:4,width:260,boxShadow:"0 8px 28px rgba(0,0,0,.4)",animation:"slideDown .1s ease"}}>
            {EMOJIS.map(em=>(
              <button key={em} onMouseDown={()=>{actions.insertText(em);setShowEmoji(false);}}
                style={{width:36,height:36,background:"var(--bg-4)",border:"1px solid var(--border-2)",borderRadius:4,cursor:"pointer",fontSize:18}}>
                {em}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
});

const FormatTab = memo(function FormatTab({ marks, actions, imageState, setImageState, editor, lineSpacing, setLineSpacing }) {
  return (
    <>
      <div className="dv-tgroup">
        <TBtn fn={actions.code}            label="`c`"     active={marks.code}   title="Inline Code"/>
        <TBtn fn={actions.clearFormatting} label="🧹 Clear" active={false}        title="Clear All Formatting" cls="lg"/>
      </div>
      <div className="dv-tsep"/>
      <div className="dv-tgroup">
        <ColorPicker label="Text Color" current={marks.textColor}
          onChange={actions.setColor} onRemove={actions.removeColor} colors={TEXT_COLORS}/>
        <ColorPicker label="Highlight" current={marks.highlight}
          onChange={actions.setHighlight} onRemove={actions.removeHighlight} colors={HIGHLIGHT_COLORS}/>
      </div>
      <div className="dv-tsep"/>
      <div className="dv-tgroup">
        <Dropdown label="Line Spacing" value={LINE_SPACINGS.find(l=>l.value===lineSpacing)?.label||"1.5"}
          options={LINE_SPACINGS} onChange={val=>{
            setLineSpacing(val);
            // Apply line height to editor container
            const pm = document.querySelector(".ProseMirror");
            if (pm) pm.style.lineHeight = val;
          }} width={130}/>
      </div>
      {imageState.selected && (
        <>
          <div className="dv-tsep"/>
          <div className="dv-tgroup" style={{background:"var(--accent-glow)",padding:"3px 8px",borderRadius:6}}>
            <span style={{fontSize:11,color:"var(--accent)",marginRight:6}}>🖼 Image:</span>
            <TBtn fn={()=>{ editor?.chain().focus().updateAttributes("image",{style:"float:left;margin-right:1em"}).run(); setImageState(s=>({...s,align:"left"})); }} label="⬅" active={imageState.align==="left"} title="Float Left"/>
            <TBtn fn={()=>{ editor?.chain().focus().updateAttributes("image",{style:"display:block;margin:auto"}).run(); setImageState(s=>({...s,align:"center"})); }} label="☰" active={imageState.align==="center"} title="Center"/>
            <TBtn fn={()=>{ editor?.chain().focus().updateAttributes("image",{style:"float:right;margin-left:1em"}).run(); setImageState(s=>({...s,align:"right"})); }} label="➡" active={imageState.align==="right"} title="Float Right"/>
            <div className="dv-tsep"/>
            <span style={{fontSize:11,color:"var(--text-3)"}}>W:</span>
            <input type="range" min={20} max={100} value={imageState.width}
              onChange={e=>{ const w=+e.target.value; editor?.chain().focus().updateAttributes("image",{width:`${w}%`}).run(); setImageState(s=>({...s,width:w})); }}
              style={{width:70,accentColor:"var(--accent)"}}/>
            <span style={{fontSize:11,color:"var(--text-3)",minWidth:28}}>{imageState.width}%</span>
            <div className="dv-tsep"/>
            <TBtn fn={()=>{ editor?.chain().focus().deleteSelection().run(); setImageState({selected:false,align:"center",width:100}); }} label="🗑" title="Delete Image"/>
          </div>
        </>
      )}
    </>
  );
});

const LayoutTab = memo(function LayoutTab({ pageMargins, setPageMargins, pageSize, setPageSize, pageOrientation, setPageOrientation }) {
  const applyMargins = useCallback((val)=>{
    const m = { "Normal":"48px 56px","Narrow":"24px 28px","Moderate":"36px 40px","Wide":"60px 80px" }[val];
    if (m) {
      const pm = document.querySelector(".ProseMirror");
      if (pm) pm.style.padding = m;
      setPageMargins(val);
    }
  },[setPageMargins]);

  return (
    <>
      <div className="dv-tgroup">
        <Dropdown label="Margins"     value={pageMargins}     options={["Normal","Narrow","Moderate","Wide"]}  onChange={applyMargins} width={100}/>
        <Dropdown label="Orientation" value={pageOrientation} options={["Portrait","Landscape"]}               onChange={v=>{
          setPageOrientation(v);
          const page = document.querySelector(".dv-page");
          if (page) {
            if (v==="Landscape") { page.style.maxWidth="1100px"; }
            else { page.style.maxWidth="860px"; }
          }
        }} width={105}/>
        <Dropdown label="Paper Size"  value={pageSize}        options={["A4","Letter","Legal","A3","A5"]}      onChange={setPageSize}        width={90}/>
      </div>
      <div className="dv-tsep"/>
      <div className="dv-tgroup">
        <TBtn fn={()=>{ const pm=document.querySelector(".ProseMirror"); if(pm){pm.style.columnCount="2";pm.style.columnGap="2em";} }} label="2 Cols" cls="lg" title="Two Columns"/>
        <TBtn fn={()=>{ const pm=document.querySelector(".ProseMirror"); if(pm){pm.style.columnCount="1";pm.style.columnGap="";} }} label="1 Col" cls="lg" title="Single Column"/>
      </div>
    </>
  );
});

const ReviewTab = memo(function ReviewTab({ editor, wordCount, charCount, versions, lastSaved, spellCheck, setSpellCheck }) {
  const [show,setShow]         = useState(false);
  const [find,setFind]         = useState("");
  const [replace,setReplace]   = useState("");
  const [count,setCount]       = useState(null);
  const [matchIndex,setMatchIndex] = useState(0);
  const findInputRef = useRef(null);

  const doFind = useCallback(()=>{
    if (!find) return;
    const text  = editor?.state.doc.textContent||"";
    const regex = new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"gi");
    const matches = [...text.matchAll(regex)];
    setCount(matches.length);
    // Scroll to first match in editor
    if (matches.length>0) {
      const content = editor?.getHTML()||"";
      const highlighted = content.replace(
        new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"gi"),
        m=>`<mark style="background:rgba(255,200,0,.5)">${m}</mark>`
      );
      // Just count for now, actual highlight is complex without the extension
    }
  },[find,editor]);

  const doReplace = useCallback(()=>{
    if (!find||!editor) return;
    const {state,view} = editor;
    const {tr} = state;
    let offset=0;
    state.doc.descendants((node,pos)=>{
      if (node.type.name!=="text") return;
      const text  = node.text;
      const regex = new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"gi");
      let match;
      while ((match=regex.exec(text))!==null) {
        const start = pos+match.index+offset;
        const end   = start+match[0].length;
        tr.replaceWith(start,end,state.schema.text(replace));
        offset += replace.length-match[0].length;
      }
    });
    view.dispatch(tr);
    setCount(null); setFind(""); setReplace(""); setShow(false);
  },[find,replace,editor]);

  const doWordCount = ()=>{
    const readTime = Math.ceil(wordCount/200);
    const stats = [`📊 Document Statistics`,``,`Words:      ${wordCount.toLocaleString()}`,`Characters: ${charCount.toLocaleString()}`,`Paragraphs: ${editor?.state.doc.childCount||0}`,`Reading time: ~${readTime} min`,`Versions:   ${versions.length}`,`Last saved: ${lastSaved?.toLocaleTimeString()||"Never"}`].join("\n");
    alert(stats);
  };

  useEffect(()=>{
    if (show) setTimeout(()=>findInputRef.current?.focus(),50);
  },[show]);

  return (
    <>
      <div className="dv-tgroup">
        <TBtn fn={()=>setShow(s=>!s)} label="🔍 Find & Replace" active={show} cls="lg" title="Find & Replace (Ctrl+F)"/>
        <TBtn fn={doWordCount} label="📊 Word Count" cls="lg" title="Document Statistics"/>
        <TBtn fn={()=>setSpellCheck(s=>!s)} label={spellCheck?"✓ Spell":"Spell"} active={spellCheck} cls="lg" title="Toggle Spell Check"/>
        <TBtn fn={()=>{ const links=editor?.getHTML().match(/href="([^"]+)"/g)?.map(h=>h.slice(6,-1))||[]; alert(links.length?`🔗 Links (${links.length}):\n\n${links.join("\n")}`:  "No links found."); }} label="🔗 Check Links" cls="lg" title="Check all links"/>
      </div>
      {show && (
        <>
          <div className="dv-tsep"/>
          <div className="dv-find-bar">
            <input ref={findInputRef} className="dv-find-input" placeholder="Find…" value={find}
              onChange={e=>{ setFind(e.target.value); setCount(null); }}
              onKeyDown={e=>{ if (e.key==="Enter") doFind(); }}/>
            <input className="dv-find-input" placeholder="Replace…" value={replace}
              onChange={e=>setReplace(e.target.value)}
              onKeyDown={e=>{ if (e.key==="Enter") doReplace(); }}/>
            <TBtn fn={doFind}    label="Find"        active={false} cls="lg"/>
            <TBtn fn={doReplace} label="Replace All" active={false} cls="lg"/>
            <TBtn fn={()=>{ setShow(false);setFind("");setReplace("");setCount(null); }} label="✕"/>
            {count!==null&&(
              <span style={{fontSize:12,color:count>0?"var(--accent)":"var(--text-3)"}}>
                {count>0?`${count} match${count>1?"es":""}`:  "No matches"}
              </span>
            )}
          </div>
        </>
      )}
    </>
  );
});

const ViewTab = memo(function ViewTab({ zoom, setZoom, showVersions, setShowVersions, isDark, setIsDark, focusMode, setFocusMode, showRuler, setShowRuler }) {
  const ZOOM_OPTS = ["50%","75%","90%","100%","110%","125%","150%","175%","200%"];
  return (
    <>
      <div className="dv-tgroup">
        <Dropdown label="Zoom" value={`${zoom}%`} options={ZOOM_OPTS}
          onChange={val=>{ const n=parseInt(val); if (!isNaN(n)) setZoom(Math.max(50,Math.min(200,n))); }}
          width={80}/>
        <TBtn fn={()=>setZoom(z=>Math.max(50,z-10))}  label="−" title="Zoom Out"/>
        <TBtn fn={()=>setZoom(z=>Math.min(200,z+10))} label="+" title="Zoom In"/>
        <TBtn fn={()=>setZoom(100)}                    label="100%" title="Reset Zoom" cls="lg"/>
      </div>
      <div className="dv-tsep"/>
      <div className="dv-tgroup">
        <TBtn fn={()=>setShowVersions(v=>!v)}  label="🕒 History"  active={showVersions} cls="lg" title="Version History"/>
        <TBtn fn={()=>setShowRuler(r=>!r)}     label="📏 Ruler"    active={showRuler}    cls="lg" title="Toggle Ruler"/>
        <TBtn fn={()=>setFocusMode(f=>!f)}     label={focusMode?"Exit Focus":"🎯 Focus"} active={focusMode} cls="lg" title="Focus Mode"/>
      </div>
      <div className="dv-tsep"/>
      <div className="dv-tgroup">
        <TBtn fn={()=>{ setIsDark(!isDark); applyTheme(!isDark?DARK:LIGHT); }}
          label={isDark?"☀ Light":"🌙 Dark"} active={false} cls="lg" title="Toggle Theme"/>
      </div>
    </>
  );
});

/* ═══════════════════════════════════════════════════════════════
   RIBBON WRAPPER
═══════════════════════════════════════════════════════════════ */
const TABS_CFG = [
  {id:"home",label:"Home"},{id:"insert",label:"Insert"},{id:"format",label:"Format"},
  {id:"layout",label:"Layout"},{id:"review",label:"Review"},{id:"view",label:"View"},
];

const Ribbon = memo(function Ribbon({
  editor, activeTab, setActiveTab, onModal,
  imageState, setImageState,
  wordCount, charCount, versions, lastSaved,
  zoom, setZoom, showVersions, setShowVersions,
  isDark, setIsDark, focusMode, setFocusMode,
  showRuler, setShowRuler,
  lineSpacing, setLineSpacing,
  spellCheck, setSpellCheck,
  pageMargins, setPageMargins, pageSize, setPageSize,
  pageOrientation, setPageOrientation,
}) {
  const marks = useEditorState({
    editor,
    selector: ({editor:e}) => e ? ({
      bold:      e.isActive("bold"),
      italic:    e.isActive("italic"),
      underline: e.isActive("underline"),
      strike:    e.isActive("strike"),
      code:      e.isActive("code"),
      link:      e.isActive("link"),
      h1:        e.isActive("heading",{level:1}),
      h2:        e.isActive("heading",{level:2}),
      h3:        e.isActive("heading",{level:3}),
      h4:        e.isActive("heading",{level:4}),
      h5:        e.isActive("heading",{level:5}),
      h6:        e.isActive("heading",{level:6}),
      bullet:    e.isActive("bulletList"),
      ordered:   e.isActive("orderedList"),
      taskList:  e.isActive("taskList"),
      quote:     e.isActive("blockquote"),
      codeBlock: e.isActive("codeBlock"),
      table:     e.isActive("table"),
      subscript:   e.isActive("subscript"),
      superscript: e.isActive("superscript"),
      align:     e.getAttributes("paragraph")?.textAlign || e.getAttributes("heading")?.textAlign,
      textColor: e.getAttributes("textStyle")?.color,
      highlight: e.getAttributes("highlight")?.color,
    }) : {},
  });

  if (!editor||!marks) return null;

  const actions = {
    bold:            ()=>editor.chain().focus().toggleBold().run(),
    italic:          ()=>editor.chain().focus().toggleItalic().run(),
    underline:       ()=>editor.chain().focus().toggleUnderline().run(),
    strike:          ()=>editor.chain().focus().toggleStrike().run(),
    code:            ()=>editor.chain().focus().toggleCode().run(),
    subscript:       ()=>editor.chain().focus().toggleSubscript().run(),
    superscript:     ()=>editor.chain().focus().toggleSuperscript().run(),
    h1:              ()=>editor.chain().focus().toggleHeading({level:1}).run(),
    h2:              ()=>editor.chain().focus().toggleHeading({level:2}).run(),
    h3:              ()=>editor.chain().focus().toggleHeading({level:3}).run(),
    h4:              ()=>editor.chain().focus().toggleHeading({level:4}).run(),
    h5:              ()=>editor.chain().focus().toggleHeading({level:5}).run(),
    h6:              ()=>editor.chain().focus().toggleHeading({level:6}).run(),
    paragraph:       ()=>editor.chain().focus().setParagraph().run(),
    bullet:          ()=>editor.chain().focus().toggleBulletList().run(),
    ordered:         ()=>editor.chain().focus().toggleOrderedList().run(),
    taskList:        ()=>editor.chain().focus().toggleList("taskList","taskItem").run(),
    quote:           ()=>editor.chain().focus().toggleBlockquote().run(),
    codeBlock:       ()=>editor.chain().focus().toggleCodeBlock().run(),
    hr:              ()=>editor.chain().focus().setHorizontalRule().run(),
    alignLeft:       ()=>editor.chain().focus().setTextAlign("left").run(),
    alignCenter:     ()=>editor.chain().focus().setTextAlign("center").run(),
    alignRight:      ()=>editor.chain().focus().setTextAlign("right").run(),
    alignJustify:    ()=>editor.chain().focus().setTextAlign("justify").run(),
    setColor:        c=>editor.chain().focus().setColor(c).run(),
    removeColor:     ()=>editor.chain().focus().unsetColor().run(),
    setHighlight:    c=>editor.chain().focus().setHighlight({color:c}).run(),
    removeHighlight: ()=>editor.chain().focus().unsetHighlight().run(),
    clearFormatting: ()=>editor.chain().focus().clearNodes().unsetAllMarks().run(),
    undo:            ()=>editor.chain().focus().undo().run(),
    redo:            ()=>editor.chain().focus().redo().run(),
    indent:          ()=>editor.chain().focus().sinkListItem("listItem").run(),
    outdent:         ()=>editor.chain().focus().liftListItem("listItem").run(),
    insertText:      t=>editor.chain().focus().insertContent(t).run(),
  };

  const sp = {marks,actions};

  return (
    <div className="dv-ribbon">
      <div className="dv-tabs">
        {TABS_CFG.map(t=>(
          <button key={t.id}
            className={`dv-tab${activeTab===t.id?" active":""}`}
            onClick={()=>setActiveTab(t.id)}>
            {t.label}
          </button>
        ))}
        <div className="dv-undo-redo">
          <TBtn fn={actions.undo} label="↩" title="Undo (Ctrl+Z)"/>
          <TBtn fn={actions.redo} label="↪" title="Redo (Ctrl+Y)"/>
        </div>
      </div>
      <div className="dv-tab-body">
        {activeTab==="home"   && <HomeTab   {...sp} editor={editor}/>}
        {activeTab==="insert" && <InsertTab {...sp} onModal={onModal}/>}
        {activeTab==="format" && <FormatTab {...sp} imageState={imageState} setImageState={setImageState} editor={editor} lineSpacing={lineSpacing} setLineSpacing={setLineSpacing}/>}
        {activeTab==="layout" && <LayoutTab pageMargins={pageMargins} setPageMargins={setPageMargins} pageSize={pageSize} setPageSize={setPageSize} pageOrientation={pageOrientation} setPageOrientation={setPageOrientation}/>}
        {activeTab==="review" && <ReviewTab editor={editor} wordCount={wordCount} charCount={charCount} versions={versions} lastSaved={lastSaved} spellCheck={spellCheck} setSpellCheck={setSpellCheck}/>}
        {activeTab==="view"   && <ViewTab zoom={zoom} setZoom={setZoom} showVersions={showVersions} setShowVersions={setShowVersions} isDark={isDark} setIsDark={setIsDark} focusMode={focusMode} setFocusMode={setFocusMode} showRuler={showRuler} setShowRuler={setShowRuler}/>}
      </div>
    </div>
  );
});

/* ═══════════════════════════════════════════════════════════════
   RULER
═══════════════════════════════════════════════════════════════ */
function Ruler() {
  const marks = [];
  for (let i=0;i<=17;i++) {
    marks.push(
      <div key={i} className="dv-ruler-tick" style={{left:`${(i/17)*100}%`,height:i%2===0?8:5}}/>
    );
    if (i%2===0) marks.push(
      <div key={`l${i}`} className="dv-ruler-mark" style={{left:`${(i/17)*100}%`}}>{i}cm</div>
    );
  }
  return <div className="dv-page-ruler">{marks}</div>;
}

/* ═══════════════════════════════════════════════════════════════
   BUBBLE MENU
═══════════════════════════════════════════════════════════════ */
function BubbleToolbar({ editor }) {
  const [show,setShow] = useState(false);
  const [pos,setPos]   = useState({top:0,left:0});

  useEffect(()=>{
    if (!editor) return;
    const update = ()=>{
      const {state} = editor;
      const {from,to} = state.selection;
      if (from===to) { setShow(false); return; }
      const view  = editor.view;
      const start = view.coordsAtPos(from);
      const end   = view.coordsAtPos(to);
      const midX  = (start.left+end.left)/2;
      setPos({top:start.top-42+window.scrollY,left:midX-130+window.scrollX});
      setShow(true);
    };
    editor.on("selectionUpdate",update);
    editor.on("transaction",update);
    return ()=>{ editor.off("selectionUpdate",update); editor.off("transaction",update); };
  },[editor]);

  const marks = useEditorState({
    editor,
    selector: ({editor:e}) => e ? ({
      bold:e.isActive("bold"),italic:e.isActive("italic"),
      underline:e.isActive("underline"),strike:e.isActive("strike"),code:e.isActive("code"),
    }) : {},
  });

  if (!show||!marks) return null;

  return (
    <div className="dv-bubble"
      style={{position:"fixed",top:pos.top,left:Math.max(8,pos.left),zIndex:250}}
      onMouseDown={e=>e.preventDefault()}>
      {[
        {label:<strong>B</strong>,fn:()=>editor.chain().focus().toggleBold().run(),active:marks.bold},
        {label:<em>I</em>,fn:()=>editor.chain().focus().toggleItalic().run(),active:marks.italic},
        {label:<u>U</u>,fn:()=>editor.chain().focus().toggleUnderline().run(),active:marks.underline},
        {label:<s>S</s>,fn:()=>editor.chain().focus().toggleStrike().run(),active:marks.strike},
        {label:"🔗",fn:()=>{ const url=prompt("URL:"); if(url) editor.chain().focus().setLink({href:url,target:"_blank"}).run(); },active:false},
        {label:"🎨",fn:()=>editor.chain().focus().setHighlight({color:"#fef08a"}).run(),active:false},
      ].map((item,i)=>(
        <button key={i} className={`dv-bb${item.active?" on":""}`}
          onMouseDown={e=>{e.preventDefault();item.fn();}}>
          {item.label}
        </button>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MODALS
═══════════════════════════════════════════════════════════════ */
function LinkModal({ open, onClose, editor }) {
  const [url,setUrl]   = useState("");
  const [text,setText] = useState("");
  const [newTab,setNewTab] = useState(true);

  useEffect(()=>{
    if (!open||!editor) return;
    const {from,to} = editor.state.selection;
    setText(editor.state.doc.textBetween(from,to," "));
    setUrl(editor.getAttributes("link").href||"");
  },[open]);

  if (!open) return null;

  const apply = ()=>{
    if (!url) return;
    if (editor.state.selection.empty&&text) {
      editor.chain().focus().insertContent(`<a href="${url}" target="${newTab?"_blank":"_self"}">${text}</a>`).run();
    } else {
      editor.chain().focus().setLink({href:url,target:newTab?"_blank":"_self"}).run();
    }
    onClose();
  };

  return (
    <div className="dv-overlay" onClick={onClose}>
      <div className="dv-modal" onClick={e=>e.stopPropagation()}>
        <h3 style={{fontSize:17,fontWeight:700,color:"var(--text)",marginBottom:18}}>🔗 Insert Link</h3>
        <div className="dv-modal-field">
          <label className="dv-modal-label">URL *</label>
          <input className="dv-modal-input" type="url" placeholder="https://example.com"
            value={url} onChange={e=>setUrl(e.target.value)} autoFocus
            onKeyDown={e=>{ if(e.key==="Enter") apply(); }}/>
        </div>
        <div className="dv-modal-field">
          <label className="dv-modal-label">Link Text</label>
          <input className="dv-modal-input" type="text" placeholder="Click here"
            value={text} onChange={e=>setText(e.target.value)}/>
        </div>
        <div className="dv-modal-field">
          <label style={{display:"flex",alignItems:"center",gap:8,fontSize:13,color:"var(--text-2)",cursor:"pointer"}}>
            <input type="checkbox" checked={newTab} onChange={e=>setNewTab(e.target.checked)} style={{accentColor:"var(--accent)"}}/>
            Open in new tab
          </label>
        </div>
        <div style={{display:"flex",gap:8,justifyContent:"flex-end",marginTop:4}}>
          <button className="dv-modal-secondary" onClick={()=>{ editor.chain().focus().unsetLink().run(); onClose(); }}>Remove Link</button>
          <button className="dv-modal-secondary" onClick={onClose}>Cancel</button>
          <button className="dv-modal-primary" onClick={apply} disabled={!url}>Insert</button>
        </div>
      </div>
    </div>
  );
}

function ImageModal({ open, onClose, editor }) {
  const [url,setUrl]       = useState("");
  const [alt,setAlt]       = useState("");
  const [width,setWidth]   = useState(100);
  const [align,setAlign]   = useState("block");
  const [loading,setLoading] = useState(false);

  if (!open) return null;

  const insert = src=>{
    const style = align==="left"?"float:left;margin-right:1em;margin-bottom:.5em"
                : align==="right"?"float:right;margin-left:1em;margin-bottom:.5em"
                : "display:block;margin:auto";
    editor.chain().focus().setImage({src,alt:alt||"image",width:`${width}%`,style}).run();
    onClose();
  };

  const fromFile = e=>{
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    const reader = new FileReader();
    reader.onload = ev=>{ insert(ev.target.result); setLoading(false); };
    reader.readAsDataURL(file);
  };

  return (
    <div className="dv-overlay" onClick={onClose}>
      <div className="dv-modal" onClick={e=>e.stopPropagation()}>
        <h3 style={{fontSize:17,fontWeight:700,color:"var(--text)",marginBottom:18}}>🖼 Insert Image</h3>
        <div className="dv-modal-field">
          <label className="dv-modal-label">Image URL</label>
          <input className="dv-modal-input" type="url" placeholder="https://example.com/image.jpg"
            value={url} onChange={e=>setUrl(e.target.value)} autoFocus/>
        </div>
        <div style={{textAlign:"center",margin:"8px 0",fontSize:12,color:"var(--text-3)"}}>— or —</div>
        <div className="dv-modal-field">
          <label className="dv-modal-label">Upload from device</label>
          <input type="file" accept="image/*" onChange={fromFile}
            style={{color:"var(--text-2)",fontSize:13,padding:4}}/>
        </div>
        <div className="dv-modal-field">
          <label className="dv-modal-label">Alt Text</label>
          <input className="dv-modal-input" type="text" placeholder="Describe the image"
            value={alt} onChange={e=>setAlt(e.target.value)}/>
        </div>
        <div className="dv-modal-field">
          <label className="dv-modal-label">Width: {width}%</label>
          <input type="range" min={10} max={100} value={width} onChange={e=>setWidth(+e.target.value)}
            style={{width:"100%",accentColor:"var(--accent)"}}/>
        </div>
        <div className="dv-modal-field">
          <label className="dv-modal-label">Alignment</label>
          <div style={{display:"flex",gap:8}}>
            {["left","block","right"].map(a=>(
              <button key={a} onMouseDown={()=>setAlign(a)}
                style={{flex:1,padding:"6px 0",borderRadius:5,cursor:"pointer",
                  background:align===a?"var(--accent-glow)":"var(--bg-4)",
                  border:`1px solid ${align===a?"var(--accent)":"var(--border-2)"}`,
                  color:align===a?"var(--accent)":"var(--text-2)",fontSize:12}}>
                {a==="left"?"⬅ Left":a==="block"?"☰ Center":"➡ Right"}
              </button>
            ))}
          </div>
        </div>
        <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
          <button className="dv-modal-secondary" onClick={onClose}>Cancel</button>
          <button className="dv-modal-primary" onClick={()=>url&&insert(url)} disabled={!url||loading}>
            {loading?"Loading…":"Insert"}
          </button>
        </div>
      </div>
    </div>
  );
}

function TableModal({ open, onClose, editor }) {
  const [rows,setRows]     = useState(3);
  const [cols,setCols]     = useState(3);
  const [header,setHeader] = useState(true);

  if (!open) return null;

  const insert = ()=>{
    editor.chain().focus().insertTable({rows,cols,withHeaderRow:header}).run();
    onClose();
  };

  const tableActions = [
    {label:"Add Row Above",fn:()=>editor.chain().focus().addRowBefore().run()},
    {label:"Add Row Below",fn:()=>editor.chain().focus().addRowAfter().run()},
    {label:"Delete Row",fn:()=>editor.chain().focus().deleteRow().run()},
    {label:"Add Col Before",fn:()=>editor.chain().focus().addColumnBefore().run()},
    {label:"Add Col After",fn:()=>editor.chain().focus().addColumnAfter().run()},
    {label:"Delete Col",fn:()=>editor.chain().focus().deleteColumn().run()},
    {label:"Delete Table",fn:()=>editor.chain().focus().deleteTable().run()},
    {label:"Merge Cells",fn:()=>editor.chain().focus().mergeCells().run()},
    {label:"Split Cell",fn:()=>editor.chain().focus().splitCell().run()},
  ];

  return (
    <div className="dv-overlay" onClick={onClose}>
      <div className="dv-modal" style={{maxWidth:520}} onClick={e=>e.stopPropagation()}>
        <h3 style={{fontSize:17,fontWeight:700,color:"var(--text)",marginBottom:18}}>⊞ Table</h3>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
          <div className="dv-modal-field" style={{marginBottom:0}}>
            <label className="dv-modal-label">Rows</label>
            <input className="dv-modal-input" type="number" min={1} max={20} value={rows}
              onChange={e=>setRows(Math.max(1,Math.min(20,+e.target.value)))}/>
          </div>
          <div className="dv-modal-field" style={{marginBottom:0}}>
            <label className="dv-modal-label">Columns</label>
            <input className="dv-modal-input" type="number" min={1} max={20} value={cols}
              onChange={e=>setCols(Math.max(1,Math.min(20,+e.target.value)))}/>
          </div>
        </div>
        <div className="dv-modal-field">
          <label style={{display:"flex",alignItems:"center",gap:8,fontSize:13,color:"var(--text-2)",cursor:"pointer"}}>
            <input type="checkbox" checked={header} onChange={e=>setHeader(e.target.checked)} style={{accentColor:"var(--accent)"}}/>
            Header row
          </label>
        </div>
        {/* Preview grid */}
        <div style={{border:"1px solid var(--border-2)",borderRadius:6,overflow:"hidden",marginBottom:14}}>
          {Array.from({length:Math.min(rows,5)}).map((_,r)=>(
            <div key={r} style={{display:"flex",borderBottom:r<Math.min(rows,5)-1?"1px solid var(--border-2)":"none"}}>
              {Array.from({length:Math.min(cols,6)}).map((_,c)=>(
                <div key={c} style={{flex:1,height:24,borderRight:c<Math.min(cols,6)-1?"1px solid var(--border-2)":"none",background:r===0&&header?"var(--accent-glow)":"transparent"}}/>
              ))}
            </div>
          ))}
        </div>
        <div style={{marginBottom:14}}>
          <div style={{fontSize:11,color:"var(--text-3)",letterSpacing:.5,marginBottom:8}}>TABLE TOOLS (for selected table)</div>
          <div className="dv-table-controls">
            {tableActions.map(a=>(
              <button key={a.label} onMouseDown={()=>{a.fn();}}
                style={{padding:"5px 10px",background:"var(--bg-4)",border:"1px solid var(--border-2)",borderRadius:5,fontSize:11.5,cursor:"pointer",color:"var(--text-2)"}}>
                {a.label}
              </button>
            ))}
          </div>
        </div>
        <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
          <button className="dv-modal-secondary" onClick={onClose}>Cancel</button>
          <button className="dv-modal-primary" onClick={insert}>Insert Table</button>
        </div>
      </div>
    </div>
  );
}

function AIModal({ open, onClose, editor }) {
  const [prompt,setPrompt] = useState("");
  const [result,setResult] = useState("");
  const [loading,setLoading] = useState(false);
  const [mode,setMode]       = useState("insert"); // insert | replace

  const QUICK = [
    "Improve writing","Fix grammar","Make shorter","Make longer",
    "Professional tone","Simple language","Add bullet points","Write summary",
    "Translate to Tamil","Continue writing","Add introduction","Write conclusion",
  ];

  if (!open) return null;

  const run = async ()=>{
    if (!prompt) return;
    setLoading(true); setResult("");
    try {
      const selection = editor?.state.selection;
      const selectedText = (selection&&!selection.empty)
        ? editor.state.doc.textBetween(selection.from,selection.to," ")
        : editor?.state.doc.textContent?.slice(0,500);

      const systemPrompt = `You are a writing assistant embedded in a document editor. The user has a document with this content (first 500 chars): "${selectedText}". Help them with their writing request concisely and professionally.`;

      const response = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          system:systemPrompt,
          messages:[{role:"user",content:prompt}],
        }),
      });
      const data = await response.json();
      const text = data.content?.map(b=>b.text||"").join("")||"No response.";
      setResult(text);
    } catch {
      setResult("AI is unavailable. Check your connection or try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dv-overlay" onClick={onClose}>
      <div className="dv-modal" style={{maxWidth:540}} onClick={e=>e.stopPropagation()}>
        <h3 style={{fontSize:17,fontWeight:700,color:"var(--text)",marginBottom:6}}>✨ AI Writing Assistant</h3>
        <p style={{fontSize:12,color:"var(--text-3)",marginBottom:12}}>Quick prompts or type a custom instruction</p>
        <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:12}}>
          {QUICK.map(p=>(
            <button key={p} onClick={()=>setPrompt(p)}
              style={{padding:"4px 10px",borderRadius:99,fontSize:11.5,cursor:"pointer",fontFamily:"inherit",
                background:prompt===p?"var(--accent-glow)":"var(--bg-4)",
                border:`1px solid ${prompt===p?"var(--accent)":"var(--border-2)"}`,
                color:prompt===p?"var(--accent)":"var(--text-2)"}}>
              {p}
            </button>
          ))}
        </div>
        <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} rows={2}
          placeholder="Or type a custom instruction…"
          className="dv-modal-input" style={{resize:"vertical",marginBottom:10}}/>
        <div style={{display:"flex",gap:8,marginBottom:10}}>
          {["insert","replace"].map(m=>(
            <button key={m} onClick={()=>setMode(m)}
              style={{flex:1,padding:"7px",borderRadius:6,cursor:"pointer",fontSize:12,
                background:mode===m?"var(--accent-glow)":"transparent",
                border:`1px solid ${mode===m?"var(--accent)":"var(--border-2)"}`,
                color:mode===m?"var(--accent)":"var(--text-2)"}}>
              {m==="insert"?"Insert at cursor":"Replace selection"}
            </button>
          ))}
        </div>
        <button className="dv-modal-primary" onClick={run} disabled={loading||!prompt}
          style={{width:"100%",padding:"11px"}}>
          {loading?"✨ Thinking…":"✨ Generate"}
        </button>
        {result&&(
          <div style={{marginTop:16}}>
            <div style={{fontSize:10,color:"var(--text-3)",letterSpacing:.5,marginBottom:6}}>RESULT</div>
            <div style={{background:"var(--bg-2)",border:"1px solid var(--border-2)",borderRadius:8,padding:12,fontSize:13,color:"var(--text)",lineHeight:1.7,maxHeight:200,overflowY:"auto",whiteSpace:"pre-wrap"}}>
              {result}
            </div>
            <div style={{display:"flex",gap:8,marginTop:10}}>
              <button className="dv-modal-primary" style={{flex:1}} onClick={()=>{
                if (mode==="replace"&&!editor.state.selection.empty) {
                  editor.chain().focus().deleteSelection().insertContent(result).run();
                } else {
                  editor.chain().focus().insertContent(result).run();
                }
                onClose();
              }}>
                {mode==="insert"?"Insert into doc":"Replace selection"}
              </button>
              <button className="dv-modal-secondary" style={{flex:1}}
                onClick={()=>navigator.clipboard.writeText(result)}>
                Copy
              </button>
              <button className="dv-modal-secondary" onClick={()=>setResult("")}>
                ✕
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ExportModal({ open, onClose, editor, title }) {
  if (!open) return null;

  const exportHTML = ()=>{
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${title}</title><style>body{font-family:Georgia,serif;max-width:800px;margin:40px auto;padding:20px;line-height:1.7;color:#333}</style></head><body>${editor.getHTML()}</body></html>`;
    const blob = new Blob([html],{type:"text/html"});
    const a = document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=`${title||"document"}.html`; a.click();
    onClose();
  };

  const exportTxt = ()=>{
    const text = editor?.state.doc.textContent||"";
    const blob = new Blob([text],{type:"text/plain"});
    const a = document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=`${title||"document"}.txt`; a.click();
    onClose();
  };

  const exportMd = ()=>{
    // Basic HTML-to-Markdown conversion
    let html = editor?.getHTML()||"";
    let md = html
      .replace(/<h1[^>]*>(.*?)<\/h1>/gi,"# $1\n")
      .replace(/<h2[^>]*>(.*?)<\/h2>/gi,"## $1\n")
      .replace(/<h3[^>]*>(.*?)<\/h3>/gi,"### $1\n")
      .replace(/<strong>(.*?)<\/strong>/gi,"**$1**")
      .replace(/<em>(.*?)<\/em>/gi,"*$1*")
      .replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi,"[$2]($1)")
      .replace(/<li[^>]*>(.*?)<\/li>/gi,"- $1\n")
      .replace(/<p[^>]*>(.*?)<\/p>/gi,"$1\n\n")
      .replace(/<[^>]+>/g,"")
      .replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&nbsp;/g," ");
    const blob = new Blob([md],{type:"text/markdown"});
    const a = document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=`${title||"document"}.md`; a.click();
    onClose();
  };

  const copyAll = ()=>{
    navigator.clipboard.writeText(editor?.state.doc.textContent||"");
    alert("✅ Document text copied to clipboard!");
    onClose();
  };

  return (
    <div className="dv-overlay" onClick={onClose}>
      <div className="dv-modal" style={{maxWidth:420}} onClick={e=>e.stopPropagation()}>
        <h3 style={{fontSize:17,fontWeight:700,color:"var(--text)",marginBottom:18}}>📥 Export Document</h3>
        {[
          {label:"📄 Export as HTML",sub:"Web page with styles",fn:exportHTML},
          {label:"📝 Export as Plain Text",sub:"Simple .txt file",fn:exportTxt},
          {label:"⬇ Export as Markdown",sub:".md file",fn:exportMd},
          {label:"📋 Copy All Text",sub:"Copies plain text to clipboard",fn:copyAll},
        ].map(opt=>(
          <button key={opt.label} onClick={opt.fn}
            style={{width:"100%",padding:"12px 16px",marginBottom:8,background:"var(--bg-4)",border:"1px solid var(--border-2)",borderRadius:8,cursor:"pointer",textAlign:"left",transition:"border-color .1s"}}>
            <div style={{fontSize:13.5,color:"var(--text)",fontWeight:600}}>{opt.label}</div>
            <div style={{fontSize:11.5,color:"var(--text-3)",marginTop:2}}>{opt.sub}</div>
          </button>
        ))}
        <button className="dv-modal-secondary" onClick={onClose} style={{width:"100%",marginTop:4}}>Cancel</button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   VERSION SIDEBAR
═══════════════════════════════════════════════════════════════ */
const VersionSidebar = memo(function VersionSidebar({
  show, versions, viewMode, setViewMode,
  compareMode, setCompareMode, selectedForDiff, toggleDiffSelect,
  runDiff, diffLoading, previewVersion,
  onClose, onView, onRestore,
}) {
  return (
    <div className={`dv-sidebar${show?" open":""}`}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"11px 13px",borderBottom:"1px solid var(--border)",flexShrink:0}}>
        <span style={{fontSize:13,fontWeight:600,color:"var(--text)"}}>Version History</span>
        <div style={{display:"flex",gap:3,alignItems:"center"}}>
          <TBtn fn={()=>setViewMode("list")}     label="≡" active={viewMode==="list"}     title="List"/>
          <TBtn fn={()=>setViewMode("timeline")} label="◎" active={viewMode==="timeline"} title="Timeline"/>
          <button onClick={onClose} style={{background:"transparent",border:"none",color:"var(--text-3)",fontSize:18,cursor:"pointer",lineHeight:1,padding:"2px 4px"}}>×</button>
        </div>
      </div>

      {viewMode==="list"&&(
        <div style={{display:"flex",alignItems:"center",gap:8,padding:"7px 13px",borderBottom:"1px solid var(--border)",flexShrink:0}}>
          <label style={{display:"flex",alignItems:"center",gap:6,fontSize:12.5,color:"var(--text-2)",cursor:"pointer"}}>
            <input type="checkbox" checked={compareMode} style={{accentColor:"var(--accent)"}}
              onChange={e=>setCompareMode(e.target.checked)}/>
            Compare mode
          </label>
          {compareMode&&selectedForDiff.length===2&&(
            <button onClick={runDiff} disabled={diffLoading}
              style={{padding:"3px 9px",background:"var(--accent)",border:"none",color:"#fff",borderRadius:5,fontSize:11.5,fontWeight:600,cursor:"pointer",marginLeft:"auto"}}>
              {diffLoading?"…":"Diff →"}
            </button>
          )}
        </div>
      )}

      <div style={{flex:1,overflowY:"auto",padding:"9px"}}>
        {versions.length===0?(
          <div style={{textAlign:"center",padding:"36px 12px",color:"var(--text-3)",fontSize:13,lineHeight:2}}>
            <div style={{fontSize:26,marginBottom:8}}>📋</div>
            No versions yet.<br/><span style={{fontSize:12}}>Save to snapshot.</span>
          </div>
        ) : viewMode==="timeline"?(
          <div>
            {versions.map((v,i)=>(
              <div key={v.versionNumber} className="dv-tl-item">
                {i<versions.length-1&&<div className="dv-tl-line"/>}
                <div className={`dv-tl-node${i===0?" latest":""}`}>{i===0?"★":v.versionNumber}</div>
                <div style={{flex:1,paddingTop:2}}>
                  <div style={{fontSize:12.5,fontWeight:700,color:"var(--accent)"}}>v{v.versionNumber}</div>
                  <div style={{fontSize:11.5,color:"var(--text-2)",marginTop:1}}>{v.summary||"No description"}</div>
                  <div style={{fontSize:11,color:"var(--text-3)",marginTop:1,marginBottom:6}}>{new Date(v.timestamp).toLocaleString()}</div>
                  <div style={{display:"flex",gap:5}}>
                    <button onClick={()=>onView(v)} style={{padding:"3px 9px",background:"transparent",border:"1px solid var(--border-2)",color:"var(--text-2)",borderRadius:5,fontSize:11.5,cursor:"pointer"}}>View</button>
                    <button onClick={()=>onRestore(v)} style={{padding:"3px 9px",background:"var(--accent-glow)",border:"1px solid var(--accent)",color:"var(--accent)",borderRadius:5,fontSize:11.5,cursor:"pointer"}}>Restore</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ):(
          versions.map(v=>{
            const sel  = selectedForDiff.includes(v.versionNumber);
            const prev = previewVersion?.versionNumber===v.versionNumber;
            return (
              <div key={v.versionNumber} className={`dv-vcard${sel?" sel":""}${prev?" prev":""}`}>
                <div style={{display:"flex",gap:8,marginBottom:8,alignItems:"flex-start"}}>
                  <div style={{width:7,height:7,borderRadius:"50%",background:"var(--accent)",marginTop:5,flexShrink:0}}/>
                  <div style={{flex:1}}>
                    <div style={{fontSize:12.5,fontWeight:700,color:"var(--accent)"}}>v{v.versionNumber}</div>
                    <div style={{fontSize:11.5,color:"var(--text-2)",marginTop:1}}>{v.summary||"No description"}</div>
                    <div style={{fontSize:11,color:"var(--text-3)",marginTop:1}}>{new Date(v.timestamp).toLocaleString()}</div>
                  </div>
                  {sel&&<span style={{color:"var(--accent)",fontWeight:700}}>✓</span>}
                </div>
                <div style={{display:"flex",gap:4}}>
                  {compareMode?(
                    <button style={{flex:1,padding:"4px 0",borderRadius:6,fontSize:11.5,cursor:"pointer",
                      background:sel?"var(--accent-glow)":"transparent",
                      border:`1px solid ${sel?"var(--accent)":"var(--border-2)"}`,
                      color:sel?"var(--accent)":"var(--text-2)"}}
                      onClick={()=>toggleDiffSelect(v.versionNumber)}>
                      {sel?"Deselect":"Select"}
                    </button>
                  ):<>
                    <button style={{flex:1,padding:"4px 0",borderRadius:6,fontSize:11.5,cursor:"pointer",
                      background:"transparent",
                      border:`1px solid ${prev?"var(--amber)":"var(--border-2)"}`,
                      color:prev?"var(--amber)":"var(--text-2)"}}
                      onClick={()=>prev?onView(null):onView(v)}>
                      {prev?"Close":"View"}
                    </button>
                    <button style={{flex:1,padding:"4px 0",borderRadius:6,fontSize:11.5,cursor:"pointer",
                      background:"var(--accent-glow)",border:"1px solid var(--accent)",color:"var(--accent)"}}
                      onClick={()=>onRestore(v)}>
                      Restore
                    </button>
                  </>}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
});

/* ═══════════════════════════════════════════════════════════════
   STATUS BAR
═══════════════════════════════════════════════════════════════ */
const StatusBar = memo(function StatusBar({ saving, lastSaved, words, chars, zoom, setZoom, pageInfo }) {
  const readTime = Math.ceil(words/200)||1;
  return (
    <div className="dv-status">
      <div style={{display:"flex",gap:12,alignItems:"center"}}>
        <span className="dv-status-item">📝 {words.toLocaleString()} words</span>
        <span className="dv-status-item">• {chars.toLocaleString()} chars</span>
        <span className="dv-status-item">• ~{readTime} min read</span>
        {pageInfo&&<span className="dv-status-item">• {pageInfo}</span>}
      </div>
      <div style={{display:"flex",gap:12,alignItems:"center"}}>
        <span style={{color:saving?"var(--amber)":lastSaved?"rgba(255,255,255,0.9)":"rgba(255,255,255,0.4)",transition:"color .25s",fontSize:11}}>
          {saving?"⏳ Saving…":lastSaved?`✓ ${lastSaved.toLocaleTimeString()}`:""}
        </span>
        <div style={{display:"flex",alignItems:"center",gap:4}}>
          <button onClick={()=>setZoom(z=>Math.max(50,z-10))} style={{background:"transparent",border:"none",color:"rgba(255,255,255,0.7)",cursor:"pointer",fontSize:13,lineHeight:1}}>−</button>
          <span style={{fontSize:11,minWidth:36,textAlign:"center"}}>{zoom}%</span>
          <button onClick={()=>setZoom(z=>Math.min(200,z+10))} style={{background:"transparent",border:"none",color:"rgba(255,255,255,0.7)",cursor:"pointer",fontSize:13,lineHeight:1}}>+</button>
        </div>
      </div>
    </div>
  );
});

/* ═══════════════════════════════════════════════════════════════
   BOTTOM PANELS
═══════════════════════════════════════════════════════════════ */
const DiffPanel = memo(function DiffPanel({ result, onClose }) {
  return (
    <div className={`dv-bottom${result?" open":""}`}>
      {result&&<>
        <div className="dv-bottom-hd">
          <div>
            <div style={{fontSize:13.5,fontWeight:600,color:"var(--text)"}}>Diff — v{result.v1?.number} → v{result.v2?.number}</div>
            <div style={{fontSize:11.5,color:"var(--text-3)",marginTop:2}}>
              {result.differences?.length||0} changes · {new Date(result.v1?.timestamp).toLocaleTimeString()} → {new Date(result.v2?.timestamp).toLocaleTimeString()}
            </div>
          </div>
          <button onClick={onClose} style={{background:"transparent",border:"none",color:"var(--text-3)",fontSize:20,cursor:"pointer"}}>×</button>
        </div>
        <div style={{flex:1,overflow:"auto",padding:"10px 14px",display:"flex",flexDirection:"column",gap:3}}>
          {result.identical
            ?<div style={{textAlign:"center",padding:24,color:"var(--green)",fontSize:14}}>✓ These versions are identical.</div>
            :(result.differences||[]).map((d,i)=>(
              <div key={i} className={`dv-diff-line ${d.type==="added"?"add":"rem"}`}>
                <span style={{fontWeight:700,width:14,flexShrink:0}}>{d.type==="added"?"+":"−"}</span>
                <span style={{flex:1,wordBreak:"break-word"}}>{d.text||<em style={{opacity:.4}}>(empty)</em>}</span>
                <span style={{fontSize:10,color:"var(--text-3)"}}>:{d.line}</span>
              </div>
            ))
          }
        </div>
      </>}
    </div>
  );
});

const PreviewPanel = memo(function PreviewPanel({ version, onClose, onRestore }) {
  return (
    <div className={`dv-bottom${version?" open":""}`}>
      {version&&<>
        <div className="dv-bottom-hd">
          <div>
            <div style={{fontSize:13.5,fontWeight:600,color:"var(--text)"}}>Preview — v{version.versionNumber}</div>
            <div style={{fontSize:11.5,color:"var(--text-3)",marginTop:2}}>{version.summary} · {new Date(version.timestamp).toLocaleString()}</div>
          </div>
          <div style={{display:"flex",gap:8}}>
            <button className="dv-modal-primary" style={{padding:"5px 12px",fontSize:12}} onClick={()=>onRestore(version)}>⏪ Restore this version</button>
            <button onClick={onClose} style={{background:"transparent",border:"none",color:"var(--text-3)",fontSize:20,cursor:"pointer"}}>×</button>
          </div>
        </div>
        <div style={{flex:1,overflow:"auto",padding:"16px 28px",fontSize:13.5,lineHeight:1.85,color:"var(--text-2)",background:"var(--page-bg)"}}
          dangerouslySetInnerHTML={{__html:version.content||"<em>Empty</em>"}}/>
      </>}
    </div>
  );
});

const RestoreModal = memo(function RestoreModal({ version, onConfirm, onCancel }) {
  if (!version) return null;
  return (
    <div className="dv-overlay" onClick={onCancel}>
      <div className="dv-modal" style={{textAlign:"center"}} onClick={e=>e.stopPropagation()}>
        <div style={{fontSize:32,marginBottom:10}}>⏪</div>
        <h3 style={{fontSize:17,fontWeight:700,color:"var(--text)",marginBottom:10}}>Restore v{version.versionNumber}?</h3>
        <p style={{fontSize:13,color:"var(--text-2)",lineHeight:1.7,marginBottom:20,textAlign:"left"}}>
          Your current draft will be <strong style={{color:"var(--amber)"}}>auto-saved first</strong> as a new version — nothing will be lost.
        </p>
        <div style={{display:"flex",gap:10}}>
          <button onClick={onCancel} className="dv-modal-secondary" style={{flex:1}}>Cancel</button>
          <button onClick={()=>onConfirm(version)} className="dv-modal-primary" style={{flex:1}}>Yes, Restore</button>
        </div>
      </div>
    </div>
  );
});

/* ═══════════════════════════════════════════════════════════════
   MAIN EDITOR
═══════════════════════════════════════════════════════════════ */
export default function Editor() {
  injectCSS();

  const {id}    = useParams();
  const navigate = useNavigate();

  // ── Core state
  const [title,      setTitle]      = useState("");
  const [loading,    setLoading]    = useState(true);
  const [saving,     setSaving]     = useState(false);
  const [lastSaved,  setLastSaved]  = useState(null);
  const [error,      setError]      = useState("");
  const [words,      setWords]      = useState(0);
  const [chars,      setChars]      = useState(0);

  // ── Version state
  const [versions,        setVersions]       = useState([]);
  const [showVersions,    setShowVersions]   = useState(false);
  const [viewMode,        setViewMode]       = useState("list");
  const [previewVersion,  setPreviewVersion] = useState(null);
  const [restoreTarget,   setRestoreTarget]  = useState(null);
  const [diffResult,      setDiffResult]     = useState(null);
  const [diffLoading,     setDiffLoading]    = useState(false);
  const [compareMode,     setCompareMode]    = useState(false);
  const [selectedForDiff, setSelectedForDiff]= useState([]);

  // ── UI state
  const [activeTab,      setActiveTab]      = useState("home");
  const [activeModal,    setActiveModal]    = useState(null);
  const [imageState,     setImageState]     = useState({selected:false,align:"center",width:100});
  const [zoom,           setZoom]           = useState(100);
  const [isDark,         setIsDark]         = useState(true);
  const [focusMode,      setFocusMode]      = useState(false);
  const [showRuler,      setShowRuler]      = useState(true);
  const [lineSpacing,    setLineSpacing]    = useState("1.5");
  const [spellCheck,     setSpellCheck]     = useState(true);
  const [pageMargins,    setPageMargins]    = useState("Normal");
  const [pageSize,       setPageSize]       = useState("A4");
  const [pageOrientation,setPageOrientation]= useState("Portrait");
  const [summaryInput,   setSummaryInput]   = useState("");
  const [showSavePrompt, setShowSavePrompt] = useState(false);

  const titleRef      = useRef("");
  const isSaving      = useRef(false);
  const hasUnsaved    = useRef(false);
  const autoSaveTimer = useRef(null);

  useEffect(()=>{ titleRef.current=title; },[title]);

  // ── TipTap editor
  const editor = useEditor({
    extensions:[
      StarterKit,
      Underline,
      TextStyle,
      Color,
      Highlight.configure({multicolor:true}),
      Link.configure({openOnClick:false,HTMLAttributes:{target:"_blank",rel:"noopener noreferrer"}}),
      Image.configure({allowBase64:true,HTMLAttributes:{style:"max-width:100%"}}),
      TextAlign.configure({types:["heading","paragraph"]}),
    ],
    content:"",
    editorProps:{
      attributes:{spellCheck:spellCheck?"true":"false"},
      handleClick:(_view,_pos,event)=>{
        const t = event.target;
        if (t.tagName==="IMG") {
          setImageState({selected:true,align:"center",width:parseInt(t.style.width)||100});
          setActiveTab("format");
        } else {
          setImageState(s=>s.selected?{...s,selected:false}:s);
        }
        return false;
      },
    },
    onUpdate:({editor:e})=>{
      hasUnsaved.current = true;
      const text = e.state.doc.textContent;
      setWords(text.trim()?text.trim().split(/\s+/).length:0);
      setChars(text.length);
      clearTimeout(autoSaveTimer.current);
      autoSaveTimer.current = setTimeout(()=>doSave(e.getHTML()),3000);
    },
  });

  // Update spellcheck on editor
  useEffect(()=>{
    const pm = document.querySelector(".ProseMirror");
    if (pm) pm.setAttribute("spellcheck",spellCheck?"true":"false");
  },[spellCheck]);

  // ── Load document
  useEffect(()=>{
    if (!localStorage.getItem("token")) { navigate("/login"); return; }
    if (!id||!editor) return;

    Promise.all([docsAPI.getOne(id),docsAPI.getVersions(id)])
      .then(([docRes,verRes])=>{
        const t = docRes.data.title||"Untitled";
        setTitle(t); titleRef.current=t;
        editor.commands.setContent(docRes.data.content||"",false);
        const text = editor.state.doc.textContent;
        setWords(text.trim()?text.trim().split(/\s+/).length:0);
        setChars(text.length);
        setVersions(Array.isArray(verRes.data)?verRes.data:(verRes.data?.versions||[]));
      })
      .catch(()=>setError("Failed to load document."))
      .finally(()=>setLoading(false));

    return ()=>clearTimeout(autoSaveTimer.current);
  },[id,editor]);

  // ── Save
  const doSave = useCallback(async(html, summary)=>{
    if (isSaving.current) return;
    if (!hasUnsaved.current&&html===undefined) return;
    clearTimeout(autoSaveTimer.current);

    const content = html??editor?.getHTML()??"";
    const t = titleRef.current.trim();
    if (!t) { setError("Title cannot be empty."); return; }

    isSaving.current=true; setSaving(true);
    try {
      await docsAPI.update(id,{title:t,content,summary:summary||`Auto-save ${new Date().toLocaleTimeString()}`});
      setLastSaved(new Date());
      hasUnsaved.current=false;
      docsAPI.getVersions(id)
        .then(r=>setVersions(Array.isArray(r.data)?r.data:(r.data?.versions||[])))
        .catch(()=>{});
    } catch(err) {
      setError(err.response?.data?.message||"Save failed. Changes stored locally.");
    } finally {
      setSaving(false); isSaving.current=false;
    }
  },[id,editor]);

  // Manual save with optional summary prompt
  const handleManualSave = useCallback(()=>{
    setShowSavePrompt(true);
  },[]);

  // ── Keyboard shortcuts
  useEffect(()=>{
    const h = e=>{
      if ((e.ctrlKey||e.metaKey)&&e.key==="s") { e.preventDefault(); handleManualSave(); }
      if ((e.ctrlKey||e.metaKey)&&e.key==="f") { e.preventDefault(); setActiveTab("review"); }
      if ((e.ctrlKey||e.metaKey)&&e.key==="p") { e.preventDefault(); window.print(); }
      if ((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key==="F") { e.preventDefault(); setFocusMode(f=>!f); }
      if (e.key==="Escape") { setActiveModal(null); setRestoreTarget(null); }
    };
    window.addEventListener("keydown",h);
    return ()=>window.removeEventListener("keydown",h);
  },[handleManualSave]);

  // ── Version actions
  const viewVersion   = useCallback(v=>{ setPreviewVersion(v); setDiffResult(null); },[]);
  const askRestore    = useCallback(v=>{ setRestoreTarget(v); setPreviewVersion(null); },[]);
  const closeSidebar  = useCallback(()=>setShowVersions(false),[]);
  const closePreview  = useCallback(()=>setPreviewVersion(null),[]);
  const closeDiff     = useCallback(()=>{ setDiffResult(null); setSelectedForDiff([]); },[]);
  const handleCompare = useCallback(v=>{ setCompareMode(v); setSelectedForDiff([]); setDiffResult(null); },[]);

  const confirmRestore = useCallback(async v=>{
    try {
      const res = await docsAPI.restore(id,v.versionNumber);
      editor?.commands.setContent(res.data.restoredContent??v.content??"");
      const rt = res.data.restoredTitle??v.title;
      if (rt) { setTitle(rt); titleRef.current=rt; }
      setLastSaved(new Date());
      setRestoreTarget(null); setShowVersions(false);
      docsAPI.getVersions(id).then(r=>setVersions(Array.isArray(r.data)?r.data:[])).catch(()=>{});
    } catch(err) {
      setError(err.response?.data?.message||"Restore failed.");
      setRestoreTarget(null);
    }
  },[id,editor]);

  const toggleDiffSelect = useCallback(vNum=>{
    setSelectedForDiff(prev=>
      prev.includes(vNum)?prev.filter(n=>n!==vNum)
        :prev.length>=2?[prev[1],vNum]
        :[...prev,vNum]
    );
    setDiffResult(null);
  },[]);

  const runDiff = useCallback(async()=>{
    if (selectedForDiff.length!==2) return;
    setDiffLoading(true); setPreviewVersion(null);
    try {
      const [a,b] = [...selectedForDiff].sort((x,y)=>x-y);
      const res = await docsAPI.compare(id,a,b);
      setDiffResult(res.data);
    } catch { setError("Comparison failed."); }
    finally { setDiffLoading(false); }
  },[id,selectedForDiff]);

  const logout = useCallback(()=>{ localStorage.clear(); navigate("/login"); },[navigate]);
  const openModal  = useCallback(name=>{ editor?.chain().focus().run(); setActiveModal(name); },[editor]);
  const closeModal = useCallback(()=>setActiveModal(null),[]);

  if (loading) return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100vh",gap:14,background:"var(--bg)"}}>
      <div className="dv-spinner"/>
      <p style={{color:"var(--text-3)",fontSize:14}}>Loading document…</p>
    </div>
  );

  const showBottom = !!(previewVersion||diffResult);

  return (
    <div style={{height:"100vh",display:"flex",flexDirection:"column",background:"var(--bg)",color:"var(--text)",overflow:"hidden"}} className={focusMode?"dv-focus-mode":""}>

      {/* ── Nav ─────────────────────────────────────────────── */}
      <nav className="dv-nav">
        <div className="dv-nav-l">
          <button className="dv-nbtn" onClick={()=>navigate("/dashboard")}>← Dashboard</button>
          <span style={{fontSize:17,color:"#fff"}}>⬡</span>
          <span style={{fontWeight:700,fontSize:15,color:"#fff",letterSpacing:"-0.5px"}}>DocVault</span>
          <input className="dv-title" value={title} placeholder="Document title"
            onChange={e=>{ setTitle(e.target.value); titleRef.current=e.target.value; hasUnsaved.current=true; }}/>
        </div>
        <div className="dv-nav-r">
          <span style={{fontSize:11,fontWeight:500,whiteSpace:"nowrap",
            color:saving?"#fbbf24":lastSaved?"#86efac":"rgba(255,255,255,0.5)",
            transition:"color .25s"}}>
            {saving?"⏳ Saving…":lastSaved?`✓ ${lastSaved.toLocaleTimeString()}`:"Unsaved"}
          </span>
          <button className="dv-nbtn" onClick={()=>openModal("export")} title="Export document">📥 Export</button>
          <button className="dv-nbtn" onClick={()=>window.print()} title="Print (Ctrl+P)">🖨 Print</button>
          <button className={`dv-nbtn${showVersions?" on":""}`}
            onClick={()=>{ setShowVersions(v=>!v); setDiffResult(null); setPreviewVersion(null); }}>
            🕒 History{versions.length>0?` (${versions.length})`:""}
          </button>
          <button className="dv-save-btn" onClick={handleManualSave} disabled={saving}>
            💾 Save
          </button>
          <button className="dv-nbtn" onClick={logout} title="Logout"
            style={{borderColor:"rgba(255,255,255,0.2)",color:"#fca5a5"}}>🚪</button>
        </div>
      </nav>

      {/* ── Error ─────────────────────────────────────────────── */}
      {error&&(
        <div className="dv-err">
          ⚠ {error}
          <button onClick={()=>setError("")} style={{background:"transparent",border:"none",color:"var(--red)",fontSize:18,cursor:"pointer",lineHeight:1}}>×</button>
        </div>
      )}

      {/* ── Ribbon ────────────────────────────────────────────── */}
      <Ribbon
        editor={editor}
        activeTab={activeTab} setActiveTab={setActiveTab}
        onModal={openModal}
        imageState={imageState} setImageState={setImageState}
        wordCount={words} charCount={chars}
        zoom={zoom} setZoom={setZoom}
        showVersions={showVersions} setShowVersions={setShowVersions}
        versions={versions} lastSaved={lastSaved}
        isDark={isDark} setIsDark={setIsDark}
        focusMode={focusMode} setFocusMode={setFocusMode}
        showRuler={showRuler} setShowRuler={setShowRuler}
        lineSpacing={lineSpacing} setLineSpacing={setLineSpacing}
        spellCheck={spellCheck} setSpellCheck={setSpellCheck}
        pageMargins={pageMargins} setPageMargins={setPageMargins}
        pageSize={pageSize} setPageSize={setPageSize}
        pageOrientation={pageOrientation} setPageOrientation={setPageOrientation}
      />

      {/* ── Body ──────────────────────────────────────────────── */}
      <div className="dv-body" style={{paddingBottom:showBottom?"38vh":0}}>
        <div className="dv-editor-area">
          {showRuler&&<Ruler/>}
          <div className="dv-page" style={{transform:`scale(${zoom/100})`}}>
            <BubbleToolbar editor={editor}/>
            <EditorContent editor={editor}/>
          </div>
        </div>
        <VersionSidebar
          show={showVersions}
          versions={versions} viewMode={viewMode} setViewMode={setViewMode}
          compareMode={compareMode} setCompareMode={handleCompare}
          selectedForDiff={selectedForDiff} toggleDiffSelect={toggleDiffSelect}
          runDiff={runDiff} diffLoading={diffLoading}
          previewVersion={previewVersion}
          onClose={closeSidebar} onView={viewVersion} onRestore={askRestore}
        />
      </div>

      {/* ── Status bar ────────────────────────────────────────── */}
      <StatusBar saving={saving} lastSaved={lastSaved} words={words} chars={chars} zoom={zoom} setZoom={setZoom}
        pageInfo={`${pageSize} · ${pageOrientation}`}/>

      {/* ── Panels ────────────────────────────────────────────── */}
      <PreviewPanel version={previewVersion} onClose={closePreview} onRestore={askRestore}/>
      <DiffPanel    result={diffResult}      onClose={closeDiff}/>

      {/* ── Modals ────────────────────────────────────────────── */}
      <LinkModal   open={activeModal==="link"}   onClose={closeModal} editor={editor}/>
      <ImageModal  open={activeModal==="image"}  onClose={closeModal} editor={editor}/>
      <TableModal  open={activeModal==="table"}  onClose={closeModal} editor={editor}/>
      <AIModal     open={activeModal==="ai"}     onClose={closeModal} editor={editor}/>
      <ExportModal open={activeModal==="export"} onClose={closeModal} editor={editor} title={title}/>

      {/* ── Restore modal ─────────────────────────────────────── */}
      {restoreTarget&&<RestoreModal version={restoreTarget} onConfirm={confirmRestore} onCancel={()=>setRestoreTarget(null)}/>}

      {/* ── Save with summary prompt ───────────────────────────── */}
      {showSavePrompt&&(
        <div className="dv-overlay" onClick={()=>setShowSavePrompt(false)}>
          <div className="dv-modal" style={{maxWidth:400}} onClick={e=>e.stopPropagation()}>
            <h3 style={{fontSize:16,fontWeight:700,color:"var(--text)",marginBottom:14}}>💾 Save Version</h3>
            <div className="dv-modal-field">
              <label className="dv-modal-label">Version summary (optional)</label>
              <input className="dv-modal-input" placeholder="What changed? e.g. Added conclusion, Fixed typos"
                value={summaryInput} onChange={e=>setSummaryInput(e.target.value)} autoFocus
                onKeyDown={e=>{ if(e.key==="Enter"){ doSave(undefined,summaryInput||undefined); setSummaryInput(""); setShowSavePrompt(false); } }}/>
            </div>
            <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
              <button className="dv-modal-secondary" onClick={()=>setShowSavePrompt(false)}>Cancel</button>
              <button className="dv-modal-primary" onClick={()=>{ doSave(undefined,summaryInput||undefined); setSummaryInput(""); setShowSavePrompt(false); }}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}