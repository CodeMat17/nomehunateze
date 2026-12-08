import { v, type Infer } from "convex/values"

/** An image: a Cloudinary upload (publicId set) or a file bundled in /public. */
export const imageValidator = v.object({
  src: v.string(),
  publicId: v.optional(v.string()),
  width: v.number(),
  height: v.number(),
  alt: v.string(),
})
export type CmsImage = Infer<typeof imageValidator>

export const pageValueValidator = v.union(v.string(), imageValidator)
export type PageValue = Infer<typeof pageValueValidator>

export const roleValidator = v.union(v.literal("admin"), v.literal("editor"))
export type Role = Infer<typeof roleValidator>

export const postStatusValidator = v.union(v.literal("draft"), v.literal("published"))

export const COLLECTIONS = [
  "timeline",
  "culture",
  "landFeatures",
  "facts",
  "marketDays",
  "preservation",
  "borders",
  "faqs",
] as const
export type CollectionKey = (typeof COLLECTIONS)[number]

export const collectionValidator = v.union(
  v.literal("timeline"),
  v.literal("culture"),
  v.literal("landFeatures"),
  v.literal("facts"),
  v.literal("marketDays"),
  v.literal("preservation"),
  v.literal("borders"),
  v.literal("faqs")
)

export const TONES = ["camwood", "ochre", "forest", "indigo", "gold"] as const
export const toneValidator = v.union(
  v.literal("camwood"),
  v.literal("ochre"),
  v.literal("forest"),
  v.literal("indigo"),
  v.literal("gold")
)
export type Tone = Infer<typeof toneValidator>

export const socialsValidator = v.object({
  facebook: v.optional(v.string()),
  instagram: v.optional(v.string()),
  x: v.optional(v.string()),
  youtube: v.optional(v.string()),
  whatsapp: v.optional(v.string()),
})

export const settingsFields = {
  siteName: v.string(),
  tagline: v.string(),
  description: v.string(),
  keywords: v.array(v.string()),
  region: v.string(),
  motto: v.string(),
  mottoMeaning: v.string(),
  neighbours: v.array(v.string()),
  contactEmail: v.optional(v.string()),
  socials: socialsValidator,
  footerNote: v.string(),
  announcement: v.optional(v.string()),
  ogImage: v.optional(imageValidator),
}
export const settingsValidator = v.object(settingsFields)
export type SiteSettings = Infer<typeof settingsValidator>

export const villageFields = {
  slug: v.string(),
  order: v.number(),
  name: v.string(),
  shortName: v.string(),
  epithet: v.string(),
  square: v.string(),
  tone: toneValidator,
  summary: v.string(),
  story: v.optional(v.string()),
  subVillages: v.array(v.string()),
  image: v.optional(imageValidator),
}

export const entryFields = {
  collection: collectionValidator,
  order: v.number(),
  title: v.string(),
  subtitle: v.optional(v.string()),
  text: v.optional(v.string()),
  meta: v.optional(v.string()),
  image: v.optional(imageValidator),
}

export const postFields = {
  slug: v.string(),
  title: v.string(),
  excerpt: v.string(),
  tag: v.string(),
  author: v.string(),
  cover: v.optional(imageValidator),
  content: v.any(),
  status: postStatusValidator,
  featured: v.optional(v.boolean()),
  publishedAt: v.optional(v.number()),
  seoTitle: v.optional(v.string()),
  seoDescription: v.optional(v.string()),
}
