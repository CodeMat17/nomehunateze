import type { MetadataRoute } from "next"
import { getSitemapData } from "@/lib/cms"
import { SITE_URL } from "@/lib/site"

export const revalidate = false // refreshed only by dashboard saves (see lib/cms.ts)

const PAGES: { path: string; key: string; priority: number }[] = [
  { path: "", key: "home", priority: 1 },
  { path: "/villages", key: "villages", priority: 0.95 },
  { path: "/our-story", key: "our-story", priority: 0.85 },
  { path: "/our-land", key: "our-land", priority: 0.8 },
  { path: "/our-culture", key: "our-culture", priority: 0.8 },
  { path: "/blog", key: "blog", priority: 0.8 },
  { path: "/faq", key: "faq", priority: 0.8 },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getSitemapData()
  const latestPost = Math.max(0, ...data.posts.map((p) => p.updatedAt))
  return [
    ...PAGES.map((p) => {
      const updated = data.pages.find((x) => x.key === p.key)?.updatedAt
      const last =
        p.key === "blog"
          ? Math.max(updated ?? 0, latestPost)
          : p.key === "faq"
            ? Math.max(updated ?? 0, data.faqsUpdatedAt ?? 0) || undefined
            : updated
      return {
        url: `${SITE_URL}${p.path}`,
        ...(last ? { lastModified: new Date(last) } : {}),
        changeFrequency: "monthly" as const,
        priority: p.priority,
      }
    }),
    ...data.villages.map((v) => ({
      url: `${SITE_URL}/villages/${v.slug}`,
      lastModified: new Date(v.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    ...data.posts.map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastModified: new Date(p.updatedAt),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ]
}
