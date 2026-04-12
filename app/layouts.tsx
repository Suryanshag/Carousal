"use client";
import { FORMAT_CONFIG, getTextColors, type FormatConfig, type TextColors } from "./layout-config";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface SlideData {
  title: string;
  content: string;
  layout: string;
  imagePrompt: string;
  imageUrl: string | null;
  imageLoading: boolean;
  stat?: string;
  items?: string[];
  leftLabel?: string;
  rightLabel?: string;
  leftItems?: string[];
  rightItems?: string[];
  quote?: string;
  attribution?: string;
  steps?: { label: string; description: string }[];
}

interface LayoutProps {
  slide: SlideData;
  tc: TextColors;
  cfg: FormatConfig;
  bg: string;
  theme: { from: string; to: string };
  fontFamily: string;
  imgEl: React.ReactNode;
  slideNum: React.ReactNode;
  imgSlideNum: React.ReactNode;
  index: number;
  total: number;
}

// ─── Slide Container (padding-bottom ratio enforcement) ─────────────────────

function SlideContainer({
  format,
  fontFamily,
  children,
}: {
  format: string;
  fontFamily: string;
  children: React.ReactNode;
}) {
  const cfg = FORMAT_CONFIG[format] || FORMAT_CONFIG.square;
  const ratio = (cfg.height / cfg.width) * 100;
  return (
    <div className="w-full relative overflow-hidden rounded-none" style={{ fontFamily }}>
      <div style={{ paddingBottom: `${ratio}%` }} />
      <div className="absolute inset-0">{children}</div>
    </div>
  );
}

// ─── Image Element Builder ──────────────────────────────────────────────────

function buildImgEl(slide: SlideData) {
  if (slide.imageUrl) {
    return <img src={slide.imageUrl} alt="" className="w-full h-full object-cover" />;
  }
  if (slide.imageLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-black/10">
        <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  return <div className="w-full h-full bg-black/10" />;
}

// ─── Layout Renderers ───────────────────────────────────────────────────────

function HeroOverlay({ slide, tc, cfg, imgEl, imgSlideNum, theme }: LayoutProps) {
  return (
    <div className="w-full h-full relative overflow-hidden">
      <div className="absolute inset-0">{imgEl}</div>
      <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, transparent 20%, rgba(0,0,0,0.7) 70%)" }} />
      <div className="relative h-full flex flex-col justify-end" style={{ padding: cfg.padding.outer, gap: cfg.gap.item, textShadow: tc.onImageShadow }}>
        {imgSlideNum}
        <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.large, color: tc.onImage }}>{slide.title}</h2>
        <p className="leading-relaxed" style={{ fontSize: cfg.body.small, color: "rgba(255,255,255,0.9)" }}>{slide.content}</p>
      </div>
    </div>
  );
}

function BoldStatement({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center" style={{ background: bg, padding: cfg.padding.outer }}>
      {slideNum}
      <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.hero, color: tc.primary, marginTop: 12, marginBottom: 12 }}>{slide.title}</h2>
      <p className="leading-relaxed max-w-[90%]" style={{ fontSize: cfg.body.large, color: tc.secondary }}>{slide.content}</p>
    </div>
  );
}

function BigNumber({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center" style={{ background: bg, padding: cfg.padding.outer }}>
      {slideNum}
      <span className="font-bold drop-shadow-lg" style={{ fontSize: cfg.stat, color: tc.primary, marginTop: 8, marginBottom: 4 }}>{slide.stat || "?"}</span>
      <h2 className="font-bold" style={{ fontSize: cfg.title.medium, color: tc.primary, marginBottom: 8 }}>{slide.title}</h2>
      <p className="leading-relaxed" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>
    </div>
  );
}

function QuestionCard({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center relative" style={{ background: bg, padding: cfg.padding.outer }}>
      <span className="font-bold absolute top-4 right-6" style={{ fontSize: cfg.stat + 8, color: tc.accent }}>?</span>
      {slideNum}
      <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.large, color: tc.primary, marginTop: 16, marginBottom: 12 }}>{slide.title}</h2>
      <p className="leading-relaxed" style={{ fontSize: cfg.body.large, color: tc.secondary }}>{slide.content}</p>
    </div>
  );
}

function SplitLeft({ slide, tc, cfg, bg, imgEl, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex overflow-hidden">
      <div className="relative" style={{ width: `${cfg.splitRatio * 100}%` }}>{imgEl}</div>
      <div className="flex flex-col justify-center" style={{ width: `${(1 - cfg.splitRatio) * 100}%`, background: bg, padding: cfg.padding.inner, gap: cfg.gap.item }}>
        {slideNum}
        <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.small, color: tc.primary }}>{slide.title}</h2>
        <p className="leading-relaxed" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>
      </div>
    </div>
  );
}

function SplitRight({ slide, tc, cfg, bg, imgEl, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex overflow-hidden">
      <div className="flex flex-col justify-center" style={{ width: `${(1 - cfg.splitRatio) * 100}%`, background: bg, padding: cfg.padding.inner, gap: cfg.gap.item }}>
        {slideNum}
        <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.small, color: tc.primary }}>{slide.title}</h2>
        <p className="leading-relaxed" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>
      </div>
      <div className="relative" style={{ width: `${cfg.splitRatio * 100}%` }}>{imgEl}</div>
    </div>
  );
}

function TopImage({ slide, tc, cfg, bg, imgEl, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      <div className="relative" style={{ height: `${cfg.imageRatio * 100}%` }}>{imgEl}</div>
      <div className="flex-1 flex flex-col" style={{ background: bg, padding: cfg.padding.inner, gap: 6 }}>
        {slideNum}
        <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.small, color: tc.primary }}>{slide.title}</h2>
        <div className="rounded" style={{ width: 32, height: 2, background: tc.divider }} />
        <p className="leading-relaxed flex-1" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>
      </div>
    </div>
  );
}

function BottomImage({ slide, tc, cfg, bg, imgEl, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      <div className="flex-1 flex flex-col" style={{ background: bg, padding: cfg.padding.inner, gap: 6 }}>
        {slideNum}
        <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.small, color: tc.primary }}>{slide.title}</h2>
        <div className="rounded" style={{ width: 32, height: 2, background: tc.divider }} />
        <p className="leading-relaxed flex-1" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>
      </div>
      <div className="relative" style={{ height: `${(cfg.imageRatio - 0.02) * 100}%` }}>{imgEl}</div>
    </div>
  );
}

function IconGrid({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const items = (slide.items || []).slice(0, cfg.maxItems);
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.outer, gap: cfg.gap.section, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.small }}>{slide.title}</h2>
      <div className="rounded" style={{ width: 32, height: 2, background: tc.divider }} />
      <div className="flex flex-col flex-1 justify-center" style={{ gap: cfg.gap.item }}>
        {items.map((item, i) => (
          <div key={i} className="flex items-start" style={{ gap: 8 }}>
            <span style={{ fontSize: cfg.body.large, marginTop: 2 }}>{"✦"}</span>
            <span className="leading-relaxed" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{item}</span>
          </div>
        ))}
      </div>
      {slide.content && !items.length && <p style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>}
    </div>
  );
}

function DefinitionCard({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col justify-center" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold" style={{ fontSize: cfg.title.large, marginTop: 12, marginBottom: 4 }}>{slide.title}</h2>
      <div className="rounded" style={{ width: 48, height: 4, background: tc.divider, marginBottom: 12 }} />
      <p className="leading-relaxed" style={{ fontSize: cfg.body.medium, color: tc.secondary }}>{slide.content}</p>
    </div>
  );
}

function StatSpotlight({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      {slideNum}
      <p className="uppercase tracking-wider" style={{ fontSize: cfg.body.small, color: tc.muted, marginTop: 8 }}>{slide.title}</p>
      <span className="font-bold drop-shadow" style={{ fontSize: cfg.stat, marginTop: 12, marginBottom: 12 }}>{slide.stat || "?"}</span>
      <p className="leading-relaxed max-w-[85%]" style={{ fontSize: cfg.body.medium, color: tc.secondary }}>{slide.content}</p>
    </div>
  );
}

function Comparison({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const left = (slide.leftItems || []).slice(0, cfg.maxItems);
  const right = (slide.rightItems || []).slice(0, cfg.maxItems);
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.inner, gap: cfg.gap.item, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold text-center" style={{ fontSize: cfg.title.small }}>{slide.title}</h2>
      <div className="flex flex-1" style={{ gap: cfg.gap.item, marginTop: 4 }}>
        <div className="flex-1 rounded-lg" style={{ background: tc.accent, padding: cfg.padding.inner }}>
          <p className="font-bold" style={{ fontSize: cfg.body.small, color: tc.muted, marginBottom: 8 }}>{slide.leftLabel || "Before"}</p>
          {left.map((item, i) => (
            <p key={i} style={{ fontSize: cfg.body.small - 1, color: tc.secondary, marginBottom: 4 }}>• {item}</p>
          ))}
        </div>
        <div className="flex-1 rounded-lg" style={{ background: tc.accent, padding: cfg.padding.inner }}>
          <p className="font-bold" style={{ fontSize: cfg.body.small, color: tc.muted, marginBottom: 8 }}>{slide.rightLabel || "After"}</p>
          {right.map((item, i) => (
            <p key={i} style={{ fontSize: cfg.body.small - 1, color: tc.secondary, marginBottom: 4 }}>• {item}</p>
          ))}
        </div>
      </div>
      {slide.content && <p className="text-center" style={{ fontSize: cfg.body.small - 1, color: tc.secondary }}>{slide.content}</p>}
    </div>
  );
}

function Timeline({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const steps = (slide.steps || []).slice(0, cfg.maxItems);
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.outer, gap: cfg.gap.item, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold" style={{ fontSize: cfg.title.small }}>{slide.title}</h2>
      <div className="flex-1 flex flex-col justify-center border-l-2" style={{ gap: cfg.gap.item, paddingLeft: 12, borderColor: tc.divider }}>
        {steps.map((s, i) => (
          <div key={i} className="relative">
            <div className="absolute rounded-full" style={{ width: 10, height: 10, left: -17, top: 4, background: tc.muted }} />
            <p className="font-bold" style={{ fontSize: cfg.body.small }}>{s.label}</p>
            <p style={{ fontSize: cfg.body.small - 1, color: tc.secondary }}>{s.description}</p>
          </div>
        ))}
      </div>
      {slide.content && !steps.length && <p style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>}
    </div>
  );
}

function NumberedList({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const items = (slide.items || []).slice(0, cfg.maxItems);
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.outer, gap: cfg.gap.item, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold" style={{ fontSize: cfg.title.small }}>{slide.title}</h2>
      <div className="rounded" style={{ width: 32, height: 2, background: tc.divider }} />
      <div className="flex flex-col flex-1 justify-center" style={{ gap: cfg.gap.item }}>
        {items.map((item, i) => (
          <div key={i} className="flex items-start" style={{ gap: 8 }}>
            <span className="font-bold shrink-0" style={{ fontSize: cfg.body.large, color: tc.muted, width: 20 }}>{i + 1}.</span>
            <span className="leading-relaxed" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{item}</span>
          </div>
        ))}
      </div>
      {slide.content && !items.length && <p style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>}
    </div>
  );
}

function QuoteHighlight({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      {slideNum}
      <span style={{ fontSize: cfg.stat - 8, color: tc.accent, marginBottom: 4 }}>&ldquo;</span>
      <p className="italic leading-relaxed max-w-[90%]" style={{ fontSize: cfg.body.large, marginBottom: 12 }}>{slide.quote || slide.content}</p>
      {slide.attribution && <p style={{ fontSize: cfg.body.small, color: tc.muted }}>— {slide.attribution}</p>}
      {!slide.quote && <h2 className="font-bold" style={{ fontSize: cfg.body.medium, marginTop: 8 }}>{slide.title}</h2>}
    </div>
  );
}

function Checklist({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const items = (slide.items || []).slice(0, cfg.maxItems);
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.outer, gap: cfg.gap.item, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold" style={{ fontSize: cfg.title.small }}>{slide.title}</h2>
      <div className="flex flex-col flex-1 justify-center" style={{ gap: cfg.gap.item }}>
        {items.map((item, i) => (
          <div key={i} className="flex items-start" style={{ gap: 8 }}>
            <span className="rounded flex items-center justify-center shrink-0" style={{ width: 16, height: 16, borderWidth: 2, borderColor: tc.divider, marginTop: 2, fontSize: 8 }}>✓</span>
            <span className="leading-relaxed" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{item}</span>
          </div>
        ))}
      </div>
      {slide.content && !items.length && <p style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>}
    </div>
  );
}

function TipCard({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      {slideNum}
      <div className="rounded-full self-start" style={{ background: tc.accent, padding: "4px 12px", fontSize: cfg.body.small - 1, fontWeight: 700, textTransform: "uppercase" as const, letterSpacing: "0.05em", marginTop: 8, marginBottom: 12 }}>
        Pro Tip
      </div>
      <h2 className="font-bold" style={{ fontSize: cfg.title.small, marginBottom: 8 }}>{slide.title}</h2>
      <p className="leading-relaxed flex-1" style={{ fontSize: cfg.body.medium, color: tc.secondary }}>{slide.content}</p>
    </div>
  );
}

function StepByStep({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const items = (slide.items || []).slice(0, cfg.maxItems);
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.outer, gap: cfg.gap.item, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold" style={{ fontSize: cfg.title.small, marginBottom: 4 }}>{slide.title}</h2>
      <div className="flex flex-col flex-1 justify-center" style={{ gap: cfg.gap.section }}>
        {items.map((item, i) => (
          <div key={i} className="flex items-start" style={{ gap: 8 }}>
            <div className="rounded-full flex items-center justify-center shrink-0" style={{ width: 20, height: 20, background: tc.accent, fontSize: cfg.body.small - 1, fontWeight: 700 }}>{i + 1}</div>
            <span className="leading-relaxed" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{item}</span>
          </div>
        ))}
      </div>
      {slide.content && !items.length && <p style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>}
    </div>
  );
}

function DoDont({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const left = (slide.leftItems || []).slice(0, cfg.maxItems);
  const right = (slide.rightItems || []).slice(0, cfg.maxItems);
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.inner, gap: cfg.gap.item, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold text-center" style={{ fontSize: cfg.title.small }}>{slide.title}</h2>
      <div className="flex flex-1" style={{ gap: cfg.gap.item }}>
        <div className="flex-1 rounded-lg" style={{ background: "rgba(34,197,94,0.15)", padding: cfg.padding.inner }}>
          <p className="font-bold text-green-300" style={{ fontSize: cfg.body.small, marginBottom: 8 }}>✓ Do</p>
          {left.map((item, i) => (
            <p key={i} style={{ fontSize: cfg.body.small - 1, color: tc.secondary, marginBottom: 4 }}>• {item}</p>
          ))}
        </div>
        <div className="flex-1 rounded-lg" style={{ background: "rgba(239,68,68,0.15)", padding: cfg.padding.inner }}>
          <p className="font-bold text-red-300" style={{ fontSize: cfg.body.small, marginBottom: 8 }}>✗ Don&apos;t</p>
          {right.map((item, i) => (
            <p key={i} style={{ fontSize: cfg.body.small - 1, color: tc.secondary, marginBottom: 4 }}>• {item}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

function MiniGuide({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const items = (slide.items || []).slice(0, cfg.maxItems);
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.outer, gap: cfg.gap.item, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold" style={{ fontSize: cfg.title.small }}>{slide.title}</h2>
      <div className="rounded" style={{ width: 32, height: 2, background: tc.divider }} />
      <div className="flex flex-col flex-1 justify-center" style={{ gap: 6 }}>
        {items.map((item, i) => (
          <p key={i} style={{ fontSize: cfg.body.small, color: tc.secondary }}>→ {item}</p>
        ))}
      </div>
      {slide.content && !items.length && <p style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>}
    </div>
  );
}

function StoryText({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      {slideNum}
      <div className="rounded" style={{ width: 48, height: 2, background: tc.divider, marginBottom: 16, marginTop: 8 }} />
      <h2 className="font-bold" style={{ fontSize: cfg.title.medium, marginBottom: 12 }}>{slide.title}</h2>
      <p className="leading-relaxed max-w-[92%]" style={{ fontSize: cfg.body.medium, color: tc.secondary }}>{slide.content}</p>
      <div className="rounded" style={{ width: 48, height: 2, background: tc.divider, marginTop: 16 }} />
    </div>
  );
}

function Spotlight({ slide, tc, cfg, bg, imgEl, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      {slideNum}
      <div className="rounded-full overflow-hidden" style={{ width: cfg.spotlightSize, height: cfg.spotlightSize, borderWidth: 4, borderColor: tc.divider, borderStyle: "solid", margin: "12px 0" }}>
        {imgEl}
      </div>
      <h2 className="font-bold" style={{ fontSize: cfg.title.small, marginBottom: 4 }}>{slide.title}</h2>
      <p className="leading-relaxed" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>
    </div>
  );
}

function FullbleedImage({ slide, tc, cfg, theme, imgEl, imgSlideNum }: LayoutProps) {
  return (
    <div className="w-full h-full relative overflow-hidden">
      <div className="absolute inset-0">{imgEl}</div>
      <div className="absolute bottom-0 left-0 right-0" style={{ padding: cfg.padding.inner, background: `linear-gradient(to top, ${theme.from}ee, transparent)`, textShadow: tc.onImageShadow }}>
        {imgSlideNum}
        <h2 className="font-bold" style={{ fontSize: cfg.title.small, color: tc.onImage, marginTop: 4 }}>{slide.title}</h2>
        <p style={{ fontSize: cfg.body.small, color: "rgba(255,255,255,0.9)" }}>{slide.content}</p>
      </div>
    </div>
  );
}

function Polaroid({ slide, tc, cfg, bg, imgEl, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center" style={{ background: bg, padding: cfg.padding.outer }}>
      {slideNum}
      <div className="bg-white rounded shadow-lg" style={{ padding: 8, paddingBottom: 32, marginTop: 8, width: "80%" }}>
        <div className="w-full overflow-hidden rounded-sm" style={{ aspectRatio: "1/1" }}>{imgEl}</div>
        <p className="text-gray-700 text-center italic" style={{ fontSize: cfg.body.small, marginTop: 8 }}>{slide.title}</p>
      </div>
      <p className="text-center max-w-[90%]" style={{ fontSize: cfg.body.small, color: tc.primary, marginTop: 12 }}>{slide.content}</p>
    </div>
  );
}

function Testimonial({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      {slideNum}
      <div className="flex" style={{ gap: 4, marginBottom: 12, marginTop: 8 }}>
        {[1, 2, 3, 4, 5].map((s) => (
          <span key={s} className="text-yellow-300" style={{ fontSize: cfg.body.large }}>★</span>
        ))}
      </div>
      <p className="italic leading-relaxed max-w-[90%]" style={{ fontSize: cfg.body.large, marginBottom: 12 }}>&ldquo;{slide.quote || slide.content}&rdquo;</p>
      {slide.attribution && <p style={{ fontSize: cfg.body.small, color: tc.muted }}>— {slide.attribution}</p>}
      <h2 className="font-bold" style={{ fontSize: cfg.body.medium, marginTop: 8 }}>{slide.title}</h2>
    </div>
  );
}

function CtaBold({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.hero, marginTop: 12, marginBottom: 12 }}>{slide.title}</h2>
      <p className="leading-relaxed" style={{ fontSize: cfg.body.large, color: tc.secondary, marginBottom: 16 }}>{slide.content}</p>
      <div className="backdrop-blur rounded-full font-semibold" style={{ background: tc.accent, padding: "8px 24px", fontSize: cfg.body.large }}>
        Save & Share →
      </div>
    </div>
  );
}

function CtaCard({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      {slideNum}
      <div className="rounded-2xl text-center max-w-[90%]" style={{ borderWidth: 2, borderColor: tc.divider, borderStyle: "solid", padding: cfg.padding.outer }}>
        <h2 className="font-bold" style={{ fontSize: cfg.title.medium, marginBottom: 8 }}>{slide.title}</h2>
        <p className="leading-relaxed" style={{ fontSize: cfg.body.medium, color: tc.secondary, marginBottom: 12 }}>{slide.content}</p>
        <div className="font-semibold" style={{ fontSize: cfg.body.large, color: tc.muted }}>↗ Save this post</div>
      </div>
    </div>
  );
}

function RecapGrid({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const items = (slide.items || []).slice(0, 4);
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.inner, gap: cfg.gap.item, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold text-center" style={{ fontSize: cfg.title.small }}>{slide.title}</h2>
      <div className="grid grid-cols-2 flex-1 content-center" style={{ gap: cfg.gap.item }}>
        {items.map((item, i) => (
          <div key={i} className="rounded-lg text-center" style={{ background: tc.accent, padding: 10 }}>
            <p style={{ fontSize: cfg.body.small - 1, color: tc.secondary }}>{item}</p>
          </div>
        ))}
      </div>
      {slide.content && !items.length && <p className="text-center" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>}
    </div>
  );
}

function BrandClose({ slide, tc, cfg, bg }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      <h2 className="font-bold" style={{ fontSize: cfg.title.hero }}>{slide.title}</h2>
      <div className="rounded" style={{ width: 64, height: 2, background: tc.divider, margin: "16px 0" }} />
      <p style={{ fontSize: cfg.body.large, color: tc.secondary }}>{slide.content}</p>
    </div>
  );
}

function SwipePrompt({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold" style={{ fontSize: cfg.title.medium, marginBottom: 12 }}>{slide.title}</h2>
      <p style={{ fontSize: cfg.body.medium, color: tc.secondary, marginBottom: 16 }}>{slide.content}</p>
      <div className="flex items-center" style={{ gap: 8, color: tc.muted }}>
        <span style={{ fontSize: cfg.body.large }}>Swipe</span>
        <span className="animate-bounce" style={{ fontSize: cfg.title.large }}>→</span>
      </div>
    </div>
  );
}

function AccentQuote({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col justify-center" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      {slideNum}
      <div className="flex" style={{ gap: 16, marginTop: 12 }}>
        <div className="rounded-full shrink-0" style={{ width: 6, background: tc.divider }} />
        <div>
          <p className="italic leading-relaxed" style={{ fontSize: cfg.body.large, marginBottom: 12 }}>{slide.quote || slide.content}</p>
          {slide.attribution && <p style={{ fontSize: cfg.body.small, color: tc.muted }}>— {slide.attribution}</p>}
          <h2 className="font-bold" style={{ fontSize: cfg.body.medium, marginTop: 8 }}>{slide.title}</h2>
        </div>
      </div>
    </div>
  );
}

function NumberedWatermark({ slide, tc, cfg, bg, slideNum, index }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col justify-center relative overflow-hidden" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      <span className="absolute leading-none font-bold" style={{ fontSize: 120, color: tc.accent, right: -16, top: "50%", transform: "translateY(-50%)" }}>{index + 1}</span>
      <div className="relative">
        {slideNum}
        <h2 className="font-bold" style={{ fontSize: cfg.title.medium, marginTop: 12, marginBottom: 8 }}>{slide.title}</h2>
        <p className="leading-relaxed" style={{ fontSize: cfg.body.medium, color: tc.secondary }}>{slide.content}</p>
      </div>
    </div>
  );
}

function ProcessFlow({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const items = (slide.items || []).slice(0, cfg.maxItems);
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.outer, gap: cfg.gap.section, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold" style={{ fontSize: cfg.title.small }}>{slide.title}</h2>
      <div className="flex items-center justify-center flex-1 flex-wrap" style={{ gap: 4 }}>
        {items.map((item, i) => (
          <div key={i} className="flex items-center" style={{ gap: 4 }}>
            <div className="rounded-xl text-center" style={{ background: tc.accent, padding: "8px 10px" }}>
              <p style={{ fontSize: cfg.body.small - 1 }}>{item}</p>
            </div>
            {i < items.length - 1 && <span style={{ fontSize: cfg.body.medium, color: tc.muted }}>→</span>}
          </div>
        ))}
      </div>
      {slide.content && !items.length && <p style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>}
    </div>
  );
}

function GradientText({ slide, tc, cfg, bg, theme, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center relative overflow-hidden"
      style={{
        background: `radial-gradient(circle at 20% 50%, ${theme.from}dd, transparent 50%), radial-gradient(circle at 80% 50%, ${theme.to}dd, transparent 50%), ${bg}`,
        padding: cfg.padding.outer,
        color: tc.primary,
      }}
    >
      {slideNum}
      <h2 className="font-bold leading-tight drop-shadow-lg" style={{ fontSize: cfg.title.large, marginTop: 12, marginBottom: 12 }}>{slide.title}</h2>
      <p className="leading-relaxed max-w-[90%] drop-shadow" style={{ fontSize: cfg.body.large, color: tc.secondary }}>{slide.content}</p>
    </div>
  );
}

function Infographic({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const items = (slide.items || []).slice(0, 3);
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.outer, gap: cfg.gap.item, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold" style={{ fontSize: cfg.title.small }}>{slide.title}</h2>
      <div className="rounded" style={{ width: 32, height: 2, background: tc.divider }} />
      <div className="flex" style={{ gap: cfg.gap.item, margin: "8px 0" }}>
        {items.map((item, i) => (
          <div key={i} className="flex-1 rounded-lg text-center" style={{ background: tc.accent, padding: 8 }}>
            <p style={{ fontSize: cfg.body.small - 1, color: tc.secondary }}>{item}</p>
          </div>
        ))}
      </div>
      <p className="leading-relaxed flex-1" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>
    </div>
  );
}

// ─── NEW IMAGE-HEAVY LAYOUTS ────────────────────────────────────────────────

function ImageSidebar({ slide, tc, cfg, bg, imgEl, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex overflow-hidden">
      <div className="relative" style={{ width: "65%" }}>{imgEl}</div>
      <div className="flex flex-col justify-center" style={{ width: "35%", background: bg, padding: cfg.padding.inner, gap: cfg.gap.item, color: tc.primary }}>
        {slideNum}
        <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.small }}>{slide.title}</h2>
        <div className="rounded" style={{ width: 24, height: 2, background: tc.divider }} />
        <p className="leading-relaxed" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>
      </div>
    </div>
  );
}

function ImageGlassCard({ slide, tc, cfg, imgEl, imgSlideNum }: LayoutProps) {
  return (
    <div className="w-full h-full relative overflow-hidden">
      <div className="absolute inset-0">{imgEl}</div>
      <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.3)" }} />
      <div className="relative h-full flex items-center justify-center" style={{ padding: cfg.padding.outer }}>
        <div className="rounded-2xl text-center" style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", padding: cfg.padding.outer, border: "1px solid rgba(255,255,255,0.2)", maxWidth: "90%" }}>
          {imgSlideNum}
          <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.large, color: tc.onImage, marginTop: 8, marginBottom: 8, textShadow: tc.onImageShadow }}>{slide.title}</h2>
          <p className="leading-relaxed" style={{ fontSize: cfg.body.medium, color: "rgba(255,255,255,0.9)", textShadow: tc.onImageShadow }}>{slide.content}</p>
        </div>
      </div>
    </div>
  );
}

function ImageFloatingCards({ slide, tc, cfg, imgEl, imgSlideNum }: LayoutProps) {
  const items = (slide.items || [slide.content]).slice(0, 3);
  return (
    <div className="w-full h-full relative overflow-hidden">
      <div className="absolute inset-0">{imgEl}</div>
      <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.35)" }} />
      <div className="relative h-full flex flex-col justify-end" style={{ padding: cfg.padding.outer, gap: cfg.gap.item }}>
        {imgSlideNum}
        <h2 className="font-bold" style={{ fontSize: cfg.title.medium, color: tc.onImage, textShadow: tc.onImageShadow }}>{slide.title}</h2>
        {items.map((item, i) => (
          <div key={i} className="rounded-xl" style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", padding: "8px 12px", border: "1px solid rgba(255,255,255,0.1)" }}>
            <p style={{ fontSize: cfg.body.small, color: "rgba(255,255,255,0.95)" }}>{item}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function DiagonalSplit({ slide, tc, cfg, bg, imgEl, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full relative overflow-hidden">
      <div className="absolute inset-0">{imgEl}</div>
      <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, transparent 40%, ${tc.primary === "#ffffff" ? "rgba(0,0,0,0.85)" : "rgba(255,255,255,0.92)"} 40%)` }} />
      <div className="absolute bottom-0 right-0 flex flex-col justify-end items-end text-right" style={{ width: "55%", height: "55%", padding: cfg.padding.outer, gap: cfg.gap.item }}>
        {slideNum}
        <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.medium, color: tc.primary }}>{slide.title}</h2>
        <p className="leading-relaxed" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>
      </div>
    </div>
  );
}

function ImageBottomBar({ slide, tc, cfg, theme, imgEl, imgSlideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      <div className="relative" style={{ height: "72%" }}>{imgEl}</div>
      <div className="flex-1 flex flex-col justify-center" style={{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})`, padding: `${cfg.padding.inner}px ${cfg.padding.outer}px`, gap: 4 }}>
        {imgSlideNum}
        <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.small, color: tc.primary }}>{slide.title}</h2>
        <p className="leading-relaxed" style={{ fontSize: cfg.body.small - 1, color: tc.secondary }}>{slide.content}</p>
      </div>
    </div>
  );
}

function ImageCornerBadge({ slide, tc, cfg, imgEl, imgSlideNum }: LayoutProps) {
  return (
    <div className="w-full h-full relative overflow-hidden">
      <div className="absolute inset-0">{imgEl}</div>
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%)" }} />
      {slide.stat && (
        <div className="absolute flex items-center justify-center rounded-full" style={{ top: 12, right: 12, width: cfg.spotlightSize * 0.7, height: cfg.spotlightSize * 0.7, background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", border: "2px solid rgba(255,255,255,0.3)" }}>
          <span className="font-bold" style={{ fontSize: cfg.title.medium, color: tc.onImage }}>{slide.stat}</span>
        </div>
      )}
      <div className="absolute bottom-0 left-0 right-0" style={{ padding: cfg.padding.outer, textShadow: tc.onImageShadow }}>
        {imgSlideNum}
        <h2 className="font-bold" style={{ fontSize: cfg.title.medium, color: tc.onImage, marginTop: 4 }}>{slide.title}</h2>
        <p style={{ fontSize: cfg.body.small, color: "rgba(255,255,255,0.9)" }}>{slide.content}</p>
      </div>
    </div>
  );
}

function ImageTextOverlayCenter({ slide, tc, cfg, imgEl, imgSlideNum }: LayoutProps) {
  return (
    <div className="w-full h-full relative overflow-hidden">
      <div className="absolute inset-0">{imgEl}</div>
      <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.45)" }} />
      <div className="relative h-full flex flex-col items-center justify-center text-center" style={{ padding: cfg.padding.outer, textShadow: tc.onImageShadow }}>
        {imgSlideNum}
        <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.hero, color: tc.onImage, marginTop: 12, marginBottom: 12 }}>{slide.title}</h2>
        <p className="leading-relaxed max-w-[90%]" style={{ fontSize: cfg.body.large, color: "rgba(255,255,255,0.9)" }}>{slide.content}</p>
      </div>
    </div>
  );
}

function ImageDualPanel({ slide, tc, cfg, bg, imgEl, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex overflow-hidden">
      <div className="relative" style={{ width: "40%" }}>{imgEl}</div>
      <div className="flex flex-col justify-center items-center text-center" style={{ width: "20%", background: bg, padding: 8, gap: 4 }}>
        {slideNum}
        <div className="rounded" style={{ width: 2, height: 40, background: tc.divider }} />
        <h2 className="font-bold leading-tight" style={{ fontSize: cfg.body.small, color: tc.primary, writingMode: "vertical-rl" as const }}>{slide.title}</h2>
      </div>
      <div className="relative" style={{ width: "40%" }}>{imgEl}</div>
    </div>
  );
}

function ImageGradientLeft({ slide, tc, cfg, theme, imgEl, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full relative overflow-hidden">
      <div className="absolute inset-0">{imgEl}</div>
      <div className="absolute inset-0" style={{ background: `linear-gradient(to right, ${theme.from}f0 0%, ${theme.from}aa 35%, transparent 65%)` }} />
      <div className="relative h-full flex flex-col justify-center" style={{ width: "50%", padding: cfg.padding.outer, gap: cfg.gap.item }}>
        {slideNum}
        <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.medium, color: tc.primary }}>{slide.title}</h2>
        <p className="leading-relaxed" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>
      </div>
    </div>
  );
}

function ImageFrameAccent({ slide, tc, cfg, theme, imgEl, imgSlideNum }: LayoutProps) {
  return (
    <div className="w-full h-full relative overflow-hidden" style={{ padding: 12 }}>
      <div className="absolute inset-3 rounded-xl overflow-hidden">{imgEl}</div>
      <div className="absolute inset-3 rounded-xl" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 40%)" }} />
      {/* Corner accents */}
      <div className="absolute rounded-sm" style={{ top: 6, left: 6, width: 24, height: 24, borderTop: `3px solid ${theme.from}`, borderLeft: `3px solid ${theme.from}` }} />
      <div className="absolute rounded-sm" style={{ bottom: 6, right: 6, width: 24, height: 24, borderBottom: `3px solid ${theme.to}`, borderRight: `3px solid ${theme.to}` }} />
      <div className="absolute bottom-0 left-0 right-0" style={{ padding: cfg.padding.outer, textShadow: tc.onImageShadow }}>
        {imgSlideNum}
        <h2 className="font-bold" style={{ fontSize: cfg.title.small, color: tc.onImage, marginTop: 4 }}>{slide.title}</h2>
        <p style={{ fontSize: cfg.body.small, color: "rgba(255,255,255,0.9)" }}>{slide.content}</p>
      </div>
    </div>
  );
}

function ImageCircleCrop({ slide, tc, cfg, bg, imgEl, slideNum }: LayoutProps) {
  const size = cfg.spotlightSize * 1.5;
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      {slideNum}
      <div className="rounded-full overflow-hidden shadow-lg" style={{ width: size, height: size, margin: "12px 0", border: `4px solid ${tc.divider}` }}>
        {imgEl}
      </div>
      <h2 className="font-bold" style={{ fontSize: cfg.title.medium, marginBottom: 6 }}>{slide.title}</h2>
      <p className="leading-relaxed max-w-[90%]" style={{ fontSize: cfg.body.medium, color: tc.secondary }}>{slide.content}</p>
    </div>
  );
}

function ImageTopLarge({ slide, tc, cfg, bg, imgEl, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      <div className="relative" style={{ height: "62%" }}>{imgEl}</div>
      <div className="flex-1 flex flex-col justify-center" style={{ background: bg, padding: cfg.padding.inner, gap: 4, color: tc.primary }}>
        {slideNum}
        <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.small }}>{slide.title}</h2>
        <p className="leading-relaxed" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>
      </div>
    </div>
  );
}

function ImageMosaicText({ slide, tc, cfg, imgEl, imgSlideNum }: LayoutProps) {
  return (
    <div className="w-full h-full relative overflow-hidden">
      <div className="absolute inset-0">{imgEl}</div>
      <div className="absolute bottom-0 left-0 rounded-tr-2xl" style={{ width: "65%", background: "rgba(0,0,0,0.75)", padding: cfg.padding.outer, backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)" }}>
        {imgSlideNum}
        <h2 className="font-bold" style={{ fontSize: cfg.title.small, color: tc.onImage, marginTop: 4, marginBottom: 4 }}>{slide.title}</h2>
        <p style={{ fontSize: cfg.body.small, color: "rgba(255,255,255,0.85)" }}>{slide.content}</p>
      </div>
    </div>
  );
}

function ImageSplitThirds({ slide, tc, cfg, bg, imgEl, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex overflow-hidden">
      <div className="relative" style={{ width: "33%" }}>{imgEl}</div>
      <div className="flex flex-col items-center justify-center text-center" style={{ width: "34%", background: bg, padding: cfg.padding.inner, gap: cfg.gap.item, color: tc.primary }}>
        {slideNum}
        <div className="rounded" style={{ width: 2, height: 32, background: tc.divider }} />
        <h2 className="font-bold leading-tight" style={{ fontSize: cfg.body.medium }}>{slide.title}</h2>
        <div className="rounded" style={{ width: 2, height: 32, background: tc.divider }} />
      </div>
      <div className="flex flex-col justify-center" style={{ width: "33%", background: bg, padding: cfg.padding.inner, gap: cfg.gap.item }}>
        <p className="leading-relaxed" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>
      </div>
    </div>
  );
}

function ImageDarkOverlayTop({ slide, tc, cfg, imgEl, imgSlideNum }: LayoutProps) {
  return (
    <div className="w-full h-full relative overflow-hidden">
      <div className="absolute inset-0">{imgEl}</div>
      <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 40%, transparent 60%)" }} />
      <div className="relative flex flex-col" style={{ padding: cfg.padding.outer, gap: cfg.gap.item, textShadow: tc.onImageShadow }}>
        {imgSlideNum}
        <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.large, color: tc.onImage, marginTop: 8 }}>{slide.title}</h2>
        <p className="leading-relaxed max-w-[85%]" style={{ fontSize: cfg.body.medium, color: "rgba(255,255,255,0.9)" }}>{slide.content}</p>
      </div>
    </div>
  );
}

// ─── NEW TEXT/DATA LAYOUTS ──────────────────────────────────────────────────

function ChatBubbles({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const items = (slide.items || []).slice(0, cfg.maxItems);
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.outer, gap: cfg.gap.item, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold text-center" style={{ fontSize: cfg.title.small, marginBottom: 4 }}>{slide.title}</h2>
      <div className="flex flex-col flex-1 justify-center" style={{ gap: cfg.gap.section }}>
        {items.map((item, i) => (
          <div key={i} className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}>
            <div className="rounded-2xl max-w-[75%]" style={{ background: i % 2 === 0 ? tc.accent : "rgba(59,130,246,0.2)", padding: "8px 14px", borderBottomLeftRadius: i % 2 === 0 ? 4 : 16, borderBottomRightRadius: i % 2 === 0 ? 16 : 4 }}>
              <p style={{ fontSize: cfg.body.small, color: tc.primary }}>{item}</p>
            </div>
          </div>
        ))}
      </div>
      {slide.content && !items.length && <p style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>}
    </div>
  );
}

function ProgressCircle({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const pct = parseInt(slide.stat || "75") || 75;
  const r = 45;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      {slideNum}
      <svg width={cfg.spotlightSize * 1.3} height={cfg.spotlightSize * 1.3} viewBox="0 0 100 100" style={{ margin: "12px 0" }}>
        <circle cx="50" cy="50" r={r} fill="none" stroke={tc.accent} strokeWidth="8" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={tc.primary} strokeWidth="8" strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" transform="rotate(-90 50 50)" />
        <text x="50" y="50" textAnchor="middle" dominantBaseline="central" fill={tc.primary} fontSize="20" fontWeight="bold">{slide.stat || `${pct}%`}</text>
      </svg>
      <h2 className="font-bold" style={{ fontSize: cfg.title.medium, marginBottom: 6 }}>{slide.title}</h2>
      <p className="leading-relaxed max-w-[90%]" style={{ fontSize: cfg.body.medium, color: tc.secondary }}>{slide.content}</p>
    </div>
  );
}

function BarChart({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const items = (slide.items || []).slice(0, 5);
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.outer, gap: cfg.gap.section, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold" style={{ fontSize: cfg.title.small }}>{slide.title}</h2>
      <div className="flex flex-col flex-1 justify-center" style={{ gap: cfg.gap.item }}>
        {items.map((item, i) => {
          const widthPct = 90 - i * 15;
          return (
            <div key={i}>
              <p style={{ fontSize: cfg.body.small - 1, color: tc.muted, marginBottom: 2 }}>{item}</p>
              <div className="rounded-full" style={{ height: 12, width: `${Math.max(widthPct, 25)}%`, background: `linear-gradient(90deg, ${tc.primary}33, ${tc.primary}88)` }} />
            </div>
          );
        })}
      </div>
      {slide.content && <p style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>}
    </div>
  );
}

function QuizCard({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const items = (slide.items || []).slice(0, 4);
  const labels = ["A", "B", "C", "D"];
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.outer, gap: cfg.gap.section, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold text-center" style={{ fontSize: cfg.title.medium, marginTop: 8 }}>{slide.title}</h2>
      <div className="grid grid-cols-2 flex-1 content-center" style={{ gap: cfg.gap.item }}>
        {items.map((item, i) => (
          <div key={i} className="rounded-xl flex items-center" style={{ background: tc.accent, padding: cfg.padding.inner, gap: 8, border: `1px solid ${tc.divider}` }}>
            <span className="font-bold shrink-0 rounded-full flex items-center justify-center" style={{ width: 24, height: 24, background: tc.divider, fontSize: cfg.body.small }}>{labels[i]}</span>
            <p style={{ fontSize: cfg.body.small }}>{item}</p>
          </div>
        ))}
      </div>
      {slide.content && <p className="text-center" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>}
    </div>
  );
}

function NotificationStack({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const items = (slide.items || []).slice(0, 3);
  const icons = ["💡", "✨", "🔔"];
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.outer, gap: cfg.gap.section, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold" style={{ fontSize: cfg.title.small, marginBottom: 4 }}>{slide.title}</h2>
      <div className="flex flex-col flex-1 justify-center" style={{ gap: cfg.gap.section }}>
        {items.map((item, i) => (
          <div key={i} className="rounded-2xl flex items-start" style={{ background: tc.accent, padding: cfg.padding.inner, gap: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
            <span style={{ fontSize: cfg.body.large + 4 }}>{icons[i % 3]}</span>
            <p className="leading-relaxed flex-1" style={{ fontSize: cfg.body.small, color: tc.secondary }}>{item}</p>
          </div>
        ))}
      </div>
      {slide.content && !items.length && <p style={{ fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>}
    </div>
  );
}

function Glassmorphism({ slide, tc, cfg, theme, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center relative overflow-hidden"
      style={{ background: `radial-gradient(circle at 30% 30%, ${theme.from}cc, transparent 50%), radial-gradient(circle at 70% 70%, ${theme.to}cc, transparent 50%), linear-gradient(135deg, ${theme.from}, ${theme.to})`, padding: cfg.padding.outer }}>
      <div className="rounded-3xl" style={{ background: "rgba(255,255,255,0.1)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", padding: cfg.padding.outer, border: "1px solid rgba(255,255,255,0.2)", maxWidth: "92%" }}>
        {slideNum}
        <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.large, color: tc.primary, marginTop: 8, marginBottom: 8 }}>{slide.title}</h2>
        <p className="leading-relaxed" style={{ fontSize: cfg.body.medium, color: tc.secondary }}>{slide.content}</p>
      </div>
    </div>
  );
}

function ThisOrThat({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const left = slide.leftItems?.[0] || "This";
  const right = slide.rightItems?.[0] || "That";
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, color: tc.primary }}>
      <div className="text-center" style={{ padding: cfg.padding.inner }}>
        {slideNum}
        <h2 className="font-bold" style={{ fontSize: cfg.title.small, marginTop: 4 }}>{slide.title}</h2>
      </div>
      <div className="flex flex-1">
        <div className="flex-1 flex flex-col items-center justify-center text-center" style={{ background: tc.accent, padding: cfg.padding.inner }}>
          <span style={{ fontSize: cfg.stat * 0.6, marginBottom: 8 }}>👆</span>
          <p className="font-bold" style={{ fontSize: cfg.body.large }}>{left}</p>
        </div>
        <div style={{ width: 2, background: tc.divider }} />
        <div className="flex-1 flex flex-col items-center justify-center text-center" style={{ padding: cfg.padding.inner }}>
          <span style={{ fontSize: cfg.stat * 0.6, marginBottom: 8 }}>👆</span>
          <p className="font-bold" style={{ fontSize: cfg.body.large }}>{right}</p>
        </div>
      </div>
      {slide.content && <p className="text-center" style={{ padding: cfg.padding.inner, fontSize: cfg.body.small, color: tc.secondary }}>{slide.content}</p>}
    </div>
  );
}

function StackedCards({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  const items = (slide.items || []).slice(0, 3);
  return (
    <div className="w-full h-full flex flex-col items-center justify-center" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      {slideNum}
      <h2 className="font-bold text-center" style={{ fontSize: cfg.title.small, marginBottom: cfg.gap.section }}>{slide.title}</h2>
      <div className="relative w-full flex-1 flex items-center justify-center">
        {items.map((item, i) => (
          <div key={i} className="absolute rounded-xl" style={{
            background: tc.accent,
            border: `1px solid ${tc.divider}`,
            padding: cfg.padding.inner,
            width: "80%",
            transform: `translateY(${(i - 1) * 28}px) rotate(${(i - 1) * 2}deg)`,
            boxShadow: "0 4px 16px rgba(0,0,0,0.1)",
            zIndex: i + 1,
          }}>
            <p className="font-semibold" style={{ fontSize: cfg.body.medium }}>{item}</p>
          </div>
        ))}
      </div>
      {slide.content && !items.length && <p className="text-center" style={{ fontSize: cfg.body.small, color: tc.secondary, marginTop: 8 }}>{slide.content}</p>}
    </div>
  );
}

function NewspaperHeadline({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      {slideNum}
      <div className="text-center" style={{ borderBottom: `2px solid ${tc.divider}`, paddingBottom: 8, marginBottom: 12 }}>
        <p className="uppercase font-bold tracking-widest" style={{ fontSize: cfg.body.small, color: tc.muted }}>Breaking News</p>
      </div>
      <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.hero, marginBottom: 12 }}>{slide.title}</h2>
      <div style={{ width: 40, height: 2, background: tc.divider, marginBottom: 12 }} />
      <p className="leading-relaxed flex-1" style={{ fontSize: cfg.body.medium, color: tc.secondary }}>{slide.content}</p>
      <div style={{ borderTop: `1px solid ${tc.divider}`, paddingTop: 8, marginTop: 8 }}>
        <p style={{ fontSize: cfg.body.small - 1, color: tc.muted }}>Swipe for more →</p>
      </div>
    </div>
  );
}

function HighlightBox({ slide, tc, cfg, bg, slideNum }: LayoutProps) {
  return (
    <div className="w-full h-full flex flex-col justify-center" style={{ background: bg, padding: cfg.padding.outer, color: tc.primary }}>
      {slideNum}
      <div className="rounded-xl" style={{ background: tc.accent, padding: cfg.padding.outer, marginTop: 12, marginBottom: 12, border: `2px solid ${tc.divider}` }}>
        <h2 className="font-bold leading-tight" style={{ fontSize: cfg.title.large }}>{slide.title}</h2>
      </div>
      <p className="leading-relaxed" style={{ fontSize: cfg.body.medium, color: tc.secondary }}>{slide.content}</p>
    </div>
  );
}

// ─── Layout Dispatcher ──────────────────────────────────────────────────────

const LAYOUT_MAP: Record<string, (props: LayoutProps) => React.ReactNode> = {
  "hero-overlay": HeroOverlay,
  "bold-statement": BoldStatement,
  "big-number": BigNumber,
  "question-card": QuestionCard,
  "split-left": SplitLeft,
  "split-right": SplitRight,
  "top-image": TopImage,
  "bottom-image": BottomImage,
  "icon-grid": IconGrid,
  "definition-card": DefinitionCard,
  "stat-spotlight": StatSpotlight,
  "comparison": Comparison,
  "timeline": Timeline,
  "numbered-list": NumberedList,
  "quote-highlight": QuoteHighlight,
  "checklist": Checklist,
  "tip-card": TipCard,
  "step-by-step": StepByStep,
  "do-dont": DoDont,
  "mini-guide": MiniGuide,
  "story-text": StoryText,
  "spotlight": Spotlight,
  "fullbleed-image": FullbleedImage,
  "polaroid": Polaroid,
  "testimonial": Testimonial,
  "cta-bold": CtaBold,
  "cta-card": CtaCard,
  "recap-grid": RecapGrid,
  "brand-close": BrandClose,
  "swipe-prompt": SwipePrompt,
  "accent-quote": AccentQuote,
  "numbered-watermark": NumberedWatermark,
  "process-flow": ProcessFlow,
  "gradient-text": GradientText,
  "infographic": Infographic,
  // New image-heavy layouts (15)
  "image-sidebar": ImageSidebar,
  "image-glass-card": ImageGlassCard,
  "image-floating-cards": ImageFloatingCards,
  "diagonal-split": DiagonalSplit,
  "image-bottom-bar": ImageBottomBar,
  "image-corner-badge": ImageCornerBadge,
  "image-text-overlay-center": ImageTextOverlayCenter,
  "image-dual-panel": ImageDualPanel,
  "image-gradient-left": ImageGradientLeft,
  "image-frame-accent": ImageFrameAccent,
  "image-circle-crop": ImageCircleCrop,
  "image-top-large": ImageTopLarge,
  "image-mosaic-text": ImageMosaicText,
  "image-split-thirds": ImageSplitThirds,
  "image-dark-overlay-top": ImageDarkOverlayTop,
  // New text/data layouts (10)
  "chat-bubbles": ChatBubbles,
  "progress-circle": ProgressCircle,
  "bar-chart": BarChart,
  "quiz-card": QuizCard,
  "notification-stack": NotificationStack,
  "glassmorphism": Glassmorphism,
  "this-or-that": ThisOrThat,
  "stacked-cards": StackedCards,
  "newspaper-headline": NewspaperHeadline,
  "highlight-box": HighlightBox,
};

// ─── Main Export ─────────────────────────────────────────────────────────────

export function SlideLayout({
  slide,
  index,
  total,
  theme,
  fontFamily,
  format,
}: {
  slide: SlideData;
  index: number;
  total: number;
  theme: { from: string; to: string };
  fontFamily: string;
  format: string;
}) {
  const cfg = FORMAT_CONFIG[format] || FORMAT_CONFIG.square;
  const tc = getTextColors(theme);
  const bg = `linear-gradient(135deg, ${theme.from}, ${theme.to})`;
  const imgEl = buildImgEl(slide);

  const slideNum = (
    <span className="font-semibold uppercase" style={{ fontSize: 9, letterSpacing: "0.2em", color: tc.muted }}>
      {index + 1} / {total}
    </span>
  );

  const imgSlideNum = (
    <span className="font-semibold uppercase" style={{ fontSize: 9, letterSpacing: "0.2em", color: "rgba(255,255,255,0.6)", textShadow: tc.onImageShadow }}>
      {index + 1} / {total}
    </span>
  );

  const layoutName = slide.layout || "top-image";
  const Renderer = LAYOUT_MAP[layoutName] || LAYOUT_MAP["top-image"];

  const props: LayoutProps = { slide, tc, cfg, bg, theme, fontFamily, imgEl, slideNum, imgSlideNum, index, total };

  return (
    <SlideContainer format={format} fontFamily={fontFamily}>
      {Renderer(props)}
    </SlideContainer>
  );
}
