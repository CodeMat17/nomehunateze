import "server-only"
import { getCollection, getSite } from "@/lib/cms"
import { SEED_ENTRIES } from "@/convex/lib/content"

export type Faq = { id: string; topic: string; question: string; answer: string; href?: string; updatedAt?: number }

/** Topics in the order they appear on the FAQ page; unknown topics follow. */
export const FAQ_TOPICS = ["About Nomeh", "The villages", "History", "Land", "Culture"]

/** "Where is Nomeh Unateze?" → "where-is-nomeh-unateze", for anchors. */
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

/** ["a", "b", "c"] → "a, b and c" */
const listOf = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}` : (items[0] ?? ""))

type Row = { topic?: string; question: string; answer?: string; href?: string; updatedAt?: number }

/**
 * FAQs from Collections → FAQs, with {subVillages}, {villages} and {neighbours} filled in.
 * Until the collection has been imported (or while the deployed Convex
 * functions predate it), the starter FAQs are shown, so the page is never empty.
 */
export async function getFaqs(): Promise<Faq[]> {
  const [site, rows] = await Promise.all([getSite(), getCollection("faqs").catch(() => [])])
  const vars: Record<string, string> = {
    subVillages: String(site.totalSubVillages),
    neighbours: listOf(site.settings.neighbours),
    villages: listOf(site.villages.map((v) => v.name)),
  }
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m)

  const source: Row[] = rows.length
    ? rows.map((r) => ({ topic: r.subtitle, question: r.title, answer: r.text, href: r.meta, updatedAt: r.updatedAt }))
    : SEED_ENTRIES.faqs.map((r) => ({ topic: r.subtitle, question: r.title, answer: r.text, href: r.meta }))

  const used = new Set<string>()
  return source
    .filter((f) => f.question.trim() && f.answer?.trim())
    .map((f) => {
      const question = fill(f.question.trim())
      // A readable, unique anchor per question, e.g. /faq#where-is-nomeh-unateze
      const base = `q-${slugify(question).slice(0, 60)}`
      let id = base
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`
      used.add(id)
      const href = f.href?.trim()
      return {
        id,
        topic: f.topic?.trim() || FAQ_TOPICS[0],
        question,
        answer: fill(f.answer!.trim()),
        // Only site-relative links, so an edited value cannot point elsewhere.
        href: href?.startsWith("/") && !href.startsWith("//") ? href : undefined,
        updatedAt: f.updatedAt,
      }
    })
}

/** FAQs grouped by topic, in FAQ_TOPICS order. */
export function groupFaqs(faqs: Faq[]) {
  const groups = new Map<string, Faq[]>()
  for (const f of faqs) groups.set(f.topic, [...(groups.get(f.topic) ?? []), f])
  const rank = (t: string) => (FAQ_TOPICS.includes(t) ? FAQ_TOPICS.indexOf(t) : FAQ_TOPICS.length)
  return [...groups.entries()].sort((a, b) => rank(a[0]) - rank(b[0])).map(([topic, items]) => ({ topic, items }))
}

export const topicId = (topic: string) => `topic-${slugify(topic)}`
