import { ConvexError, v } from "convex/values"
import { mutation, query } from "./_generated/server"
import { logActivity, requireRole } from "./lib/authz"
import { slugify } from "./lib/slug"
import { villageFields } from "./lib/validators"

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx)
    return await ctx.db.query("villages").withIndex("by_order").collect()
  },
})

export const get = query({
  args: { id: v.string() },
  handler: async (ctx, args) => {
    await requireRole(ctx)
    const id = ctx.db.normalizeId("villages", args.id)
    return id ? await ctx.db.get(id) : null
  },
})

export const save = mutation({
  args: { id: v.optional(v.id("villages")), ...villageFields },
  handler: async (ctx, { id, ...fields }) => {
    const viewer = await requireRole(ctx)
    const slug = slugify(fields.slug || fields.name)
    if (!slug) throw new ConvexError({ code: "INVALID", message: "A village needs a name." })
    const clash = await ctx.db
      .query("villages")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique()
    if (clash && clash._id !== id) throw new ConvexError({ code: "EXISTS", message: `The URL “${slug}” is already used.` })
    const doc = {
      ...fields,
      slug,
      subVillages: fields.subVillages.map((s) => s.trim()).filter(Boolean),
      updatedAt: Date.now(),
    }
    if (id) {
      await ctx.db.replace(id, doc)
      await logActivity(ctx, viewer, "edited village", fields.name)
      return id
    }
    const newId = await ctx.db.insert("villages", doc)
    await logActivity(ctx, viewer, "added village", fields.name)
    return newId
  },
})

export const remove = mutation({
  args: { id: v.id("villages") },
  handler: async (ctx, { id }) => {
    const viewer = await requireRole(ctx, "admin")
    const row = await ctx.db.get(id)
    if (!row) return
    await ctx.db.delete(id)
    await logActivity(ctx, viewer, "deleted village", row.name)
  },
})
