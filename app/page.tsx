"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { toPng } from "html-to-image";
import { SlideLayout, type SlideData } from "./layouts";
import { IMAGE_LAYOUTS, FORMAT_CONFIG } from "./layout-config";

interface BrandProfile {
  name: string;
  primaryColor: string;
  secondaryColor: string;
  font: string;
  tone: string;
}

interface PlanSlide {
  slideNumber: number;
  purpose: string;
  keyMessage: string;
  layout: string;
  imageScene: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const COLOR_THEMES = [
  { name: "Purple Dream", from: "#a855f7", to: "#ec4899" },
  { name: "Ocean Blue", from: "#3b82f6", to: "#06b6d4" },
  { name: "Sunset", from: "#f97316", to: "#ef4444" },
  { name: "Forest", from: "#22c55e", to: "#14b8a6" },
  { name: "Midnight", from: "#6366f1", to: "#8b5cf6" },
  { name: "Rose Gold", from: "#f43f5e", to: "#f97316" },
  { name: "Charcoal", from: "#1f2937", to: "#374151" },
  { name: "Teal Gold", from: "#0d9488", to: "#f59e0b" },
];

const FONTS = [
  { name: "Inter", variable: "var(--font-inter)", family: "Inter" },
  { name: "Playfair Display", variable: "var(--font-playfair)", family: "Playfair Display" },
  { name: "Space Grotesk", variable: "var(--font-space-grotesk)", family: "Space Grotesk" },
  { name: "Lora", variable: "var(--font-lora)", family: "Lora" },
  { name: "Poppins", variable: "var(--font-poppins)", family: "Poppins" },
  { name: "DM Sans", variable: "var(--font-dm-sans)", family: "DM Sans" },
];

const DEFAULT_BRAND: BrandProfile = {
  name: "",
  primaryColor: "#a855f7",
  secondaryColor: "#ec4899",
  font: "Inter",
  tone: "",
};

const LOADER_MESSAGES = [
  "Reading your idea...",
  "Thinking about the best story arc...",
  "Planning the carousel structure...",
  "Choosing the perfect layouts...",
  "Crafting slide content...",
  "Making each slide unique...",
  "Polishing the copy...",
  "Generating visuals...",
  "Almost there...",
];

// IMAGE_LAYOUTS and SlideLayout imported from ./layouts and ./layout-config
// ─── Preview Overlay (Instagram Replica) ─────────────────────────────────────

function PreviewOverlay({
  slides,
  currentIndex,
  onClose,
  onNavigate,
  theme,
  fontFamily,
  format,
}: {
  slides: SlideData[];
  currentIndex: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
  theme: { from: string; to: string };
  fontFamily: string;
  format: string;
}) {
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && currentIndex > 0) onNavigate(currentIndex - 1);
      if (e.key === "ArrowRight" && currentIndex < slides.length - 1) onNavigate(currentIndex + 1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [currentIndex, slides.length, onClose, onNavigate]);

  const isStory = format === "story";

  // ── STORY FORMAT ──
  if (isStory) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex items-center justify-center"
        onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchStartX === null) return;
          const delta = e.changedTouches[0].clientX - touchStartX;
          if (delta > 50 && currentIndex > 0) onNavigate(currentIndex - 1);
          if (delta < -50 && currentIndex < slides.length - 1) onNavigate(currentIndex + 1);
          setTouchStartX(null);
        }}
      >
        <div className="w-full max-w-[380px] h-full max-h-[780px] relative flex flex-col bg-black rounded-2xl overflow-hidden">
          {/* Story progress bars */}
          <div className="absolute top-0 left-0 right-0 z-20 flex gap-1 p-2 pt-3 px-3">
            {slides.map((_, i) => (
              <div key={i} className="flex-1 h-[2px] rounded-full bg-white/30 overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-300 ${i < currentIndex ? "w-full bg-white" : i === currentIndex ? "w-full bg-white" : "w-0"}`} />
              </div>
            ))}
          </div>

          {/* Story header */}
          <div className="absolute top-6 left-0 right-0 z-20 flex items-center px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-400 via-pink-500 to-purple-600 p-[2px]">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                <span className="text-[8px] font-bold text-gray-800">C</span>
              </div>
            </div>
            <span className="text-white text-xs font-semibold ml-2">cuemath</span>
            <span className="text-white/50 text-xs ml-2">2h</span>
            <div className="ml-auto flex items-center gap-3">
              <button onClick={onClose} className="text-white text-xl leading-none">&times;</button>
            </div>
          </div>

          {/* Tap zones for navigation */}
          <div className="absolute inset-0 z-10 flex">
            <div className="w-1/3 h-full cursor-pointer" onClick={() => currentIndex > 0 && onNavigate(currentIndex - 1)} />
            <div className="w-1/3 h-full" />
            <div className="w-1/3 h-full cursor-pointer" onClick={() => currentIndex < slides.length - 1 && onNavigate(currentIndex + 1)} />
          </div>

          {/* Slide content */}
          <div className="flex-1 flex items-center justify-center">
            <div className="w-full">
              <SlideLayout slide={slides[currentIndex]} index={currentIndex} total={slides.length} theme={theme} fontFamily={fontFamily} format={format} />
            </div>
          </div>

          {/* Story reply bar */}
          <div className="absolute bottom-0 left-0 right-0 z-20 p-3 flex items-center gap-2">
            <div className="flex-1 border border-white/30 rounded-full px-4 py-2">
              <span className="text-white/50 text-xs">Send message</span>
            </div>
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
          </div>
        </div>
      </div>
    );
  }

  // ── POST / CAROUSEL FORMAT ──
  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
      onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX;
        if (delta > 50 && currentIndex > 0) onNavigate(currentIndex - 1);
        if (delta < -50 && currentIndex < slides.length - 1) onNavigate(currentIndex + 1);
        setTouchStartX(null);
      }}
    >
      {/* Close button */}
      <button onClick={onClose} className="absolute top-4 right-4 text-white/80 hover:text-white text-2xl z-20">&times;</button>

      {/* Instagram phone frame */}
      <div className="w-full max-w-[380px] bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* IG Header */}
        <div className="flex items-center px-3 py-2.5 border-b border-gray-100">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-400 via-pink-500 to-purple-600 p-[2px]">
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
              <span className="text-[8px] font-bold text-gray-800">C</span>
            </div>
          </div>
          <div className="ml-2.5 flex-1">
            <p className="text-[13px] font-semibold text-gray-900 leading-tight">cuemath</p>
            <p className="text-[11px] text-gray-400 leading-tight">Sponsored</p>
          </div>
          <button className="text-gray-900 text-lg tracking-wider leading-none">•••</button>
        </div>

        {/* Slide content area */}
        <div className="relative">
          {/* Left/Right navigation arrows */}
          {currentIndex > 0 && (
            <button onClick={() => onNavigate(currentIndex - 1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 bg-white/80 backdrop-blur rounded-full flex items-center justify-center shadow-md hover:bg-white transition">
              <span className="text-gray-700 text-xs font-bold">‹</span>
            </button>
          )}
          {currentIndex < slides.length - 1 && (
            <button onClick={() => onNavigate(currentIndex + 1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 bg-white/80 backdrop-blur rounded-full flex items-center justify-center shadow-md hover:bg-white transition">
              <span className="text-gray-700 text-xs font-bold">›</span>
            </button>
          )}

          {/* Slide counter badge */}
          {slides.length > 1 && (
            <div className="absolute top-3 right-3 z-10 bg-gray-900/70 text-white text-[11px] font-medium px-2.5 py-0.5 rounded-full">
              {currentIndex + 1}/{slides.length}
            </div>
          )}

          <SlideLayout slide={slides[currentIndex]} index={currentIndex} total={slides.length} theme={theme} fontFamily={fontFamily} format={format} />
        </div>

        {/* IG Action Bar */}
        <div className="px-3 pt-2.5 pb-1">
          <div className="flex items-center">
            {/* Left icons */}
            <div className="flex items-center gap-4">
              {/* Heart */}
              <button onClick={() => setLiked(!liked)} className="group">
                {liked ? (
                  <svg className="w-6 h-6 text-red-500 fill-current" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" /></svg>
                ) : (
                  <svg className="w-6 h-6 text-gray-900" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                )}
              </button>
              {/* Comment */}
              <svg className="w-6 h-6 text-gray-900" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
              {/* Share */}
              <svg className="w-6 h-6 text-gray-900" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
            </div>

            {/* Carousel dots — centered */}
            {slides.length > 1 && (
              <div className="flex-1 flex justify-center gap-1">
                {slides.map((_, i) => (
                  <button key={i} onClick={() => onNavigate(i)}
                    className={`rounded-full transition-all ${i === currentIndex ? "w-[6px] h-[6px] bg-blue-500" : "w-[5px] h-[5px] bg-gray-300"}`} />
                ))}
              </div>
            )}

            {/* Bookmark — right side */}
            <button onClick={() => setSaved(!saved)} className="ml-auto">
              {saved ? (
                <svg className="w-6 h-6 text-gray-900 fill-current" viewBox="0 0 24 24"><path d="M5 2h14a1 1 0 011 1v19.143a.5.5 0 01-.766.424L12 18.03l-7.234 4.537A.5.5 0 014 22.143V3a1 1 0 011-1z" /></svg>
              ) : (
                <svg className="w-6 h-6 text-gray-900" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
              )}
            </button>
          </div>

          {/* Likes */}
          <p className="text-[13px] font-semibold text-gray-900 mt-2">1,247 likes</p>

          {/* Caption */}
          <div className="mt-1 mb-2">
            <span className="text-[13px] font-semibold text-gray-900">cuemath </span>
            <span className="text-[13px] text-gray-700">{slides[currentIndex]?.title}</span>
          </div>

          {/* Timestamp */}
          <p className="text-[11px] text-gray-400 uppercase mb-2">2 hours ago</p>
        </div>
      </div>
    </div>
  );
}

// ─── Loader Screen ───────────────────────────────────────────────────────────

function GenerationLoader({ stage, progress, detail }: { stage: string; progress: number; detail: string }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center">
      <div className="bg-white rounded-2xl p-8 max-w-sm w-full mx-4 shadow-2xl text-center animate-slide-up">
        {/* Animated icon */}
        <div className="w-20 h-20 mx-auto mb-6 relative">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 animate-pulse-glow flex items-center justify-center">
            <svg className="w-10 h-10 text-white animate-spin" style={{ animationDuration: "3s" }} fill="none" viewBox="0 0 24 24"><path stroke="currentColor" strokeWidth={2} strokeLinecap="round" d="M12 3v3m0 12v3m-9-9h3m12 0h3m-2.636-6.364l-2.121 2.121m-8.486 8.486l-2.121 2.121m0-12.728l2.121 2.121m8.486 8.486l2.121 2.121" /></svg>
          </div>
        </div>
        <h3 className="text-base font-semibold text-slate-800 mb-1">{stage}</h3>
        <p className="text-sm text-slate-500 mb-5">{detail}</p>
        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all duration-700 ease-out" style={{ width: `${progress}%` }} />
        </div>
        <p className="text-xs text-slate-400 mt-2 font-medium">{Math.round(progress)}%</p>
      </div>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function Home() {
  const [idea, setIdea] = useState("");
  const [slides, setSlides] = useState<SlideData[]>([]);
  const [format, setFormat] = useState("square");
  const [selectedTheme, setSelectedTheme] = useState(COLOR_THEMES[0]);
  const [selectedFont, setSelectedFont] = useState(FONTS[0]);
  const [regeneratingIndex, setRegeneratingIndex] = useState<number | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generation pipeline state
  const [generating, setGenerating] = useState(false);
  const [genStage, setGenStage] = useState("");
  const [genProgress, setGenProgress] = useState(0);
  const [genDetail, setGenDetail] = useState("");

  // Brand
  const [brand, setBrand] = useState<BrandProfile>(DEFAULT_BRAND);
  const [brandOpen, setBrandOpen] = useState(false);
  const [brandSaved, setBrandSaved] = useState(false);

  // Preview
  const [previewMode, setPreviewMode] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);

  // Adding slide
  const [addingSlide, setAddingSlide] = useState(false);

  // Slide refs for download
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Load brand from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("brandProfile");
      if (saved) {
        const parsed = JSON.parse(saved);
        setBrand(parsed);
        setBrandSaved(true);
        if (parsed.primaryColor && parsed.secondaryColor) {
          setSelectedTheme({ name: "Brand", from: parsed.primaryColor, to: parsed.secondaryColor });
        }
        if (parsed.font) {
          const f = FONTS.find((fo) => fo.name === parsed.font);
          if (f) setSelectedFont(f);
        }
      }
    } catch {}
  }, []);

  const saveBrand = () => {
    localStorage.setItem("brandProfile", JSON.stringify(brand));
    setBrandSaved(true);
    setSelectedTheme({ name: "Brand", from: brand.primaryColor, to: brand.secondaryColor });
    const f = FONTS.find((fo) => fo.name === brand.font);
    if (f) setSelectedFont(f);
  };

  const clearBrand = () => {
    localStorage.removeItem("brandProfile");
    setBrand(DEFAULT_BRAND);
    setBrandSaved(false);
    setSelectedTheme(COLOR_THEMES[0]);
    setSelectedFont(FONTS[0]);
  };

  // ─── 3-Step Generation Pipeline ─────────────────────────────────────────

  const generateCarousel = async () => {
    if (!idea.trim()) return;
    setGenerating(true);
    setSlides([]);
    setError(null);

    const brandPayload = brandSaved ? { name: brand.name, tone: brand.tone } : undefined;

    try {
      // ── STEP 1: Plan ──
      setGenStage("Planning your carousel");
      setGenDetail("Analyzing your idea and choosing the best structure...");
      setGenProgress(5);

      const planRes = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea, brand: brandPayload, step: "plan" }),
      });
      if (!planRes.ok) throw new Error("Planning failed");
      const { plan } = await planRes.json();

      if (!plan?.plan || !Array.isArray(plan.plan) || plan.plan.length < 2) {
        throw new Error("Invalid plan received");
      }

      setGenProgress(20);
      setGenDetail(`Creating ${plan.plan.length} slides...`);

      // ── STEP 2: Write each slide ──
      const slideCount = plan.plan.length;
      const allPurposes = plan.plan.map((p: PlanSlide) => p.purpose);
      const newSlides: SlideData[] = [];

      for (let i = 0; i < slideCount; i++) {
        const p = plan.plan[i];
        setGenStage("Writing content");
        setGenDetail(`Crafting slide ${i + 1} of ${slideCount}...`);
        setGenProgress(20 + (i / slideCount) * 40);

        const writeRes = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            idea,
            brand: brandPayload,
            step: "write",
            slideNumber: p.slideNumber,
            purpose: p.purpose,
            keyMessage: p.keyMessage,
            layout: p.layout,
            totalSlides: slideCount,
            allPurposes,
          }),
        });

        let slideData: Partial<SlideData> = {};
        if (writeRes.ok) {
          const { slide } = await writeRes.json();
          slideData = slide;
        }

        newSlides.push({
          title: slideData.title || `Slide ${i + 1}`,
          content: slideData.content || "",
          layout: p.layout || "top-image",
          imagePrompt: p.imageScene || "",
          imageUrl: null,
          imageLoading: false,
          stat: slideData.stat,
          items: slideData.items,
          leftLabel: slideData.leftLabel,
          rightLabel: slideData.rightLabel,
          leftItems: slideData.leftItems,
          rightItems: slideData.rightItems,
          quote: slideData.quote,
          attribution: slideData.attribution,
          steps: slideData.steps,
        });

        // Show slides as they're created
        setSlides([...newSlides]);

        // Small delay to respect rate limits
        await new Promise((r) => setTimeout(r, 200));
      }

      // ── STEP 3: Generate images sequentially ──
      setGenStage("Creating visuals");

      for (let i = 0; i < newSlides.length; i++) {
        const slide = newSlides[i];
        // Only generate images for layouts that use them
        if (!IMAGE_LAYOUTS.has(slide.layout)) continue;

        setGenDetail(`Generating image ${i + 1} of ${newSlides.length}...`);
        setGenProgress(60 + (i / newSlides.length) * 35);

        // Mark as loading
        newSlides[i] = { ...newSlides[i], imageLoading: true };
        setSlides([...newSlides]);

        try {
          const seed = Date.now() + i;
          const imgRes = await fetch(
            `/api/image?prompt=${encodeURIComponent(slide.imagePrompt)}&seed=${seed}&w=512&h=512`
          );
          if (imgRes.ok) {
            const blob = await imgRes.blob();
            const url = URL.createObjectURL(blob);
            newSlides[i] = { ...newSlides[i], imageUrl: url, imageLoading: false };
          } else {
            newSlides[i] = { ...newSlides[i], imageLoading: false };
          }
        } catch {
          newSlides[i] = { ...newSlides[i], imageLoading: false };
        }

        setSlides([...newSlides]);
        // Wait between image requests
        await new Promise((r) => setTimeout(r, 1000));
      }

      setGenProgress(100);
      setGenDetail("Done!");
      await new Promise((r) => setTimeout(r, 500));
    } catch (e: unknown) {
      console.error("Generation failed:", e);
      setError("Generation failed. Please try again.");
    }

    setGenerating(false);
  };

  // ─── Slide Actions ──────────────────────────────────────────────────────

  const regenerateSlide = async (index: number) => {
    setRegeneratingIndex(index);
    setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea,
          regenerateIndex: index,
          currentContent: slides[index]?.content,
          currentTitle: slides[index]?.title,
          currentLayout: slides[index]?.layout,
          brand: brandSaved ? { name: brand.name, tone: brand.tone } : undefined,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      if (data.slide) {
        setSlides((prev) => {
          const updated = [...prev];
          updated[index] = {
            ...updated[index],
            title: data.slide.title || updated[index].title,
            content: data.slide.content || updated[index].content,
            items: data.slide.items || updated[index].items,
            stat: data.slide.stat || updated[index].stat,
            quote: data.slide.quote || updated[index].quote,
            attribution: data.slide.attribution || updated[index].attribution,
            steps: data.slide.steps || updated[index].steps,
            leftItems: data.slide.leftItems || updated[index].leftItems,
            rightItems: data.slide.rightItems || updated[index].rightItems,
            leftLabel: data.slide.leftLabel || updated[index].leftLabel,
            rightLabel: data.slide.rightLabel || updated[index].rightLabel,
          };
          // If new imagePrompt, load new image
          if (data.slide.imagePrompt) {
            updated[index].imagePrompt = data.slide.imagePrompt;
            updated[index].imageLoading = true;
            updated[index].imageUrl = null;
            // Load image async
            fetch(`/api/image?prompt=${encodeURIComponent(data.slide.imagePrompt)}&seed=${Date.now()}&w=512&h=512`)
              .then((r) => r.ok ? r.blob() : null)
              .then((blob) => {
                if (blob) {
                  const url = URL.createObjectURL(blob);
                  setSlides((p) => {
                    const u = [...p];
                    u[index] = { ...u[index], imageUrl: url, imageLoading: false };
                    return u;
                  });
                } else {
                  setSlides((p) => {
                    const u = [...p];
                    u[index] = { ...u[index], imageLoading: false };
                    return u;
                  });
                }
              });
          }
          return updated;
        });
      }
    } catch {
      setError(`Failed to regenerate slide ${index + 1}`);
    }
    setRegeneratingIndex(null);
  };

  const regenerateImage = async (index: number) => {
    setRegeneratingIndex(index);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea,
          regenerateIndex: index,
          regenerateImageOnly: true,
          currentContent: slides[index]?.content,
          currentTitle: slides[index]?.title,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();

      setSlides((prev) => {
        const updated = [...prev];
        updated[index] = { ...updated[index], imagePrompt: data.imagePrompt, imageLoading: true, imageUrl: null };
        return updated;
      });

      const imgRes = await fetch(`/api/image?prompt=${encodeURIComponent(data.imagePrompt)}&seed=${Date.now()}&w=512&h=512`);
      if (imgRes.ok) {
        const blob = await imgRes.blob();
        const url = URL.createObjectURL(blob);
        setSlides((prev) => {
          const updated = [...prev];
          updated[index] = { ...updated[index], imageUrl: url, imageLoading: false };
          return updated;
        });
      } else {
        setSlides((prev) => {
          const updated = [...prev];
          updated[index] = { ...updated[index], imageLoading: false };
          return updated;
        });
      }
    } catch {
      setError("Image regeneration failed");
    }
    setRegeneratingIndex(null);
  };

  const addNewSlide = async () => {
    setAddingSlide(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea,
          addSlide: true,
          existingSlides: slides.map((s) => ({ title: s.title })),
          brand: brandSaved ? { name: brand.name, tone: brand.tone } : undefined,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      if (data.slide) {
        const newSlide: SlideData = {
          title: data.slide.title || "New Slide",
          content: data.slide.content || "",
          layout: data.slide.layout || "top-image",
          imagePrompt: data.slide.imagePrompt || "",
          imageUrl: null,
          imageLoading: false,
          items: data.slide.items,
          stat: data.slide.stat,
          quote: data.slide.quote,
          attribution: data.slide.attribution,
          steps: data.slide.steps,
        };

        // Load image if needed
        if (IMAGE_LAYOUTS.has(newSlide.layout) && newSlide.imagePrompt) {
          newSlide.imageLoading = true;
          setSlides((prev) => [...prev, newSlide]);
          try {
            const imgRes = await fetch(`/api/image?prompt=${encodeURIComponent(newSlide.imagePrompt)}&seed=${Date.now()}&w=512&h=512`);
            if (imgRes.ok) {
              const blob = await imgRes.blob();
              const url = URL.createObjectURL(blob);
              setSlides((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = { ...updated[updated.length - 1], imageUrl: url, imageLoading: false };
                return updated;
              });
            }
          } catch {}
        } else {
          setSlides((prev) => [...prev, newSlide]);
        }
      }
    } catch {
      setError("Failed to add slide");
    }
    setAddingSlide(false);
  };

  const moveSlide = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= slides.length) return;
    setSlides((prev) => {
      const updated = [...prev];
      [updated[index], updated[target]] = [updated[target], updated[index]];
      return updated;
    });
  };

  const deleteSlide = (index: number) => {
    if (slides.length <= 1) return;
    if (!window.confirm(`Delete slide ${index + 1}?`)) return;
    setSlides((prev) => prev.filter((_, i) => i !== index));
  };

  // ─── Download ─────────────────────────────────────────────────────────────

  const downloadSlide = async (index: number) => {
    const el = slideRefs.current[index];
    if (!el) return;
    const dlCfg = FORMAT_CONFIG[format] || FORMAT_CONFIG.square;
    const origWidth = el.style.width;
    el.style.width = `${dlCfg.width}px`;
    try {
      const dataUrl = await toPng(el, { pixelRatio: 1, cacheBust: true });
      const link = document.createElement("a");
      link.download = `slide-${index + 1}.png`;
      link.href = dataUrl;
      link.click();
    } catch (e) {
      console.error("Download failed:", e);
    } finally {
      el.style.width = origWidth;
    }
  };

  const handleDownloadAll = async () => {
    setDownloadingAll(true);
    for (let i = 0; i < slides.length; i++) {
      await downloadSlide(i);
      await new Promise((r) => setTimeout(r, 500));
    }
    setDownloadingAll(false);
  };

  // ─── Helpers ──────────────────────────────────────────────────────────────

  const cfg = FORMAT_CONFIG[format] || FORMAT_CONFIG.square;
  const widthClass = cfg.previewWidth;

  const fontStyle = selectedFont.variable;
  const handlePreviewNavigate = useCallback((i: number) => setPreviewIndex(i), []);
  const handlePreviewClose = useCallback(() => setPreviewMode(false), []);

  // ─── Render ───────────────────────────────────────────────────────────────

  const hasSlides = slides.length > 0 && !generating;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* ─── TOP NAV ─── */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-slate-200/60">
        <div className="max-w-[1440px] mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-fuchsia-500 flex items-center justify-center shadow-sm">
              <svg className="w-4.5 h-4.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
            </div>
            <span className="text-base font-semibold text-slate-800 tracking-tight">Social Media Studio</span>
          </div>
          <div className="flex items-center gap-2">
            {hasSlides && (
              <>
                <button onClick={() => { setPreviewIndex(0); setPreviewMode(true); }}
                  className="h-8 px-3 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                  Preview
                </button>
                <button onClick={handleDownloadAll} disabled={downloadingAll}
                  className="h-8 px-3 text-xs font-medium text-white bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center gap-1.5 disabled:opacity-50">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                  {downloadingAll ? "Exporting..." : "Export All"}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* ─── LEFT SIDEBAR ─── */}
        <aside className="w-80 min-w-80 bg-white border-r border-slate-200/60 flex flex-col overflow-y-auto">
          {/* Input Section */}
          <div className="p-5 border-b border-slate-100">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Your Idea</label>
            <textarea
              className="w-full mt-2 p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 resize-none focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-300 placeholder:text-slate-400"
              rows={4}
              placeholder='e.g. "Carousel about why kids forget what they learn — explain the forgetting curve — end with spaced repetition"'
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
            />
            <button onClick={generateCarousel} disabled={generating || !idea.trim()}
              className="mt-3 w-full h-10 bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-violet-500/25 active:scale-[0.98] disabled:opacity-50 disabled:hover:shadow-none flex items-center justify-center gap-2">
              {generating ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating...</>
              ) : (
                <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg> Generate Carousel</>
              )}
            </button>
            {error && <p className="mt-2 text-xs text-red-500 bg-red-50 px-3 py-1.5 rounded-lg">{error}</p>}
          </div>

          {/* Format & Font */}
          <div className="p-5 border-b border-slate-100 space-y-4">
            <div>
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Format</label>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {[
                  { val: "square", label: "Post", sub: "1:1" },
                  { val: "portrait", label: "Carousel", sub: "4:5" },
                  { val: "story", label: "Story", sub: "9:16" },
                ].map((f) => (
                  <button key={f.val} onClick={() => setFormat(f.val)}
                    className={`py-2 px-1 rounded-lg text-center border ${format === f.val ? "border-violet-300 bg-violet-50 text-violet-700" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>
                    <div className="text-xs font-medium">{f.label}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{f.sub}</div>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Font</label>
              <select value={selectedFont.name}
                onChange={(e) => { const f = FONTS.find((fo) => fo.name === e.target.value); if (f) setSelectedFont(f); }}
                className="w-full mt-2 h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-300">
                {FONTS.map((f) => <option key={f.name} value={f.name}>{f.name}</option>)}
              </select>
            </div>
          </div>

          {/* Theme Picker */}
          <div className="p-5 border-b border-slate-100">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Theme</label>
            <div className="mt-3 flex flex-wrap gap-2">
              {COLOR_THEMES.map((theme) => (
                <button key={theme.name} onClick={() => setSelectedTheme(theme)} title={theme.name}
                  className={`w-9 h-9 rounded-xl border-2 hover:scale-110 ${selectedTheme.name === theme.name ? "border-violet-500 scale-110 ring-2 ring-violet-200" : "border-white shadow-sm"}`}
                  style={{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }}
                />
              ))}
              {brandSaved && (
                <button onClick={() => setSelectedTheme({ name: "Brand", from: brand.primaryColor, to: brand.secondaryColor })} title="Brand Colors"
                  className={`w-9 h-9 rounded-xl border-2 hover:scale-110 ${selectedTheme.name === "Brand" ? "border-violet-500 scale-110 ring-2 ring-violet-200" : "border-white shadow-sm"}`}
                  style={{ background: `linear-gradient(135deg, ${brand.primaryColor}, ${brand.secondaryColor})` }}
                />
              )}
            </div>
            <p className="text-[10px] text-slate-400 mt-2">{selectedTheme.name}</p>
          </div>

          {/* Brand Profile */}
          <div className="p-5">
            <button onClick={() => setBrandOpen(!brandOpen)}
              className="w-full flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase tracking-wider hover:text-slate-600">
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                Brand Kit {brandSaved && <span className="text-[9px] bg-green-100 text-green-600 px-1.5 py-0.5 rounded-full font-medium normal-case">Saved</span>}
              </span>
              <svg className={`w-4 h-4 transition-transform ${brandOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
            </button>
            {brandOpen && (
              <div className="mt-4 space-y-3 animate-fade-in">
                <div>
                  <label className="text-xs text-slate-500 font-medium">Brand Name</label>
                  <input type="text" value={brand.name} onChange={(e) => setBrand({ ...brand, name: e.target.value })} placeholder="e.g. Cuemath"
                    className="w-full mt-1 h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-300" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-500 font-medium">Primary</label>
                    <div className="flex items-center gap-2 mt-1">
                      <input type="color" value={brand.primaryColor} onChange={(e) => setBrand({ ...brand, primaryColor: e.target.value })} className="w-8 h-8 rounded-lg border-0 cursor-pointer" />
                      <span className="text-[10px] text-slate-400 font-mono">{brand.primaryColor}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 font-medium">Secondary</label>
                    <div className="flex items-center gap-2 mt-1">
                      <input type="color" value={brand.secondaryColor} onChange={(e) => setBrand({ ...brand, secondaryColor: e.target.value })} className="w-8 h-8 rounded-lg border-0 cursor-pointer" />
                      <span className="text-[10px] text-slate-400 font-mono">{brand.secondaryColor}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-500 font-medium">Font</label>
                  <select value={brand.font} onChange={(e) => setBrand({ ...brand, font: e.target.value })}
                    className="w-full mt-1 h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-300">
                    {FONTS.map((f) => <option key={f.name} value={f.name}>{f.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 font-medium">Tone</label>
                  <input type="text" value={brand.tone} onChange={(e) => setBrand({ ...brand, tone: e.target.value })} placeholder="e.g. Warm, empathetic, friendly"
                    className="w-full mt-1 h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-300" />
                </div>
                <div className="flex gap-2 pt-1">
                  <button onClick={saveBrand}
                    className="flex-1 h-8 text-xs font-medium text-white bg-violet-600 hover:bg-violet-700 rounded-lg">
                    Save
                  </button>
                  {brandSaved && (
                    <button onClick={clearBrand}
                      className="h-8 px-3 text-xs font-medium text-slate-500 bg-slate-100 hover:bg-slate-200 rounded-lg">
                      Clear
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* ─── MAIN CANVAS ─── */}
        <main className="flex-1 overflow-y-auto">
          {/* Empty State */}
          {!hasSlides && !generating && (
            <div className="h-full flex items-center justify-center p-8">
              <div className="text-center max-w-md animate-fade-in">
                <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center">
                  <svg className="w-10 h-10 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                </div>
                <h2 className="text-xl font-semibold text-slate-800 mb-2">Create your carousel</h2>
                <p className="text-sm text-slate-500 leading-relaxed">Enter your topic in the sidebar and hit Generate. We'll plan the story arc, write each slide, and create matching visuals.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {["Forgetting Curve", "Growth Mindset", "Study Tips", "Math Anxiety"].map((ex) => (
                    <button key={ex} onClick={() => setIdea(ex)}
                      className="text-xs px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-500 hover:border-violet-300 hover:text-violet-600 hover:bg-violet-50">
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Slides Grid */}
          {hasSlides && (
            <div className="p-6 animate-fade-in">
              {/* Slide count header */}
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-sm font-semibold text-slate-700">{slides.length} Slides</h2>
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-violet-400" /> {slides.filter(s => IMAGE_LAYOUTS.has(s.layout)).length} with images
                  </span>
                  <span>|</span>
                  <span>{format === "square" ? "1080x1080" : format === "portrait" ? "1080x1350" : "1080x1920"}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-6">
                {slides.map((slide, i) => (
                  <div key={i} className="group flex flex-col items-center gap-3 animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
                    {/* Slide number + reorder */}
                    <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => moveSlide(i, -1)} disabled={i === 0}
                        className="w-6 h-6 rounded-md bg-white border border-slate-200 text-slate-400 hover:text-slate-700 hover:border-slate-300 disabled:opacity-30 flex items-center justify-center text-[10px]">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                      </button>
                      <span className="text-[10px] font-semibold text-slate-400 tabular-nums w-4 text-center">{i + 1}</span>
                      <button onClick={() => moveSlide(i, 1)} disabled={i === slides.length - 1}
                        className="w-6 h-6 rounded-md bg-white border border-slate-200 text-slate-400 hover:text-slate-700 hover:border-slate-300 disabled:opacity-30 flex items-center justify-center text-[10px]">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                      </button>
                      <button onClick={() => deleteSlide(i)} disabled={slides.length <= 1}
                        className="w-6 h-6 rounded-md bg-white border border-red-200 text-red-300 hover:text-red-500 hover:border-red-300 disabled:opacity-30 flex items-center justify-center ml-1">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>

                    {/* Slide Preview */}
                    <div className="relative group/slide">
                      <div ref={(el) => { slideRefs.current[i] = el; }}
                        className={`${widthClass} rounded-xl shadow-md ring-1 ring-slate-200/50 overflow-hidden cursor-pointer hover:shadow-xl hover:ring-violet-300/50 transition-shadow`}
                        onClick={() => { setPreviewIndex(i); setPreviewMode(true); }}>
                        <SlideLayout slide={slide} index={i} total={slides.length} theme={selectedTheme} fontFamily={fontStyle} format={format} />
                      </div>
                      {/* Layout badge */}
                      <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded text-[9px] font-medium bg-black/50 text-white/80 backdrop-blur-sm opacity-0 group-hover/slide:opacity-100">
                        {slide.layout}
                      </div>
                    </div>

                    {/* Inline Edit */}
                    <div className={`${widthClass} space-y-1.5`}>
                      <input
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-300"
                        value={slide.title}
                        onChange={(e) => { const u = [...slides]; u[i] = { ...u[i], title: e.target.value }; setSlides(u); }}
                        placeholder="Title"
                      />
                      <textarea
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-300"
                        rows={2}
                        value={slide.content}
                        onChange={(e) => { const u = [...slides]; u[i] = { ...u[i], content: e.target.value }; setSlides(u); }}
                        placeholder="Content"
                      />
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-1.5">
                      <button onClick={() => regenerateSlide(i)} disabled={regeneratingIndex !== null}
                        className="h-7 px-2.5 text-[11px] font-medium text-violet-600 bg-violet-50 hover:bg-violet-100 rounded-md disabled:opacity-40 flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                        {regeneratingIndex === i ? "..." : "Slide"}
                      </button>
                      {IMAGE_LAYOUTS.has(slide.layout) && (
                        <button onClick={() => regenerateImage(i)} disabled={regeneratingIndex !== null}
                          className="h-7 px-2.5 text-[11px] font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md disabled:opacity-40 flex items-center gap-1">
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                          Image
                        </button>
                      )}
                      <button onClick={() => downloadSlide(i)}
                        className="h-7 px-2.5 text-[11px] font-medium text-slate-500 bg-slate-100 hover:bg-slate-200 rounded-md flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        PNG
                      </button>
                    </div>
                  </div>
                ))}

                {/* Add Slide */}
                <div className="flex flex-col items-center justify-center pt-8">
                  <button onClick={addNewSlide} disabled={addingSlide || slides.length >= 10}
                    className="w-24 h-24 rounded-xl border-2 border-dashed border-slate-300 text-slate-400 hover:border-violet-400 hover:text-violet-500 hover:bg-violet-50/50 flex flex-col items-center justify-center gap-1 disabled:opacity-30"
                    title="Add new slide">
                    {addingSlide ? (
                      <div className="w-5 h-5 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                        <span className="text-[10px] font-medium">Add Slide</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* GENERATION LOADER */}
      {generating && <GenerationLoader stage={genStage} progress={genProgress} detail={genDetail} />}

      {/* PREVIEW OVERLAY */}
      {previewMode && slides.length > 0 && (
        <PreviewOverlay slides={slides} currentIndex={previewIndex} onClose={handlePreviewClose} onNavigate={handlePreviewNavigate} theme={selectedTheme} fontFamily={fontStyle} format={format} />
      )}
    </div>
  );
}
