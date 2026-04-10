export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const prompt = searchParams.get("prompt");
  const seed = searchParams.get("seed") || "1";

  if (!prompt) return new Response("Missing prompt", { status: 400 });

  const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
    prompt
  )}?width=512&height=512&nologo=true&nofeed=true&seed=${seed}`;

  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const imageRes = await fetch(pollinationsUrl, {
        signal: AbortSignal.timeout(30000),
      });

      if (!imageRes.ok) throw new Error(`Status ${imageRes.status}`);

      const buffer = await imageRes.arrayBuffer();

      return new Response(buffer, {
        headers: {
          "Content-Type": "image/jpeg",
          "Cache-Control": "public, max-age=86400",
        },
      });
    } catch (err) {
      console.error(`Attempt ${attempt + 1} failed:`, err);
      if (attempt === 3) {
        return new Response("Image fetch failed", { status: 500 });
      }
      await new Promise((r) => setTimeout(r, 4000));
    }
  }

  return new Response("Image fetch failed", { status: 500 });
}