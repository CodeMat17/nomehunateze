import { createClient, type GenericCtx } from "@convex-dev/better-auth"
import { convex } from "@convex-dev/better-auth/plugins"
import { betterAuth } from "better-auth"
import { APIError, createAuthMiddleware } from "better-auth/api"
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

/*
  Brute-force protection, per account. The per-IP limiter below can be dodged
  by calling the Convex site URL directly with a forged IP header, so sign-in
  attempts are also counted per email address: after LOGIN_MAX attempts the
  account is locked for LOGIN_WINDOW_MS (no matter where the requests come
  from). A successful sign-in clears the counter.
*/
const SIGN_IN_PATH = "/sign-in/email"
const LOGIN_MAX = 8
const LOGIN_WINDOW_MS = 15 * 60 * 1000
type RateLimitRow = { id: string; key: string; count: number; lastRequest: number }
const loginKey = (email: string) => `sign-in-email:${email.trim().toLowerCase()}`

const limitSignInPerEmail = createAuthMiddleware(async (ctx) => {
  if (ctx.path !== SIGN_IN_PATH) return
  const email = (ctx.body as { email?: unknown } | undefined)?.email
  if (typeof email !== "string" || !email) return
  const adapter = ctx.context.adapter
  const key = loginKey(email)
  const now = Date.now()
  const row = await adapter.findOne<RateLimitRow>({ model: "rateLimit", where: [{ field: "key", value: key }] })
  if (!row) {
    await adapter.create({ model: "rateLimit", data: { key, count: 1, lastRequest: now } })
    return
  }
  if (now - row.lastRequest > LOGIN_WINDOW_MS) {
    await adapter.update({ model: "rateLimit", where: [{ field: "key", value: key }], update: { count: 1, lastRequest: now } })
    return
  }
  if (row.count >= LOGIN_MAX) {
    throw new APIError("TOO_MANY_REQUESTS", {
      message: "Too many sign-in attempts for this account. Try again in 15 minutes.",
    })
  }
  await adapter.update({
    model: "rateLimit",
    where: [{ field: "key", value: key }],
    update: { count: row.count + 1, lastRequest: now },
  })
})

const resetSignInCounter = createAuthMiddleware(async (ctx) => {
  if (ctx.path !== SIGN_IN_PATH || !ctx.context.newSession) return
  const email = (ctx.body as { email?: unknown } | undefined)?.email
  if (typeof email !== "string") return
  await ctx.context.adapter.delete({ model: "rateLimit", where: [{ field: "key", value: loginKey(email) }] })
})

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
    // Per-IP limits. Stored in the database: in-memory counters do not survive
    // between Convex function runs. Cloudflare sets cf-connecting-ip on every
    // request through the site, and clients cannot override it there.
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 100,
      customRules: {
        [SIGN_IN_PATH]: { window: 60, max: 5 },
        "/change-password": { window: 60, max: 5 },
      },
    },
    advanced: {
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
    },
    hooks: {
      before: limitSignInPerEmail,
      after: resetSignInCounter,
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
