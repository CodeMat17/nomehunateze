import type { Metadata } from "next"
import Link from "next/link"
import { getCollection, getPage, getSite, image, plain, text } from "@/lib/cms"
import { PAGE_KEYWORDS, pageMetadata } from "@/lib/seo"
import { Container, Eyebrow, PageHero, SectionHeading } from "@/components/section"
import { Reveal } from "@/components/motion"
import { Accent } from "@/components/site/accent"

export async function generateMetadata(): Promise<Metadata> {
  const c = await getPage("our-story")
  return pageMetadata({
    title: plain(text(c, "seoTitle")),
    description: text(c, "seoDescription"),
    path: "/our-story",
    keywords: PAGE_KEYWORDS["our-story"],
  })
}

export default async function OurStoryPage() {
  const [c, site, timeline] = await Promise.all([getPage("our-story"), getSite(), getCollection("timeline")])
  const vars = { subVillages: site.totalSubVillages }

  return (
    <>
      <PageHero
        eyebrow={text(c, "heroEyebrow")}
        title={text(c, "heroTitle")}
        lead={text(c, "heroLead", vars)}
        image={image(c, "heroImage")}
        position={text(c, "heroPosition")}
        crumbs={[{ href: "/", label: "Home" }, { label: text(c, "heroEyebrow") }]}
      />

      <section className="py-24 sm:py-36" aria-labelledby="intro-title">
        <Container className="grid gap-14 lg:grid-cols-12">
          <SectionHeading
            className="lg:col-span-5"
            index="01"
            id="intro-title"
            eyebrow={text(c, "introEyebrow")}
            title={text(c, "introTitle")}
          />
          <div className="space-y-8 text-lg leading-relaxed sm:text-xl lg:col-span-6 lg:col-start-7 lg:pt-16">
            <Reveal>
              <p className="first-letter:float-left first-letter:pr-3 first-letter:font-heading first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-primary">
                {text(c, "introP1", vars)}
              </p>
            </Reveal>
            <Reveal>
              <p className="text-muted-foreground">{text(c, "introP2", vars)}</p>
            </Reveal>
          </div>
        </Container>
      </section>

      {timeline.length > 0 && (
        <section className="relative overflow-hidden bg-uli py-24 text-nzu sm:py-36" aria-labelledby="timeline">
          <div className="uli-texture pointer-events-none absolute inset-0 opacity-[0.04]" aria-hidden />
          <Container className="relative">
            <Reveal>
              <Eyebrow index="02" className="text-gold">
                {text(c, "timelineEyebrow")}
              </Eyebrow>
              <h2 id="timeline" className="mt-6 text-[clamp(2.5rem,5.5vw,4.75rem)] leading-[0.98] font-light tracking-[-0.035em]">
                <Accent>{text(c, "timelineTitle")}</Accent>
              </h2>
            </Reveal>
            <ol className="relative mt-20 grid gap-px overflow-hidden rounded-3xl border border-nzu/10 bg-nzu/10 md:grid-cols-2 lg:grid-cols-5">
              {timeline.map((t, i) => (
                <li key={t._id} className="reveal relative flex flex-col bg-uli p-8 lg:min-h-[26rem]">
                  <span aria-hidden className="font-heading text-6xl leading-none font-light text-gold/30 italic">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="mt-10 text-[0.65rem] font-semibold tracking-[0.3em] text-gold uppercase">{t.subtitle}</p>
                  <h3 className="mt-3 font-heading text-2xl leading-tight font-light">{t.title}</h3>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-nzu/75">{t.text}</p>
                  {t.meta && (
                    <p className="mt-6 border-t border-nzu/10 pt-4 text-[0.7rem] tracking-[0.12em] text-nzu/70 uppercase">{t.meta}</p>
                  )}
                </li>
              ))}
            </ol>
          </Container>
        </section>
      )}

      <section className="py-24 sm:py-36" aria-labelledby="sources">
        <Container className="max-w-4xl text-center">
          <Reveal>
            <Eyebrow index="03" className="justify-center">
              {text(c, "sourcesEyebrow")}
            </Eyebrow>
            <h2 id="sources" className="sr-only">
              {text(c, "sourcesEyebrow")}
            </h2>
            <p className="mt-8 font-heading text-2xl leading-relaxed font-light sm:text-3xl">{text(c, "sourcesText", vars)}</p>
            <div className="mt-12 flex flex-wrap justify-center gap-8">
              <Link href="/villages" className="group inline-flex min-h-11 items-center gap-3 text-xs font-bold tracking-[0.22em] text-primary uppercase">
                Meet the four villages <span className="h-px w-10 bg-current transition-all duration-500 group-hover:w-16" aria-hidden />
              </Link>
              <Link href="/blog" className="group inline-flex min-h-11 items-center gap-3 text-xs font-bold tracking-[0.22em] text-primary uppercase">
                Read the journal <span className="h-px w-10 bg-current transition-all duration-500 group-hover:w-16" aria-hidden />
              </Link>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  )
}
