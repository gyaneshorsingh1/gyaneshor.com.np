# Gyaneshor Singh Portfolio & Blog (`www.gyaneshor.com.np`)

This repository powers Gyaneshor Singh's Next.js portfolio and blog platform, focused on **Development** and **Youth Voice** content (English & Nepali).

## Key Locations
- Blog posts (Markdown): `content/posts/<slug>.md`
- Post cover images: `public/images/posts/`
- Blog CLI: `scripts/blog-cli.mjs`
- Local-only editor extension: `extensions/gyaneshor-blog-publisher/`
- Blog publishing skill: `.agents/skills/publish-blog/SKILL.md`

## Rules for AI Agents
- Whenever the user asks to **create, draft, edit, publish, unpublish, delete, or list blog posts**, read and follow `.agents/skills/publish-blog/SKILL.md`.
- Always validate posts with `npm run blog:validate` after creating or modifying posts.
- Keep `extensions/gyaneshor-blog-publisher/` **local-only** (never publish to VS Code Marketplace or Open VSX).
- Never push to GitHub unless the user explicitly asks to push/deploy.
