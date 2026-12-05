import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"
import {
  entryFields,
  pageValueValidator,
  postFields,
  roleValidator,
  settingsFields,
  villageFields,
} from "./lib/validators"

export default defineSchema({
  /** Singleton: global site identity, SEO defaults and footer. */
  settings: defineTable({
    key: v.literal("site"),
    ...settingsFields,
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  /** Editable copy and imagery for each public page, keyed by page. */
  pages: defineTable({
    key: v.string(),
    content: v.record(v.string(), pageValueValidator),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  villages: defineTable({ ...villageFields, updatedAt: v.number() })
    .index("by_slug", ["slug"])
    .index("by_order", ["order"]),

  /** Ordered lists used across the site: timeline, culture, facts, etc. */
  entries: defineTable({ ...entryFields, updatedAt: v.number() }).index("by_collection_order", [
    "collection",
    "order",
  ]),

  posts: defineTable({ ...postFields, updatedAt: v.number() })
    .index("by_slug", ["slug"])
    .index("by_status_publishedAt", ["status", "publishedAt"]),

  /** Media library. Cloudinary uploads carry a publicId. */
  media: defineTable({
    src: v.string(),
    publicId: v.optional(v.string()),
    width: v.number(),
    height: v.number(),
    alt: v.string(),
    format: v.optional(v.string()),
    bytes: v.optional(v.number()),
    credit: v.optional(v.string()),
    license: v.optional(v.string()),
    sourceUrl: v.optional(v.string()),
    uploadedBy: v.optional(v.string()),
  })
    .index("by_src", ["src"])
    .index("by_publicId", ["publicId"]),

  /** Dashboard access list. Only these emails may create an account. */
  staff: defineTable({
    email: v.string(),
    name: v.optional(v.string()),
    role: roleValidator,
    invitedBy: v.optional(v.string()),
  }).index("by_email", ["email"]),

  activity: defineTable({
    actor: v.string(),
    action: v.string(),
    target: v.string(),
  }),
})
