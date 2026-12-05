import "server-only"
import { readFile } from "node:fs/promises"
import { join, normalize, sep } from "node:path"
import { ImageResponse } from "next/og"
import sharp from "sharp"
import { cloudinaryFill } from "@/lib/cloudinary"
import { SITE_URL } from "@/lib/site"

/*
  Shared renderer for the dynamic Open Graph images (villages, journal posts).
  ImageResponse can only produce PNG, which for a photographic card is several
  hundred KB. We render the card, then re-encode it as a progressive JPEG with
  sharp so link previews stay small (typically 60–120 KB) and load fast on
  WhatsApp, Facebook, X and LinkedIn.
*/

export const OG_SIZE = { width: 1200, height: 630 }
export const OG_CONTENT_TYPE = "image/jpeg"

const ROOT = process.cwd()
const PUBLIC_DIR = join(ROOT, "public")

// Satori needs static (non-variable) TTF/OTF fonts. Read once per server instance.
const fonts = Promise.all([
  readFile(join(ROOT, "assets/og/Fraunces-Light.ttf")),
  readFile(join(ROOT, "assets/og/Fraunces-Italic.ttf")),
  readFile(join(ROOT, "assets/og/Manrope-SemiBold.ttf")),
]).then(([light, italic, sans]) => [
  { name: "Fraunces", data: light, weight: 300 as const, style: "normal" as const },
  { name: "Fraunces", data: italic, weight: 400 as const, style: "italic" as const },
  { name: "Manrope", data: sans, weight: 600 as const, style: "normal" as const },
])

/** Accent colours for each village tone (hex approximations of the site's oklch tokens). */
export const TONE_HEX: Record<string, string> = {
  camwood: "#e2876d",
  ochre: "#e3ac5f",
  forest: "#6fc49c",
  indigo: "#9ea9e4",
}
const GOLD = "#d9b779"
const INK = "#110f0c"

/**
 * Loads a CMS image (a Cloudinary URL or a file under /public) as a small JPEG
 * data URI, cropped to the card. Satori cannot decode WebP, so everything is
 * normalised through sharp. Returns undefined on any failure so the card still renders.
 */
async function loadPhoto(src: string | undefined): Promise<string | undefined> {
  if (!src) return undefined
  try {
    let input: Buffer
    if (src.startsWith("/")) {
      const file = normalize(join(PUBLIC_DIR, decodeURIComponent(src.split("?")[0])))
      if (!file.startsWith(PUBLIC_DIR + sep)) return undefined
      input = await readFile(file)
    } else if (src.startsWith("https://")) {
      const res = await fetch(cloudinaryFill(src, OG_SIZE.width, OG_SIZE.height), { signal: AbortSignal.timeout(8000) })
      if (!res.ok) return undefined
      input = Buffer.from(await res.arrayBuffer())
    } else {
      return undefined
    }
    const jpg = await sharp(input)
      .resize(OG_SIZE.width, OG_SIZE.height, { fit: "cover", position: sharp.strategy.attention })
      .jpeg({ quality: 72 })
      .toBuffer()
    return `data:image/jpeg;base64,${jpg.toString("base64")}`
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

/** Renders a 1200×630 branded card and returns it as a cached JPEG response. */
export async function renderOgImage({ eyebrow, title, subtitle, photo, accent = GOLD, mark }: OgCard) {
  const [fontList, bg] = await Promise.all([fonts, loadPhoto(photo)])
  const host = new URL(SITE_URL).host.replace(/^www\./, "")
  const heading = clip(title, 90)

  const png = new ImageResponse(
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
    { ...OG_SIZE, fonts: fontList }
  )

  const jpg = await sharp(Buffer.from(await png.arrayBuffer()))
    .jpeg({ quality: 78, progressive: true, mozjpeg: true })
    .toBuffer()

  return new Response(new Uint8Array(jpg), {
    headers: {
      "Content-Type": OG_CONTENT_TYPE,
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  })
}
