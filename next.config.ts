import type { NextConfig } from "next"

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The generated Open Graph images (lib/og.tsx) read fonts and bundled photos
  // from disk at request time; make sure they are deployed with the server.
  outputFileTracingIncludes: {
    "/**": ["./assets/og/**/*", "./public/images/**/*"],
  },
  images: {
    // Cloudinary does the resizing, format negotiation (AVIF/WebP) and
    // compression; see lib/cloudinary-loader.ts.
    loader: "custom",
    loaderFile: "./lib/cloudinary-loader.ts",
    deviceSizes: [480, 640, 828, 1080, 1280, 1600, 1920, 2560],
    imageSizes: [64, 128, 256, 384],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      { source: "/dashboard/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ]
  },
}

export default nextConfig
