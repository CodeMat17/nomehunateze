import { query } from "./_generated/server"
import { requireRole } from "./lib/authz"

export const overview = query({
  args: {},
  handler: async (ctx) => {
    const viewer = await requireRole(ctx)
    const [posts, villages, media, entries, activity] = await Promise.all([
      ctx.db.query("posts").collect(),
      ctx.db.query("villages").collect(),
      ctx.db.query("media").collect(),
      ctx.db.query("entries").collect(),
      ctx.db.query("activity").order("desc").take(12),
    ])
    const missingAlt = media.filter((m) => !m.alt.trim()).length
    const cloudinary = media.filter((m) => m.publicId).length
    return {
      viewer,
      counts: {
        published: posts.filter((p) => p.status === "published").length,
        drafts: posts.filter((p) => p.status === "draft").length,
        villages: villages.length,
        subVillages: villages.reduce((n, v) => n + v.subVillages.length, 0),
        media: media.length,
        cloudinary,
        missingAlt,
        entries: entries.length,
      },
      recentPosts: posts
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .slice(0, 5)
        .map((p) => ({ _id: p._id, title: p.title, status: p.status, updatedAt: p.updatedAt, slug: p.slug })),
      activity,
      cloudinaryConfigured: Boolean(
        process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
      ),
    }
  },
})
