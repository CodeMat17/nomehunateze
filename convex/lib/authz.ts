import { ConvexError } from "convex/values"
import type { MutationCtx, QueryCtx } from "../_generated/server"
import { authComponent } from "../auth"
import type { Role } from "./validators"

/**
 * Super-admins: the emails in the ADMIN_EMAILS Convex env var. They always
 * have full access and cannot be demoted, reset or removed from the dashboard.
 */
export function bootstrapAdmins(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
}

export const isSuperAdmin = (email: string) => bootstrapAdmins().includes(email.trim().toLowerCase())

export type Viewer = { userId: string; email: string; name: string; role: Role; superAdmin: boolean }

export async function getViewer(ctx: QueryCtx | MutationCtx): Promise<Viewer | null> {
  const user = await authComponent.safeGetAuthUser(ctx)
  if (!user) return null
  const email = user.email.toLowerCase()
  const staff = await ctx.db
    .query("staff")
    .withIndex("by_email", (q) => q.eq("email", email))
    .unique()
  const role: Role | null = bootstrapAdmins().includes(email) ? "admin" : (staff?.role ?? null)
  if (!role) return null
  return { userId: user._id, email, name: user.name, role, superAdmin: isSuperAdmin(email) }
}

const rank: Record<Role, number> = { editor: 1, admin: 2 }

/** Throws unless the caller is signed in with at least `min` role. */
export async function requireRole(ctx: QueryCtx | MutationCtx, min: Role = "editor"): Promise<Viewer> {
  const viewer = await getViewer(ctx)
  if (!viewer) throw new ConvexError({ code: "UNAUTHORIZED", message: "Sign in with a staff account to continue." })
  if (rank[viewer.role] < rank[min]) {
    throw new ConvexError({ code: "FORBIDDEN", message: "Only administrators can do that." })
  }
  return viewer
}

/**
 * Who may manage whom: super-admins manage everyone except other
 * super-admins; admins manage editors only.
 */
export function canManage(viewer: { role: Role; superAdmin: boolean }, target: { email: string; role: Role }) {
  if (isSuperAdmin(target.email)) return false
  if (viewer.superAdmin) return true
  return viewer.role === "admin" && target.role === "editor"
}

export async function logActivity(ctx: MutationCtx, viewer: Pick<Viewer, "name" | "email">, action: string, target: string) {
  await ctx.db.insert("activity", { actor: viewer.name || viewer.email, action, target })
}
