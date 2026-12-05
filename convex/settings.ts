import { mutation, query, type QueryCtx } from "./_generated/server"
import { DEFAULT_SETTINGS } from "./lib/content"
import { logActivity, requireRole } from "./lib/authz"
import { settingsValidator, type SiteSettings } from "./lib/validators"

export async function loadSettings(ctx: QueryCtx): Promise<SiteSettings> {
  const row = await ctx.db
    .query("settings")
    .withIndex("by_key", (q) => q.eq("key", "site"))
    .unique()
  if (!row) return DEFAULT_SETTINGS
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _id, _creationTime, key, updatedAt, ...settings } = row
  return { ...DEFAULT_SETTINGS, ...settings }
}

export const get = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx)
    return await loadSettings(ctx)
  },
})

export const save = mutation({
  args: { settings: settingsValidator },
  handler: async (ctx, { settings }) => {
    const viewer = await requireRole(ctx, "admin")
    const row = await ctx.db
      .query("settings")
      .withIndex("by_key", (q) => q.eq("key", "site"))
      .unique()
    const doc = { ...settings, key: "site" as const, updatedAt: Date.now() }
    if (row) await ctx.db.replace(row._id, doc)
    else await ctx.db.insert("settings", doc)
    await logActivity(ctx, viewer, "updated", "site settings")
  },
})
