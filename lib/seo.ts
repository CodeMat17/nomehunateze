import "server-only"
import type { Metadata } from "next"
import { getSite } from "@/lib/cms"

/*
  Per-page metadata. Next.js merges metadata shallowly: a page that sets
  `title` but not `openGraph` inherits the root layout's whole openGraph block,
  so every shared link would carry the homepage's title, description and URL.
  This helper sets them per page.

  A page that sets its own openGraph also loses the root app/opengraph-image.jpg,
  so it is attached here explicitly. Villages and journal posts have their own
  generated opengraph-image (pass ownImage), which Next.js adds itself.
*/

/** Search terms for each section, added to the site-wide keywords from Settings. */
export const PAGE_KEYWORDS: Record<string, string[]> = {
  home: ["Nomeh community", "Nomeh Nkanu", "Igbo heritage", "Nkanu East communities"],
  "our-story": ["Nomeh history", "Nomeh origin", "history of Nomeh Unateze", "Nkanu history", "Igbo history"],
  villages: ["Nomeh villages", "Nomeh sub-villages", "Uhuafor", "Amigbo", "Ime-ama", "Amukabi", "four villages of Nomeh"],
  "our-land": ["Nomeh land", "Nomeh boundaries", "Nvuna River", "Nenwe", "Oduma", "Ogbaku", "Mburubu", "Ugbawka", "Nkanu East map"],
  "our-culture": ["Nomeh culture", "Nkanu culture", "Igbo culture", "Igbo traditions", "Igbo market days", "Igbo festivals"],
  blog: ["Nomeh news", "Nomeh stories", "Nomeh Unateze journal", "Nkanu East news"],
  faq: ["Nomeh FAQ", "where is Nomeh", "Nomeh villages list", "Nomeh origin", "Nomeh Unateze questions", "Nkanu East facts"],
}

const MAX_KEYWORDS = 24

/**
 * app/opengraph-image.jpg: a 1200×630 JPEG of about 80 KB. The ?v= content
 * hash (set in next.config.ts) changes whenever the file does, so crawlers
 * and caches fetch the new image instead of a cached copy.
 */
const DEFAULT_OG_IMAGE = {
  url: `/opengraph-image.jpg?v=${process.env.OG_IMAGE_VERSION}`,
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "Nomeh Unateze — one people, four ancestral villages: Uhuafor, Amigbo, Ime-ama and Amukabi",
}

function mergeKeywords(...lists: (string[] | undefined)[]) {
  const seen = new Set<string>()
  const out: string[] = []
  for (const list of lists)
    for (const raw of list ?? []) {
      const k = raw.trim()
      if (k && !seen.has(k.toLowerCase())) {
        seen.add(k.toLowerCase())
        out.push(k)
      }
    }
  return out.slice(0, MAX_KEYWORDS)
}

type PageSeo = {
  title: string
  description: string
  /** Path from the site root, e.g. "/our-story". */
  path: string
  keywords?: string[]
  /** Use the title as-is, without the "· Site name" suffix (home page). */
  absoluteTitle?: boolean
  /** The route has its own opengraph-image file; do not attach the default one. */
  ownImage?: boolean
  /** Extra Open Graph fields, e.g. article dates. */
  openGraph?: Metadata["openGraph"]
}

export async function pageMetadata({ title, description, path, keywords, absoluteTitle, ownImage, openGraph }: PageSeo): Promise<Metadata> {
  const { settings } = await getSite()
  const fullTitle = absoluteTitle ? title : `${title} · ${settings.siteName}`
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: mergeKeywords(keywords, settings.keywords),
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_NG",
      siteName: settings.siteName,
      title: fullTitle,
      description,
      url: path,
      ...(ownImage ? {} : { images: [DEFAULT_OG_IMAGE] }),
      ...openGraph,
    } as Metadata["openGraph"],
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      ...(ownImage ? {} : { images: [DEFAULT_OG_IMAGE] }),
    },
  }
}
