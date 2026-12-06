import "server-only"
import { unstable_cache } from "next/cache"
import { fetchQuery } from "convex/nextjs"
import { api } from "@/convex/_generated/api"
import type { PageKey } from "@/convex/lib/content"
import type { CmsImage, CollectionKey, PageValue } from "@/convex/lib/validators"

/*
  Server-side, cached access to published CMS content. Every read is tagged
  "cms"; saving in the dashboard expires the tag, so pages are rebuilt with the
  new content on their next visit. There is no time-based refresh: Convex is
  only queried again after a dashboard save, never on a timer.
*/
export const CMS_TAG = "cms"
const opts = { tags: [CMS_TAG], revalidate: false as const }

export const getSite = unstable_cache(() => fetchQuery(api.public.site, {}), ["site"], opts)

export const getPage = unstable_cache((key: PageKey) => fetchQuery(api.public.page, { key }), ["page"], opts)

export const getCollection = unstable_cache(
  (name: CollectionKey) => fetchQuery(api.public.collection, { name }),
  ["collection"],
  opts
)

export const getVillages = unstable_cache(() => fetchQuery(api.public.villages, {}), ["villages"], opts)

export const getVillage = unstable_cache((slug: string) => fetchQuery(api.public.village, { slug }), ["village"], opts)

export const getPosts = unstable_cache(
  (limit?: number) => fetchQuery(api.public.posts, limit ? { limit } : {}),
  ["posts"],
  opts
)

export const getPost = unstable_cache((slug: string) => fetchQuery(api.public.post, { slug }), ["post"], opts)

export const getCredits = unstable_cache(() => fetchQuery(api.public.credits, {}), ["credits"], opts)

export const getSitemapData = unstable_cache(() => fetchQuery(api.public.sitemap, {}), ["sitemap"], opts)

/* ---------- Page content helpers ---------- */

export type PageContent = Record<string, PageValue>

export function text(content: PageContent, key: string, vars: Record<string, string | number> = {}): string {
  const value = content[key]
  const s = typeof value === "string" ? value : ""
  return s.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m))
}

export function image(content: PageContent, key: string): CmsImage | undefined {
  const value = content[key]
  return value && typeof value === "object" ? value : undefined
}

/** Plain text with *accent* markers removed, for metadata. */
export function plain(s: string) {
  return s.replace(/\*/g, "")
}
