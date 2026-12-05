import { ConvexError, v } from "convex/values"
import { internalMutation, internalQuery, mutation, query } from "./_generated/server"
import { bootstrapAdmins, canManage, isSuperAdmin, logActivity, requireRole } from "./lib/authz"
import { roleValidator } from "./lib/validators"

import { normalizeEmail } from "./lib/email"

export const isInvited = internalQuery({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    const row = await ctx.db
      .query("staff")
      .withIndex("by_email", (q) => q.eq("email", normalizeEmail(email)))
      .unique()
    return row !== null
  },
})

export const list = query({
  args: {},
  handler: async (ctx) => {
    const viewer = await requireRole(ctx, "admin")
    const rows = await ctx.db.query("staff").collect()
    const supers = bootstrapAdmins()
    return [
      ...supers.map((email) => {
        const row = rows.find((r) => r.email === email)
        return { _id: row?._id ?? null, email, name: row?.name, role: "admin" as const, superAdmin: true, canManage: false }
      }),
      ...rows
        .filter((r) => !supers.includes(r.email))
        .map((r) => ({
          _id: r._id,
          email: r.email,
          name: r.name,
          role: r.role,
          superAdmin: false,
          canManage: r.email !== viewer.email && canManage(viewer, r),
        })),
    ]
  },
})

export const setRole = mutation({
  args: { id: v.id("staff"), role: roleValidator },
  handler: async (ctx, { id, role }) => {
    const viewer = await requireRole(ctx, "admin")
    const row = await ctx.db.get(id)
    if (!row) throw new ConvexError({ code: "NOT_FOUND", message: "Member not found." })
    if (row.email === viewer.email) throw new ConvexError({ code: "INVALID", message: "You cannot change your own role." })
    if (!canManage(viewer, row) || !canManage(viewer, { email: row.email, role })) {
      throw new ConvexError({ code: "FORBIDDEN", message: "Only the super-admin can manage administrators." })
    }
    await ctx.db.patch(id, { role })
    await logActivity(ctx, viewer, `set role ${role} for`, row.email)
  },
})

/* ---------- Used by convex/accounts.ts (actions) ---------- */

/** Checks the caller may manage `target`, returning the caller. */
export const authorize = internalQuery({
  args: { email: v.string(), role: v.optional(roleValidator) },
  handler: async (ctx, { email, role }) => {
    const viewer = await requireRole(ctx, "admin")
    const target = normalizeEmail(email)
    if (target === viewer.email) throw new ConvexError({ code: "INVALID", message: "Use “Change password” to manage your own account." })
    const row = await ctx.db
      .query("staff")
      .withIndex("by_email", (q) => q.eq("email", target))
      .unique()
    const targetRole = role ?? row?.role ?? "editor"
    if (isSuperAdmin(target) || !canManage(viewer, { email: target, role: targetRole })) {
      throw new ConvexError({ code: "FORBIDDEN", message: "Only the super-admin can manage administrators." })
    }
    return { viewer: { name: viewer.name, email: viewer.email }, exists: row !== null }
  },
})

export const insert = internalMutation({
  args: { email: v.string(), name: v.optional(v.string()), role: roleValidator, actor: v.object({ name: v.string(), email: v.string() }) },
  handler: async (ctx, { email, name, role, actor }) => {
    const existing = await ctx.db
      .query("staff")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique()
    if (existing) throw new ConvexError({ code: "EXISTS", message: "That email already has an account." })
    await ctx.db.insert("staff", { email, name, role, invitedBy: actor.email })
    await logActivity(ctx, actor, "created an account for", email)
  },
})

export const deleteByEmail = internalMutation({
  args: { email: v.string(), actor: v.optional(v.object({ name: v.string(), email: v.string() })) },
  handler: async (ctx, { email, actor }) => {
    const row = await ctx.db
      .query("staff")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique()
    if (row) await ctx.db.delete(row._id)
    if (actor) await logActivity(ctx, actor, "removed access for", email)
  },
})

export const logAction = internalMutation({
  args: { actor: v.object({ name: v.string(), email: v.string() }), action: v.string(), target: v.string() },
  handler: async (ctx, { actor, action, target }) => {
    await logActivity(ctx, actor, action, target)
  },
})
