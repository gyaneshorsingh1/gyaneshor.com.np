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

function loadAllPosts(root) {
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

class LockedItem extends vscode.TreeItem {
  constructor() {
    super("Sign in as Admin to manage posts", vscode.TreeItemCollapsibleState.None);
    this.iconPath = new vscode.ThemeIcon("lock");
    this.description = "Click to login";
    this.command = {
      command: "gyaneshorBlog.login",
      title: "Admin Login",
    };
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
    this.description = `${post.date} · ${post.category}`;
    this.tooltip = new vscode.MarkdownString(
      `**${post.title}**\n\n` +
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
    if (!session) {
      return [new LockedItem()];
    }

    const root = getWorkspaceRoot();
    if (!root) return [];

    if (!element) {
      const all = loadAllPosts(root);
      const published = all.filter((p) => !p.draft);
      const drafts = all.filter((p) => p.draft);
      return [
        new BlogGroupItem("Published", published, false),
        new BlogGroupItem("Drafts", drafts, true),
      ];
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

async function syncPostToRemoteApi(apiBaseUrl, saved) {
  if (!apiBaseUrl || typeof fetch !== "function") return null;
  const endpoint = `${apiBaseUrl}/api/posts`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...saved.data,
      content: saved.content || "",
    }),
  });
  if (!res.ok) {
    throw new Error(`API ${endpoint} responded with HTTP ${res.status}`);
  }
  return `Synced to API: ${endpoint}`;
}

async function promptQuickLogin(context, treeProvider) {
  const id = await vscode.window.showInputBox({
    title: "Gyaneshor Blog Admin Login (1/2)",
    prompt: "Enter your Admin ID",
    placeHolder: "gyaneshorsingh",
    ignoreFocusOut: true,
  });
  if (!id) return null;

  const password = await vscode.window.showInputBox({
    title: "Gyaneshor Blog Admin Login (2/2)",
    prompt: "Enter your Admin Password",
    password: true,
    ignoreFocusOut: true,
  });
  if (!password) return null;

  if (!verifyAdminCredentials(id, password)) {
    vscode.window.showErrorMessage("Invalid Admin ID or password.");
    return null;
  }

  const session = await saveSession(context.secrets, id, true);
  runtimeSession = session;
  treeProvider.refresh();
  vscode.window.showInformationMessage(`Signed in as ${session.id}.`);
  return session;
}

async function openComposerPanel(context, treeProvider, initialPost = null, options = {}) {
  const root = getWorkspaceRoot();
  if (!root) {
    vscode.window.showErrorMessage("Open the gyaneshor.com.np workspace folder first.");
    return;
  }

  const session = await resolveSession(context);
  const apiBaseUrl = getApiBaseUrl();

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
          if (!verifyAdminCredentials(msg.id, msg.password)) {
            panel.webview.postMessage({
              type: "authResult",
              ok: false,
              text: "Invalid Admin ID or password.",
            });
            return;
          }

          if (typeof msg.apiBaseUrl === "string") {
            const cleanUrl = msg.apiBaseUrl.trim().replace(/\/+$/, "");
            await vscode.workspace
              .getConfiguration("gyaneshorBlog")
              .update("apiBaseUrl", cleanUrl, vscode.ConfigurationTarget.Workspace);
          }

          const newSession = msg.remember
            ? await saveSession(context.secrets, msg.id, true)
            : { id: String(msg.id).trim(), loggedInAt: new Date().toISOString(), remember: false };
          runtimeSession = newSession;
          panel.title = initialPost ? `Edit: ${initialPost.title}` : "New Blog Post";
          treeProvider.refresh();

          panel.webview.postMessage({
            type: "authResult",
            ok: true,
            session: newSession,
            apiBaseUrl: getApiBaseUrl(),
          });
          vscode.window.showInformationMessage(`Signed in as ${newSession.id}.`);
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

        // All actions below require an authenticated admin session.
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
          const imagesDir = getImagesDir(root);
          fs.mkdirSync(imagesDir, { recursive: true });
          const fileName = `${safeSlug}-${Date.now().toString(36)}${ext}`;
          fs.copyFileSync(srcPath, path.join(imagesDir, fileName));
          panel.webview.postMessage({
            type: "coverSelected",
            coverImage: `/images/posts/${fileName}`,
            fileName,
          });
          return;
        }

        if (msg.type === "save" || msg.type === "saveAndPush") {
          if (!msg.payload?.title || !msg.payload.title.trim()) {
            panel.webview.postMessage({ type: "status", ok: false, text: "Please enter a post title." });
            return;
          }
          const saved = savePostToDisk(root, msg.payload);
          treeProvider.refresh();

          const currentApi = getApiBaseUrl();
          let apiNote = "";
          if (currentApi) {
            try {
              const resText = await syncPostToRemoteApi(currentApi, { ...saved, content: msg.payload.content });
              if (resText) apiNote = ` · ${resText}`;
            } catch (apiErr) {
              apiNote = ` · (API sync failed: ${apiErr.message})`;
            }
          }

          if (msg.type === "saveAndPush") {
            panel.webview.postMessage({ type: "status", ok: true, text: "Saved! Pushing to GitHub..." });
            const action = saved.data.draft ? "draft" : "publish";
            const gitMsg = await commitAndPushBlog(root, `blog: ${action} ${saved.slug}`);
            panel.webview.postMessage({
              type: "saved",
              targetPath: saved.targetPath,
              slug: saved.slug,
              text: `${gitMsg}${apiNote} (URL: /blog/${saved.slug})`,
            });
            vscode.window.showInformationMessage(`Blog pushed: ${saved.data.title}`);
          } else {
            const label = saved.data.draft ? "Draft saved" : "Post published";
            panel.webview.postMessage({
              type: "saved",
              targetPath: saved.targetPath,
              slug: saved.slug,
              text: `${label}: content/posts/${saved.slug}.md${apiNote}`,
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
        vscode.window.showInformationMessage(`Already signed in as ${existing.id}.`);
        return;
      }
      const session = await promptQuickLogin(context, treeProvider);
      if (session) {
        statusBar.text = "$(book) Post Blog";
      }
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
      if (!filePath || !fs.existsSync(filePath)) return;
      const doc = await vscode.workspace.openTextDocument(filePath);
      vscode.window.showTextDocument(doc);
    }),

    vscode.commands.registerCommand("gyaneshorBlog.togglePublish", async (item) => {
      if (!(await requireAuthOrOpen(item?.post || null))) return;
      const post = item?.post;
      if (!post || !fs.existsSync(post.filePath)) return;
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
      if (!(await requireAuthOrOpen(item?.post || null))) return;
      const post = item?.post;
      if (!post || !fs.existsSync(post.filePath)) return;
      const confirm = await vscode.window.showWarningMessage(
        `Delete "${post.title}"? This removes content/posts/${post.file}.`,
        { modal: true },
        "Delete"
      );
      if (confirm !== "Delete") return;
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

  // Sync status bar icon if already signed in
  resolveSession(context).then((session) => {
    if (session) statusBar.text = "$(book) Post Blog";
  });
}

function deactivate() {}

module.exports = { activate, deactivate };
