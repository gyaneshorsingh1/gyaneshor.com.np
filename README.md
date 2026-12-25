# Gyaneshor Singh — Portfolio & Content Blog (`www.gyaneshor.com.np`)

Rebuilt in **Next.js 15 (App Router + Static Export)**, **TypeScript**, and **Tailwind CSS v4** as a home base for both **Development** and **Youth Voice** content (English & नेपाली).

## What's Inside

- **Home (`/`)**: Editorial hero introducing Gyaneshor Singh (Developer & Content Creator), interactive track switcher, **Two Tracks** showcase (`Development` & `Youth Voice`), selected projects, skills, and the working Google Apps Script contact form.
- **Blog Archive (`/blog`)**: Instant search, category filters (`Development`, `Youth Voice`, `Tutorials`, `Essays`), language filter (`English`, `नेपाली`, `EN / नेपाली`), format filter (`Article`, `Video Essay`, `Reel Note`, `Guide`), sort, and tag chips.
- **Article Reader (`/blog/[slug]`)**: Reading progress bar, auto Table of Contents, syntax-highlighted code blocks with Copy buttons, YouTube/Shorts embed support, Nepali Devanagari font (`Noto Sans Devanagari`), share bar, prev/next & related posts.
- **Projects (`/projects`)** & **About (`/about`)** pages.
- **RSS Feed (`/feed.xml`)**, **Sitemap (`/sitemap.xml`)**, and **Robots (`/robots.txt`)**.
- **GitHub Pages Ready**: Includes `public/CNAME`, `public/.nojekyll`, and `.github/workflows/deploy.yml`.

## 3 Ways to Publish a Blog Post

All three write to the exact same folder: `content/posts/<slug>.md`.

### 1. Local-Only Code Editor Extension (`extensions/gyaneshor-blog-publisher/`)
Never published to any marketplace. Install locally:

```powershell
npm run ext:install
```

This packages `extensions/gyaneshor-blog-publisher/gyaneshor-blog-publisher-1.0.0.vsix` and installs it into VS Code (or shows the path for **Extensions → `...` → Install from VSIX...** in Antigravity).

Features:
- Sidebar **Gyaneshor Blog** panel listing Published & Draft posts.
- Status bar shortcut: **Post Blog**.
- Full Composer with auto-slug, category/format/language selectors, cover image picker (auto-copies to `public/images/posts/`), Markdown toolbar, and live preview tab.
- **Save & Push to GitHub** button and **Copy Prompt for AI Agent** button.

### 2. Command the AI Agent in Chat
This repo ships with `AGENTS.md` and `.agents/skills/publish-blog/SKILL.md`. Just ask in chat:
- *"Post a blog about building MaaSparsh with MERN stack"*
- *"Save a Youth Voice draft in Nepali about youth leadership"*
- *"Publish draft `my-post` and validate the site"*

### 3. Blog CLI
```powershell
npm run blog:list
node scripts/blog-cli.mjs new --title "My Post" --category development --draft
node scripts/blog-cli.mjs publish my-post
npm run blog:validate
```

## Development & Deployment

```powershell
npm run dev       # Start local preview at http://localhost:3000
npm run build     # Validate and export static site to ./out
npm run typecheck # Run TypeScript check
```

Pushing to `main` triggers `.github/workflows/deploy.yml` and automatically deploys to `www.gyaneshor.com.np`.
