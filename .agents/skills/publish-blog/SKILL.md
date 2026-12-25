---
name: publish-blog
description: Create, draft, edit, validate, publish, unpublish, or delete blog posts on Gyaneshor Singh's Next.js website (www.gyaneshor.com.np) directly from the code editor chat. Use automatically whenever the user asks to write or post a blog, article, essay, video note, reel script, tutorial, or youth-voice piece to their website.
---

# Publish Blog Post Workflow

Use this workflow whenever the user commands you to post, draft, edit, publish, or manage blog content on `www.gyaneshor.com.np`.

## 1. Post File Location & Frontmatter Schema

All posts live in `content/posts/<slug>.md` with YAML frontmatter:

```yaml
---
title: "Post Title (English or नेपाली)"
slug: "url-friendly-ascii-slug"
date: "YYYY-MM-DD"
category: "development" # development | youth-voice | tutorials | essays
format: "article"       # article | video | reel | guide
language: "en"          # en | ne | bilingual
excerpt: "1-2 crisp sentences for cards and SEO metadata."
coverImage: "/images/posts/slug.png" # optional, must exist under public/
videoUrl: "https://youtube.com/..."  # optional YouTube/Shorts/Reel URL
tags: ["nextjs", "youth-voice"]
featured: false
draft: false
author: "Gyaneshor Singh"
---
```

## 2. Category Selection Guide

- `development`: Full-stack engineering, MERN, Next.js, APIs, performance, project build logs.
- `youth-voice`: Civic commentary, digital culture, student/youth realities in Nepal, honest perspectives.
- `tutorials`: Step-by-step technical guides and workflows.
- `essays`: Long-form reflections and creator notes.

## 3. Creating a Post via CLI

Use `scripts/blog-cli.mjs` (or write `content/posts/<slug>.md` directly for long rich posts):

```powershell
# List all existing posts (live + drafts)
node scripts/blog-cli.mjs list

# Create a new post from a body file
node scripts/blog-cli.mjs new --title "Title" --category development --format article --language en --tags "tag1,tag2" --excerpt "Summary" --body-file "path/to/body.md"

# Save as draft
# add --draft

# Update an existing post
node scripts/blog-cli.mjs update <slug> --title "New Title" --excerpt "Updated summary"

# Publish or unpublish an existing post
node scripts/blog-cli.mjs publish <slug>
node scripts/blog-cli.mjs unpublish <slug>

# Delete a post
node scripts/blog-cli.mjs delete <slug>
```

For Nepali titles, always pass an ASCII `--slug` (e.g. `--slug "yuva-ra-pravidhi-notes"`) and set `--language ne` or `--language bilingual`.

## 4. Cover Images

If the user supplies a local image, copy it into `public/images/posts/<slug>.<ext>` and set `coverImage: "/images/posts/<slug>.<ext>"`.

## 5. Validate Before Finishing

Always run:

```powershell
npm run blog:validate
```

If the user wants to verify the full static site output too, run `npm run build`.

## 6. Deploying (Only When Requested)

If (and only if) the user asks to push/publish live to GitHub Pages (`www.gyaneshor.com.np`):

```powershell
git add content/posts public/images/posts
git commit -m "blog: publish <slug>"
git push
```

The GitHub Actions workflow `.github/workflows/deploy.yml` automatically builds and deploys the Next.js static site to GitHub Pages.
