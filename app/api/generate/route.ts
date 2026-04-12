// ─── OpenRouter API helper ───────────────────────────────────────────────────

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY!;

// Free models on OpenRouter — tried in order, fallback if one is rate-limited
const FREE_MODELS = [
  "nvidia/nemotron-3-nano-30b-a3b:free",
  "google/gemma-4-26b-a4b-it:free",
  "nvidia/nemotron-3-super-120b-a12b:free",
  "google/gemma-3-27b-it:free",
  "meta-llama/llama-3.3-70b-instruct:free",
];

async function askAI(prompt: string): Promise<string> {
  let lastError = "";

  for (const model of FREE_MODELS) {
    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      const data = await res.json();

      // If rate limited, try next model
      if (data.error) {
        console.warn(`Model ${model} failed:`, data.error.message?.slice(0, 80));
        lastError = data.error.message;
        continue;
      }

      const content = data.choices?.[0]?.message?.content;
      if (content) {
        console.log(`Used model: ${model}`);
        return content;
      }
    } catch (e) {
      console.warn(`Model ${model} fetch error:`, e);
    }
  }

  throw new Error(`All models failed. Last error: ${lastError}`);
}

function parseJSON(raw: string): Record<string, unknown> {
  try {
    return JSON.parse(raw);
  } catch {
    const match = raw.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error("Could not parse JSON");
  }
}

// ─── Layout definitions (60 layouts) ─────────────────────────────────────────

const LAYOUT_DESCRIPTIONS = `
Available layouts (pick the BEST one for each slide's content).
⚡ IMPORTANT: Use IMAGE layouts (marked with 📷) for at least 50-60% of slides for visual engagement. Carousels with more images perform significantly better.

HOOK & ATTENTION:
1. "hero-overlay" 📷 — Full background image with dark overlay, big bold title centered, subtitle below. Best for: opening hooks, dramatic statements.
2. "bold-statement" — No image. Huge text centered on gradient. Best for: provocative questions, shocking stats.
3. "big-number" — Giant statistic/number (like "70%") centered, supporting text below. Best for: data hooks, surprising numbers.
4. "question-card" — Large question mark accent, question text prominent, subtle background. Best for: rhetorical questions.

EDUCATIONAL & INSIGHT:
5. "split-left" 📷 — Image takes left 45%, text content on right 55%. Best for: explanations with visual context.
6. "split-right" 📷 — Text on left 55%, image on right 45%. Best for: leading with text, image supports.
7. "top-image" 📷 — Image top 40%, text bottom 60%. Classic carousel layout. Best for: general content.
8. "bottom-image" 📷 — Text top 60%, image bottom 40%. Best for: text-first content.
9. "icon-grid" — 2-3 key points, each with an emoji icon, arranged vertically. No image. Best for: lists, multiple points.
10. "definition-card" — Term/concept at top in large text, definition/explanation below with accent line. Best for: explaining concepts.

DATA & EVIDENCE:
11. "stat-spotlight" — One big stat centered with accent color, context text above and below. Best for: single powerful data point.
12. "comparison" — Two columns comparing before/after or myth/reality. Best for: contrasts.
13. "timeline" — 3-4 steps/events arranged vertically with connecting line. Best for: processes, history.
14. "numbered-list" — Big numbers (1, 2, 3) with descriptions. Best for: steps, ranked lists.
15. "quote-highlight" — Large quote marks, italic text, attribution below. Best for: expert quotes, research findings.

TIPS & ACTIONABLE:
16. "checklist" — Checkbox-style list items with title. Best for: actionable tips, to-do lists.
17. "tip-card" — Accent badge saying "TIP" or "PRO TIP" at top, content below with icon. Best for: single actionable advice.
18. "step-by-step" — Numbered steps with brief descriptions, progress indicator. Best for: how-to content.
19. "do-dont" — Two sections: green "Do" items and red "Don't" items. Best for: best practices.
20. "mini-guide" — Title + 4-5 short bullet points with emoji markers. Best for: quick reference guides.

STORYTELLING & EMOTION:
21. "story-text" — Full text slide with elegant typography, no image. Decorative quotes or borders. Best for: narratives, personal stories.
22. "spotlight" 📷 — Circular image in center, text wraps around bottom. Best for: highlighting a person/concept.
23. "fullbleed-image" 📷 — Image fills entire slide, thin text bar at bottom with gradient. Best for: visual impact moments.
24. "polaroid" 📷 — Image styled like a photo with white border, handwritten-style caption below. Best for: relatable moments.
25. "testimonial" — Star rating or quote marks, testimonial text, author info. Best for: social proof.

CTA & CLOSING:
26. "cta-bold" — Big action text centered, supporting line below, visual accent elements. Best for: calls to action.
27. "cta-card" — Card style with border, action text, arrow or button-like element. Best for: save/share CTAs.
28. "recap-grid" — 2x2 or 2x3 grid summarizing key points from earlier slides. Best for: summary before CTA.
29. "brand-close" — Brand name/logo area, tagline, subtle background. Best for: branded closing slides.
30. "swipe-prompt" — Arrow or swipe indicator, teaser text for what's next. Best for: mid-carousel engagement.

ADDITIONAL TEXT LAYOUTS:
31. "accent-quote" — Thick left accent bar with quote text beside it. Elegant and editorial. Best for: key takeaways, expert insights.
32. "numbered-watermark" — Giant semi-transparent number in background, content on top. Best for: ranked lists, countdown-style content.
33. "process-flow" — Horizontal flow of nodes connected by arrows. Needs "items" array. Best for: workflows, funnels, processes.
34. "gradient-text" — Vibrant multi-color gradient mesh background, text only. Very modern. Best for: motivational statements, announcements.
35. "infographic" — Stats boxes in a row + text. Needs "items" array (3 items max). Best for: data summaries, research highlights.

IMAGE-HEAVY LAYOUTS (use these often!):
36. "image-sidebar" 📷 — Image fills 65% left, text sidebar 35% right. Best for: tips with visual context.
37. "image-glass-card" 📷 — Full image background + frosted glass card centered with text. Premium feel. Best for: quotes, stats over photos.
38. "image-floating-cards" 📷 — Full image background + 2-3 floating semi-transparent cards. Best for: feature lists over photos.
39. "diagonal-split" 📷 — Image fills diagonal top-left, text in bottom-right triangle. Modern creative. Best for: creative visual slides.
40. "image-bottom-bar" 📷 — Image 70% top, thin gradient text bar at bottom. Best for: visual-first content.
41. "image-corner-badge" 📷 — Full image + circular badge top-right with stat/icon. Best for: data over imagery.
42. "image-text-overlay-center" 📷 — Full image + large centered text with heavy shadow. Best for: bold statements over photos.
43. "image-dual-panel" 📷 — Two side-by-side image panels with text strip between. Best for: before/after, comparison.
44. "image-gradient-left" 📷 — Image fades via gradient from right to left, text on left. Best for: storytelling with visuals.
45. "image-frame-accent" 📷 — Image with decorative corner accents in brand color. Best for: premium framed content.
46. "image-circle-crop" 📷 — Large circular image center + text above/below on gradient. Best for: person/product spotlight.
47. "image-top-large" 📷 — Image takes 60% top (bigger than top-image), small text below. Best for: image-dominant slides.
48. "image-mosaic-text" 📷 — Image with text overlaid in a box on bottom-left corner. Best for: editorial style.
49. "image-split-thirds" 📷 — Image left 33%, gradient center 34%, text right 33%. Best for: three-column creative.
50. "image-dark-overlay-top" 📷 — Full image + dark overlay concentrated at top for text. Best for: title slides with imagery.

MODERN ENGAGING LAYOUTS:
51. "chat-bubbles" — Alternating left/right chat message bubbles. Needs "items" array. Best for: dialogues, FAQs, Q&A.
52. "progress-circle" — Large circular progress indicator + percentage + text. Needs "stat" field. Best for: stats, milestones.
53. "bar-chart" — 4-5 horizontal bars with labels and values. Needs "items" array. Best for: data comparison.
54. "quiz-card" — Question top, 4 option boxes (A/B/C/D) below. Needs "items" array (4 items). Best for: engagement, quizzes.
55. "notification-stack" — 2-3 stacked notification-style cards with icons. Needs "items" array. Best for: tips as notifications.
56. "glassmorphism" — Frosted glass card on gradient mesh background. Premium modern feel. Best for: key statements, premium content.
57. "this-or-that" — Two halves with competing options, divider in middle. Needs "leftLabel"/"rightLabel" and "leftItems"/"rightItems". Best for: polls, comparisons.
58. "stacked-cards" — 3 cards slightly offset with shadow creating depth. Needs "items" array. Best for: feature lists, tiers.
59. "newspaper-headline" — Large bold headline + "byline" + body in columns. Best for: news, announcements.
60. "highlight-box" — Key phrase in large colored box, supporting text around it. Best for: key takeaways.
`;

export async function POST(req: Request) {
  const body = await req.json();
  const { idea, regenerateIndex, currentContent, currentTitle, currentLayout,
          regenerateImageOnly, addSlide, existingSlides, brand, step } = body;
  const topic = idea || "this topic";

  const brandContext = brand?.name
    ? `Brand: "${brand.name}". Tone: ${brand.tone || "warm and informative"}.`
    : "Tone: warm, empathetic, informative — like a knowledgeable friend.";

  // ═══════════════════════════════════════════════════════════════════════════
  // STEP 1: STRATEGIST — Analyze idea, plan the carousel
  // ═══════════════════════════════════════════════════════════════════════════
  if (step === "plan") {
    try {
      const raw = await askAI(
        `You are an elite social media strategist who creates viral educational carousels.

Analyze this raw idea from a user and create a detailed carousel plan:
"${topic}"

${brandContext}

Your job:
1. Understand the core message, even if the input is messy
2. Decide the optimal number of slides (5-8 slides)
3. Plan what EACH slide should cover for maximum retention and engagement
4. Pick the BEST layout for each slide from the available options
5. Write a one-line image scene description for each slide

⚡ CRITICAL: At least 50-60% of slides MUST use image layouts (marked with 📷). Carousels with mostly text-only slides underperform. Mix image-heavy and text layouts for best engagement.

${LAYOUT_DESCRIPTIONS}

Return JSON:
{
  "title": "Overall carousel title",
  "slideCount": 6,
  "plan": [
    {
      "slideNumber": 1,
      "purpose": "What this slide achieves in the narrative",
      "keyMessage": "The core message of this slide in one sentence",
      "layout": "hero-overlay",
      "imageScene": "Detailed scene description for AI image generation — vivid, specific, cute educational illustration, pastel watercolor style, no text no words"
    }
  ]
}`
      );
      const parsed = parseJSON(raw);
      return Response.json({ plan: parsed });
    } catch (e) {
      console.error("Planning failed:", e);
      return Response.json({ error: "Planning failed" }, { status: 500 });
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // STEP 2: WRITER — Generate content for a single slide
  // ═══════════════════════════════════════════════════════════════════════════
  if (step === "write") {
    const { slideNumber, purpose, keyMessage, layout, totalSlides, allPurposes } = body;
    try {
      const raw = await askAI(
        `You are a world-class copywriter for educational social media content.

Write slide ${slideNumber} of ${totalSlides} for a carousel about: "${topic}"
${brandContext}

This slide's purpose: ${purpose}
Key message to convey: ${keyMessage}
Layout chosen: "${layout}"

Context — here's what all slides cover (so you don't repeat):
${(allPurposes || []).map((p: string, i: number) => `Slide ${i + 1}: ${p}`).join("\n")}

RULES:
- Title: Short, punchy, specific to THIS slide's content. Use an emoji. NEVER use generic titles like "The Hook", "The Problem", "Key Insight" etc. Use the actual topic words.
- Content: 3-5 sentences. Warm, conversational, specific. Every sentence should add value.
- If layout is "big-number" or "stat-spotlight": include a "stat" field with just the number/percentage.
- If layout is "checklist" or "icon-grid" or "numbered-list" or "mini-guide" or "do-dont" or "step-by-step" or "process-flow" or "infographic" or "recap-grid": include an "items" field (array of short strings, 3-5 items).
- If layout is "comparison" or "do-dont": include "leftItems" and "rightItems" arrays and "leftLabel"/"rightLabel" strings.
- If layout is "quote-highlight" or "testimonial" or "accent-quote": include "quote" and "attribution" fields.
- If layout is "timeline": include "steps" array of objects with "label" and "description".

Return JSON:
{
  "title": "Catchy specific title with emoji",
  "content": "3-5 engaging sentences",
  "stat": "70%",
  "items": ["item 1", "item 2"],
  "leftLabel": "Before",
  "rightLabel": "After",
  "leftItems": [],
  "rightItems": [],
  "quote": "",
  "attribution": "",
  "steps": []
}`
      );
      const parsed = parseJSON(raw);
      return Response.json({ slide: parsed });
    } catch (e) {
      console.error("Writing slide failed:", e);
      return Response.json({
        slide: {
          title: `Slide ${slideNumber}`,
          content: `Content about ${topic}. Try regenerating this slide.`,
        },
      });
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // STEP 3: IMAGE — Generate image for a single slide (called sequentially)
  // ═══════════════════════════════════════════════════════════════════════════
  if (step === "image") {
    const { imageScene, slideTitle } = body;
    return Response.json({
      imagePrompt: imageScene || `Cute educational illustration about ${slideTitle || topic}, bright pastel watercolor, no text no words`,
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // REGENERATE IMAGE ONLY
  // ═══════════════════════════════════════════════════════════════════════════
  if (regenerateImageOnly && regenerateIndex !== undefined) {
    try {
      const raw = await askAI(
        `Create a completely NEW and DIFFERENT image description for this slide about "${topic}":
Title: "${currentTitle}"
Content: "${currentContent}"

Describe a vivid unique scene for an AI image generator. Must be totally different from what was before.
Return JSON: {"imagePrompt": "Detailed vivid scene, cute warm educational illustration, pastel watercolor style, no text no words no letters"}`
      );
      const parsed = parseJSON(raw);
      return Response.json({ index: regenerateIndex, imagePrompt: (parsed as { imagePrompt?: string }).imagePrompt });
    } catch (e) {
      console.error("Image regen failed:", e);
      return Response.json({
        index: regenerateIndex,
        imagePrompt: `Cute watercolor illustration of children learning about ${topic}, bright pastel colors, no text`,
      });
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // REGENERATE SINGLE SLIDE (text + image)
  // ═══════════════════════════════════════════════════════════════════════════
  if (regenerateIndex !== undefined && !addSlide) {
    try {
      const raw = await askAI(
        `Rewrite this carousel slide about "${topic}" from a completely fresh angle.
${brandContext}

Current title: "${currentTitle}"
Current layout: "${currentLayout || "top-image"}"
Current content: "${currentContent}"

Write it differently — new angle, new emotional hook, new opening.
Title must be SPECIFIC to the content, not generic.
Keep the same layout: "${currentLayout || "top-image"}"

Return JSON:
{
  "title": "Fresh catchy title with emoji",
  "content": "3-5 new engaging sentences",
  "imagePrompt": "Vivid new scene description, educational illustration, pastel watercolor, no text",
  "items": [],
  "stat": "",
  "quote": "",
  "attribution": "",
  "steps": []
}`
      );
      const parsed = parseJSON(raw);
      return Response.json({ index: regenerateIndex, slide: parsed });
    } catch (e) {
      console.error("Regen failed:", e);
      return Response.json({
        index: regenerateIndex,
        slide: {
          title: currentTitle,
          content: currentContent,
          imagePrompt: `Illustration about ${topic}, pastel colors, no text`,
        },
      });
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ADD NEW SLIDE
  // ═══════════════════════════════════════════════════════════════════════════
  if (addSlide) {
    const existingContext = (existingSlides || [])
      .map((s: { title: string }, i: number) => `Slide ${i + 1}: ${s.title}`)
      .join("\n");

    try {
      const raw = await askAI(
        `Add ONE new slide to this carousel about "${topic}".
${brandContext}

Existing slides:
${existingContext}

${LAYOUT_DESCRIPTIONS}

Create a slide that adds genuine new value. Pick the best layout.
Return JSON:
{
  "title": "Catchy specific title with emoji",
  "content": "3-5 engaging sentences",
  "layout": "best-layout-name",
  "imagePrompt": "Vivid scene, educational illustration, pastel watercolor, no text",
  "items": [],
  "stat": "",
  "quote": "",
  "attribution": "",
  "steps": []
}`
      );
      const parsed = parseJSON(raw);
      return Response.json({ slide: parsed });
    } catch (e) {
      console.error("Add slide failed:", e);
      return Response.json({
        slide: {
          title: "New Slide",
          content: "",
          layout: "top-image",
          imagePrompt: `Educational illustration about ${topic}, pastel colors, no text`,
        },
      });
    }
  }

  return Response.json({ error: "Invalid request — missing step parameter" }, { status: 400 });
}
