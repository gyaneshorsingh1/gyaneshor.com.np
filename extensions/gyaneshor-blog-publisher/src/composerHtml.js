function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getComposerHtml({ initialPost, session, apiBaseUrl, focusBulkPaste = false, initialClipboard = "" }) {
  const initialJson = JSON.stringify(initialPost || null).replace(/</g, "\\u003c");
  const sessionJson = JSON.stringify(session || null).replace(/</g, "\\u003c");
  const apiJson = JSON.stringify(String(apiBaseUrl || "")).replace(/</g, "\\u003c");
  const clipboardJson = JSON.stringify(String(initialClipboard || "")).replace(/</g, "\\u003c");
  const focusBulkJson = JSON.stringify(Boolean(focusBulkPaste));
  const isEdit = Boolean(initialPost);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Gyaneshor Blog Publisher</title>
<style>
  :root {
    --bg: var(--vscode-editor-background, #111318);
    --panel: var(--vscode-sideBar-background, #181c24);
    --border: var(--vscode-panel-border, #2c3340);
    --fg: var(--vscode-editor-foreground, #f1f5f9);
    --muted: var(--vscode-descriptionForeground, #94a3b8);
    --input-bg: var(--vscode-input-background, #0f1218);
    --input-fg: var(--vscode-input-foreground, #f8fafc);
    --input-border: var(--vscode-input-border, #334155);
    --accent: #2563eb;
    --accent-youth: #d94826;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 20px;
    background: var(--bg);
    color: var(--fg);
    font-family: var(--vscode-font-family, system-ui, sans-serif);
    font-size: 13px;
    line-height: 1.5;
  }
  .hidden { display: none !important; }
  .wrap { max-width: 1080px; margin: 0 auto; }

  /* Login Card */
  .login-shell {
    min-height: 76vh;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .login-card {
    width: 100%;
    max-width: 420px;
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 28px;
  }
  .login-icon {
    width: 42px;
    height: 42px;
    border-radius: 12px;
    background: var(--accent);
    color: #fff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: 18px;
    margin-bottom: 14px;
  }
  .login-card h1 { margin: 0; font-size: 20px; letter-spacing: -0.02em; }
  .login-card .sub { color: var(--muted); font-size: 12px; margin: 4px 0 20px; }
  .field { margin-bottom: 14px; }
  .pw-wrap { position: relative; }
  .pw-toggle {
    position: absolute;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
    background: transparent;
    border: 0;
    color: var(--muted);
    cursor: pointer;
    font-size: 11px;
    padding: 3px 6px;
  }
  .pw-toggle:hover { color: var(--fg); }

  header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--border);
    margin-bottom: 18px;
  }
  header h1 { margin: 0; font-size: 20px; letter-spacing: -0.02em; }
  header .sub { color: var(--muted); font-size: 12px; margin-top: 2px; }
  .badge {
    font-size: 11px;
    padding: 4px 10px;
    border-radius: 999px;
    border: 1px solid var(--border);
    color: var(--muted);
  }
  .badge-live { border-color: #10b98166; color: #6ee7b7; }
  .grid {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    gap: 12px;
  }
  .col-12 { grid-column: span 12; }
  .col-8 { grid-column: span 8; }
  .col-6 { grid-column: span 6; }
  .col-4 { grid-column: span 4; }
  .col-3 { grid-column: span 3; }
  @media (max-width: 720px) {
    .col-8, .col-6, .col-4, .col-3 { grid-column: span 12; }
  }
  label {
    display: block;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--muted);
    margin-bottom: 5px;
  }
  input[type="text"], input[type="password"], input[type="date"], input[type="url"], select, textarea {
    width: 100%;
    padding: 9px 11px;
    border-radius: 7px;
    border: 1px solid var(--input-border);
    background: var(--input-bg);
    color: var(--input-fg);
    font-family: inherit;
    font-size: 13px;
    outline: none;
  }
  input:focus, select:focus, textarea:focus { border-color: var(--accent); }
  textarea#content {
    min-height: 300px;
    font-family: var(--vscode-editor-font-family, monospace);
    font-size: 13px;
    line-height: 1.6;
    resize: vertical;
  }
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
    padding: 8px;
    background: var(--panel);
    border: 1px solid var(--border);
    border-bottom: 0;
    border-radius: 8px 8px 0 0;
  }
  .toolbar button {
    padding: 4px 8px;
    border-radius: 4px;
    border: 1px solid var(--border);
    background: transparent;
    color: var(--fg);
    cursor: pointer;
    font-size: 12px;
  }
  .toolbar button:hover { background: rgba(255,255,255,0.08); }
  .toolbar .spacer { flex: 1; }
  .toolbar .tab-active { background: var(--accent); color: #fff; border-color: var(--accent); }
  .editor-shell textarea, .editor-shell #preview {
    border-top-left-radius: 0;
    border-top-right-radius: 0;
  }
  #preview {
    display: none;
    min-height: 300px;
    padding: 18px;
    border: 1px solid var(--border);
    border-radius: 0 0 8px 8px;
    background: var(--panel);
    overflow-y: auto;
    line-height: 1.75;
  }
  #preview h2 { margin-top: 1.2em; border-bottom: 1px solid var(--border); padding-bottom: 4px; }
  #preview blockquote {
    border-left: 3px solid var(--accent-youth);
    margin: 12px 0;
    padding: 8px 14px;
    background: rgba(255,255,255,0.04);
  }
  #preview pre {
    background: #090b10;
    padding: 12px;
    border-radius: 6px;
    overflow-x: auto;
  }
  #preview code { font-family: monospace; font-size: 0.92em; }
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
  .btn {
    padding: 9px 16px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--panel);
    color: var(--fg);
    font-weight: 600;
    font-size: 13px;
    cursor: pointer;
  }
  .btn:hover { filter: brightness(1.1); }
  .btn-primary { background: var(--accent); border-color: var(--accent); color: #fff; }
  .btn-publish { background: var(--accent-youth); border-color: var(--accent-youth); color: #fff; }
  .btn-full { width: 100%; padding: 11px 16px; }
  .btn-sm { padding: 5px 11px; font-size: 12px; }
  .actions {
    margin-top: 18px;
    padding-top: 16px;
    border-top: 1px solid var(--border);
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }
  .status {
    margin-top: 12px;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12px;
    display: none;
    border: 1px solid var(--border);
    background: var(--panel);
  }
  .status.ok { display: block; border-color: #10b981; color: #6ee7b7; }
  .status.err { display: block; border-color: #ef4444; color: #fca5a5; }
  .check { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; font-size: 12px; }
</style>
</head>
<body>
<div class="wrap">
  <!-- Admin Login View -->
  <div id="loginView" class="login-shell">
    <form id="loginForm" class="login-card">
      <div class="login-icon">G</div>
      <h1>Admin Login</h1>
      <div class="sub">Sign in to create, edit, or publish posts on <strong>www.gyaneshor.com.np</strong></div>

      <div class="field">
        <label for="loginId">Admin ID</label>
        <input id="loginId" type="text" autocomplete="username" placeholder="gyaneshorsingh" required />
      </div>

      <div class="field">
        <label for="loginPassword">Password</label>
        <div class="pw-wrap">
          <input id="loginPassword" type="password" autocomplete="current-password" placeholder="Enter password" required style="padding-right:52px;" />
          <button type="button" id="togglePwBtn" class="pw-toggle">Show</button>
        </div>
      </div>

      <div class="field">
        <label for="apiBaseUrl">Blog API URL (optional)</label>
        <input id="apiBaseUrl" type="url" placeholder="Leave blank for local content/posts/*.md" />
      </div>

      <div class="field" style="display:flex; align-items:center; justify-content:space-between;">
        <label class="check" style="margin:0; text-transform:none; letter-spacing:0;">
          <input type="checkbox" id="rememberSession" checked /> Keep me signed in in this editor
        </label>
      </div>

      <button type="submit" class="btn btn-primary btn-full">Sign In &amp; Open Composer</button>
      <div id="loginStatus" class="status"></div>
    </form>
  </div>

  <!-- Composer View (shown only after Admin Login) -->
  <div id="composerView" class="hidden">
    <header>
      <div>
        <h1>${isEdit ? "Edit Blog Post" : "Compose New Blog Post"}</h1>
        <div class="sub" id="modeSubtitle">Writing directly to <code>content/posts/&lt;slug&gt;.md</code></div>
      </div>
      <div class="row">
        <span class="badge badge-live" id="signedInBadge">Admin</span>
        <button type="button" class="btn btn-sm" id="logoutBtn">Logout</button>
      </div>
    </header>

    <!-- Paste All / Bulk Paste & Auto-Fill Everything -->
    <div id="bulkPasteCard" style="margin-bottom:18px; padding:14px 16px; border-radius:12px; border:2px dashed var(--accent); background:var(--panel);">
      <div class="row" style="justify-content:space-between; margin-bottom:8px;">
        <div>
          <label for="quickPaste" style="margin:0; color:var(--fg); font-size:13px;">📋 Direct / Bulk Paste — Auto-Fill All Fields</label>
          <div style="font-size:11px; color:var(--muted);">Paste everything in one box (Markdown frontmatter, JSON, labeled text, or raw English/Nepali article). It fills every field below — review and click <strong>Publish Post</strong>.</div>
        </div>
        <div class="row" style="gap:6px;">
          <button type="button" class="btn btn-sm" id="copyTemplateBtn">Copy Template</button>
          <button type="button" class="btn btn-sm" id="clearPasteBtn">Clear</button>
          <button type="button" class="btn btn-primary btn-sm" id="autoFillBtn">Catch &amp; Fill All</button>
        </div>
      </div>
      <textarea id="quickPaste" rows="4" placeholder="Paste ALL post data here — title, slug, category, format, language, date, excerpt, tags, coverImage, videoUrl, featured, draft, and content..." style="font-family:var(--vscode-editor-font-family, monospace); font-size:12px; min-height:96px; resize:vertical;"></textarea>
      <div id="autoFillStatus" class="status" style="margin-top:8px;"></div>
    </div>

    <div class="grid">
      <div class="col-8">
        <label for="title">Post Title (English or नेपाली)</label>
        <input id="title" type="text" placeholder="e.g. Building Fast Web Apps with Next.js" />
      </div>
      <div class="col-4">
        <label for="slug">URL Slug</label>
        <input id="slug" type="text" placeholder="auto-generated-from-title" />
      </div>

      <div class="col-3">
        <label for="category">Category</label>
        <select id="category">
          <option value="development">Development</option>
          <option value="youth-voice">Youth Voice</option>
          <option value="tutorials">Tutorials</option>
          <option value="essays">Essays</option>
        </select>
      </div>
      <div class="col-3">
        <label for="format">Format</label>
        <select id="format">
          <option value="article">Article</option>
          <option value="guide">Guide</option>
          <option value="video">Video Essay</option>
          <option value="reel">Reel Note</option>
        </select>
      </div>
      <div class="col-3">
        <label for="language">Language</label>
        <select id="language">
          <option value="en">English</option>
          <option value="ne">नेपाली</option>
          <option value="bilingual">Bilingual (EN / ने)</option>
        </select>
      </div>
      <div class="col-3">
        <label for="date">Publish Date</label>
        <input id="date" type="date" />
      </div>

      <div class="col-12">
        <label for="excerpt">Short Excerpt (shown on cards &amp; SEO)</label>
        <input id="excerpt" type="text" placeholder="1-2 crisp lines summarizing this post..." />
      </div>

      <div class="col-6">
        <label for="tags">Tags (comma separated)</label>
        <input id="tags" type="text" placeholder="nextjs, nepal, youth-voice" />
      </div>
      <div class="col-6">
        <label for="videoUrl">Optional YouTube / Reel URL</label>
        <input id="videoUrl" type="url" placeholder="https://youtube.com/watch?v=..." />
      </div>

      <div class="col-8">
        <label for="coverImage">Cover Image Path (optional)</label>
        <div class="row" style="flex-wrap: nowrap;">
          <input id="coverImage" type="text" placeholder="/images/posts/my-cover.png" />
          <button class="btn" type="button" id="pickCoverBtn" style="white-space: nowrap;">Browse Image</button>
        </div>
      </div>
      <div class="col-4" style="display:flex; align-items:flex-end; gap:16px; padding-bottom:6px;">
        <label class="check" style="margin:0; text-transform:none; letter-spacing:0;"><input type="checkbox" id="featured" /> Featured</label>
        <label class="check" style="margin:0; text-transform:none; letter-spacing:0;"><input type="checkbox" id="draft" /> Save as draft</label>
      </div>

      <div class="col-12 editor-shell" style="margin-top:6px;">
        <div class="toolbar">
          <button type="button" data-md="h2">H2</button>
          <button type="button" data-md="bold"><b>B</b></button>
          <button type="button" data-md="italic"><i>I</i></button>
          <button type="button" data-md="code">&lt;/&gt;</button>
          <button type="button" data-md="codeblock">Code Block</button>
          <button type="button" data-md="quote">Quote</button>
          <button type="button" data-md="list">List</button>
          <button type="button" data-md="link">Link</button>
          <span class="spacer"></span>
          <button type="button" id="tabWrite" class="tab-active">Write</button>
          <button type="button" id="tabPreview">Preview</button>
        </div>
        <textarea id="content" placeholder="Write your post in Markdown (supports English and नेपाली)..."></textarea>
        <div id="preview"></div>
      </div>
    </div>

    <div class="actions">
      <div class="row">
        <button type="button" class="btn" id="copyPromptBtn">Copy Prompt for AI Agent</button>
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="saveBtn">${isEdit ? "Update &amp; Publish" : "Publish Post"}</button>
        <button type="button" class="btn btn-publish" id="savePushBtn">Publish &amp; Push to GitHub</button>
      </div>
    </div>

    <div id="status" class="status"></div>
  </div>
</div>

<script>
  const vscode = acquireVsCodeApi();
  const initial = ${initialJson};
  let currentSession = ${sessionJson};
  let apiBaseUrl = ${apiJson};
  const $ = (id) => document.getElementById(id);

  function showStatus(elId, ok, text) {
    const el = $(elId);
    el.className = "status " + (ok ? "ok" : "err");
    el.textContent = text;
  }

  function applyAuthView(session, apiUrl) {
    currentSession = session;
    if (typeof apiUrl === "string") apiBaseUrl = apiUrl;
    $("apiBaseUrl").value = apiBaseUrl || "";
    if (session && session.id) {
      $("loginView").classList.add("hidden");
      $("composerView").classList.remove("hidden");
      $("signedInBadge").textContent = "Signed in: " + session.id;
      $("modeSubtitle").innerHTML = apiBaseUrl
        ? "API Mode: <code>" + apiBaseUrl + "</code> (also syncs locally)"
        : "Writing directly to <code>content/posts/&lt;slug&gt;.md</code>";
    } else {
      $("composerView").classList.add("hidden");
      $("loginView").classList.remove("hidden");
      $("loginPassword").value = "";
    }
  }

  applyAuthView(currentSession, apiBaseUrl);

  $("togglePwBtn").addEventListener("click", () => {
    const pw = $("loginPassword");
    const isHidden = pw.type === "password";
    pw.type = isHidden ? "text" : "password";
    $("togglePwBtn").textContent = isHidden ? "Hide" : "Show";
  });

  $("loginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    vscode.postMessage({
      type: "login",
      id: $("loginId").value.trim(),
      password: $("loginPassword").value,
      apiBaseUrl: $("apiBaseUrl").value.trim(),
      remember: $("rememberSession").checked,
    });
  });

  $("logoutBtn").addEventListener("click", () => {
    vscode.postMessage({ type: "logout" });
  });

  let slugTouched = Boolean(initial && initial.slug);

  function toSlug(text) {
    const ascii = String(text || "")
      .normalize("NFKD")
      .replace(/[\\u0300-\\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9\\s-]/g, "")
      .trim()
      .replace(/\\s+/g, "-")
      .replace(/-+/g, "-");
    return ascii.length >= 2 ? ascii : "";
  }

  $("date").value = new Date().toISOString().slice(0, 10);
  if (initial) {
    $("title").value = initial.title || "";
    $("slug").value = initial.slug || "";
    $("category").value = initial.category || "development";
    $("format").value = initial.format || "article";
    $("language").value = initial.language || "en";
    $("date").value = initial.date || $("date").value;
    $("excerpt").value = initial.excerpt || "";
    $("tags").value = Array.isArray(initial.tags) ? initial.tags.join(", ") : "";
    $("videoUrl").value = initial.videoUrl || "";
    $("coverImage").value = initial.coverImage || "";
    $("featured").checked = Boolean(initial.featured);
    $("draft").checked = Boolean(initial.draft);
    $("content").value = initial.content || "";
  }

  $("title").addEventListener("input", () => {
    if (!slugTouched) {
      $("slug").value = toSlug($("title").value);
    }
  });
  $("slug").addEventListener("input", () => {
    slugTouched = $("slug").value.trim().length > 0;
  });

  function insertSnippet(type) {
    const ta = $("content");
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = ta.value.slice(start, end) || "text";
    let replacement = selected;
    switch (type) {
      case "h2": replacement = "\\n## " + selected + "\\n"; break;
      case "bold": replacement = "**" + selected + "**"; break;
      case "italic": replacement = "*" + selected + "*"; break;
      case "code": replacement = "\`" + selected + "\`"; break;
      case "codeblock": replacement = "\\n\`\`\`js\\n" + selected + "\\n\`\`\`\\n"; break;
      case "quote": replacement = "\\n> " + selected + "\\n"; break;
      case "list": replacement = "\\n- " + selected + "\\n- Item 2\\n"; break;
      case "link": replacement = "[" + selected + "](https://)"; break;
    }
    ta.setRangeText(replacement, start, end, "end");
    ta.focus();
  }

  document.querySelectorAll("[data-md]").forEach((btn) => {
    btn.addEventListener("click", () => insertSnippet(btn.dataset.md));
  });

  function renderSimpleMarkdown(md) {
    let html = String(md || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    html = html.replace(/\`\`\`[a-zA-Z0-9_-]*\\n([\\s\\S]*?)\`\`\`/g, "<pre><code>$1</code></pre>");
    html = html.replace(/\`([^\`]+)\`/g, "<code>$1</code>");
    html = html.replace(/^### (.+)$/gm, "<h3>$1</h3>");
    html = html.replace(/^## (.+)$/gm, "<h2>$1</h2>");
    html = html.replace(/^# (.+)$/gm, "<h1>$1</h1>");
    html = html.replace(/^&gt; (.+)$/gm, "<blockquote>$1</blockquote>");
    html = html.replace(/\\*\\*([^*]+)\\*\\*/g, "<strong>$1</strong>");
    html = html.replace(/\\*([^*]+)\\*/g, "<em>$1</em>");
    html = html.replace(/\\[([^\\]]+)\\]\\(([^)]+)\\)/g, '<a href="$2">$1</a>');
    html = html.replace(/^- (.+)$/gm, "<li>$1</li>");
    html = html.replace(/(<li>.*<\\/li>)/gs, "<ul>$1</ul>");
    html = html.replace(/\\n{2,}/g, "</p><p>");
    return "<p>" + html + "</p>";
  }

  $("tabWrite").addEventListener("click", () => {
    $("content").style.display = "block";
    $("preview").style.display = "none";
    $("tabWrite").classList.add("tab-active");
    $("tabPreview").classList.remove("tab-active");
  });

  $("tabPreview").addEventListener("click", () => {
    $("preview").innerHTML = renderSimpleMarkdown($("content").value);
    $("content").style.display = "none";
    $("preview").style.display = "block";
    $("tabPreview").classList.add("tab-active");
    $("tabWrite").classList.remove("tab-active");
  });

  function collectPayload() {
    return {
      originalFilePath: initial ? initial.filePath : null,
      title: $("title").value.trim(),
      slug: $("slug").value.trim(),
      category: $("category").value,
      format: $("format").value,
      language: $("language").value,
      date: $("date").value,
      excerpt: $("excerpt").value.trim(),
      tags: $("tags").value,
      videoUrl: $("videoUrl").value.trim(),
      coverImage: $("coverImage").value.trim(),
      featured: $("featured").checked,
      draft: $("draft").checked,
      content: $("content").value,
    };
  }

  $("pickCoverBtn").addEventListener("click", () => {
    vscode.postMessage({ type: "pickCover", slug: $("slug").value, title: $("title").value });
  });

  $("saveBtn").addEventListener("click", () => {
    vscode.postMessage({ type: "save", payload: collectPayload() });
  });

  $("savePushBtn").addEventListener("click", () => {
    vscode.postMessage({ type: "saveAndPush", payload: collectPayload() });
  });

  $("copyPromptBtn").addEventListener("click", () => {
    vscode.postMessage({ type: "copyAgentPrompt", payload: collectPayload() });
  });

  // --- Quick Paste & Auto-Fill Parser ---
  const VALID_CATS = ["development", "youth-voice", "tutorials", "essays"];
  const VALID_FORMATS = ["article", "guide", "video", "reel"];
  const VALID_LANGS = ["en", "ne", "bilingual"];

  function parseBool(v) {
    if (typeof v === "boolean") return v;
    const s = String(v || "").trim().toLowerCase();
    return s === "true" || s === "yes" || s === "1" || s === "on";
  }

  function parseScalar(raw) {
    const val = String(raw || "").trim();
    if (val === "true") return true;
    if (val === "false") return false;
    if (val === "null") return "";
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      try {
        if (val.startsWith('"')) return JSON.parse(val);
      } catch {}
      return val.slice(1, -1).replace(/''/g, "'");
    }
    if (val.startsWith("[") && val.endsWith("]")) {
      const inner = val.slice(1, -1).trim();
      if (!inner) return [];
      return inner.split(",").map((x) => String(parseScalar(x)).trim()).filter(Boolean);
    }
    return val;
  }

  function normalizeCategory(raw, hintText) {
    const s = String(raw || "").trim().toLowerCase().replace(/[\\s_]+/g, "-");
    if (VALID_CATS.includes(s)) return s;
    if (s.includes("youth") || s.includes("civic") || s.includes("politic") || s.includes("voice") || s.includes("युवा")) return "youth-voice";
    if (s.includes("tut") || s.includes("guide") || s.includes("how")) return "tutorials";
    if (s.includes("essay") || s.includes("opinion") || s.includes("thought")) return "essays";
    if (s.includes("dev") || s.includes("code") || s.includes("tech") || s.includes("web")) return "development";
    const h = String(hintText || "").toLowerCase();
    if (/minister|pradesh|koshi|government|nepal|civic|youth|युवा|प्रदेश|मन्त्री|ठेक्का|राजनीति|सडक|पुल/.test(h)) return "youth-voice";
    if (/tutorial|step[- ]by[- ]step|how to|guide/.test(h)) return "tutorials";
    return "development";
  }

  function normalizeFormat(raw) {
    const s = String(raw || "").trim().toLowerCase();
    if (VALID_FORMATS.includes(s)) return s;
    if (s.includes("vid") || s.includes("youtube")) return "video";
    if (s.includes("reel") || s.includes("short")) return "reel";
    if (s.includes("guide") || s.includes("tut")) return "guide";
    return "article";
  }

  function detectLanguage(raw, text) {
    const s = String(raw || "").trim().toLowerCase();
    if (VALID_LANGS.includes(s)) return s;
    if (s.includes("bi") || (s.includes("en") && (s.includes("ne") || s.includes("ने")))) return "bilingual";
    if (s === "nepali" || s === "नेपाली" || s === "np") return "ne";
    if (s === "english" || s === "eng") return "en";
    const str = String(text || "").replace(/https?:\\/\\/\\S+/gi, "");
    const devMatches = (str.match(/[\\u0900-\\u097F]/g) || []).length;
    const latMatches = (str.match(/[A-Za-z]/g) || []).length;
    if (devMatches === 0) return "en";
    if (latMatches === 0) return "ne";
    const ratio = devMatches / (devMatches + latMatches);
    if (ratio > 0.72) return "ne";
    if (ratio < 0.15) return "en";
    return "bilingual";
  }

  function parseQuickPaste(rawText) {
    const text = String(rawText || "").replace(/^\\uFEFF/, "").trim();
    if (!text) return null;

    let data = {};
    let body = "";

    // 1. JSON format
    if (text.startsWith("{") && text.endsWith("}")) {
      try {
        const obj = JSON.parse(text);
        if (obj && typeof obj === "object") {
          data = { ...obj };
          body = obj.content || obj.body || obj.markdown || "";
        }
      } catch {}
    }

    // 2. YAML frontmatter + Markdown format
    if (!Object.keys(data).length) {
      const fmMatch = /^---\\r?\\n([\\s\\S]*?)\\r?\\n---\\r?\\n?([\\s\\S]*)$/.exec(text);
      if (fmMatch) {
        const lines = fmMatch[1].split(/\\r?\\n/);
        let listKey = null;
        for (const line of lines) {
          if (!line.trim() || line.trim().startsWith("#")) continue;
          if (listKey && /^\\s*-\\s+(.*)$/.test(line)) {
            data[listKey].push(String(parseScalar(/^\\s*-\\s+(.*)$/.exec(line)[1])));
            continue;
          }
          listKey = null;
          const kv = /^([A-Za-z0-9_-]+):\\s*(.*)$/.exec(line);
          if (!kv) continue;
          const k = kv[1].toLowerCase();
          if (kv[2].trim() === "") {
            data[k] = [];
            listKey = k;
          } else {
            data[k] = parseScalar(kv[2]);
          }
        }
        body = fmMatch[2].trim();
      }
    }

    // 3. Labeled plain text ("Title: ...\\nCategory: ...\\nContent:\\n...")
    if (!Object.keys(data).length) {
      const lines = text.split(/\\r?\\n/);
      const aliasMap = {
        title: "title", headline: "title",
        slug: "slug", urlslug: "slug",
        date: "date", publishdate: "date",
        category: "category", track: "category", topic: "category",
        format: "format", type: "format",
        language: "language", lang: "language",
        excerpt: "excerpt", summary: "excerpt", description: "excerpt",
        tags: "tags", keywords: "tags",
        cover: "coverImage", coverimage: "coverImage", image: "coverImage", thumbnail: "coverImage",
        video: "videoUrl", videourl: "videoUrl", youtube: "videoUrl", reel: "videoUrl",
        featured: "featured",
        draft: "draft", status: "status",
        content: "content", body: "content", article: "content",
      };
      let matchedAny = false;
      let bodyStart = -1;
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const m = /^\\s*([A-Za-z][A-Za-z0-9 _-]{1,20})\\s*[:=]\\s*(.*)$/.exec(line);
        if (!m) {
          if (line.trim() === "") continue;
          if (matchedAny) { bodyStart = i; break; }
          break;
        }
        const rawKey = m[1].toLowerCase().replace(/[\\s_-]+/g, "");
        const mapped = aliasMap[rawKey];
        if (!mapped) {
          if (matchedAny) { bodyStart = i; break; }
          break;
        }
        matchedAny = true;
        if (mapped === "content") {
          const rest = m[2].trim();
          const tail = lines.slice(i + 1).join("\\n");
          body = (rest ? rest + "\\n" : "") + tail;
          bodyStart = -1;
          break;
        }
        data[mapped] = parseScalar(m[2]);
      }
      if (matchedAny && bodyStart >= 0) {
        body = lines.slice(bodyStart).join("\\n").trim();
      }
    }

    // 4. Raw unstructured text fallback
    if (!Object.keys(data).length) {
      const lines = text.split(/\\r?\\n/);
      const firstIdx = lines.findIndex((l) => l.trim().length > 0);
      if (firstIdx >= 0) {
        data.title = lines[firstIdx].replace(/^#+\\s*/, "").trim().slice(0, 140);
        body = lines.slice(firstIdx + 1).join("\\n").trim() || text;
      } else {
        body = text;
      }
    }

    // Pull coverImage/videoUrl aliases & auto-detect YouTube URL in body
    const coverImage = data.coverImage || data.coverimage || data.cover || data.image || "";
    let videoUrl = data.videoUrl || data.videourl || data.video || data.youtube || "";
    if (!videoUrl && body) {
      const yt = /(https?:\\/\\/(?:www\\.)?(?:youtube\\.com\\/(?:watch\\?v=|shorts\\/|embed\\/)|youtu\\.be\\/)[A-Za-z0-9_-]+)/i.exec(body);
      if (yt) videoUrl = yt[1];
    }

    const title = String(data.title || "").trim();
    const rawDate = String(data.date || "").trim();
    const dateMatch = /(\\d{4}-\\d{2}-\\d{2})/.exec(rawDate);
    const date = dateMatch ? dateMatch[1] : new Date().toISOString().slice(0, 10);

    const slug = String(data.slug || "").trim() || toSlug(title);
    const category = normalizeCategory(data.category, title + " " + body);
    const format = normalizeFormat(data.format);
    const language = detectLanguage(data.language, title + " " + body);

    let excerpt = String(data.excerpt || data.summary || data.description || "").trim();
    if (!excerpt && body) {
      const cleanPara = body
        .split(/\\r?\\n\\r?\\n/)
        .map((p) => p.replace(/[#>*_\\\`\\[\\]()|]/g, " ").replace(/\\s+/g, " ").trim())
        .find((p) => p.length > 25);
      if (cleanPara) excerpt = cleanPara.slice(0, 190);
    }

    let tags = "";
    if (Array.isArray(data.tags)) {
      tags = data.tags.map((t) => String(t).trim()).filter(Boolean).join(", ");
    } else if (typeof data.tags === "string") {
      tags = data.tags.split(",").map((t) => t.trim().replace(/^#/, "")).filter(Boolean).join(", ");
    }

    let draft = false;
    if (data.draft !== undefined) draft = parseBool(data.draft);
    else if (typeof data.status === "string") draft = data.status.toLowerCase().includes("draft");

    const featured = data.featured !== undefined ? parseBool(data.featured) : false;

    return {
      title,
      slug,
      date,
      category,
      format,
      language,
      excerpt,
      tags,
      coverImage: String(coverImage || "").trim(),
      videoUrl: String(videoUrl || "").trim(),
      featured,
      draft,
      content: String(body || "").trim(),
    };
  }

  function syncPublishButtonLabels() {
    const isDraft = $("draft").checked;
    if (isDraft) {
      $("saveBtn").textContent = initial ? "Save Draft Changes" : "Save as Draft";
      $("savePushBtn").textContent = "Save Draft & Push";
    } else {
      $("saveBtn").textContent = initial ? "Update & Publish" : "Publish Post";
      $("savePushBtn").textContent = "Publish & Push to GitHub";
    }
  }
  $("draft").addEventListener("change", syncPublishButtonLabels);
  syncPublishButtonLabels();

  function applyAutoFill() {
    const raw = $("quickPaste").value;
    const parsed = parseQuickPaste(raw);
    if (!parsed) {
      showStatus("autoFillStatus", false, "Paste all post data first, then click Catch & Fill All.");
      return;
    }

    const filled = [];
    if (parsed.title) { $("title").value = parsed.title; filled.push("title"); }
    if (parsed.slug) { $("slug").value = parsed.slug; slugTouched = true; filled.push("slug"); }
    $("category").value = parsed.category; filled.push("category");
    $("format").value = parsed.format; filled.push("format");
    $("language").value = parsed.language; filled.push("language");
    if (parsed.date) { $("date").value = parsed.date; filled.push("date"); }
    if (parsed.excerpt) { $("excerpt").value = parsed.excerpt; filled.push("excerpt"); }
    if (parsed.tags) { $("tags").value = parsed.tags; filled.push("tags"); }
    if (parsed.coverImage) { $("coverImage").value = parsed.coverImage; filled.push("coverImage"); }
    if (parsed.videoUrl) { $("videoUrl").value = parsed.videoUrl; filled.push("videoUrl"); }
    $("featured").checked = Boolean(parsed.featured); filled.push("featured");
    $("draft").checked = Boolean(parsed.draft); filled.push("draft");
    if (parsed.content) { $("content").value = parsed.content; filled.push("content"); }
    syncPublishButtonLabels();

    showStatus(
      "autoFillStatus",
      true,
      "Caught & filled " + filled.length + " fields (" + filled.join(", ") + "). Review below and click " + $("saveBtn").textContent + "."
    );
  }

  $("autoFillBtn").addEventListener("click", applyAutoFill);
  $("quickPaste").addEventListener("paste", () => {
    setTimeout(applyAutoFill, 30);
  });
  $("clearPasteBtn").addEventListener("click", () => {
    $("quickPaste").value = "";
    $("autoFillStatus").className = "status";
  });
  $("copyTemplateBtn").addEventListener("click", async () => {
    const template = [
      "---",
      'title: "Your Post Title"',
      'slug: "your-post-slug"',
      'date: "' + new Date().toISOString().slice(0, 10) + '"',
      'category: "youth-voice"',
      'format: "article"',
      'language: "bilingual"',
      'excerpt: "Short 1-2 sentence summary."',
      'coverImage: "/images/posts/your-image.png"',
      'videoUrl: ""',
      'tags: ["nepal", "youth-voice"]',
      "featured: true",
      "draft: false",
      "---",
      "",
      "Write your full Markdown post here...",
    ].join("\\n");
    try {
      await navigator.clipboard.writeText(template);
      showStatus("autoFillStatus", true, "Template copied to clipboard!");
    } catch {
      $("quickPaste").value = template;
      showStatus("autoFillStatus", true, "Template inserted above — edit & click Catch & Fill All.");
    }
  });

  // If opened via "Bulk Paste New Post" command, focus box and auto-fill clipboard if it looks like a post
  const focusBulkPaste = ${focusBulkJson};
  const initialClipboard = ${clipboardJson};
  if (focusBulkPaste && currentSession && currentSession.id) {
    setTimeout(() => {
      $("quickPaste").focus();
      if (initialClipboard && initialClipboard.trim().length > 20) {
        $("quickPaste").value = initialClipboard;
        applyAutoFill();
      }
    }, 60);
  }

  window.addEventListener("message", (event) => {
    const msg = event.data;
    if (msg.type === "authResult") {
      if (msg.ok) {
        applyAuthView(msg.session, msg.apiBaseUrl);
        $("loginStatus").className = "status";
      } else {
        showStatus("loginStatus", false, msg.text || "Invalid Admin ID or password.");
      }
    } else if (msg.type === "loggedOut") {
      applyAuthView(null, apiBaseUrl);
    } else if (msg.type === "coverSelected") {
      $("coverImage").value = msg.coverImage;
      showStatus("status", true, "Cover image copied to public/images/posts/" + msg.fileName);
    } else if (msg.type === "status") {
      showStatus("status", msg.ok, msg.text);
    } else if (msg.type === "saved") {
      showStatus("status", true, msg.text);
      $("slug").value = msg.slug;
    }
  });
</script>
</body>
</html>`;
}

module.exports = { getComposerHtml, escapeHtml };
