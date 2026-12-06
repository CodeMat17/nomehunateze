import { ConvexError, v } from "convex/values"
import { internal } from "./_generated/api"
import { action, internalMutation, internalQuery, mutation, query } from "./_generated/server"
import { logActivity, requireRole } from "./lib/authz"

const FOLDER = "nomeh"

/** A Cloudinary public ID inside the site's upload folder, e.g. "nomeh/abc123". */
const isSiteAsset = (publicId: string) => publicId.startsWith(`${FOLDER}/`) && /^[\w\-/]+$/.test(publicId)

function cloudinaryEnv() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET
  if (!cloudName || !apiKey || !apiSecret) return null
  return { cloudName, apiKey, apiSecret }
}

/** Cloudinary signature: SHA-1 of the sorted params joined with & plus the secret. */
async function sign(params: Record<string, string | number>, secret: string) {
  const payload =
    Object.keys(params)
      .sort()
      .map((k) => `${k}=${params[k]}`)
      .join("&") + secret
  const digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(payload))
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("")
}

export const assertEditor = internalQuery({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx)
    return true
  },
})

export const status = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx)
    const env = cloudinaryEnv()
    return { configured: env !== null, cloudName: env?.cloudName ?? null }
  },
})

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx)
    return await ctx.db.query("media").order("desc").collect()
  },
})

/** Short-lived signature that lets the browser upload straight to Cloudinary. */
export const signUpload = action({
  args: {},
  handler: async (ctx) => {
    await ctx.runQuery(internal.media.assertEditor, {})
    const env = cloudinaryEnv()
    if (!env) {
      throw new ConvexError({
        code: "NOT_CONFIGURED",
        message: "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in Convex.",
      })
    }
    const timestamp = Math.floor(Date.now() / 1000)
    const params = { folder: FOLDER, timestamp }
    return {
      cloudName: env.cloudName,
      apiKey: env.apiKey,
      folder: FOLDER,
      timestamp,
      signature: await sign(params, env.apiSecret),
    }
  },
})

export const create = mutation({
  args: {
    publicId: v.string(),
    src: v.string(),
    width: v.number(),
    height: v.number(),
    alt: v.string(),
    format: v.optional(v.string()),
    bytes: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const viewer = await requireRole(ctx)
    const env = cloudinaryEnv()
    if (!env || !args.src.startsWith(`https://res.cloudinary.com/${env.cloudName}/`)) {
      throw new ConvexError({ code: "INVALID", message: "Only images uploaded to this site’s Cloudinary account can be added." })
    }
    // Uploads are signed for the site folder; anything else could point at
    // (and later delete) an unrelated asset in the Cloudinary account.
    if (!isSiteAsset(args.publicId) || !args.src.includes(`/${args.publicId}`)) {
      throw new ConvexError({ code: "INVALID", message: "Only images uploaded from this dashboard can be added." })
    }
    const id = await ctx.db.insert("media", { ...args, uploadedBy: viewer.email })
    await logActivity(ctx, viewer, "uploaded", args.alt || args.publicId)
    return await ctx.db.get(id)
  },
})

export const update = mutation({
  args: {
    id: v.id("media"),
    alt: v.string(),
    credit: v.optional(v.string()),
    license: v.optional(v.string()),
    sourceUrl: v.optional(v.string()),
  },
  handler: async (ctx, { id, ...fields }) => {
    const viewer = await requireRole(ctx)
    const row = await ctx.db.get(id)
    if (!row) throw new ConvexError({ code: "NOT_FOUND", message: "Image not found." })
    await ctx.db.patch(id, {
      alt: fields.alt.trim(),
      credit: fields.credit?.trim() || undefined,
      license: fields.license?.trim() || undefined,
      sourceUrl: fields.sourceUrl?.trim() || undefined,
    })
    await logActivity(ctx, viewer, "edited image details for", fields.alt || row.src)
  },
})

export const getForDelete = internalQuery({
  args: { id: v.id("media") },
  handler: async (ctx, { id }) => {
    await requireRole(ctx)
    return await ctx.db.get(id)
  },
})

export const deleteRow = internalMutation({
  args: { id: v.id("media") },
  handler: async (ctx, { id }) => {
    const viewer = await requireRole(ctx)
    const row = await ctx.db.get(id)
    if (!row) return
    await ctx.db.delete(id)
    await logActivity(ctx, viewer, "deleted image", row.alt || row.src)
  },
})

/** Removes the image from the library and, for uploads, from Cloudinary. */
export const remove = action({
  args: { id: v.id("media") },
  handler: async (ctx, { id }) => {
    const row = await ctx.runQuery(internal.media.getForDelete, { id })
    if (!row) return
    const env = cloudinaryEnv()
    if (row.publicId && env && isSiteAsset(row.publicId)) {
      const timestamp = Math.floor(Date.now() / 1000)
      const params = { invalidate: "true", public_id: row.publicId, timestamp }
      const body = new URLSearchParams({
        ...Object.fromEntries(Object.entries(params).map(([k, val]) => [k, String(val)])),
        api_key: env.apiKey,
        signature: await sign(params, env.apiSecret),
      })
      const res = await fetch(`https://api.cloudinary.com/v1_1/${env.cloudName}/image/destroy`, { method: "POST", body })
      if (!res.ok) throw new ConvexError({ code: "CLOUDINARY", message: `Cloudinary refused to delete the image (${res.status}).` })
    }
    await ctx.runMutation(internal.media.deleteRow, { id })
  },
})
