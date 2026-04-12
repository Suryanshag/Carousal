export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const prompt = searchParams.get("prompt");
  const seed = searchParams.get("seed") || "1";
  const width = searchParams.get("w") || "512";
  const height = searchParams.get("h") || "512";

  if (!prompt) return new Response("Missing prompt", { status: 400 });

  const styledPrompt = `${prompt}, digital illustration, soft pastel colors, cute educational style, no text, no words, no letters, no writing`;

  const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
    styledPrompt
  )}?width=${width}&height=${height}&nologo=true&nofeed=true&seed=${seed}`;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const imageRes = await fetch(pollinationsUrl, {
        signal: AbortSignal.timeout(45000),
      });

      if (!imageRes.ok) throw new Error(`Status ${imageRes.status}`);

      const contentType = imageRes.headers.get("content-type") || "";
      if (!contentType.includes("image")) throw new Error("Not an image response");

      const buffer = await imageRes.arrayBuffer();
      if (buffer.byteLength < 1000) throw new Error("Image too small, likely error");

      return new Response(buffer, {
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=86400",
        },
      });
    } catch (err) {
      console.error(`Image attempt ${attempt + 1} failed:`, err);
      if (attempt === 1) {
        return new Response("Image fetch failed", { status: 502 });
      }
      await new Promise((r) => setTimeout(r, 3000));
    }
  }

  return new Response("Image fetch failed", { status: 502 });
}
