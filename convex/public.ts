/*
  Read-only queries for the public website. No authentication: they only ever
  return published content. The Next.js site calls these on the server and
  caches the results, so visitors never load the Convex client.
*/
import { v } from "convex/values"
import { query, type QueryCtx } from "./_generated/server"
import { PAGE_KEYS, type PageKey } from "./lib/content"
import { collectionValidator, type CollectionKey } from "./lib/validators"
import { loadPage } from "./pages"
import { loadSettings } from "./settings"

async function villagesOrdered(ctx: QueryCtx) {
  return await ctx.db.query("villages").withIndex("by_order").collect()
}

async function entries(ctx: QueryCtx, collection: CollectionKey) {
  return await ctx.db
    .query("entries")
    .withIndex("by_collection_order", (q) => q.eq("collection", collection))
    .collect()
}

async function publishedPosts(ctx: QueryCtx, limit?: number) {
  const q = ctx.db
    .query("posts")
    .withIndex("by_status_publishedAt", (q) => q.eq("status", "published"))
    .order("desc")
  const rows = limit ? await q.take(limit) : await q.collect()
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  return rows.map(({ content: _content, ...rest }) => rest)
}

export const site = query({
  args: {},
  handler: async (ctx) => {
    const [settings, villages] = await Promise.all([loadSettings(ctx), villagesOrdered(ctx)])
    return {
      settings,
      villages: villages.map((v) => ({ slug: v.slug, order: v.order, name: v.name, shortName: v.shortName, tone: v.tone })),
      totalSubVillages: villages.reduce((n, v) => n + v.subVillages.length, 0),
    }
  },
})

export const page = query({
  args: { key: v.string() },
  handler: async (ctx, { key }) => {
    const k = (PAGE_KEYS as readonly string[]).includes(key) ? (key as PageKey) : "home"
    return await loadPage(ctx, k)
  },
})

export const collection = query({
  args: { name: collectionValidator },
  handler: async (ctx, { name }) => entries(ctx, name),
})

export const villages = query({
  args: {},
  handler: async (ctx) => villagesOrdered(ctx),
})

export const village = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const all = await villagesOrdered(ctx)
    const index = all.findIndex((x) => x.slug === slug)
    if (index < 0) return null
    const n = all.length
    return {
      village: all[index],
      prev: n > 1 ? all[(index - 1 + n) % n] : null,
      next: n > 1 ? all[(index + 1) % n] : null,
      count: n,
    }
  },
})

export const posts = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => publishedPosts(ctx, limit),
})

export const post = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const row = await ctx.db
      .query("posts")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique()
    if (!row || row.status !== "published") return null
    const others = (await publishedPosts(ctx, 4)).filter((p) => p._id !== row._id).slice(0, 3)
    return { post: row, related: others }
  },
})

export const credits = query({
  args: {},
  handler: async (ctx) => {
    const media = await ctx.db.query("media").collect()
    return media
      .filter((m) => m.credit || m.license)
      .map((m) => ({
        _id: m._id,
        src: m.src,
        width: m.width,
        height: m.height,
        alt: m.alt,
        credit: m.credit,
        license: m.license,
        sourceUrl: m.sourceUrl,
      }))
  },
})

export const sitemap = query({
  args: {},
  handler: async (ctx) => {
    const [villages, posts, pages] = await Promise.all([
      villagesOrdered(ctx),
      publishedPosts(ctx),
      ctx.db.query("pages").collect(),
    ])
    return {
      villages: villages.map((v) => ({ slug: v.slug, updatedAt: v.updatedAt })),
      posts: posts.map((p) => ({ slug: p.slug, updatedAt: p.updatedAt })),
      pages: pages.map((p) => ({ key: p.key, updatedAt: p.updatedAt })),
    }
  },
})
