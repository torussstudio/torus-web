import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build checks can use a separate directory while the dev server is open.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Use build-generated static responsive variants instead of Vercel's on-demand
  // image optimizer. This avoids the monthly cache-write limit and serves the
  // correct image dimensions directly from the CDN.
  images: {
    loader: "custom",
    loaderFile: "./lib/imageLoader.ts",
    deviceSizes: [480, 640, 960, 1280, 1920],
    imageSizes: [256],
  },
  turbopack: { root: __dirname },
  outputFileTracingRoot: __dirname,
  allowedDevOrigins: ["192.168.29.146", "localhost", "127.0.0.1"],
  async redirects() {
    return [
      // Old project URL, kept so shared links keep working.
      { source: "/archive/the-spanish-alchemist", destination: "/archive/tsa", permanent: true },
    ];
  },
  async headers() {
    const imageCacheHeaders = [
      { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
    ];
    const mediaCacheHeaders = [
      { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
    ];
    return [
      { source: "/optimized/:path*", headers: imageCacheHeaders },
      // names here are not content-hashed: cache for a day, then refresh quietly
      { source: "/videos/:path*", headers: mediaCacheHeaders },
      { source: "/images/:path*", headers: mediaCacheHeaders },
      { source: "/responsive/:path*", headers: imageCacheHeaders },
    ];
  },
};

export default nextConfig;
