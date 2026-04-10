async function generateSVGForSlide(title: string, content: string): Promise<string> {
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2000,
        messages: [
          {
            role: "user",
            content: `You are an SVG illustration artist. Create a beautiful, detailed clipart-style SVG illustration for a social media carousel slide.

Slide Title: "${title}"
Slide Content: "${content}"

STRICT REQUIREMENTS:
- viewBox="0 0 300 160" and xmlns="http://www.w3.org/2000/svg" are mandatory
- Use ONLY white (#ffffff), rgba(255,255,255,X), and very light pastels like #ffe0f0, #e0d7ff, #fffde0
- NO dark colors, NO black fills anywhere
- Draw a scene or character that DIRECTLY relates to the slide title and content
- Use 10-18 shapes to make it look rich and detailed
- Think like a children's book illustrator — cute, expressive, story-driven
- Elements must be clearly recognizable (a brain, a child studying, a rocket, a lightbulb etc.)
- Return ONLY the raw SVG, starting with <svg and ending with </svg>
- No markdown, no explanation, no code fences`,
          },
        ],
      }),
    });

    if (!res.ok) throw new Error(`Claude API error: ${res.status}`);

    const data = await res.json();
    const raw = data?.content?.[0]?.text?.trim() || "";
    const match = raw.match(/<svg[\s\S]*?<\/svg>/i);
    if (match) return match[0];
    throw new Error("No SVG in response");
  } catch (e) {
    console.error("SVG generation failed:", e);
    return getFallbackSVG(title);
  }
}

function getFallbackSVG(title: string): string {
  const fallbacks: Record<string, string> = {
    "🪝 Hook": `<svg viewBox="0 0 300 160" xmlns="http://www.w3.org/2000/svg">
      <circle cx="150" cy="70" r="38" fill="white" opacity="0.15" stroke="white" stroke-width="2.5"/>
      <circle cx="150" cy="58" r="16" fill="white" opacity="0.3"/>
      <rect x="144" y="76" width="12" height="18" rx="6" fill="white" opacity="0.3"/>
      <circle cx="150" cy="100" r="4" fill="white" opacity="0.5"/>
      <text x="140" y="65" font-size="18" fill="white" opacity="0.85" font-weight="bold">?</text>
      <circle cx="75" cy="38" r="10" fill="white" opacity="0.12"/>
      <circle cx="228" cy="105" r="14" fill="white" opacity="0.1"/>
      <circle cx="55" cy="120" r="7" fill="white" opacity="0.1"/>
      <circle cx="240" cy="40" r="8" fill="white" opacity="0.12"/>
      <line x1="50" y1="145" x2="250" y2="145" stroke="white" stroke-width="1.5" opacity="0.2"/>
    </svg>`,
    "😓 Problem": `<svg viewBox="0 0 300 160" xmlns="http://www.w3.org/2000/svg">
      <rect x="55" y="55" width="28" height="70" rx="3" fill="white" opacity="0.18" stroke="white" stroke-width="1.5"/>
      <rect x="90" y="38" width="28" height="87" rx="3" fill="white" opacity="0.18" stroke="white" stroke-width="1.5"/>
      <rect x="125" y="48" width="28" height="77" rx="3" fill="white" opacity="0.18" stroke="white" stroke-width="1.5"/>
      <rect x="160" y="30" width="28" height="95" rx="3" fill="white" opacity="0.18" stroke="white" stroke-width="1.5"/>
      <circle cx="230" cy="80" r="26" fill="white" opacity="0.15" stroke="white" stroke-width="2"/>
      <circle cx="223" cy="73" r="3" fill="white" opacity="0.7"/>
      <circle cx="237" cy="73" r="3" fill="white" opacity="0.7"/>
      <path d="M221 90 Q230 84 239 90" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="218" y1="60" x2="224" y2="65" stroke="white" stroke-width="2" opacity="0.5"/>
      <line x1="242" y1="60" x2="236" y2="65" stroke="white" stroke-width="2" opacity="0.5"/>
    </svg>`,
    "🧠 Insight": `<svg viewBox="0 0 300 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="148" cy="78" rx="52" ry="44" fill="white" opacity="0.15" stroke="white" stroke-width="2"/>
      <path d="M148 34 C120 34 100 52 100 72 C100 88 108 100 120 108 L120 118 L176 118 L176 108 C188 100 196 88 196 72 C196 52 176 34 148 34Z" fill="white" opacity="0.22" stroke="white" stroke-width="2"/>
      <line x1="148" y1="72" x2="148" y2="118" stroke="white" stroke-width="2" opacity="0.4"/>
      <path d="M125 60 Q148 70 171 60" fill="none" stroke="white" stroke-width="2" opacity="0.5"/>
      <line x1="88" y1="60" x2="100" y2="68" stroke="white" stroke-width="2.5" opacity="0.6" stroke-linecap="round"/>
      <line x1="82" y1="78" x2="97" y2="78" stroke="white" stroke-width="2.5" opacity="0.6" stroke-linecap="round"/>
      <line x1="208" y1="60" x2="196" y2="68" stroke="white" stroke-width="2.5" opacity="0.6" stroke-linecap="round"/>
      <line x1="214" y1="78" x2="199" y2="78" stroke="white" stroke-width="2.5" opacity="0.6" stroke-linecap="round"/>
      <polygon points="148,22 152,33 163,33 154,40 158,51 148,44 138,51 142,40 133,33 144,33" fill="white" opacity="0.75"/>
    </svg>`,
    "📉 Impact": `<svg viewBox="0 0 300 160" xmlns="http://www.w3.org/2000/svg">
      <line x1="45" y1="25" x2="45" y2="138" stroke="white" stroke-width="2.5" opacity="0.6"/>
      <line x1="40" y1="133" x2="265" y2="133" stroke="white" stroke-width="2.5" opacity="0.6"/>
      <polyline points="55,45 95,65 135,88 175,108 215,126" fill="none" stroke="white" stroke-width="3.5" opacity="0.85" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="55" cy="45" r="5" fill="white" opacity="0.8"/>
      <circle cx="95" cy="65" r="5" fill="white" opacity="0.8"/>
      <circle cx="135" cy="88" r="5" fill="white" opacity="0.8"/>
      <circle cx="175" cy="108" r="5" fill="white" opacity="0.8"/>
      <circle cx="215" cy="126" r="5" fill="white" opacity="0.8"/>
      <polygon points="230,118 245,118 237,133" fill="white" opacity="0.5"/>
      <line x1="55" y1="133" x2="55" y2="138" stroke="white" stroke-width="2" opacity="0.4"/>
      <line x1="135" y1="133" x2="135" y2="138" stroke="white" stroke-width="2" opacity="0.4"/>
      <line x1="215" y1="133" x2="215" y2="138" stroke="white" stroke-width="2" opacity="0.4"/>
    </svg>`,
    "💡 Solution": `<svg viewBox="0 0 300 160" xmlns="http://www.w3.org/2000/svg">
      <path d="M150 22 C128 22 110 40 110 62 C110 76 117 88 128 96 L128 112 L172 112 L172 96 C183 88 190 76 190 62 C190 40 172 22 150 22Z" fill="white" opacity="0.22" stroke="white" stroke-width="2.5"/>
      <rect x="132" y="112" width="36" height="9" rx="3" fill="white" opacity="0.45"/>
      <rect x="136" y="123" width="28" height="9" rx="3" fill="white" opacity="0.35"/>
      <rect x="140" y="134" width="20" height="6" rx="3" fill="white" opacity="0.25"/>
      <line x1="150" y1="10" x2="150" y2="20" stroke="white" stroke-width="3" stroke-linecap="round" opacity="0.75"/>
      <line x1="118" y1="18" x2="124" y2="26" stroke="white" stroke-width="3" stroke-linecap="round" opacity="0.65"/>
      <line x1="182" y1="18" x2="176" y2="26" stroke="white" stroke-width="3" stroke-linecap="round" opacity="0.65"/>
      <line x1="100" y1="48" x2="110" y2="51" stroke="white" stroke-width="2.5" stroke-linecap="round" opacity="0.55"/>
      <line x1="200" y1="48" x2="190" y2="51" stroke="white" stroke-width="2.5" stroke-linecap="round" opacity="0.55"/>
      <path d="M138 62 Q150 52 162 62 Q150 72 138 62Z" fill="white" opacity="0.5"/>
    </svg>`,
    "✅ Tip": `<svg viewBox="0 0 300 160" xmlns="http://www.w3.org/2000/svg">
      <rect x="70" y="22" width="110" height="130" rx="7" fill="white" opacity="0.15" stroke="white" stroke-width="2"/>
      <rect x="70" y="22" width="110" height="22" rx="7" fill="white" opacity="0.2"/>
      <line x1="84" y1="62" x2="166" y2="62" stroke="white" stroke-width="2" opacity="0.6"/>
      <line x1="84" y1="76" x2="166" y2="76" stroke="white" stroke-width="2" opacity="0.6"/>
      <line x1="84" y1="90" x2="140" y2="90" stroke="white" stroke-width="2" opacity="0.6"/>
      <line x1="84" y1="104" x2="150" y2="104" stroke="white" stroke-width="2" opacity="0.5"/>
      <rect x="82" y="115" width="10" height="10" rx="2" fill="white" opacity="0.3" stroke="white" stroke-width="1.5"/>
      <rect x="82" y="130" width="10" height="10" rx="2" fill="white" opacity="0.3" stroke="white" stroke-width="1.5"/>
      <circle cx="215" cy="88" r="32" fill="white" opacity="0.18" stroke="white" stroke-width="2.5"/>
      <polyline points="200,88 211,100 232,72" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    "🚀 Take Action": `<svg viewBox="0 0 300 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="150" cy="125" rx="18" ry="8" fill="white" opacity="0.25"/>
      <polygon points="150,18 162,75 156,75 156,118 144,118 144,75 138,75" fill="white" opacity="0.72" stroke="white" stroke-width="1"/>
      <ellipse cx="134" cy="98" rx="14" ry="26" fill="white" opacity="0.25"/>
      <ellipse cx="166" cy="98" rx="14" ry="26" fill="white" opacity="0.25"/>
      <circle cx="150" cy="50" r="7" fill="white" opacity="0.15"/>
      <circle cx="72" cy="32" r="5" fill="white" opacity="0.55"/>
      <circle cx="228" cy="22" r="7" fill="white" opacity="0.5"/>
      <circle cx="58" cy="108" r="4" fill="white" opacity="0.4"/>
      <circle cx="244" cy="90" r="5" fill="white" opacity="0.45"/>
      <circle cx="90" cy="140" r="3" fill="white" opacity="0.35"/>
      <circle cx="210" cy="138" r="4" fill="white" opacity="0.35"/>
      <polygon points="72,32 75,25 78,32 72,29" fill="white" opacity="0.6"/>
      <polygon points="228,22 231,15 234,22 228,19" fill="white" opacity="0.55"/>
    </svg>`,
  };

  return fallbacks[title] || `<svg viewBox="0 0 300 160" xmlns="http://www.w3.org/2000/svg">
    <circle cx="150" cy="80" r="45" fill="white" opacity="0.18" stroke="white" stroke-width="2.5"/>
    <circle cx="150" cy="80" r="25" fill="white" opacity="0.25"/>
    <circle cx="150" cy="80" r="10" fill="white" opacity="0.4"/>
  </svg>`;
}

const slideTemplates = [
  { title: "🪝 Hook", getContent: (topic: string) => `Did you know most children lose up to 70% of what they've learned about ${topic} within just a few days? It's not their fault — it's how our brains are wired, and understanding this is the first step to changing it.` },
  { title: "😓 Problem", getContent: (topic: string) => `When kids struggle with ${topic}, parents often assume it's a lack of effort or ability. But the real issue is that traditional study methods like re-reading and cramming work against the brain's natural learning process, leaving children frustrated and falling behind.` },
  { title: "🧠 Insight", getContent: (_: string) => `In 1885, psychologist Hermann Ebbinghaus discovered the Forgetting Curve — proof that without reinforcement, our brains discard up to 70% of new information within 24 hours. This isn't a flaw; it's the brain being efficient. But it means how we review matters enormously.` },
  { title: "📉 Impact", getContent: (topic: string) => `Children who don't use active recall techniques for ${topic} often enter a painful cycle — studying hard, forgetting quickly, losing confidence, and eventually avoiding the subject altogether. This cycle doesn't just affect grades; it shapes how a child sees their own potential.` },
  { title: "💡 Solution", getContent: (_: string) => `Spaced repetition breaks the forgetting cycle by scheduling review sessions at the exact moment the brain is about to forget. Instead of marathon study sessions, short bursts of practice spread over days dramatically improve long-term retention — and it's backed by decades of research.` },
  { title: "✅ Tip", getContent: (topic: string) => `Start small: after your child learns something new about ${topic}, ask them to explain it back to you in their own words later that evening. The next day, test them again briefly. This simple habit of active recall, repeated over time, can double or even triple how much they retain.` },
  { title: "🚀 Take Action", getContent: (_: string) => `Your child's potential is not limited by how smart they are — it's shaped by how they learn. Save this carousel, share it with a parent who needs to see it, and start the spaced repetition journey today. Small changes in how we study create massive differences in what we remember.` },
];

export async function POST(req: Request) {
  const { idea, regenerateIndex, currentContent } = await req.json();
  const topic = idea || "this topic";

  // REGENERATE — fresh content + fresh SVG for one slide
  if (regenerateIndex !== undefined) {
    const template = slideTemplates[regenerateIndex];
    const originalContent = currentContent || template.getContent(topic);

    let newContent = template.getContent(topic);
    try {
      const claudeRes = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 300,
          messages: [
            {
              role: "user",
              content: `You are writing content for a social media carousel targeting parents about their child's education.

Rewrite the following slide content in a completely different way — different sentence structure, different angle, different emotional hook. 
Make it 3-5 sentences, rich, engaging, and deeply relevant to the topic.
Do NOT start with the same first word. Do NOT use the same phrases.
Return ONLY the new slide text. No title, no label, nothing else.

Slide role: ${template.title}
Topic: ${topic}
Original content: ${originalContent}`,
            },
          ],
        }),
      });

      if (!claudeRes.ok) {
        const errText = await claudeRes.text();
        console.error("Claude regenerate error:", claudeRes.status, errText);
        throw new Error(`Claude error ${claudeRes.status}`);
      }

      const claudeData = await claudeRes.json();
      newContent = claudeData?.content?.[0]?.text?.trim() || newContent;
    } catch (e) {
      console.error("Regenerate content failed:", e);
    }

    const newSvg = await generateSVGForSlide(template.title, newContent);

    return Response.json({
      index: regenerateIndex,
      slide: {
        title: template.title,
        content: newContent,
        svg: newSvg,
      },
    });
  }

  // FULL GENERATION
  const slides = await Promise.all(
    slideTemplates.map(async (template) => {
      let content = template.getContent(topic);
      try {
        const contentRes = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 300,
            messages: [
              {
                role: "user",
                content: `You are writing content for a social media carousel targeting parents about their child's education.

Write the "${template.title}" slide for a carousel about: "${topic}"

Requirements:
- 3 to 5 sentences
- Warm, empathetic, informative tone — like a knowledgeable friend talking to a parent
- Directly address the parent's concern or curiosity about the topic
- Make it feel real and relatable, not generic
- Return ONLY the slide text. No title, no label, nothing else.`,
              },
            ],
          }),
        });

        if (contentRes.ok) {
          const contentData = await contentRes.json();
          content = contentData?.content?.[0]?.text?.trim() || content;
        }
      } catch (e) {
        console.error("Content generation failed for", template.title, e);
      }

      const svg = await generateSVGForSlide(template.title, content);
      return { title: template.title, content, svg };
    })
  );

  return Response.json({ slides });
}