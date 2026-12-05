import { createClient, type GenericCtx } from "@convex-dev/better-auth"
import { convex } from "@convex-dev/better-auth/plugins"
import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { components, internal } from "./_generated/api"
import type { DataModel } from "./_generated/dataModel"
import { query } from "./_generated/server"
import authConfig from "./auth.config"
import { bootstrapAdmins, getViewer } from "./lib/authz"

export const authComponent = createClient<DataModel>(components.betterAuth)

/** Only staff (or a super-admin from ADMIN_EMAILS) may hold an account or sign in. */
async function isEmailAllowed(ctx: GenericCtx<DataModel>, email: string) {
  const normalized = email.trim().toLowerCase()
  if (bootstrapAdmins().includes(normalized)) return true
  if ("db" in ctx) {
    const row = await ctx.db
      .query("staff")
      .withIndex("by_email", (q) => q.eq("email", normalized))
      .unique()
    return row !== null
  }
  return await ctx.runQuery(internal.staff.isInvited, { email: normalized })
}

export const createAuth = (ctx: GenericCtx<DataModel>) =>
  betterAuth({
    baseURL: process.env.SITE_URL,
    database: authComponent.adapter(ctx),
    emailAndPassword: {
      enabled: true,
      // No public sign-up: accounts are created by admins (convex/accounts.ts).
      disableSignUp: true,
      requireEmailVerification: false,
      minPasswordLength: 10,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 14,
      updateAge: 60 * 60 * 24,
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            if (!(await isEmailAllowed(ctx, user.email))) {
              throw new APIError("FORBIDDEN", {
                message: "This email does not have dashboard access.",
              })
            }
            return { data: { ...user, email: user.email.trim().toLowerCase() } }
          },
        },
      },
      session: {
        create: {
          // Refuse sign-in for anyone whose staff access has been removed.
          before: async (session, endpoint) => {
            const user = await endpoint?.context.internalAdapter.findUserById(session.userId)
            if (!user || !(await isEmailAllowed(ctx, user.email))) {
              throw new APIError("FORBIDDEN", { message: "This account does not have dashboard access." })
            }
            return { data: session }
          },
        },
      },
    },
    plugins: [convex({ authConfig })],
  })

/** The signed-in dashboard user with their role, or null. */
export const viewer = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.safeGetAuthUser(ctx)
    if (!user) return null
    const staff = await getViewer(ctx)
    const superAdmin = staff?.superAdmin ?? false
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      image: user.image ?? null,
      role: staff?.role ?? null,
      superAdmin,
    }
  },
})
