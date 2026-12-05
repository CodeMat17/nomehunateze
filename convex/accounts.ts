/*
  Dashboard accounts. There is no public sign-up: admins create accounts here
  and hand over a one-time temporary password, which the person then changes
  from Dashboard -> Account.

  Super-admins (ADMIN_EMAILS) get their first account from the CLI:
    npx convex run accounts:bootstrap
*/
import { ConvexError, v } from "convex/values"
import { action, internalAction, type ActionCtx } from "./_generated/server"
import { internal } from "./_generated/api"
import { createAuth } from "./auth"
import { bootstrapAdmins } from "./lib/authz"
import { roleValidator } from "./lib/validators"
import { EMAIL, normalizeEmail } from "./lib/email"

/** A readable temporary password, e.g. "kX7m-p9Qd-r4Tz-W2nh". */
function tempPassword() {
  const alphabet = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  const chars = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")
  return chars.match(/.{4}/g)!.join("-")
}

async function authContext(ctx: ActionCtx) {
  return await createAuth(ctx).$context
}

async function createAccount(ctx: ActionCtx, email: string, name: string) {
  const auth = await authContext(ctx)
  if (await auth.internalAdapter.findUserByEmail(email)) {
    throw new ConvexError({ code: "EXISTS", message: "That email already has an account." })
  }
  const password = tempPassword()
  const hash = await auth.password.hash(password)
  const user = await auth.internalAdapter.createUser({ email, name, emailVerified: true }, { method: "admin" })
  await auth.internalAdapter.linkAccount({ providerId: "credential", accountId: user.id, userId: user.id, password: hash })
  return password
}

/** Admins: create a dashboard account and get its temporary password. */
export const create = action({
  args: { email: v.string(), name: v.string(), role: roleValidator },
  handler: async (ctx, args): Promise<{ password: string }> => {
    const email = normalizeEmail(args.email)
    const name = args.name.trim()
    if (!EMAIL.test(email)) throw new ConvexError({ code: "INVALID", message: "Enter a valid email address." })
    if (!name) throw new ConvexError({ code: "INVALID", message: "Enter the person’s name." })
    const { viewer } = await ctx.runQuery(internal.staff.authorize, { email, role: args.role })
    await ctx.runMutation(internal.staff.insert, { email, name, role: args.role, actor: viewer })
    try {
      return { password: await createAccount(ctx, email, name) }
    } catch (e) {
      await ctx.runMutation(internal.staff.deleteByEmail, { email })
      throw e
    }
  },
})

/** Admins: issue a new temporary password and sign the person out everywhere. */
export const resetPassword = action({
  args: { email: v.string() },
  handler: async (ctx, args): Promise<{ password: string }> => {
    const email = normalizeEmail(args.email)
    const { viewer } = await ctx.runQuery(internal.staff.authorize, { email })
    const auth = await authContext(ctx)
    const user = await auth.internalAdapter.findUserByEmail(email)
    const password = tempPassword()
    const hash = await auth.password.hash(password)
    if (user) {
      if (await auth.internalAdapter.findCredentialAccount(user.user.id)) {
        await auth.internalAdapter.updatePassword(user.user.id, hash)
      } else {
        await auth.internalAdapter.linkAccount({ providerId: "credential", accountId: user.user.id, userId: user.user.id, password: hash })
      }
      await auth.internalAdapter.deleteUserSessions(user.user.id)
    } else {
      // Staff row without a login (e.g. created before accounts existed).
      const created = await auth.internalAdapter.createUser({ email, name: email.split("@")[0], emailVerified: true }, { method: "admin" })
      await auth.internalAdapter.linkAccount({ providerId: "credential", accountId: created.id, userId: created.id, password: hash })
    }
    await ctx.runMutation(internal.staff.logAction, { actor: viewer, action: "reset the password of", target: email })
    return { password }
  },
})

/** Admins: delete the account and revoke access. */
export const remove = action({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const email = normalizeEmail(args.email)
    const { viewer } = await ctx.runQuery(internal.staff.authorize, { email })
    const auth = await authContext(ctx)
    const user = await auth.internalAdapter.findUserByEmail(email)
    if (user) {
      await auth.internalAdapter.deleteUserSessions(user.user.id)
      await auth.internalAdapter.deleteAccounts(user.user.id)
      await auth.internalAdapter.deleteUser(user.user.id)
    }
    await ctx.runMutation(internal.staff.deleteByEmail, { email, actor: viewer })
  },
})

/**
 * CLI only: create accounts for super-admins (ADMIN_EMAILS) that have none,
 * printing their temporary passwords. Pass {"reset": true} to reissue one.
 */
export const bootstrap = internalAction({
  args: { reset: v.optional(v.boolean()) },
  handler: async (ctx, { reset }) => {
    const out: { email: string; password: string | "already has an account" }[] = []
    const auth = await authContext(ctx)
    for (const email of bootstrapAdmins()) {
      const existing = await auth.internalAdapter.findUserByEmail(email)
      if (existing && !reset) {
        out.push({ email, password: "already has an account" })
        continue
      }
      if (existing) {
        const password = tempPassword()
        const hash = await auth.password.hash(password)
        if (await auth.internalAdapter.findCredentialAccount(existing.user.id)) {
          await auth.internalAdapter.updatePassword(existing.user.id, hash)
        } else {
          await auth.internalAdapter.linkAccount({ providerId: "credential", accountId: existing.user.id, userId: existing.user.id, password: hash })
        }
        await auth.internalAdapter.deleteUserSessions(existing.user.id)
        out.push({ email, password })
      } else {
        out.push({ email, password: await createAccount(ctx, email, "Super Admin") })
      }
    }
    return out
  },
})
