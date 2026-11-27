import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  devIndicators: { position: "bottom-left" },
  compress: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "@xyflow/react",
      "firebase/firestore",
      "firebase/auth",
    ],
  },
};

export default nextConfig;
