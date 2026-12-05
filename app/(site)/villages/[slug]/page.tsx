import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { getPage, getSite, getVillage, getVillages, image } from "@/lib/cms"
import { PAGE_KEYWORDS, pageMetadata } from "@/lib/seo"
import { SITE_URL, toneVar } from "@/lib/site"
import { jsonLdHtml, villageId, villagePlace, villageUrl } from "@/lib/structured-data"
import { Breadcrumbs, Container, Eyebrow } from "@/components/section"
import { Reveal, Stagger, StaggerItem } from "@/components/motion"
import { EmergingPhoto } from "@/components/emerging-photo"

export async function generateStaticParams() {
  const villages = await getVillages()
  return villages.map((v) => ({ slug: v.slug }))
}

export async function generateMetadata(props: PageProps<"/villages/[slug]">): Promise<Metadata> {
  const { slug } = await props.params
  const data = await getVillage(slug)
  if (!data) return {}
  const v = data.village
  const description = `${v.summary} Sub-villages: ${v.subVillages.join(", ")}.`
  return pageMetadata({
    title: `${v.name} — One of the Four Villages of Nomeh`,
    description: description.length > 300 ? `${description.slice(0, 297).trimEnd()}…` : description,
    path: `/villages/${v.slug}`,
    ownImage: true,
    keywords: [
      v.name,
      v.shortName,
      `${v.shortName} Nomeh`,
      `${v.shortName} village`,
      `${v.name} sub-villages`,
      ...v.subVillages,
      ...PAGE_KEYWORDS.villages,
    ],
  })
}

export default async function VillagePage(props: PageProps<"/villages/[slug]">) {
  const { slug } = await props.params
  const [data, villagesPage, site] = await Promise.all([getVillage(slug), getPage("villages"), getSite()])
  if (!data) notFound()
  const { village: v, prev, next, count } = data
  const heroImage = v.image ?? image(villagesPage, "heroImage")

  // The community node (#place) is emitted by the site layout on this same page.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      villagePlace(v, count, site.settings.siteName),
      {
        "@type": "WebPage",
        "@id": `${villageUrl(v.slug)}#webpage`,
        url: villageUrl(v.slug),
        name: v.name,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": villageId(v.slug) },
        mainEntity: { "@id": villageId(v.slug) },
        inLanguage: "en-NG",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Four Villages", item: `${SITE_URL}/villages` },
          { "@type": "ListItem", position: 3, name: v.shortName, item: `${SITE_URL}/villages/${v.slug}` },
        ],
      },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />

      <section className="relative isolate overflow-hidden bg-uli text-nzu">
        {heroImage && <EmergingPhoto image={heroImage} preload className="h-[52svh] max-h-[32rem] lg:w-[58%]" />}
        <div
          className="pointer-events-none absolute inset-0 opacity-25 mix-blend-soft-light"
          style={{ background: `radial-gradient(ellipse at 80% 30%, ${toneVar(v.tone)}, transparent 65%)` }}
          aria-hidden
        />
        <div className="noise pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden />
        <Container className="relative pt-28 pb-16 sm:pb-24 lg:pt-36 lg:pb-28">
          <div className="rise">
            <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/villages", label: "Four Villages" }, { label: v.shortName }]} />
          </div>
          <p className="accent rise mt-[18svh] font-heading text-[clamp(7rem,18vw,13rem)] leading-[0.8] lg:mt-8" aria-hidden>
            {v.order}
          </p>
          <p className="rise mt-6 text-[0.68rem] font-semibold tracking-[0.35em] text-gold uppercase [animation-delay:120ms]">
            Ancestral village {v.order} of {count} · {v.epithet}
          </p>
          <h1 className="rise mt-4 max-w-4xl text-[clamp(2.8rem,7vw,6rem)] leading-[0.95] font-light tracking-[-0.045em] [animation-delay:180ms]">
            {v.name}
          </h1>
          <p className="rise mt-8 max-w-2xl text-lg leading-relaxed text-nzu/80 [animation-delay:240ms]">{v.summary}</p>
          <dl className="rise mt-12 flex flex-wrap gap-x-16 gap-y-8 border-t border-nzu/15 pt-8 [animation-delay:320ms]">
            <div>
              <dt className="text-[0.65rem] tracking-[0.25em] text-nzu/70 uppercase">Sub-villages</dt>
              <dd className="mt-2 font-heading text-5xl font-light text-gold">{v.subVillages.length}</dd>
            </div>
            <div>
              <dt className="text-[0.65rem] tracking-[0.25em] text-nzu/70 uppercase">Village square</dt>
              <dd className="mt-2 font-heading text-4xl font-light text-gold">{v.square}</dd>
            </div>
          </dl>
        </Container>
      </section>

      {v.story && (
        <section className="py-24 sm:py-32" aria-label={`About ${v.shortName}`}>
          <Container className="max-w-3xl">
            <Reveal>
              {v.story.split(/\n{2,}/).map((para, i) => (
                <p key={i} className="mt-6 text-lg leading-relaxed first:mt-0 sm:text-xl">
                  {para}
                </p>
              ))}
            </Reveal>
          </Container>
        </section>
      )}

      <section className={v.story ? "bg-secondary py-24 sm:py-32" : "py-24 sm:py-32"} aria-labelledby="subs">
        <Container>
          <Reveal>
            <Eyebrow>Sub-villages</Eyebrow>
            <h2 id="subs" className="mt-6 text-[clamp(2.5rem,5vw,4.25rem)] leading-[0.98] font-light tracking-[-0.035em]">
              The {v.subVillages.length} sub-villages of <em className="accent">{v.shortName}</em>
            </h2>
          </Reveal>
          <Stagger className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {v.subVillages.map((s, i) => (
              <StaggerItem key={s} className="flex items-center gap-5 bg-card p-6">
                <span className="font-heading text-2xl font-light italic" style={{ color: toneVar(v.tone) }} aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-lg">{s}</span>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      {prev && next && (
        <nav aria-label="Other villages" className="border-t">
          <Container className="grid grid-cols-2">
            <Link href={`/villages/${prev.slug}`} className="group flex min-h-32 flex-col justify-center gap-2 border-r py-8 pr-4">
              <span className="flex items-center gap-2 text-[0.65rem] tracking-[0.25em] text-muted-foreground uppercase">
                <ArrowLeft className="size-3" aria-hidden /> Previous village
              </span>
              <span className="font-heading text-xl font-light group-hover:text-primary sm:text-3xl">{prev.name}</span>
            </Link>
            <Link href={`/villages/${next.slug}`} className="group flex min-h-32 flex-col items-end justify-center gap-2 py-8 pl-4 text-right">
              <span className="flex items-center gap-2 text-[0.65rem] tracking-[0.25em] text-muted-foreground uppercase">
                Next village <ArrowRight className="size-3" aria-hidden />
              </span>
              <span className="font-heading text-xl font-light group-hover:text-primary sm:text-3xl">{next.name}</span>
            </Link>
          </Container>
        </nav>
      )}
    </>
  )
}
