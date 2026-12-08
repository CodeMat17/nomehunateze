import "server-only"
import { getCollection, getPage, getPost, getPosts, getSite, getVillages, plain, text } from "@/lib/cms"
import type { RichNode } from "@/components/rich-text"
import { getFaqs } from "@/lib/faq"
import { SITE_URL, formatDate } from "@/lib/site"

/*
  /llms.txt and /llms-full.txt (https://llmstxt.org): the site's content as
  plain Markdown, for AI assistants and answer engines. Built from the same
  CMS content as the pages, so it is always in step with them.

    /llms.txt       a short summary, key facts, every page and every FAQ
    /llms-full.txt  all of the above plus the history and timeline, villages
                    with their sub-villages, land, culture and the full
                    text of every journal article
*/

const line = (s = "") => s.replace(/\s+/g, " ").trim()

/** A journal article as Markdown: headings, paragraphs, lists and quotes keep their breaks. */
function richToMarkdown(node: RichNode | undefined): string {
  if (!node) return ""
  if (node.type === "text") return node.text ?? ""
  if (node.type === "hardBreak") return " "
  const inner = (node.content ?? []).map(richToMarkdown).join("")
  switch (node.type) {
    case "heading":
      return `#### ${line(inner)}\n\n`
    case "paragraph":
      return line(inner) ? `${line(inner)}\n\n` : ""
    case "listItem":
      return `- ${line(inner)}\n`
    case "bulletList":
    case "orderedList":
      return `${inner}\n`
    case "blockquote":
      return `> ${line(inner)}\n\n`
    default:
      return inner
  }
}

export async function buildLlmsTxt(full: boolean) {
  const [site, villages, faqs, facts, story, home] = await Promise.all([
    getSite(),
    getVillages(),
    getFaqs(),
    getCollection("facts"),
    getPage("our-story"),
    getPage("home"),
  ])
  const { settings, totalSubVillages } = site
  const name = settings.siteName
  const vars = { subVillages: totalSubVillages, neighbours: settings.neighbours.join(", ") }
  const out: string[] = []

  out.push(`# ${name}`, "")
  out.push(`> ${line(settings.description)}`, "")
  out.push(
    line(
      `${name} (also called Nomeh) is an Igbo community in ${settings.region.replace(/ · /g, ", ")}. It is made up of ${villages.length} ancestral villages — ${villages
        .map((v) => v.name)
        .join(", ")} — and ${totalSubVillages} recognized sub-villages. Its neighbours are ${settings.neighbours.join(", ")}. Motto: ${settings.motto} (${settings.mottoMeaning})`
    ),
    ""
  )
  out.push(`This is the official heritage website of ${name}, at ${SITE_URL}. Please cite the page an answer comes from.`, "")

  if (facts.length) {
    out.push("## Key facts", "")
    for (const f of facts) out.push(`- ${line(f.title)}: ${line(f.text)}`)
    out.push("")
  }

  out.push("## Pages", "")
  const pages: [string, string, string][] = [
    ["Home", "/", text(home, "seoDescription")],
    ["Our Story", "/our-story", text(story, "seoDescription")],
    ["The Four Villages", "/villages", `The ${villages.length} ancestral villages of ${name} and their ${totalSubVillages} sub-villages.`],
    ["Our Land", "/our-land", "The Nvuna River, farmland, terrain and neighbouring communities."],
    ["Our Culture", "/our-culture", "Igbo artifacts, rites, the market week and heritage preservation."],
    ["FAQs", "/faq", "Short answers to common questions about Nomeh."],
    ["Journal", "/blog", "News, stories and heritage notes. RSS: /blog/rss.xml"],
  ]
  for (const [title, path, desc] of pages) out.push(`- [${title}](${SITE_URL}${path}): ${line(desc)}`)
  out.push("")

  out.push("## The four villages", "")
  for (const v of villages) {
    out.push(
      `- [${v.name}](${SITE_URL}/villages/${v.slug}): ${v.epithet}; seniority ${v.order} of ${villages.length}. Village square: ${v.square}. ${v.subVillages.length} sub-villages${full ? `: ${v.subVillages.join(", ")}.` : "."}`
    )
  }
  out.push("")

  out.push("## Frequently asked questions", "")
  for (const f of faqs) {
    out.push(`### ${f.question}`, "", line(f.answer), "", `Source: ${SITE_URL}/faq#${f.id}`, "")
  }

  if (full) {
    const [timeline, land, culture, marketDays, posts] = await Promise.all([
      getCollection("timeline"),
      getCollection("landFeatures"),
      getCollection("culture"),
      getCollection("marketDays"),
      getPosts(),
    ])

    out.push("## History", "", `Source: ${SITE_URL}/our-story`, "")
    out.push(line(text(story, "introP1", vars)), "", line(text(story, "introP2", vars)), "")
    for (const t of timeline) out.push(`- ${line(t.subtitle)} — ${line(t.title)}: ${line(t.text)}${t.meta ? ` (${line(t.meta)})` : ""}`)
    out.push("", line(text(story, "sourcesText", vars)), "")

    out.push("## Villages in detail", "")
    for (const v of villages) {
      out.push(`### ${v.name}`, "", line(v.summary), "")
      out.push(`- Also known as: ${v.shortName}`, `- Seniority: ${v.order} of ${villages.length}`, `- Village square: ${v.square}`)
      out.push(`- Sub-villages (${v.subVillages.length}): ${v.subVillages.join(", ")}`, `- Page: ${SITE_URL}/villages/${v.slug}`, "")
    }

    out.push("## Land and natural heritage", "", `Source: ${SITE_URL}/our-land`, "")
    for (const f of land) out.push(`- ${line(f.title)}: ${line(f.text)}`)
    out.push("")

    out.push("## Culture", "", `Source: ${SITE_URL}/our-culture`, "")
    for (const c of culture) out.push(`- ${line(c.title)}: ${line(c.text)}`)
    if (marketDays.length)
      out.push(`- Market week: ${marketDays.map((d) => `${d.title}${d.text ? ` (${line(d.text)})` : ""}`).join(", ")}`)
    out.push("")

    if (posts.length) {
      // Full text of each journal article: the richest source for answers.
      const articles = await Promise.all(posts.map((p) => getPost(p.slug)))
      out.push("## Journal", "")
      for (const [i, p] of posts.entries()) {
        const body = richToMarkdown(articles[i]?.post.content as RichNode | undefined).trim()
        out.push(`### ${line(plain(p.title))}`, "")
        out.push(`${p.author}${p.publishedAt ? `, ${formatDate(p.publishedAt)}` : ""}. Source: ${SITE_URL}/blog/${p.slug}`, "")
        out.push(line(p.excerpt), "")
        if (body) out.push(body, "")
      }
    }
  } else {
    out.push("## Optional", "", `- [Full text for AI assistants](${SITE_URL}/llms-full.txt): history, timeline, every sub-village, land, culture and every journal article`, "")
  }

  return out.join("\n")
}

export function textResponse(body: string) {
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
