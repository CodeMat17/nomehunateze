import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { getPage, getSite, image, plain, text, type PageContent } from "@/lib/cms"
import { getFaqs, groupFaqs, topicId } from "@/lib/faq"
import { PAGE_KEYWORDS, pageMetadata } from "@/lib/seo"
import { SITE_URL, isoDate } from "@/lib/site"
import { COMMUNITY_ID, ORG_ID, jsonLdHtml } from "@/lib/structured-data"
import { pageDefaults } from "@/convex/lib/content"
import { Container, PageHero, SectionHeading } from "@/components/section"
import { Reveal } from "@/components/motion"
import { Accent } from "@/components/site/accent"
import { FaqItem } from "@/components/site/faq-item"

const PAGE_URL = `${SITE_URL}/faq`

/** Content for the FAQ page; the defaults if the deployed Convex functions predate it. */
async function faqPage(): Promise<PageContent> {
  const c = await getPage("faq")
  return "faqTitle" in c ? c : pageDefaults("faq")
}

export async function generateMetadata(): Promise<Metadata> {
  const c = await faqPage()
  return pageMetadata({
    title: plain(text(c, "seoTitle")),
    description: text(c, "seoDescription"),
    path: "/faq",
    keywords: PAGE_KEYWORDS["faq"],
  })
}

export default async function FaqPage() {
  const [c, site, faqs] = await Promise.all([faqPage(), getSite(), getFaqs()])
  const vars = { subVillages: site.totalSubVillages }
  const groups = groupFaqs(faqs)
  const modified = Math.max(0, ...faqs.map((f) => f.updatedAt ?? 0))

  // One FAQPage node with every question. It is also the page's WebPage node,
  // tied to the community, so answer engines know what the answers are about.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${PAGE_URL}#webpage`,
    url: PAGE_URL,
    name: plain(text(c, "seoTitle")),
    description: text(c, "seoDescription"),
    inLanguage: "en-NG",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": COMMUNITY_ID },
    publisher: { "@id": ORG_ID },
    ...(modified ? { dateModified: isoDate(modified) } : {}),
    speakable: { "@type": "SpeakableSpecification", cssSelector: [".faq-question", ".faq-answer"] },
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      "@id": `${PAGE_URL}#${f.id}`,
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer, url: `${PAGE_URL}#${f.id}` },
    })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />

      <PageHero
        eyebrow={text(c, "heroEyebrow")}
        title={text(c, "heroTitle")}
        lead={text(c, "heroLead", vars)}
        image={image(c, "heroImage")}
        position={text(c, "heroPosition")}
        crumbs={[{ href: "/", label: "Home" }, { label: "FAQs" }]}
      />

      <section className="py-24 sm:py-36" aria-labelledby="faq-title">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <SectionHeading index="01" id="faq-title" eyebrow={text(c, "faqEyebrow")} title={text(c, "faqTitle")} />
              {groups.length > 1 && (
                <nav aria-label="FAQ topics" className="mt-10">
                  <ul className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
                    {groups.map((g) => (
                      <li key={g.topic}>
                        <a
                          href={`#${topicId(g.topic)}`}
                          className="inline-flex min-h-11 items-center gap-3 rounded-full border px-5 text-xs font-semibold tracking-[0.18em] uppercase transition-colors hover:border-primary hover:text-primary lg:border-0 lg:px-0"
                        >
                          {g.topic}
                          <span className="font-heading text-sm tracking-normal text-muted-foreground normal-case italic">
                            {g.items.length}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </div>
          </div>

          <div className="space-y-16 lg:col-span-8">
            {groups.map((g) => (
              <section key={g.topic} id={topicId(g.topic)} aria-labelledby={`${topicId(g.topic)}-title`} className="scroll-mt-28">
                <h2
                  id={`${topicId(g.topic)}-title`}
                  className="text-[0.7rem] font-semibold tracking-[0.38em] text-primary uppercase"
                >
                  {g.topic}
                </h2>
                <div className="mt-4 border-t">
                  {g.items.map((f) => (
                    <FaqItem key={f.id} faq={f} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="ask-title" className="pb-24 sm:pb-36">
        <Container>
          <Reveal className="relative isolate overflow-hidden rounded-[2rem] bg-uli px-7 py-16 text-nzu shadow-luxe sm:rounded-[2.75rem] sm:px-16 sm:py-20">
            <div className="noise pointer-events-none absolute inset-0 -z-10 opacity-[0.12]" aria-hidden />
            <div className="max-w-2xl">
              <h2 id="ask-title" className="text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[0.98] font-light tracking-[-0.035em]">
                <Accent>{text(c, "askTitle")}</Accent>
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-nzu/80">{text(c, "askText")}</p>
              <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
                {site.settings.contactEmail && (
                  <a
                    href={`mailto:${site.settings.contactEmail}`}
                    className="inline-flex h-14 items-center gap-3 rounded-full bg-gold px-8 text-xs font-bold tracking-[0.2em] text-uli uppercase transition-transform hover:-translate-y-0.5"
                  >
                    Email us <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                )}
                <Link href="/our-story" className="group inline-flex min-h-14 items-center gap-3 text-xs font-bold tracking-[0.22em] text-gold uppercase">
                  Read our story <span className="h-px w-10 bg-current transition-all duration-500 group-hover:w-16" aria-hidden />
                </Link>
                <Link href="/villages" className="group inline-flex min-h-14 items-center gap-3 text-xs font-bold tracking-[0.22em] text-gold uppercase">
                  Meet the four villages <span className="h-px w-10 bg-current transition-all duration-500 group-hover:w-16" aria-hidden />
                </Link>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  )
}
