/*
  One-off: adds Ogbaku as Nomeh's fifth neighbouring community in content
  that is already in the database (the seed files only affect empty databases).

    npx convex run fixNeighbours:run            (dev)
    npx convex run fixNeighbours:run --prod     (production)

  Safe to run more than once. Delete this file afterwards.
  Also adds Ogbaku (South) to the Borders collection, the compass on Our Land.
*/
import { internalMutation } from "./_generated/server"

const NEIGHBOURS = ["Nenwe", "Oduma", "Ogbaku", "Mburubu", "Ugbawka"]

const WRONG = [
  // In case an earlier run used the misspelling.
  /Ogbakwu/g,
  /shares boundaries with Nenwe, Oduma, Mburubu and Ugbawka\./g,
  /bordered by Ugbawka, Mburubu, Oduma and Nenwe\./g,
  /Nenwe, Oduma, Mburubu and Ugbawka/g,
]
const RIGHT = [
  "Ogbaku",
  "shares boundaries with five communities: Nenwe, Oduma, Ogbaku, Mburubu and Ugbawka.",
  "bordered by Nenwe, Oduma, Ogbaku, Mburubu and Ugbawka.",
  "Nenwe, Oduma, Ogbaku, Mburubu and Ugbawka",
]

function fix(value: unknown): unknown {
  if (typeof value === "string") {
    return WRONG.reduce<string>((s, re, i) => s.replace(re, RIGHT[i]), value)
  }
  if (Array.isArray(value)) return value.map(fix)
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [
        k,
        // The neighbours list in Site settings: replace it whole if Ogbaku is missing.
        k === "neighbours" && Array.isArray(v) && !v.includes("Ogbaku") ? NEIGHBOURS : fix(v),
      ]),
    )
  }
  return value
}

const TABLES = ["entries", "pages", "settings"] as const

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

    const borders = await ctx.db
      .query("entries")
      .withIndex("by_collection_order", (q) => q.eq("collection", "borders"))
      .collect()
    if (borders.length && !borders.some((b) => b.title === "Ogbaku")) {
      const id = await ctx.db.insert("entries", {
        collection: "borders",
        order: Math.max(...borders.map((b) => b.order)) + 1,
        title: "Ogbaku",
        subtitle: "South",
        updatedAt: Date.now(),
      })
      changed.push(`entries:${id} (new border)`)
    }

    return changed.length ? `Updated ${changed.length} document(s): ${changed.join(", ")}` : "Nothing to update."
  },
})
