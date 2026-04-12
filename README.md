# Social Media Studio

A tool I built to make carousel creation faster. You give it a rough idea, it figures out the structure, writes the slides, and generates matching visuals — all in one shot.

Built this because making educational carousels manually is time-consuming. The formatting, the copy, the images — it all adds up. This handles the first draft so you can focus on polishing.

---

## What it does

- Takes a plain text idea and turns it into a multi-slide carousel
- Plans the story arc automatically (hook → content → CTA)
- Writes copy for each slide with the right tone
- Generates visuals that match each slide's content
- Supports Instagram Post (1:1), Carousel (4:5), and Story (9:16) formats
- 60+ layout templates — text-only, image-heavy, data viz, and more
- Brand kit support: save your colors, font, and tone of voice
- Edit titles and content inline, regenerate individual slides
- Export slides as PNG at full resolution (1080px)

## Tech stack

- **Next.js 15** (App Router)
- **React 19**
- **Tailwind CSS v4**
- **OpenRouter** — LLM API with multi-model fallback
- **Pollinations AI** — free image generation
- **html-to-image** — client-side PNG export

## Getting started

```bash
npm install
```

Create a `.env.local` file:

```
OPENROUTER_API_KEY=your_key_here
```

Then run:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How to use

1. Type your topic or idea in the sidebar
2. Choose format (Post / Carousel / Story), font, and color theme
3. Hit **Generate** — takes about 30–60 seconds
4. Edit any slide inline, or hit regenerate on individual ones
5. Click a slide to preview it in an Instagram-style frame
6. Export as PNG when you're happy

## Notes

- Image generation is free but can be slow — it runs sequentially to avoid rate limits
- The free LLM tier on OpenRouter occasionally fails; it retries with fallback models automatically
- Brand kit is saved to localStorage so it persists between sessions
