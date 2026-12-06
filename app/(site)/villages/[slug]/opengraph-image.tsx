import { getPage, getVillage, getVillages, image } from "@/lib/cms"
import { OG_CONTENT_TYPE, OG_SIZE, TONE_HEX, renderOgImage } from "@/lib/og"

export const alt = "An ancestral village of Nomeh Unateze, Nkanu East, Enugu State"
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE
export const revalidate = false // refreshed only by dashboard saves (see lib/cms.ts)

export async function generateStaticParams() {
  const villages = await getVillages()
  return villages.map((x) => ({ slug: x.slug }))
}

export default async function VillageOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [data, villagesPage] = await Promise.all([getVillage(slug), getPage("villages")])
  if (!data) return renderOgImage({ eyebrow: "The Four Villages", title: "The Four Villages of Nomeh" })

  const { village: v, count } = data
  const subs = v.subVillages
  const subtitle = subs.length
    ? `${subs.length} sub-villages · ${subs.slice(0, 4).join(", ")}${subs.length > 4 ? "…" : ""}`
    : v.epithet
  return renderOgImage({
    eyebrow: `Ancestral village ${v.order} of ${count} · ${v.epithet}`,
    title: v.name,
    subtitle,
    photo: (v.image ?? image(villagesPage, "heroImage"))?.src,
    accent: TONE_HEX[v.tone],
    mark: String(v.order),
  })
}
