---
title: "How to Make AI Explainer Videos with Claude (Easy Step-by-Step Guide)"
slug: "how-to-make-ai-explainer-videos-with-claude"
date: "2026-12-29"
category: "tutorials"
format: "guide"
language: "en"
excerpt: "Learn the exact beginner-friendly workflow I use to turn researched stories and voiceovers into Vox-style vertical explainer videos using Claude, HTML/GSAP motion graphics, and HyperFrames."
coverImage: "/images/posts/how-to-make-ai-explainer-videos-with-claude.png"
tags: ["claude", "ai-video", "hyperframes", "motion-graphics", "tutorial", "content-creation"]
featured: false
draft: false
author: "Gyaneshor Singh"
---

If you have watched my recent vertical explainer videos — like the [Nepal Online & Diaspora Voting Bill explainer](/blog/nepal-online-diaspora-voting-bill-2026) or the [Damak View Tower IT Hub update](/blog/damak-view-tower-it-hub-plan-2026) — you might assume they took hours of manual keyframing in After Effects or Premiere Pro.

They didn't.

Instead of dragging keyframes by hand, I use **Claude** as my production assistant to write the **code** that builds every scene, map, caption, and animation — then render it cleanly into an MP4 video.

The best part? You don't need to be a senior motion designer to do this. Here is the **easy, step-by-step workflow** broken down into plain language.

---

## Why Use Claude + Code Instead of Random AI Video Generators?

Most "text-to-video" AI tools give you blurry clips, misspelled captions, and fake-looking visuals. That doesn't work when you are making **news, tech, or civic explainers** where facts and sharp text matter.

When you ask Claude to build your video using **HTML + CSS + GSAP** (and render it with a tool like **HyperFrames** + **FFmpeg**), you get:

- **Crystal-clear text** in English *and* Nepali (Devanagari).
- **Real photos & real maps** instead of hallucinated AI images.
- **Exact voice-to-caption sync** down to the millisecond.
- **Easy edits** — change one line of text or color and re-render in minutes.

---

## What You Need Before Starting

Keep your setup simple. You only need four things:

1. **Claude** — either in a coding editor (like Claude Code / Antigravity / Cursor) or Claude Desktop connected to your project folder. *(Optional: **ChatGPT** if you prefer brainstorming your script there first.)*
2. **A Voiceover** — your own recorded voice (`voiceover.mp3`) or a realistic AI voice generated with **ElevenLabs**.
3. **Node.js & FFmpeg** — free tools installed on your computer so the video can measure audio timing and export to MP4.
4. **HyperFrames** — an open HTML-to-video renderer that turns animated web scenes into smooth 30 fps video.

---

## The 7 Easy Steps to Make Your First AI Explainer Video

### Step 1: Pick One Clear Topic & Fact-Check It First

Good visuals cannot save a confusing script. Before opening Claude, collect **2–4 reliable sources** (news articles, official PDFs, or reports) and write down:

- **The Hook** (first 3 seconds): What surprising question or update will make people stop scrolling?
- **3–4 Key Facts**: Simple numbers, timelines, or options.
- **The Open Question / Takeaway**: What should the viewer think about or comment on?

---

### Step 2: Write a Short, Punchy Script (ChatGPT or Claude)

You can write your script using **ChatGPT** or directly inside **Claude** — whichever feels easier to you. Ask it to turn your notes into a **50–75 second vertical video script** (roughly 130–170 words). Short sentences look much better on screen and sound more natural in a voiceover.

Use this prompt:

```text
Turn the verified notes below into a 60-second vertical explainer video script.
Rules:
- Start with a sharp 1-sentence hook (no "Hello guys" intro).
- Use short, easy-to-read sentences.
- Group the script into 6–8 clear scenes (1 idea per scene).
- End with one thoughtful question for the viewer.
- Do not invent any facts or numbers outside my notes.

Notes:
[Paste your verified notes and links here]
```

---

### Step 3: Create Your Voiceover *First* (Your Voice or ElevenLabs)

This is the secret to making AI videos feel professional: **always lock the audio before designing the animation.**

- **Option A — Record your own voice:** Use your phone or a mic in a quiet room for the most personal touch.
- **Option B — Use ElevenLabs:** Paste your final script into [ElevenLabs](https://elevenlabs.io/), pick a clear natural voice (adjust stability/speed if needed), generate the audio, and download it as an MP3.
- Save the final audio file as `assets/audio/voiceover.mp3`.
- Keep pauses natural — Claude can automatically detect silent gaps using FFmpeg and snap each scene change directly to your voice.

---

### Step 4: Collect Real Visuals (Don't Fake People or Places)

Create a simple folder inside your project:

```text
my-video/
  assets/
    audio/
      voiceover.mp3
      bgm.mp3
      sfx/              # soft swoosh, pop, click, thud
    images/
      location.jpg      # real photo of the place
      figure.jpg        # official portrait (if naming someone)
    fonts/
      NotoSansDevanagari-Regular.ttf
```

> **Quick rule for credibility:** If your video talks about a real place, building, or public figure, download a real, watermark-free photo (for example from Wikimedia Commons or an official portal). Never generate a fake AI face of a real person.

---

### Step 5: Ask Claude to Plan & Build the Scenes

Now comes the fun part. Instead of asking for "one giant video file," ask Claude to build **one clean scene file per section** (`s1-hook`, `s2-context`, `s3-comparison`, `s4-map`, `s5-cta`) on a **1080 × 1920** (9:16) canvas.

Here is an easy starter prompt you can copy and paste:

```text
Build a 9:16 vertical explainer video (1080x1920, 30fps) using HyperFrames, HTML, CSS, and GSAP.

Inputs in this folder:
- Voiceover: assets/audio/voiceover.mp3
- Photos: assets/images/
- Music & SFX: assets/audio/

Style:
- Dark documentary slate background (#0B1014) with subtle grid overlay
- Warm amber accent (#E6A82E) and crisp cream cards (#F4EFE4)
- Smooth kinetic text, gentle zoom on real photos, and clean SVG diagrams
- Keep captions inside the bottom safe zone and readable on mobile (34px+ bold)

Workflow:
1. Measure voiceover duration and pause timestamps using ffprobe/ffmpeg.
2. Map each script sentence to its exact timestamp.
3. Build one separate scene composition per section.
4. Add a quiet background music bed (12–15% volume) and subtle SFX on scene changes.
5. Run the visual check and fix any clipped text or overlapping elements before rendering.
```

---

### Step 6: Preview, Check & Tweak Like a Director

Once Claude creates the scenes, **preview the video and inspect frames** before rendering the final MP4. Look for these 5 quick things:

| What to Check | Easy Fix to Ask Claude |
| --- | --- |
| Text is too small on a phone | *"Increase minimum font size to 32px and shorten the card text."* |
| Scene switches too early/late | *"Shift scene 3 to start right at the pause after the word '...'"* |
| Nepali letters look broken | *"Load Noto Sans Devanagari locally and use Intl.Segmenter graphemes for typing animations."* |
| Music is louder than voice | *"Lower background music volume to 0.12 and keep voiceover at 1.0."* |
| Screen looks too crowded | *"Leave more breathing room and show only one key number per card."* |

---

### Step 7: Render & Repurpose as a Blog Post

When the preview looks sharp and the audio feels tight:

1. Ask Claude to **render the final 1080 × 1920 MP4**.
2. Upload it to YouTube Shorts, Instagram Reels, or TikTok.
3. **Bonus tip:** Don't let the research disappear in a 60-second clip — ask Claude to turn your verified script and sources into a clean blog post (just like the ones on this site!).

---

## 3 Common Beginner Mistakes to Avoid

1. **Skipping the voiceover first:** Animating before audio forces you to constantly re-time every scene later.
2. **Putting full paragraphs on screen:** Let your *voice* carry the explanation and let the *screen* highlight only keywords, charts, maps, and numbers.
3. **Chasing flashy effects over clarity:** A clean fade, a subtle zoom, and a well-timed sound effect always beat chaotic spinning transitions.

---

## Want to See Real Examples?

Check out a couple of explainer videos built with this exact documentary style:

- [विदेशबाटै भोट हाल्ने कानुनको तयारी (Nepal Online & Diaspora Voting Bill)](/blog/nepal-online-diaspora-voting-bill-2026)
- [दमक भ्यू टावर अब ‘आईटी हब’ (Damak View Tower IT Hub Plan)](/blog/damak-view-tower-it-hub-plan-2026)

If you want me to share a **downloadable starter template** or make a follow-up video showing the live screen recording of building one explainer from scratch, let me know in the comments or reach out on the site!
