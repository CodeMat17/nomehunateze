import type { NextConfig } from "next"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"

/*
  Content hash of app/opengraph-image.jpg. lib/seo.ts appends it to the image
  URL so a new image gets a new URL: browsers, Cloudflare and link-preview
  crawlers cache the old one for a year (it is served as immutable).
*/
const ogImageVersion = createHash("sha256")
  .update(readFileSync(join(process.cwd(), "app", "opengraph-image.jpg")))
  .digest("hex")
  .slice(0, 12)

const isDev = process.env.NODE_ENV !== "production"

/*
  Content-Security-Policy. Scripts and styles still allow 'unsafe-inline'
  because Next.js and next-themes inject inline scripts, and nonces would make
  every page dynamic (no caching). It still blocks loading scripts from other
  origins, plugins, <base> hijacking, foreign form targets and framing.
*/
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  // Convex (live dashboard data) and Cloudinary (direct uploads).
  `connect-src 'self' https://*.convex.cloud wss://*.convex.cloud https://api.cloudinary.com${isDev ? " ws: http://127.0.0.1:* http://localhost:*" : ""}`,
  "media-src 'self' https://res.cloudinary.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "manifest-src 'self'",
  "worker-src 'self' blob:",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ")

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  env: { OG_IMAGE_VERSION: ogImageVersion },
  images: {
    // Cloudinary does the resizing, format negotiation (AVIF/WebP) and
    // compression; see lib/cloudinary-loader.ts.
    loader: "custom",
    loaderFile: "./lib/cloudinary-loader.ts",
    deviceSizes: [480, 640, 828, 1080, 1280, 1600, 1920, 2560],
    imageSizes: [64, 128, 256, 384],
  },
  async redirects() {
    return [
      // Old misspelled slug; also covers its opengraph-image route.
      {
        source: "/villages/amukabi-ngeneamaodu/:path*",
        destination: "/villages/amukabi-ngeneama-odudu/:path*",
        permanent: true,
      },
    ]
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

// Makes Cloudflare bindings (getCloudflareContext) available during `next dev`.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare"
initOpenNextCloudflareForDev()
