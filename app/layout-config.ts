// ─── Format Configuration ────────────────────────────────────────────────────
// Each format defines pixel dimensions and design tokens that layouts use
// to render correctly at any aspect ratio without CSS aspect-ratio.

export interface FormatConfig {
  width: number;
  height: number;
  previewWidth: string;       // Tailwind class for preview thumbnail
  title: { hero: number; large: number; medium: number; small: number };
  body: { large: number; medium: number; small: number };
  stat: number;               // Giant stat/number font size
  padding: { outer: number; inner: number };
  imageRatio: number;         // fraction of container height for top/bottom-image
  splitRatio: number;         // fraction of container width for split layouts
  spotlightSize: number;      // circular image px
  maxItems: number;           // max list items before truncating
  gap: { section: number; item: number };
}

export const FORMAT_CONFIG: Record<string, FormatConfig> = {
  square: {
    width: 1080,
    height: 1080,
    previewWidth: "w-72",
    title: { hero: 28, large: 22, medium: 18, small: 14 },
    body: { large: 14, medium: 12, small: 10 },
    stat: 56,
    padding: { outer: 24, inner: 16 },
    imageRatio: 0.40,
    splitRatio: 0.42,
    spotlightSize: 96,
    maxItems: 5,
    gap: { section: 12, item: 8 },
  },
  portrait: {
    width: 1080,
    height: 1350,
    previewWidth: "w-72",
    title: { hero: 26, large: 20, medium: 16, small: 13 },
    body: { large: 13, medium: 11, small: 10 },
    stat: 52,
    padding: { outer: 24, inner: 16 },
    imageRatio: 0.35,
    splitRatio: 0.40,
    spotlightSize: 88,
    maxItems: 6,
    gap: { section: 14, item: 10 },
  },
  story: {
    width: 1080,
    height: 1920,
    previewWidth: "w-56",
    title: { hero: 24, large: 18, medium: 15, small: 12 },
    body: { large: 12, medium: 10, small: 9 },
    stat: 48,
    padding: { outer: 20, inner: 12 },
    imageRatio: 0.30,
    splitRatio: 0.35,
    spotlightSize: 72,
    maxItems: 7,
    gap: { section: 10, item: 8 },
  },
};

// ─── Text Color Utilities ────────────────────────────────────────────────────

export interface TextColors {
  primary: string;
  secondary: string;
  muted: string;
  accent: string;
  divider: string;
  onImage: string;
  onImageShadow: string;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  };
}

function getLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const [rs, gs, bs] = [r / 255, g / 255, b / 255].map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function getTextColors(theme: { from: string; to: string }): TextColors {
  const avgLum = (getLuminance(theme.from) + getLuminance(theme.to)) / 2;
  const isLight = avgLum > 0.4;
  return {
    primary: isLight ? "#1a1a2e" : "#ffffff",
    secondary: isLight ? "rgba(26,26,46,0.7)" : "rgba(255,255,255,0.85)",
    muted: isLight ? "rgba(26,26,46,0.5)" : "rgba(255,255,255,0.55)",
    accent: isLight ? "rgba(26,26,46,0.15)" : "rgba(255,255,255,0.15)",
    divider: isLight ? "rgba(26,26,46,0.2)" : "rgba(255,255,255,0.3)",
    onImage: "#ffffff",
    onImageShadow: "0 1px 8px rgba(0,0,0,0.6), 0 0 2px rgba(0,0,0,0.4)",
  };
}

// ─── Layouts that need images ────────────────────────────────────────────────

export const IMAGE_LAYOUTS = new Set([
  // Original 8
  "hero-overlay", "split-left", "split-right", "top-image", "bottom-image",
  "spotlight", "fullbleed-image", "polaroid",
  // New 15 image-heavy layouts
  "image-sidebar", "image-glass-card", "image-floating-cards", "diagonal-split",
  "image-bottom-bar", "image-corner-badge", "image-text-overlay-center",
  "image-dual-panel", "image-gradient-left", "image-frame-accent",
  "image-circle-crop", "image-top-large", "image-mosaic-text",
  "image-split-thirds", "image-dark-overlay-top",
]);
