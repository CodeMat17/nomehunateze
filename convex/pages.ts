import { ConvexError, v } from "convex/values"
import { mutation, query, type QueryCtx } from "./_generated/server"
import { PAGE_DEFS, PAGE_KEYS, pageDefaults, type PageKey } from "./lib/content"
import { logActivity, requireRole } from "./lib/authz"
import { pageValueValidator, type PageValue } from "./lib/validators"

function assertKey(key: string): PageKey {
  if (!(PAGE_KEYS as readonly string[]).includes(key)) {
    throw new ConvexError({ code: "NOT_FOUND", message: `Unknown page “${key}”.` })
  }
  return key as PageKey
}

/** Stored content merged over the defaults for the page. */
export async function loadPage(ctx: QueryCtx, key: PageKey): Promise<Record<string, PageValue>> {
  const row = await ctx.db
    .query("pages")
    .withIndex("by_key", (q) => q.eq("key", key))
    .unique()
  return { ...pageDefaults(key), ...(row?.content ?? {}) }
}

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx)
    const rows = await ctx.db.query("pages").collect()
    return PAGE_KEYS.map((key) => ({
      key,
      label: PAGE_DEFS[key].label,
      path: PAGE_DEFS[key].path,
      description: PAGE_DEFS[key].description,
      updatedAt: rows.find((r) => r.key === key)?.updatedAt ?? null,
    }))
  },
})

export const get = query({
  args: { key: v.string() },
  handler: async (ctx, args) => {
    await requireRole(ctx)
    return await loadPage(ctx, assertKey(args.key))
  },
})

export const save = mutation({
  args: { key: v.string(), content: v.record(v.string(), pageValueValidator) },
  handler: async (ctx, args) => {
    const viewer = await requireRole(ctx)
    const key = assertKey(args.key)
    const allowed = new Set(PAGE_DEFS[key].groups.flatMap((g) => g.fields.map((f) => f.key)))
    const content = Object.fromEntries(Object.entries(args.content).filter(([k]) => allowed.has(k)))
    const row = await ctx.db
      .query("pages")
      .withIndex("by_key", (q) => q.eq("key", key))
      .unique()
    if (row) await ctx.db.patch(row._id, { content, updatedAt: Date.now() })
    else await ctx.db.insert("pages", { key, content, updatedAt: Date.now() })
    await logActivity(ctx, viewer, "edited page", PAGE_DEFS[key].label)
  },
})

export const reset = mutation({
  args: { key: v.string() },
  handler: async (ctx, args) => {
    const viewer = await requireRole(ctx, "admin")
    const key = assertKey(args.key)
    const row = await ctx.db
      .query("pages")
      .withIndex("by_key", (q) => q.eq("key", key))
      .unique()
    if (row) await ctx.db.delete(row._id)
    await logActivity(ctx, viewer, "reset page", PAGE_DEFS[key].label)
  },
})
