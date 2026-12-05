import { ConvexError, v } from "convex/values"
import { mutation, query } from "./_generated/server"
import { COLLECTION_DEFS } from "./lib/content"
import { logActivity, requireRole } from "./lib/authz"
import { collectionValidator, imageValidator } from "./lib/validators"

export const list = query({
  args: { collection: collectionValidator },
  handler: async (ctx, { collection }) => {
    await requireRole(ctx)
    return await ctx.db
      .query("entries")
      .withIndex("by_collection_order", (q) => q.eq("collection", collection))
      .collect()
  },
})

export const counts = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx)
    const rows = await ctx.db.query("entries").collect()
    const out: Record<string, number> = {}
    for (const r of rows) out[r.collection] = (out[r.collection] ?? 0) + 1
    return out
  },
})

export const save = mutation({
  args: {
    id: v.optional(v.id("entries")),
    collection: collectionValidator,
    title: v.string(),
    subtitle: v.optional(v.string()),
    text: v.optional(v.string()),
    meta: v.optional(v.string()),
    image: v.optional(imageValidator),
  },
  handler: async (ctx, { id, ...fields }) => {
    const viewer = await requireRole(ctx)
    if (!fields.title.trim()) throw new ConvexError({ code: "INVALID", message: "A title is required." })
    const label = COLLECTION_DEFS[fields.collection].label
    if (id) {
      const row = await ctx.db.get(id)
      if (!row) throw new ConvexError({ code: "NOT_FOUND", message: "Item not found." })
      await ctx.db.replace(id, { ...fields, order: row.order, updatedAt: Date.now() })
      await logActivity(ctx, viewer, `edited ${label}`, fields.title)
      return id
    }
    const last = await ctx.db
      .query("entries")
      .withIndex("by_collection_order", (q) => q.eq("collection", fields.collection))
      .order("desc")
      .first()
    const newId = await ctx.db.insert("entries", { ...fields, order: (last?.order ?? 0) + 1, updatedAt: Date.now() })
    await logActivity(ctx, viewer, `added to ${label}`, fields.title)
    return newId
  },
})

export const move = mutation({
  args: { id: v.id("entries"), direction: v.union(v.literal("up"), v.literal("down")) },
  handler: async (ctx, { id, direction }) => {
    await requireRole(ctx)
    const row = await ctx.db.get(id)
    if (!row) return
    const siblings = await ctx.db
      .query("entries")
      .withIndex("by_collection_order", (q) => q.eq("collection", row.collection))
      .collect()
    const i = siblings.findIndex((s) => s._id === id)
    const j = direction === "up" ? i - 1 : i + 1
    if (j < 0 || j >= siblings.length) return
    // Renumber the whole list so orders stay dense and unique.
    const reordered = [...siblings]
    ;[reordered[i], reordered[j]] = [reordered[j], reordered[i]]
    await Promise.all(reordered.map((s, n) => (s.order === n + 1 ? null : ctx.db.patch(s._id, { order: n + 1 }))))
  },
})

export const remove = mutation({
  args: { id: v.id("entries") },
  handler: async (ctx, { id }) => {
    const viewer = await requireRole(ctx)
    const row = await ctx.db.get(id)
    if (!row) return
    await ctx.db.delete(id)
    await logActivity(ctx, viewer, `removed from ${COLLECTION_DEFS[row.collection].label}`, row.title)
  },
})
