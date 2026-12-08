/*
  One-off: corrects the spelling of "Amukabi Ngeneama Odudu" in content that
  is already in the database (the seed files only affect empty databases).

    npx convex run fixAmukabiName:run            (dev)
    npx convex run fixAmukabiName:run --prod     (production)

  Safe to run more than once. Delete this file afterwards.
*/
import { internalMutation } from "./_generated/server"

const WRONG = [
  /Amukabi\s+NgeneAmaodu/g,
  /Amukabi\s+Ngene\s+Ama\s+Odudu/g,
  /\s*\(also written Amukabi Ngeneama Odudu\)/g,
  // Slug, and any links to the old village URL. Matches only the full slug.
  /amukabi-ngeneamaodu\b/g,
]
const RIGHT = ["Amukabi Ngeneama Odudu", "Amukabi Ngeneama Odudu", "", "amukabi-ngeneama-odudu"]

function fix(value: unknown): unknown {
  if (typeof value === "string") {
    return WRONG.reduce<string>((s, re, i) => s.replace(re, RIGHT[i]), value)
  }
  if (Array.isArray(value)) return value.map(fix)
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fix(v)]))
  }
  return value
}

const TABLES = ["villages", "entries", "posts", "pages", "settings"] as const

export const run = internalMutation({
  args: {},
  handler: async (ctx) => {
    const changed: string[] = []
    for (const table of TABLES) {
      for (const doc of await ctx.db.query(table).collect()) {
        const { _id, _creationTime, ...fields } = doc
        void _creationTime
        const next = fix(fields) as typeof fields
        if (JSON.stringify(next) !== JSON.stringify(fields)) {
          await ctx.db.patch(_id, next as never)
          changed.push(`${table}:${_id}`)
        }
      }
    }
    return changed.length ? `Updated ${changed.length} document(s): ${changed.join(", ")}` : "Nothing to update."
  },
})
