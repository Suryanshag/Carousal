"use client";
import { useState } from "react";

const COLOR_THEMES = [
  { name: "Purple Dream", from: "#a855f7", to: "#ec4899" },
  { name: "Ocean Blue", from: "#3b82f6", to: "#06b6d4" },
  { name: "Sunset", from: "#f97316", to: "#ef4444" },
  { name: "Forest", from: "#22c55e", to: "#14b8a6" },
  { name: "Midnight", from: "#6366f1", to: "#8b5cf6" },
  { name: "Rose Gold", from: "#f43f5e", to: "#f97316" },
];

export default function Home() {
  const [idea, setIdea] = useState("");
  const [loading, setLoading] = useState(false);
  const [slides, setSlides] = useState<any[]>([]);
  const [format, setFormat] = useState("square");
  const [selectedTheme, setSelectedTheme] = useState(COLOR_THEMES[0]);
  const [regeneratingIndex, setRegeneratingIndex] = useState<number | null>(null);
  const [downloadingIndex, setDownloadingIndex] = useState<number | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [regenError, setRegenError] = useState<string | null>(null);

  const generateSlides = async () => {
    if (!idea.trim()) return;
    setLoading(true);
    setSlides([]);
    setRegenError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea }),
      });

      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      setSlides(data.slides);
    } catch (e: any) {
      console.error("Generate failed:", e);
      setRegenError("Generation failed. Please try again.");
    }
    setLoading(false);
  };

  const regenerateSlide = async (index: number) => {
    setRegeneratingIndex(index);
    setRegenError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea,
          regenerateIndex: index,
          currentContent: slides[index]?.content,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Server ${res.status}: ${errText}`);
      }

      const data = await res.json();

      if (!data.slide) throw new Error("No slide data returned");

      setSlides((prev) => {
        const updated = [...prev];
        updated[data.index] = {
          ...updated[data.index],
          title: data.slide.title,
          content: data.slide.content,
          svg: data.slide.svg,
        };
        return updated;
      });
    } catch (e: any) {
      console.error("Regenerate failed:", e);
      setRegenError(`Slide ${index + 1} regeneration failed: ${e.message}`);
    }

    setRegeneratingIndex(null);
  };

  const wrapText = (
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number
  ) => {
    const words = text.split(" ");
    let line = "";
    let currentY = y;
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + " ";
      if (ctx.measureText(testLine).width > maxWidth && n > 0) {
        ctx.fillText(line.trim(), x, currentY);
        line = words[n] + " ";
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), x, currentY);
    return currentY;
  };

  const downloadSlideAsImage = async (index: number) => {
    const slide = slides[index];
    const size = format === "story" ? { w: 1080, h: 1920 } : { w: 1080, h: 1080 };

    const canvas = document.createElement("canvas");
    canvas.width = size.w;
    canvas.height = size.h;
    const ctx = canvas.getContext("2d")!;

    const gradient = ctx.createLinearGradient(0, 0, size.w, size.h);
    gradient.addColorStop(0, selectedTheme.from);
    gradient.addColorStop(1, selectedTheme.to);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(0, 0, size.w, size.h, 60);
    ctx.fill();

    const svgAreaH = Math.floor(size.h * 0.38);
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    ctx.beginPath();
    ctx.roundRect(0, 0, size.w, svgAreaH, [60, 60, 0, 0]);
    ctx.fill();

    if (slide.svg) {
      try {
        const svgBlob = new Blob([slide.svg], { type: "image/svg+xml" });
        const svgUrl = URL.createObjectURL(svgBlob);
        const img = new Image();
        await new Promise<void>((res, rej) => {
          img.onload = () => res();
          img.onerror = () => rej();
          img.src = svgUrl;
        });
        const pad = 60;
        ctx.drawImage(img, pad, pad / 2, size.w - pad * 2, svgAreaH - pad);
        URL.revokeObjectURL(svgUrl);
      } catch {
        // skip svg
      }
    }

    const textStartY = svgAreaH + 55;
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = `bold ${size.w * 0.024}px sans-serif`;
    ctx.fillText(`SLIDE ${index + 1} OF ${slides.length}`, 80, textStartY);

    ctx.fillStyle = "#ffffff";
    ctx.font = `bold ${size.w * 0.058}px sans-serif`;
    wrapText(ctx, slide.title, 80, textStartY + 75, size.w - 160, size.w * 0.072);

    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(80, textStartY + 145, size.w - 160, 3);

    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.font = `${size.w * 0.036}px sans-serif`;
    wrapText(ctx, slide.content, 80, textStartY + 190, size.w - 160, size.w * 0.048);

    const link = document.createElement("a");
    link.download = `slide-${index + 1}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handleDownloadSlide = async (index: number) => {
    setDownloadingIndex(index);
    await downloadSlideAsImage(index);
    setDownloadingIndex(null);
  };

  const handleDownloadAll = async () => {
    setDownloadingAll(true);
    for (let i = 0; i < slides.length; i++) {
      await downloadSlideAsImage(i);
      await new Promise((r) => setTimeout(r, 700));
    }
    setDownloadingAll(false);
  };

  const getFormatClass = () =>
    format === "story" ? "aspect-[9/16] w-56" : "aspect-square w-72";

  return (
    <main className="min-h-screen relative p-8 overflow-hidden">

      {/* DOODLE BACKGROUND */}
      <div className="fixed inset-0 -z-10" style={{ backgroundColor: "#fce4ec" }}>
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.18 }}>
          <defs>
            <pattern id="doodles" x="0" y="0" width="320" height="320" patternUnits="userSpaceOnUse">
              <g transform="translate(20,20)" fill="none" stroke="#111" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="36" height="36" rx="10"/>
                <circle cx="20" cy="20" r="9"/>
                <circle cx="31" cy="9" r="2" fill="#111"/>
              </g>
              <g transform="translate(200,30)" fill="none" stroke="#111" strokeWidth="3.5" strokeLinecap="round">
                <rect x="2" y="2" width="36" height="36" rx="8"/>
                <text x="13" y="28" fontFamily="serif" fontSize="22" fill="#111" stroke="none" fontWeight="bold">f</text>
              </g>
              <g transform="translate(110,200)" fill="none" stroke="#111" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="36" height="36" rx="7"/>
                <text x="8" y="27" fontFamily="sans-serif" fontSize="16" fill="#111" stroke="none" fontWeight="bold">in</text>
              </g>
              <g transform="translate(220,160)" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round">
                <rect x="0" y="5" width="30" height="38" rx="3"/>
                <rect x="30" y="5" width="30" height="38" rx="3"/>
                <line x1="30" y1="5" x2="30" y2="43"/>
                <line x1="6" y1="14" x2="24" y2="14"/>
                <line x1="6" y1="20" x2="24" y2="20"/>
                <line x1="6" y1="26" x2="24" y2="26"/>
                <line x1="36" y1="14" x2="54" y2="14"/>
                <line x1="36" y1="20" x2="54" y2="20"/>
                <line x1="36" y1="26" x2="54" y2="26"/>
                <circle cx="30" cy="10" r="3"/>
                <circle cx="30" cy="20" r="3"/>
                <circle cx="30" cy="30" r="3"/>
                <circle cx="30" cy="40" r="3"/>
              </g>
              <g transform="translate(60,160) rotate(-30,15,40)" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <rect x="8" y="0" width="14" height="50" rx="2"/>
                <polygon points="8,50 22,50 15,62" fill="#111"/>
                <line x1="8" y1="8" x2="22" y2="8"/>
              </g>
              <g transform="translate(260,90) rotate(20,10,30)" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5" y="0" width="12" height="40" rx="4"/>
                <polygon points="5,40 17,40 11,55" fill="#111"/>
                <line x1="5" y1="10" x2="17" y2="10"/>
              </g>
              <g transform="translate(150,50)">
                <polygon points="15,0 18,10 30,10 21,16 24,27 15,20 6,27 9,16 0,10 12,10" fill="none" stroke="#111" strokeWidth="2.5"/>
              </g>
              <g transform="translate(30,240)" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <rect x="10" y="5" width="40" height="50" rx="5"/>
                <rect x="0" y="12" width="10" height="35" rx="3"/>
                <rect x="50" y="12" width="10" height="35" rx="3"/>
                <line x1="18" y1="18" x2="42" y2="18"/>
                <line x1="18" y1="27" x2="42" y2="27"/>
                <line x1="18" y1="36" x2="35" y2="36"/>
              </g>
              <g transform="translate(240,260)" fill="none" stroke="#111" strokeWidth="3">
                <path d="M20,30 C20,30 5,20 5,10 C5,5 10,2 15,5 C17,6 19,8 20,10 C21,8 23,6 25,5 C30,2 35,5 35,10 C35,20 20,30 20,30Z"/>
              </g>
              <g transform="translate(140,250)" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round">
                <path d="M20,5 C12,5 7,11 7,18 C7,23 10,27 15,30 L15,36 L25,36 L25,30 C30,27 33,23 33,18 C33,11 28,5 20,5Z"/>
                <line x1="15" y1="36" x2="25" y2="36"/>
                <line x1="16" y1="40" x2="24" y2="40"/>
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#doodles)"/>
        </svg>
      </div>

      <h1 className="text-4xl font-bold mb-2 text-center text-gray-800">
        ✨ AI Social Media Studio
      </h1>
      <p className="text-center text-gray-500 mb-8 text-sm">
        Turn your idea into a ready-to-post carousel
      </p>

      {/* INPUT CARD */}
      <div className="max-w-2xl mx-auto bg-white/80 backdrop-blur p-6 rounded-2xl shadow-lg">
        <textarea
          className="w-full p-4 border border-gray-200 rounded-xl text-gray-800 resize-none focus:outline-none focus:ring-2 focus:ring-purple-300"
          rows={4}
          placeholder='e.g. "Carousel for parents about why kids forget what they learn — explain the forgetting curve — end with how spaced repetition fixes it"'
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
        />

        <div className="flex items-center gap-4 mt-4 flex-wrap">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600 font-medium">Format:</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="p-2 rounded-lg border border-gray-200 text-sm text-gray-700 focus:outline-none"
            >
              <option value="square">Instagram Post (1:1)</option>
              <option value="story">Story (9:16)</option>
            </select>
          </div>
        </div>

        {/* THEME PICKER */}
        <div className="mt-4">
          <p className="text-sm text-gray-600 font-medium mb-2">🎨 Choose Theme:</p>
          <div className="flex flex-wrap gap-2">
            {COLOR_THEMES.map((theme) => (
              <button
                key={theme.name}
                onClick={() => setSelectedTheme(theme)}
                title={theme.name}
                className={`w-8 h-8 rounded-full border-4 transition-transform ${
                  selectedTheme.name === theme.name
                    ? "border-gray-800 scale-125 shadow-lg"
                    : "border-white scale-100"
                }`}
                style={{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }}
              />
            ))}
            <span className="text-xs text-gray-500 self-center ml-1">
              {selectedTheme.name}
            </span>
          </div>
        </div>

        <button
          onClick={generateSlides}
          disabled={loading}
          className="mt-5 w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white p-3 rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-60"
        >
          {loading ? "✨ Generating your carousel..." : "Generate Carousel 🚀"}
        </button>

        {regenError && (
          <p className="mt-3 text-red-500 text-xs text-center">{regenError}</p>
        )}
      </div>

      {/* SLIDES */}
      {slides.length > 0 && (
        <>
          <div className="text-center mt-8">
            <button
              onClick={handleDownloadAll}
              disabled={downloadingAll}
              className="bg-gray-900 text-white px-6 py-2 rounded-xl text-sm font-medium hover:bg-gray-700 transition disabled:opacity-60"
            >
              {downloadingAll ? "⏳ Downloading..." : "📥 Download All Slides"}
            </button>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-8">
            {slides.map((slide, i) => (
              <div key={i} className="flex flex-col items-center gap-3">
                <div
                  id={`slide-${i}`}
                  className={`${getFormatClass()} relative rounded-2xl shadow-xl overflow-hidden flex flex-col text-white`}
                  style={{
                    background: `linear-gradient(135deg, ${selectedTheme.from}, ${selectedTheme.to})`,
                  }}
                >
                  {/* SVG ILLUSTRATION */}
                  <div className="w-full h-36 bg-black/10 flex items-center justify-center overflow-hidden relative">
                    {regeneratingIndex === i ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-7 h-7 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                        <span className="text-white text-xs opacity-70">Regenerating slide...</span>
                      </div>
                    ) : slide.svg ? (
                      <div
                        className="w-full h-full p-2"
                        dangerouslySetInnerHTML={{ __html: slide.svg }}
                      />
                    ) : (
                      <span className="text-white/40 text-xs">No visual</span>
                    )}
                  </div>

                  {/* TEXT */}
                  <div className="flex flex-col flex-1 p-4 gap-2">
                    <span className="text-xs font-semibold opacity-60 uppercase tracking-widest">
                      Slide {i + 1} of {slides.length}
                    </span>
                    <input
                      className="font-bold text-base bg-transparent outline-none w-full border-b border-white/30 pb-1"
                      value={slide.title}
                      onChange={(e) => {
                        const updated = [...slides];
                        updated[i] = { ...updated[i], title: e.target.value };
                        setSlides(updated);
                      }}
                    />
                    <textarea
                      className="text-xs bg-transparent outline-none w-full resize-none flex-1 leading-relaxed"
                      rows={5}
                      value={slide.content}
                      onChange={(e) => {
                        const updated = [...slides];
                        updated[i] = { ...updated[i], content: e.target.value };
                        setSlides(updated);
                      }}
                    />
                  </div>
                </div>

                {/* ACTIONS */}
                <div className="flex gap-2">
                  <button
                    onClick={() => regenerateSlide(i)}
                    disabled={regeneratingIndex !== null}
                    className="text-xs bg-white border border-purple-200 text-purple-600 px-3 py-1.5 rounded-lg hover:bg-purple-50 transition disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {regeneratingIndex === i ? "⏳ Regenerating..." : "🔄 Regenerate Slide"}
                  </button>
                  <button
                    onClick={() => handleDownloadSlide(i)}
                    disabled={downloadingIndex === i}
                    className="text-xs bg-white border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
                  >
                    {downloadingIndex === i ? "⏳..." : "📥 Download"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}