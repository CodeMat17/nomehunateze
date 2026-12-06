import "server-only"
import { getCloudflareContext } from "@opennextjs/cloudflare"
import { ImageResponse } from "next/og"
import { cloudinaryFill } from "@/lib/cloudinary"
import { SITE_URL } from "@/lib/site"

/*
  Shared renderer for the dynamic Open Graph images (villages, journal posts).
  Runs on Cloudflare Workers, so there is no sharp and no file system: fonts and
  photos are static files under /public, read through the Workers ASSETS binding
  (or from disk during `next dev` / `next build`, which run on Node).

  Satori cannot decode WebP, so the bundled /images/*.webp photos have
  pre-rendered 1200×630 JPEG copies in /public/og (same name, .jpg).
  Cloudinary photos are fetched as cropped JPEGs (f_jpg).
*/

export const OG_SIZE = { width: 1200, height: 630 }
export const OG_CONTENT_TYPE = "image/png"

/** Reads a file under /public. Returns undefined if it is missing. */
async function readPublic(path: string): Promise<ArrayBuffer | undefined> {
  try {
    const { env } = await getCloudflareContext({ async: true })
    if (env.ASSETS) {
      const res = await env.ASSETS.fetch(new URL(path, "https://assets.local"))
      if (res.ok) return await res.arrayBuffer()
    }
  } catch {
    // Not running on Workers.
  }
  // `next dev` / `next build` run on Node, where the dev ASSETS proxy may not
  // serve /public yet; read the file from disk instead.
  try {
    const { readFile } = await import("node:fs/promises")
    const { join } = await import("node:path")
    const buf = await readFile(join(process.cwd(), "public", path))
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer
  } catch {
    return undefined
  }
}

async function loadFonts() {
  const [light, italic, sans] = await Promise.all([
    readPublic("/fonts/Fraunces-Light.ttf"),
    readPublic("/fonts/Fraunces-Italic.ttf"),
    readPublic("/fonts/Manrope-SemiBold.ttf"),
  ])
  if (!light || !italic || !sans) throw new Error("OG fonts missing from /public/fonts")
  return [
    { name: "Fraunces", data: light, weight: 300 as const, style: "normal" as const },
    { name: "Fraunces", data: italic, weight: 400 as const, style: "italic" as const },
    { name: "Manrope", data: sans, weight: 600 as const, style: "normal" as const },
  ]
}

// Satori needs static (non-variable) TTF/OTF fonts. Loaded once per instance;
// retried on the next request if loading failed.
let fonts: ReturnType<typeof loadFonts> | undefined
function getFonts() {
  fonts ??= loadFonts().catch((e) => {
    fonts = undefined
    throw e
  })
  return fonts
}

/** Accent colours for each village tone (hex approximations of the site's oklch tokens). */
export const TONE_HEX: Record<string, string> = {
  camwood: "#e2876d",
  ochre: "#e3ac5f",
  forest: "#6fc49c",
  indigo: "#9ea9e4",
}
const GOLD = "#d9b779"
const INK = "#110f0c"

const toDataUri = (data: ArrayBuffer, type: string) => `data:${type};base64,${Buffer.from(data).toString("base64")}`

/**
 * Loads a CMS image (a Cloudinary URL or a bundled /images photo) as a JPEG or
 * PNG data URI. Returns undefined on any failure so the card still renders.
 */
async function loadPhoto(src: string | undefined): Promise<string | undefined> {
  if (!src) return undefined
  try {
    if (src.startsWith("/")) {
      const path = decodeURIComponent(src.split("?")[0])
      const m = /^\/images\/([\w-]+)\.\w+$/.exec(path)
      if (!m) return undefined
      const data = await readPublic(`/og/${m[1]}.jpg`)
      return data && toDataUri(data, "image/jpeg")
    }
    if (src.startsWith("https://")) {
      const res = await fetch(cloudinaryFill(src, OG_SIZE.width, OG_SIZE.height), { signal: AbortSignal.timeout(8000) })
      const type = res.headers.get("content-type")?.split(";")[0] ?? ""
      if (!res.ok || !["image/jpeg", "image/png"].includes(type)) return undefined
      return toDataUri(await res.arrayBuffer(), type)
    }
    return undefined
  } catch {
    return undefined
  }
}

const titleSize = (title: string) => (title.length <= 22 ? 104 : title.length <= 40 ? 84 : title.length <= 64 ? 66 : 54)
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)

export type OgCard = {
  eyebrow: string
  title: string
  subtitle?: string
  photo?: string
  accent?: string
  /** Large faint numeral or glyph in the background (e.g. a village's order). */
  mark?: string
}

/** Renders a 1200×630 branded card as a PNG response. */
export async function renderOgImage({ eyebrow, title, subtitle, photo, accent = GOLD, mark }: OgCard) {
  const [fontList, bg] = await Promise.all([getFonts(), loadPhoto(photo)])
  const host = new URL(SITE_URL).host.replace(/^www\./, "")
  const heading = clip(title, 90)

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: INK, color: "#f5efe4" }}>
        {bg && (
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
          <img src={bg} width={OG_SIZE.width} height={OG_SIZE.height} style={{ position: "absolute", top: 0, left: 0, width: OG_SIZE.width, height: OG_SIZE.height, objectFit: "cover" }} />
        )}
        <div
          style={{
            // Satori ignores `inset`; position with explicit edges and size.
            position: "absolute",
            top: 0,
            left: 0,
            width: OG_SIZE.width,
            height: OG_SIZE.height,
            display: "flex",
            background: bg
              ? // Satori needs rgba() here; 8-digit hex colours are ignored inside gradients.
                "linear-gradient(90deg, rgba(17,15,12,1) 0%, rgba(17,15,12,0.94) 40%, rgba(17,15,12,0.66) 66%, rgba(17,15,12,0.2) 100%)"
              : `radial-gradient(ellipse at 85% 20%, #3a2c18, ${INK} 62%)`,
          }}
        />
        {mark && (
          <div
            style={{
              position: "absolute",
              right: 56,
              top: 60,
              fontFamily: "Fraunces",
              fontWeight: 300,
              fontSize: 460,
              lineHeight: 1,
              color: accent,
              opacity: 0.22,
            }}
          >
            {mark}
          </div>
        )}
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 76px", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: "Manrope", fontSize: 22, letterSpacing: 6, color: accent }}>
            <div style={{ width: 56, height: 2, background: accent }} />
            {clip(eyebrow.toUpperCase(), 60)}
          </div>

          <div style={{ display: "flex", flexDirection: "column", maxWidth: 860 }}>
            <div
              style={{
                fontFamily: "Fraunces",
                fontWeight: 300,
                fontSize: titleSize(heading),
                lineHeight: 1.02,
                letterSpacing: titleSize(heading) >= 84 ? -2 : -0.5,
              }}
            >
              {heading}
            </div>
            {subtitle && (
              <div style={{ fontFamily: "Manrope", fontSize: 26, lineHeight: 1.4, marginTop: 26, color: "#d6cdbf", maxWidth: 780 }}>
                {clip(subtitle, 140)}
              </div>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", width: "100%" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
              <span style={{ fontFamily: "Fraunces", fontWeight: 300, fontSize: 40 }}>Nomeh</span>
              <span style={{ fontFamily: "Fraunces", fontStyle: "italic", fontSize: 40, color: GOLD }}>Unateze</span>
            </div>
            <span style={{ fontFamily: "Manrope", fontSize: 22, letterSpacing: 2, color: "#bdb3a4" }}>{host}</span>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: fontList,
      headers: { "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" },
    }
  )
}
