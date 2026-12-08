/*
  Imports the original website content into an empty database.

    From the dashboard: Overview -> "Import starter content" (admins).
    From the CLI:       npx convex run seed:init
*/
import { internalMutation, mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server"
import { COLLECTIONS } from "./lib/validators"
import { SEED_ENTRIES, SEED_VILLAGES } from "./lib/content"
import { photos } from "./lib/photos"
import { seedPosts } from "./lib/seedPosts"
import { logActivity, requireRole } from "./lib/authz"

async function isEmpty(ctx: QueryCtx) {
  const [v, e, p, m] = await Promise.all([
    ctx.db.query("villages").first(),
    ctx.db.query("entries").first(),
    ctx.db.query("posts").first(),
    ctx.db.query("media").first(),
  ])
  return !v && !e && !p && !m
}

async function importAll(ctx: MutationCtx) {
  const now = Date.now()
  if (!(await ctx.db.query("media").first())) {
    for (const p of Object.values(photos)) {
      await ctx.db.insert("media", {
        src: p.src,
        width: p.width,
        height: p.height,
        alt: p.alt,
        credit: p.credit,
        license: p.license,
        sourceUrl: p.source,
      })
    }
  }
  if (!(await ctx.db.query("villages").first())) {
    for (const v of SEED_VILLAGES) await ctx.db.insert("villages", { ...v, updatedAt: now })
  }
  // Per collection, so a collection added later (e.g. FAQs) can be imported
  // into a database that already has content. Collections with items are kept.
  for (const collection of COLLECTIONS) {
    const existing = await ctx.db
      .query("entries")
      .withIndex("by_collection_order", (q) => q.eq("collection", collection))
      .first()
    if (!existing) {
      let order = 1
      for (const e of SEED_ENTRIES[collection]) {
        await ctx.db.insert("entries", { ...e, collection, order: order++, updatedAt: now })
      }
    }
  }
  if (!(await ctx.db.query("posts").first())) {
    for (const p of seedPosts) {
      await ctx.db.insert("posts", {
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        tag: p.tag,
        author: p.author,
        content: p.content,
        status: "published",
        publishedAt: Date.parse(p.published_at),
        updatedAt: Date.parse(p.updated_at),
      })
    }
  }
}

export const needsSeed = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx)
    return await isEmpty(ctx)
  },
})

export const run = mutation({
  args: {},
  handler: async (ctx) => {
    const viewer = await requireRole(ctx, "admin")
    await importAll(ctx)
    await logActivity(ctx, viewer, "imported", "starter content")
  },
})

/** CLI: npx convex run seed:init */
export const init = internalMutation({
  args: {},
  handler: async (ctx) => {
    await importAll(ctx)
    return "Starter content imported."
  },
})
