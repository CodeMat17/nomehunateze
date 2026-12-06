import { ConvexError, v } from "convex/values"
import { mutation, query } from "./_generated/server"
import { logActivity, requireRole } from "./lib/authz"
import { uniqueSlug } from "./lib/slug"
import { postFields } from "./lib/validators"

/** Rich-text JSON size cap; well under Convex's 1 MiB document limit. */
const MAX_CONTENT_CHARS = 600_000

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx)
    const rows = await ctx.db.query("posts").collect()
    return rows
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      .map(({ content: _content, ...rest }) => rest)
      .sort((a, b) => (b.publishedAt ?? b.updatedAt) - (a.publishedAt ?? a.updatedAt))
  },
})

export const get = query({
  args: { id: v.string() },
  handler: async (ctx, args) => {
    await requireRole(ctx)
    const id = ctx.db.normalizeId("posts", args.id)
    return id ? await ctx.db.get(id) : null
  },
})

export const save = mutation({
  args: { id: v.optional(v.id("posts")), ...postFields },
  handler: async (ctx, { id, ...fields }) => {
    const viewer = await requireRole(ctx)
    const title = fields.title.trim()
    if (!title) throw new ConvexError({ code: "INVALID", message: "Give the post a title." })
    const content = fields.content as { type?: unknown } | null
    if (!content || typeof content !== "object" || content.type !== "doc") {
      throw new ConvexError({ code: "INVALID", message: "The post body is not valid." })
    }
    if (JSON.stringify(content).length > MAX_CONTENT_CHARS) {
      throw new ConvexError({ code: "INVALID", message: "This post is too long to save. Split it into two posts." })
    }
    // The URL is always derived from the title and made unique with a numeric suffix.
    const others = (await ctx.db.query("posts").collect()).filter((p) => p._id !== id)
    const slug = uniqueSlug(title, others.map((p) => p.slug))

    const existing = id ? await ctx.db.get(id) : null
    if (id && !existing) throw new ConvexError({ code: "NOT_FOUND", message: "Post not found." })
    const publishedAt =
      fields.status === "published" ? (fields.publishedAt ?? existing?.publishedAt ?? Date.now()) : fields.publishedAt

    const doc = { ...fields, title, slug, publishedAt, updatedAt: Date.now() }
    if (id) {
      await ctx.db.replace(id, doc)
      const verb = existing?.status !== fields.status && fields.status === "published" ? "published" : "edited post"
      await logActivity(ctx, viewer, verb, title)
      return id
    }
    const newId = await ctx.db.insert("posts", doc)
    await logActivity(ctx, viewer, fields.status === "published" ? "published" : "drafted", title)
    return newId
  },
})

export const remove = mutation({
  args: { id: v.id("posts") },
  handler: async (ctx, { id }) => {
    const viewer = await requireRole(ctx)
    const row = await ctx.db.get(id)
    if (!row) return
    await ctx.db.delete(id)
    await logActivity(ctx, viewer, "deleted post", row.title)
  },
})
