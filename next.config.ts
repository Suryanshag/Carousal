import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "image.lexica.art" },
      { protocol: "https", hostname: "lexica.art" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "fastly.picsum.photos" },
      { protocol: "https", hostname: "placehold.co" },
    ],
  },
  turbopack: {
    root: "C:/Users/KIIT/ai-social-studio",
  },
};

export default nextConfig;