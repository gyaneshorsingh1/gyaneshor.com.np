const vscode = require("vscode");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");
const { parseFrontmatter, stringifyFrontmatter, slugify } = require("./frontmatter");
const { getComposerHtml } = require("./composerHtml");
const {
  verifyAdminCredentials,
  getSession,
  saveSession,
  clearSession,
} = require("./auth");

let runtimeSession = null;

function getWorkspaceRoot() {
  const folders = vscode.workspace.workspaceFolders;
  if (!folders || folders.length === 0) return null;
  for (const folder of folders) {
    const fsPath = folder.uri.fsPath;
    if (fs.existsSync(path.join(fsPath, "content", "posts"))) return fsPath;
  }
  return folders[0].uri.fsPath;
}

function getApiBaseUrl() {
  const cfg = vscode.workspace.getConfiguration("gyaneshorBlog");
  return String(cfg.get("apiBaseUrl") || "").trim().replace(/\/+$/, "");
}

async function resolveSession(context) {
  if (runtimeSession) return runtimeSession;
  const saved = await getSession(context.secrets);
  if (saved) {
    runtimeSession = saved;
    return saved;
  }
  return null;
}

function getPostsDir(root) {
  return path.join(root, "content", "posts");
}

function getImagesDir(root) {
  return path.join(root, "public", "images", "posts");
}

async function apiRequest(apiBaseUrl, apiPath, { method = "GET", token = "", body = null } = {}) {
  if (typeof fetch !== "function") {
    throw new Error("Global fetch() is unavailable in this editor runtime.");
  }
  const url = `${apiBaseUrl}${apiPath}`;
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    ...(body !== null ? { body: JSON.stringify(body) } : {}),
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const msg = (data && (data.error || data.message)) || `HTTP ${res.status} from ${url}`;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return data;
}

function loadLocalPosts(root) {
  if (!root) return [];
  const postsDir = getPostsDir(root);
  if (!fs.existsSync(postsDir)) return [];
  const files = fs.readdirSync(postsDir).filter((f) => /\.(md|mdx)$/i.test(f) && !f.startsWith("_"));

  const posts = files.map((file) => {
    const filePath = path.join(postsDir, file);
    const raw = fs.readFileSync(filePath, "utf8");
    const { data, content } = parseFrontmatter(raw);
    const slug = data.slug || file.replace(/\.(md|mdx)$/i, "");
    return {
      file,
      filePath,
      source: "local",
      slug: String(slug),
      title: String(data.title || slug),
      date: String(data.date || new Date().toISOString().slice(0, 10)),
      updatedAt: data.updatedAt ? String(data.updatedAt) : "",
      category: String(data.category || "development"),
      format: String(data.format || "article"),
      language: String(data.language || "en"),
      excerpt: String(data.excerpt || ""),
      coverImage: String(data.coverImage || ""),
      videoUrl: String(data.videoUrl || ""),
      tags: Array.isArray(data.tags) ? data.tags : [],
      featured: Boolean(data.featured),
      draft: Boolean(data.draft),
      author: String(data.author || "Gyaneshor Singh"),
      content,
    };
  });

  posts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
  return posts;
}

async function loadPosts(session) {
  const apiBaseUrl = getApiBaseUrl();
  if (apiBaseUrl && session?.token) {
    const data = await apiRequest(apiBaseUrl, "/api/posts", {
      method: "GET",
      token: session.token,
    });
    return (data.posts || []).map((p) => ({
      ...p,
      source: "api",
      file: `${p.slug}.md`,
      filePath: "",
      tags: Array.isArray(p.tags) ? p.tags : [],
    }));
  }
  return loadLocalPosts(getWorkspaceRoot());
}

class LockedItem extends vscode.TreeItem {
  constructor() {
    super("Sign in as Admin to manage posts", vscode.TreeItemCollapsibleState.None);
    this.iconPath = new vscode.ThemeIcon("lock");
    this.description = "Click to login";
    this.command = { command: "gyaneshorBlog.login", title: "Admin Login" };
  }
}

class BlogInfoItem extends vscode.TreeItem {
  constructor(label, description) {
    super(label, vscode.TreeItemCollapsibleState.None);
    this.description = description;
    this.iconPath = new vscode.ThemeIcon("info");
  }
}

class BlogGroupItem extends vscode.TreeItem {
  constructor(label, posts, isDraftGroup) {
    super(`${label} (${posts.length})`, vscode.TreeItemCollapsibleState.Expanded);
    this.posts = posts;
    this.contextValue = "group";
    this.iconPath = new vscode.ThemeIcon(isDraftGroup ? "edit" : "globe");
  }
}

class BlogPostItem extends vscode.TreeItem {
  constructor(post) {
    super(post.title, vscode.TreeItemCollapsibleState.None);
    this.post = post;
    this.contextValue = "post";
    this.description = `${post.date} · ${post.category}${post.source === "api" ? " · API" : ""}`;
    this.tooltip = new vscode.MarkdownString(
      `**${post.title}**\n\n` +
        `- Source: \`${post.source === "api" ? "Live API" : "Local File"}\`\n` +
        `- Status: \`${post.draft ? "Draft" : "Published"}\`\n` +
        `- Category: \`${post.category}\`\n` +
        `- Language: \`${post.language}\`\n` +
        `- Slug: \`/blog/${post.slug}\``
    );
    this.iconPath = new vscode.ThemeIcon(
      post.draft ? "circle-outline" : post.featured ? "star-full" : "book"
    );
    this.command = {
      command: "gyaneshorBlog.editPost",
      title: "Edit Post in Composer",
      arguments: [this],
    };
  }
}

class BlogTreeProvider {
  constructor(context) {
    this.context = context;
    this._onDidChangeTreeData = new vscode.EventEmitter();
    this.onDidChangeTreeData = this._onDidChangeTreeData.event;
  }

  refresh() {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element) {
    return element;
  }

  async getChildren(element) {
    const session = await resolveSession(this.context);
    if (!session) return [new LockedItem()];

    if (!element) {
      try {
        const all = await loadPosts(session);
        const published = all.filter((p) => !p.draft);
        const drafts = all.filter((p) => p.draft);
        return [
          new BlogGroupItem("Published", published, false),
          new BlogGroupItem("Drafts", drafts, true),
        ];
      } catch (err) {
        if (err.status === 401) {
          runtimeSession = null;
          await clearSession(this.context.secrets);
          return [new LockedItem()];
        }
        return [new BlogInfoItem("Failed to load posts", err.message)];
      }
    }

    if (element instanceof BlogGroupItem) {
      return element.posts.map((p) => new BlogPostItem(p));
    }

    return [];
  }
}

function runShellCommand(cwd, command) {
  return new Promise((resolve, reject) => {
    exec(command, { cwd, windowsHide: true }, (error, stdout, stderr) => {
      if (error) {
        reject(new Error((stderr || stdout || error.message).trim()));
        return;
      }
      resolve((stdout || stderr || "").trim());
    });
  });
}

async function commitAndPushBlog(root, message) {
  await runShellCommand(root, "git add content/posts public/images/posts");
  const status = await runShellCommand(root, "git status --porcelain content/posts public/images/posts");
  if (!status) {
    return "No blog changes to commit (already up to date).";
  }
  const safeMsg = String(message || "blog: update posts").replace(/"/g, "'");
  await runShellCommand(root, `git commit -m "${safeMsg}"`);
  await runShellCommand(root, "git push");
  return `Committed and pushed: "${safeMsg}"`;
}

function savePostToDisk(root, payload) {
  const postsDir = getPostsDir(root);
  const imagesDir = getImagesDir(root);
  fs.mkdirSync(postsDir, { recursive: true });
  fs.mkdirSync(imagesDir, { recursive: true });

  const slug = slugify(payload.slug || payload.title);
  const isEdit = Boolean(payload.originalFilePath && fs.existsSync(payload.originalFilePath));
  const targetPath = path.join(postsDir, `${slug}.md`);

  const today = new Date().toISOString().slice(0, 10);
  const data = {
    title: String(payload.title || slug).trim(),
    slug,
    date: String(payload.date || today).trim(),
    ...(isEdit ? { updatedAt: today } : {}),
    category: payload.category || "development",
    format: payload.format || "article",
    language: payload.language || "en",
    excerpt: String(payload.excerpt || "").trim() || `${String(payload.title || slug).trim()} — notes from Gyaneshor Singh.`,
    ...(payload.coverImage ? { coverImage: String(payload.coverImage).trim() } : {}),
    ...(payload.videoUrl ? { videoUrl: String(payload.videoUrl).trim() } : {}),
    tags: String(payload.tags || "")
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean),
    featured: Boolean(payload.featured),
    draft: Boolean(payload.draft),
    author: "Gyaneshor Singh",
  };

  const markdown = stringifyFrontmatter(data, payload.content || "");
  fs.writeFileSync(targetPath, markdown, "utf8");

  if (isEdit && path.resolve(payload.originalFilePath) !== path.resolve(targetPath)) {
    fs.unlinkSync(payload.originalFilePath);
  }

  return { targetPath, slug, data };
}

async function performLogin(context, { id, password, apiBaseUrl, remember = true }) {
  const cleanUrl = String(apiBaseUrl || getApiBaseUrl() || "").trim().replace(/\/+$/, "");

  await vscode.workspace
    .getConfiguration("gyaneshorBlog")
    .update("apiBaseUrl", cleanUrl, vscode.ConfigurationTarget.Workspace);

  if (cleanUrl) {
    // Authenticate against live Vercel / Next.js server API
    const data = await apiRequest(cleanUrl, "/api/auth/login", {
      method: "POST",
      body: { id: String(id || "").trim(), password: String(password || "") },
    });
    const sessionObj = {
      id: data.id || String(id).trim(),
      token: data.token,
      apiBaseUrl: cleanUrl,
      expiresAt: data.expiresAt || Date.now() + 7 * 24 * 60 * 60 * 1000,
      remember,
    };
    const saved = remember ? await saveSession(context.secrets, sessionObj) : sessionObj;
    runtimeSession = saved;
    return { session: saved, apiBaseUrl: cleanUrl };
  }

  // Local Disk Mode login (when apiBaseUrl is blank)
  if (!verifyAdminCredentials(id, password)) {
    throw new Error("Invalid Admin ID or password.");
  }
  const sessionObj = { id: String(id).trim(), token: null, apiBaseUrl: "", remember };
  const saved = remember ? await saveSession(context.secrets, sessionObj) : sessionObj;
  runtimeSession = saved;
  return { session: saved, apiBaseUrl: "" };
}

async function promptQuickLogin(context, treeProvider) {
  const apiBaseUrl = await vscode.window.showInputBox({
    title: "Gyaneshor Blog Login (1/3)",
    prompt: "Live API URL (e.g. https://www.gyaneshor.com.np) — leave blank for Local Disk Mode",
    value: getApiBaseUrl(),
    placeHolder: "https://www.gyaneshor.com.np",
    ignoreFocusOut: true,
  });
  if (apiBaseUrl === undefined) return null;

  const id = await vscode.window.showInputBox({
    title: "Gyaneshor Blog Login (2/3)",
    prompt: "Enter your Admin ID",
    placeHolder: "gyaneshorsingh",
    ignoreFocusOut: true,
  });
  if (!id) return null;

  const password = await vscode.window.showInputBox({
    title: "Gyaneshor Blog Login (3/3)",
    prompt: "Enter your Admin Password",
    password: true,
    ignoreFocusOut: true,
  });
  if (!password) return null;

  try {
    const result = await performLogin(context, { id, password, apiBaseUrl, remember: true });
    treeProvider.refresh();
    vscode.window.showInformationMessage(
      result.apiBaseUrl
        ? `Signed in to live API (${result.apiBaseUrl}) as ${result.session.id}.`
        : `Signed in (Local Disk Mode) as ${result.session.id}.`
    );
    return result.session;
  } catch (err) {
    vscode.window.showErrorMessage(`Login failed: ${err.message}`);
    return null;
  }
}

async function openComposerPanel(context, treeProvider, initialPost = null, options = {}) {
  const root = getWorkspaceRoot();
  const session = await resolveSession(context);
  const apiBaseUrl = getApiBaseUrl();

  if (!root && !apiBaseUrl) {
    vscode.window.showErrorMessage("Open the gyaneshor.com.np folder or enter your Live API URL on login.");
  }

  let pendingCoverUpload = null;

  const panel = vscode.window.createWebviewPanel(
    "gyaneshorBlogComposer",
    initialPost
      ? `Edit: ${initialPost.title}`
      : session
        ? options.bulkPaste
          ? "Bulk Paste Blog Post"
          : "New Blog Post"
        : "Admin Login — Gyaneshor Blog",
    vscode.ViewColumn.One,
    { enableScripts: true, retainContextWhenHidden: true }
  );

  let initialClipboard = "";
  if (options.bulkPaste && session) {
    try {
      initialClipboard = (await vscode.env.clipboard.readText()) || "";
    } catch {
      initialClipboard = "";
    }
  }

  panel.webview.html = getComposerHtml({
    initialPost,
    session,
    apiBaseUrl,
    focusBulkPaste: Boolean(options.bulkPaste),
    initialClipboard,
  });

  panel.webview.onDidReceiveMessage(
    async (msg) => {
      try {
        if (msg.type === "login") {
          try {
            const result = await performLogin(context, {
              id: msg.id,
              password: msg.password,
              apiBaseUrl: msg.apiBaseUrl,
              remember: Boolean(msg.remember),
            });
            panel.title = initialPost ? `Edit: ${initialPost.title}` : "New Blog Post";
            treeProvider.refresh();
            panel.webview.postMessage({
              type: "authResult",
              ok: true,
              session: result.session,
              apiBaseUrl: result.apiBaseUrl,
            });
            vscode.window.showInformationMessage(
              result.apiBaseUrl
                ? `Signed in to live API (${result.apiBaseUrl}) as ${result.session.id}.`
                : `Signed in (Local Mode) as ${result.session.id}.`
            );
          } catch (loginErr) {
            panel.webview.postMessage({
              type: "authResult",
              ok: false,
              text: loginErr.message || "Invalid Admin ID or password.",
            });
          }
          return;
        }

        if (msg.type === "logout") {
          runtimeSession = null;
          await clearSession(context.secrets);
          panel.title = "Admin Login — Gyaneshor Blog";
          treeProvider.refresh();
          panel.webview.postMessage({ type: "loggedOut" });
          vscode.window.showInformationMessage("Logged out of Gyaneshor Blog Publisher.");
          return;
        }

        const activeSession = await resolveSession(context);
        if (!activeSession) {
          panel.webview.postMessage({ type: "loggedOut" });
          return;
        }

        if (msg.type === "pickCover") {
          const picked = await vscode.window.showOpenDialog({
            canSelectMany: false,
            openLabel: "Use as Cover Image",
            filters: { Images: ["png", "jpg", "jpeg", "webp", "gif"] },
          });
          if (!picked || !picked[0]) return;
          const srcPath = picked[0].fsPath;
          const ext = path.extname(srcPath).toLowerCase() || ".png";
          const safeSlug = slugify(msg.slug || msg.title || "cover");

          const currentApi = getApiBaseUrl();
          if (currentApi && activeSession.token) {
            const base64 = fs.readFileSync(srcPath).toString("base64");
            pendingCoverUpload = { coverBase64: base64, coverExt: ext, fileName: `${safeSlug}${ext}` };
            panel.webview.postMessage({
              type: "coverSelected",
              coverImage: `/images/posts/${safeSlug}${ext}`,
              fileName: `${safeSlug}${ext} (ready to upload via API)`,
            });
          } else if (root) {
            const imagesDir = getImagesDir(root);
            fs.mkdirSync(imagesDir, { recursive: true });
            const fileName = `${safeSlug}-${Date.now().toString(36)}${ext}`;
            fs.copyFileSync(srcPath, path.join(imagesDir, fileName));
            panel.webview.postMessage({
              type: "coverSelected",
              coverImage: `/images/posts/${fileName}`,
              fileName,
            });
          }
          return;
        }

        if (msg.type === "save" || msg.type === "saveAndPush") {
          if (!msg.payload?.title || !msg.payload.title.trim()) {
            panel.webview.postMessage({ type: "status", ok: false, text: "Please enter a post title." });
            return;
          }

          const currentApi = getApiBaseUrl();
          if (currentApi && activeSession.token) {
            const slug = slugify(msg.payload.slug || msg.payload.title);
            const isEdit = Boolean(initialPost && initialPost.slug);
            const endpoint = isEdit ? `/api/posts/${encodeURIComponent(initialPost.slug)}` : "/api/posts";
            panel.webview.postMessage({ type: "status", ok: true, text: "Publishing to live API..." });

            const result = await apiRequest(currentApi, endpoint, {
              method: isEdit ? "PUT" : "POST",
              token: activeSession.token,
              body: {
                ...msg.payload,
                slug,
                ...(pendingCoverUpload ? { coverBase64: pendingCoverUpload.coverBase64, coverExt: pendingCoverUpload.coverExt } : {}),
              },
            });
            pendingCoverUpload = null;
            treeProvider.refresh();
            panel.webview.postMessage({
              type: "saved",
              slug: result.post?.slug || slug,
              text: result.message || `Published via API: /blog/${slug}`,
            });
            vscode.window.showInformationMessage(result.message || `Published via API: ${msg.payload.title}`);
            return;
          }

          if (!root) {
            panel.webview.postMessage({
              type: "status",
              ok: false,
              text: "No workspace folder open. Configure Live API URL or open gyaneshor.com.np.",
            });
            return;
          }

          const saved = savePostToDisk(root, msg.payload);
          treeProvider.refresh();

          if (msg.type === "saveAndPush") {
            panel.webview.postMessage({ type: "status", ok: true, text: "Saved! Pushing to GitHub..." });
            const action = saved.data.draft ? "draft" : "publish";
            const gitMsg = await commitAndPushBlog(root, `blog: ${action} ${saved.slug}`);
            panel.webview.postMessage({
              type: "saved",
              targetPath: saved.targetPath,
              slug: saved.slug,
              text: `${gitMsg} (URL: /blog/${saved.slug})`,
            });
            vscode.window.showInformationMessage(`Blog pushed: ${saved.data.title}`);
          } else {
            const label = saved.data.draft ? "Draft saved" : "Post published";
            panel.webview.postMessage({
              type: "saved",
              targetPath: saved.targetPath,
              slug: saved.slug,
              text: `${label}: content/posts/${saved.slug}.md`,
            });
            const choice = await vscode.window.showInformationMessage(
              `${label}: ${saved.data.title}`,
              "Open Markdown",
              "Push to GitHub"
            );
            if (choice === "Open Markdown") {
              const doc = await vscode.workspace.openTextDocument(saved.targetPath);
              vscode.window.showTextDocument(doc);
            } else if (choice === "Push to GitHub") {
              const gitMsg = await commitAndPushBlog(
                root,
                `blog: ${saved.data.draft ? "draft" : "publish"} ${saved.slug}`
              );
              vscode.window.showInformationMessage(gitMsg);
            }
          }
          return;
        }

        if (msg.type === "copyAgentPrompt") {
          const p = msg.payload || {};
          const prompt =
            `Please create/publish a blog post on my site using the publish-blog skill:\n` +
            `- Title: ${p.title || "[your topic]"}\n` +
            `- Category: ${p.category || "development"}\n` +
            `- Format: ${p.format || "article"}\n` +
            `- Language: ${p.language || "en"}\n` +
            `- Tags: ${p.tags || ""}\n` +
            `- Status: ${p.draft ? "draft" : "published"}\n` +
            `- Notes/Content: ${p.content || "[write your ideas here]"}`;
          await vscode.env.clipboard.writeText(prompt);
          panel.webview.postMessage({
            type: "status",
            ok: true,
            text: "Prompt copied! Paste it into Antigravity chat to post directly via AI.",
          });
        }
      } catch (err) {
        if (err.status === 401) {
          runtimeSession = null;
          await clearSession(context.secrets);
          treeProvider.refresh();
          panel.webview.postMessage({ type: "loggedOut" });
        }
        panel.webview.postMessage({ type: "status", ok: false, text: `Error: ${err.message}` });
      }
    },
    undefined,
    context.subscriptions
  );
}

function activate(context) {
  const treeProvider = new BlogTreeProvider(context);
  vscode.window.registerTreeDataProvider("gyaneshorBlogPosts", treeProvider);

  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
  statusBar.text = "$(lock) Post Blog";
  statusBar.tooltip = "Gyaneshor Blog Publisher (Admin Login Required)";
  statusBar.command = "gyaneshorBlog.newPost";
  statusBar.show();
  context.subscriptions.push(statusBar);

  async function requireAuthOrOpen(initialPost = null) {
    const session = await resolveSession(context);
    if (session) return session;
    await openComposerPanel(context, treeProvider, initialPost);
    return null;
  }

  context.subscriptions.push(
    vscode.commands.registerCommand("gyaneshorBlog.login", async () => {
      const existing = await resolveSession(context);
      if (existing) {
        const choice = await vscode.window.showInformationMessage(
          `Already signed in as ${existing.id} (${existing.apiBaseUrl || "Local Mode"}).`,
          "Logout & Switch"
        );
        if (choice !== "Logout & Switch") return;
        runtimeSession = null;
        await clearSession(context.secrets);
        treeProvider.refresh();
      }
      const session = await promptQuickLogin(context, treeProvider);
      if (session) statusBar.text = "$(book) Post Blog";
    }),

    vscode.commands.registerCommand("gyaneshorBlog.logout", async () => {
      runtimeSession = null;
      await clearSession(context.secrets);
      statusBar.text = "$(lock) Post Blog";
      treeProvider.refresh();
      vscode.window.showInformationMessage("Signed out of Gyaneshor Blog Publisher.");
    }),

    vscode.commands.registerCommand("gyaneshorBlog.newPost", () => openComposerPanel(context, treeProvider, null)),
    vscode.commands.registerCommand("gyaneshorBlog.bulkPaste", () =>
      openComposerPanel(context, treeProvider, null, { bulkPaste: true })
    ),
    vscode.commands.registerCommand("gyaneshorBlog.openComposer", () => openComposerPanel(context, treeProvider, null)),
    vscode.commands.registerCommand("gyaneshorBlog.refresh", () => treeProvider.refresh()),

    vscode.commands.registerCommand("gyaneshorBlog.editPost", async (item) => {
      await openComposerPanel(context, treeProvider, item?.post || null);
    }),

    vscode.commands.registerCommand("gyaneshorBlog.openMarkdown", async (item) => {
      if (!(await requireAuthOrOpen(item?.post || null))) return;
      const filePath = item?.post?.filePath;
      if (!filePath || !fs.existsSync(filePath)) {
        vscode.window.showInformationMessage("This post is loaded from the Live API. Use Edit in Composer.");
        return;
      }
      const doc = await vscode.workspace.openTextDocument(filePath);
      vscode.window.showTextDocument(doc);
    }),

    vscode.commands.registerCommand("gyaneshorBlog.togglePublish", async (item) => {
      const session = await requireAuthOrOpen(item?.post || null);
      if (!session) return;
      const post = item?.post;
      if (!post) return;

      const apiBaseUrl = getApiBaseUrl();
      if (apiBaseUrl && session.token) {
        try {
          const nextDraft = !Boolean(post.draft);
          await apiRequest(apiBaseUrl, `/api/posts/${encodeURIComponent(post.slug)}`, {
            method: "PUT",
            token: session.token,
            body: { ...post, draft: nextDraft },
          });
          treeProvider.refresh();
          vscode.window.showInformationMessage(
            nextDraft ? `Moved to Drafts (API): ${post.title}` : `Published (API): ${post.title}`
          );
        } catch (err) {
          vscode.window.showErrorMessage(`API update failed: ${err.message}`);
        }
        return;
      }

      if (!fs.existsSync(post.filePath)) return;
      const raw = fs.readFileSync(post.filePath, "utf8");
      const { data, content } = parseFrontmatter(raw);
      data.draft = !Boolean(data.draft);
      data.updatedAt = new Date().toISOString().slice(0, 10);
      fs.writeFileSync(post.filePath, stringifyFrontmatter(data, content), "utf8");
      treeProvider.refresh();
      vscode.window.showInformationMessage(
        data.draft ? `Moved to Drafts: ${post.title}` : `Published: ${post.title}`
      );
    }),

    vscode.commands.registerCommand("gyaneshorBlog.deletePost", async (item) => {
      const session = await requireAuthOrOpen(item?.post || null);
      if (!session) return;
      const post = item?.post;
      if (!post) return;

      const confirm = await vscode.window.showWarningMessage(
        `Delete "${post.title}"?`,
        { modal: true },
        "Delete"
      );
      if (confirm !== "Delete") return;

      const apiBaseUrl = getApiBaseUrl();
      if (apiBaseUrl && session.token) {
        try {
          await apiRequest(apiBaseUrl, `/api/posts/${encodeURIComponent(post.slug)}`, {
            method: "DELETE",
            token: session.token,
          });
          treeProvider.refresh();
          vscode.window.showInformationMessage(`Deleted via API: ${post.title}`);
        } catch (err) {
          vscode.window.showErrorMessage(`API delete failed: ${err.message}`);
        }
        return;
      }

      if (!fs.existsSync(post.filePath)) return;
      fs.unlinkSync(post.filePath);
      treeProvider.refresh();
      vscode.window.showInformationMessage(`Deleted: ${post.title}`);
    }),

    vscode.commands.registerCommand("gyaneshorBlog.validate", async () => {
      const root = getWorkspaceRoot();
      if (!root) return;
      try {
        const out = await runShellCommand(root, "node scripts/blog-cli.mjs validate");
        vscode.window.showInformationMessage(out || "All blog posts valid!");
      } catch (err) {
        vscode.window.showErrorMessage(`Validation failed: ${err.message}`);
      }
    }),

    vscode.commands.registerCommand("gyaneshorBlog.pushGit", async () => {
      if (!(await requireAuthOrOpen(null))) return;
      const root = getWorkspaceRoot();
      if (!root) return;
      const msg = await vscode.window.showInputBox({
        prompt: "Commit message for blog update",
        value: `blog: update posts (${new Date().toISOString().slice(0, 10)})`,
      });
      if (!msg) return;
      try {
        const result = await commitAndPushBlog(root, msg);
        vscode.window.showInformationMessage(result);
      } catch (err) {
        vscode.window.showErrorMessage(`Git push failed: ${err.message}`);
      }
    }),

    vscode.commands.registerCommand("gyaneshorBlog.startPreview", () => {
      const root = getWorkspaceRoot();
      if (!root) return;
      const terminal = vscode.window.createTerminal({ name: "Gyaneshor Blog Preview", cwd: root });
      terminal.show();
      terminal.sendText("npm run dev");
    }),

    vscode.commands.registerCommand("gyaneshorBlog.copyAgentPrompt", async () => {
      const prompt =
        "Create and publish a new blog post on my website using the publish-blog skill. Topic: [describe topic]. Category: development | youth-voice | tutorials | essays. Language: en | ne | bilingual.";
      await vscode.env.clipboard.writeText(prompt);
      vscode.window.showInformationMessage("Copied AI blog command prompt! Paste it in chat.");
    })
  );

  resolveSession(context).then((session) => {
    if (session) statusBar.text = "$(book) Post Blog";
  });
}

function deactivate() {}

module.exports = { activate, deactivate };
