import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { getPage, getSite, getVillages, image, plain, text } from "@/lib/cms"
import { PAGE_KEYWORDS, pageMetadata } from "@/lib/seo"
import { SITE_URL, toneVar } from "@/lib/site"
import { COMMUNITY_ID, jsonLdHtml, villagePlace, villageUrl } from "@/lib/structured-data"
import { Container, PageHero, SectionHeading } from "@/components/section"
import { FourVillagesCompass } from "@/components/four-villages"
import { Reveal, Stagger, StaggerItem } from "@/components/motion"
import { CmsImage } from "@/components/site/cms-image"

export async function generateMetadata(): Promise<Metadata> {
  const c = await getPage("villages")
  return pageMetadata({
    title: plain(text(c, "seoTitle")),
    description: text(c, "seoDescription"),
    path: "/villages",
    keywords: PAGE_KEYWORDS["villages"],
  })
}

export default async function VillagesPage() {
  const [c, site, villages] = await Promise.all([getPage("villages"), getSite(), getVillages()])
  const vars = { subVillages: site.totalSubVillages }
  const pageUrl = `${SITE_URL}/villages`
  const communityName = site.settings.siteName

  // The four ancestral villages as an ordered list (by seniority), each a full
  // Place with its sub-villages, tied to the community node from the layout.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: plain(text(c, "seoTitle")),
        description: text(c, "seoDescription"),
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": COMMUNITY_ID },
        mainEntity: { "@id": `${pageUrl}#villages` },
        inLanguage: "en-NG",
      },
      {
        "@type": "ItemList",
        "@id": `${pageUrl}#villages`,
        name: `The ${villages.length} ancestral villages of ${communityName}`,
        description: `${communityName} is made up of ${villages.length} ancestral villages — ${villages
          .map((v) => v.shortName)
          .join(", ")} — and ${site.totalSubVillages} recognized sub-villages, listed here in order of seniority.`,
        itemListOrder: "https://schema.org/ItemListOrderAscending",
        numberOfItems: villages.length,
        itemListElement: villages.map((v) => ({
          "@type": "ListItem",
          position: v.order,
          url: villageUrl(v.slug),
          item: villagePlace(v, villages.length, communityName),
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Four Villages", item: pageUrl },
        ],
      },
    ],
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
        crumbs={[{ href: "/", label: "Home" }, { label: "Four Villages" }]}
      />

      <section className="py-24 sm:py-36" aria-label="The ancestral villages">
        <Container className="grid items-start gap-16 lg:grid-cols-12">
          <Reveal className="lg:sticky lg:top-28 lg:col-span-4">
            <FourVillagesCompass villages={site.villages} totalSubVillages={site.totalSubVillages} />
          </Reveal>
          <div className="space-y-8 lg:col-span-7 lg:col-start-6">
            {villages.map((v) => (
              <Reveal key={v._id} as="article" className="card-luxe group relative overflow-hidden rounded-[2rem] border bg-card">
                {v.image && (
                  <div className="reveal-img relative aspect-[21/9] overflow-hidden">
                    <CmsImage image={v.image} decorative sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
                    <div className="absolute inset-0 bg-linear-to-t from-card via-card/10 to-transparent" aria-hidden />
                  </div>
                )}
                <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: toneVar(v.tone) }} />
                <div className="relative p-7 sm:p-10">
                  <div className="flex items-start gap-6">
                    <span aria-hidden className="font-heading text-7xl leading-[0.8] font-light italic" style={{ color: toneVar(v.tone) }}>
                      {v.order}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[0.65rem] font-semibold tracking-[0.3em] text-muted-foreground uppercase">{v.epithet}</p>
                      <h2 className="mt-2 text-3xl leading-tight font-light tracking-[-0.025em] sm:text-4xl">
                        <Link href={`/villages/${v.slug}`} className="hover:text-primary">
                          {v.name}
                        </Link>
                      </h2>
                      <p className="mt-3 text-sm text-muted-foreground">
                        {v.subVillages.length} sub-villages · Village square: <strong className="font-semibold text-foreground">{v.square}</strong>
                      </p>
                    </div>
                  </div>
                  <ul className="mt-8 flex flex-wrap gap-2" aria-label={`Sub-villages of ${v.name}`}>
                    {v.subVillages.map((s) => (
                      <li key={s} className="rounded-full border bg-background/60 px-3.5 py-1.5 text-sm">
                        {s}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/villages/${v.slug}`}
                    className="mt-8 inline-flex min-h-11 items-center gap-2 text-xs font-bold tracking-[0.22em] text-primary uppercase"
                  >
                    Visit {v.shortName} <ArrowUpRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-secondary py-24 sm:py-36" aria-labelledby="squares">
        <Container>
          <SectionHeading index="02" id="squares" eyebrow={text(c, "squaresEyebrow")} title={text(c, "squaresTitle")} />
          <Stagger className="mt-16 grid gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {villages.map((v) => (
              <StaggerItem key={v._id} className="bg-card p-8">
                <p className="text-[0.65rem] font-semibold tracking-[0.3em] text-muted-foreground uppercase">{v.shortName}</p>
                <p className="mt-4 font-heading text-3xl leading-tight font-light" style={{ color: toneVar(v.tone) }}>
                  {v.square}
                </p>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>
    </>
  )
}
