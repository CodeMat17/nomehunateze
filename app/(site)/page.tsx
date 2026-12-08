import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { getCollection, getPage, getPosts, getSite, getVillages, image, plain, text } from "@/lib/cms"
import { PAGE_KEYWORDS, pageMetadata } from "@/lib/seo"
import { toneVar } from "@/lib/site"
import { cn } from "@/lib/utils"
import { EmergingPhoto } from "@/components/emerging-photo"
import { Container, Eyebrow, SectionHeading } from "@/components/section"
import { Reveal, Stagger, StaggerItem } from "@/components/motion"
import { Accent } from "@/components/site/accent"
import { CmsImage } from "@/components/site/cms-image"
import { FeatureIcon } from "@/components/site/feature-icon"
import { PostCard } from "@/components/site/post-card"
import { FaqItem } from "@/components/site/faq-item"
import { getFaqs } from "@/lib/faq"

export async function generateMetadata(): Promise<Metadata> {
  const c = await getPage("home")
  return pageMetadata({
    title: plain(text(c, "seoTitle")),
    description: text(c, "seoDescription"),
    path: "/",
    keywords: PAGE_KEYWORDS["home"],
    absoluteTitle: true,
  })
}

export default async function Home() {
  const [c, site, villages, facts, marketDays, culture, land, posts, faqs] = await Promise.all([
    getPage("home"),
    getSite(),
    getVillages(),
    getCollection("facts"),
    getCollection("marketDays"),
    getCollection("culture"),
    getCollection("landFeatures"),
    getPosts(3),
    getFaqs(),
  ])
  const vars = { subVillages: site.totalSubVillages, neighbours: site.settings.neighbours.join(", ") }
  const heroImage = image(c, "heroImage")
  const stats = [
    { n: String(villages.length), label: "Ancestral villages" },
    { n: String(site.totalSubVillages), label: "Sub-villages" },
    { n: String(marketDays.length || 4), label: "Market days" },
    { n: "1", label: "People" },
  ]

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="relative isolate overflow-hidden bg-uli text-nzu">
        {heroImage && <EmergingPhoto image={heroImage} preload position={text(c, "heroPosition")} />}
        <div className="noise pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_45%_50%_at_0%_100%,oklch(0.82_0.11_78/12%),transparent_70%)]"
          aria-hidden
        />

        <Container className="relative flex min-h-svh flex-col justify-end pt-[48svh] pb-10 lg:justify-center lg:pt-28 lg:pb-28">
          <div className="max-w-3xl">
            <p className="rise flex items-center gap-4 text-[0.68rem] font-semibold uppercase tracking-[0.45em] text-gold">
              <span aria-hidden className="h-px w-12 bg-linear-to-r from-transparent to-gold" />
              {text(c, "heroEyebrow")}
            </p>

            <h1 className="rise mt-6 text-[clamp(4.75rem,19vw,13rem)] leading-[0.84] lg:text-[clamp(4.5rem,min(12.5vw,17svh),13rem)] font-black tracking-[-0.04em] [animation-delay:120ms]">
              {text(c, "heroTitle")}
              <span className="accent block pb-4 font-black! lg:pb-2">{text(c, "heroTitleAccent")}</span>
            </h1>

            <p className="rise mt-6 max-w-xl text-sm lg:mt-5 leading-relaxed text-nzu/80 [animation-delay:240ms] sm:text-base lg:text-lg">
              {text(c, "heroLead", vars)}
            </p>

            <div className="rise mt-10 flex flex-col gap-3 [animation-delay:360ms] lg:mt-8 sm:flex-row sm:items-center">
              <Link
                href="/villages"
                className="group inline-flex h-14 items-center justify-center gap-3 rounded-full bg-gold px-8 text-xs font-bold tracking-[0.2em] text-uli uppercase shadow-[0_18px_50px_-14px_oklch(0.82_0.11_78/70%)] transition-all duration-500 hover:-translate-y-0.5 hover:bg-[oklch(0.88_0.09_82)]"
              >
                {text(c, "primaryCta")}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
              <Link
                href="/our-story"
                className="inline-flex h-14 items-center justify-center rounded-full border border-nzu/25 px-8 text-xs font-bold tracking-[0.2em] text-nzu uppercase backdrop-blur-md transition-colors duration-500 hover:border-gold hover:text-gold"
              >
                {text(c, "secondaryCta")}
              </Link>
            </div>
          </div>
        </Container>

        <div className="relative border-t border-nzu/10 lg:absolute lg:inset-x-0 lg:bottom-0">
          <Container>
            <dl className="grid grid-cols-2 divide-nzu/10 sm:grid-cols-4 sm:divide-x">
              {stats.map((s, i) => (
                <div
                  key={s.label}
                  className={cn(
                    "rise flex flex-row-reverse items-baseline justify-end gap-3 py-5 sm:px-6 lg:py-4 sm:first:pl-0",
                    i < 2 && "border-b border-nzu/10 sm:border-b-0"
                  )}
                  style={{ animationDelay: `${500 + i * 90}ms` }}
                >
                  <dt className="text-[0.65rem] font-semibold tracking-[0.25em] text-nzu/70 uppercase">{s.label}</dt>
                  <dd className="font-heading text-4xl font-light text-gold tabular-nums lg:text-[clamp(2.25rem,5svh,3rem)]">{s.n}</dd>
                </div>
              ))}
            </dl>
          </Container>
        </div>

        <div className="rise absolute right-12 bottom-36 hidden max-w-xs items-center gap-3 rounded-2xl border border-nzu/15 bg-uli/50 px-5 py-4 text-xs text-nzu/80 shadow-luxe backdrop-blur-xl [animation-delay:900ms] xl:flex">
          <span aria-hidden className="relative flex size-2.5 shrink-0">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold/60 motion-reduce:hidden" />
            <span className="relative inline-flex size-2.5 rounded-full bg-gold" />
          </span>
          <span>
            <span className="block font-heading text-base text-nzu italic">{text(c, "heroNoteTitle")}</span>
            {text(c, "heroNoteText")}
          </span>
        </div>
      </section>

      {/* ---------- Marquee ---------- */}
      <div className="relative overflow-hidden border-b bg-background py-8" aria-hidden>
        <div className="marquee-track flex w-max gap-14 pr-14 font-heading text-5xl font-light whitespace-nowrap text-foreground/80 sm:text-6xl">
          {[0, 1].map((k) => (
            <div key={k} className="flex gap-14">
              {villages.map((v) => (
                <span key={v.slug} className="flex items-center gap-14">
                  <span>
                    {v.shortName}
                    <em className="ml-4 text-[0.45em] tracking-[0.3em] text-muted-foreground uppercase not-italic">{v.square}</em>
                  </span>
                  <span className="size-2 rotate-45 bg-gold" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ---------- The Four Villages ---------- */}
      <section aria-labelledby="villages-title" className="py-24 sm:py-36">
        <Container className="grid items-start gap-16 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeading
              index="01"
              id="villages-title"
              eyebrow={text(c, "villagesEyebrow")}
              title={text(c, "villagesTitle")}
              lead={text(c, "villagesLead", vars)}
            />
            <Stagger className="mt-14 border-t">
              {villages.map((v) => (
                <StaggerItem key={v.slug} className="border-b">
                  <Link href={`/villages/${v.slug}`} className="group relative flex items-center gap-6 py-6 sm:gap-8">
                    <span aria-hidden className="font-heading text-5xl leading-none font-light italic sm:text-6xl" style={{ color: toneVar(v.tone) }}>
                      {v.order}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-heading text-xl leading-tight transition-colors group-hover:text-primary sm:text-2xl">
                        {v.name}
                      </span>
                      <span className="mt-1.5 block text-xs tracking-[0.18em] text-muted-foreground uppercase">
                        {v.epithet} · {v.subVillages.length} sub-villages · {v.square}
                      </span>
                    </span>
                    <span className="grid size-12 shrink-0 place-items-center rounded-full border transition-all duration-500 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                      <ArrowUpRight className="size-5" aria-hidden />
                    </span>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          {image(c, "villagesImage") && (
            <Reveal className="lg:sticky lg:top-28 lg:col-span-5 lg:col-start-8">
              <figure>
                <div className="reveal-img frame-gold relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-luxe">
                  <CmsImage image={image(c, "villagesImage")!} sizes="(min-width: 1024px) 38vw, 100vw" className="object-cover" />
                  <div className="absolute inset-0 bg-linear-to-t from-uli/70 via-transparent to-transparent" aria-hidden />
                  <figcaption className="absolute right-6 bottom-6 left-6 flex items-end justify-between text-nzu">
                    <span className="font-heading text-2xl font-light italic">One Nomeh</span>
                    <span className="text-[0.65rem] tracking-[0.3em] uppercase">{site.settings.region.split(" · ")[0]}</span>
                  </figcaption>
                </div>
              </figure>
            </Reveal>
          )}
        </Container>
      </section>

      {/* ---------- The journey ---------- */}
      <section aria-labelledby="journey-title" className="relative overflow-hidden bg-secondary py-24 sm:py-36">
        <Container className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading index="02" id="journey-title" eyebrow={text(c, "journeyEyebrow")} title={text(c, "journeyTitle")} />
            {image(c, "journeyImage") && (
              <Reveal as="figure" className="mt-12">
                <div className="reveal-img relative aspect-[16/11] overflow-hidden rounded-[1.75rem] shadow-luxe">
                  <CmsImage
                    image={image(c, "journeyImage")!}
                    sizes="(min-width: 1024px) 36vw, 100vw"
                    className="object-cover sepia-[0.35]"
                  />
                </div>
                <figcaption className="mt-4 text-xs tracking-[0.12em] text-muted-foreground">{text(c, "journeyCaption")}</figcaption>
              </Reveal>
            )}
          </div>
          <div className="space-y-8 text-lg leading-relaxed sm:text-xl lg:col-span-6 lg:col-start-7 lg:pt-28">
            <Reveal>
              <p className="first-letter:float-left first-letter:pr-3 first-letter:font-heading first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-primary">
                {text(c, "journeyP1")}
              </p>
            </Reveal>
            <Reveal>
              <p className="text-muted-foreground">{text(c, "journeyP2")}</p>
            </Reveal>
            <Reveal>
              <blockquote className="relative border-l border-primary/50 py-2 pl-8 font-heading text-3xl leading-snug font-light sm:text-4xl">
                <span aria-hidden className="absolute -top-6 -left-1 font-heading text-8xl leading-none text-primary/25">
                  “
                </span>
                {text(c, "journeyQuote", vars)}
              </blockquote>
            </Reveal>
            <Reveal>
              <Link
                href="/our-story"
                className="group inline-flex min-h-11 items-center gap-3 text-xs font-bold tracking-[0.22em] text-primary uppercase"
              >
                Read the full story
                <span className="h-px w-10 bg-current transition-all duration-500 group-hover:w-16" aria-hidden />
              </Link>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ---------- At a glance ---------- */}
      {facts.length > 0 && (
        <section aria-labelledby="glance-title" className="py-24 sm:py-36">
          <Container>
            <SectionHeading index="03" id="glance-title" eyebrow={text(c, "glanceEyebrow")} title={text(c, "glanceTitle")} />
            <Reveal className="mt-16">
              <dl className="grid border-t sm:grid-cols-2 lg:grid-cols-3">
                {facts.map((f) => (
                  <div key={f._id} className="border-b py-7 sm:pr-8 lg:[&:not(:nth-child(3n))]:border-r lg:[&:not(:nth-child(3n+1))]:pl-8">
                    <dt className="text-[0.68rem] font-semibold tracking-[0.28em] text-muted-foreground uppercase">{f.title}</dt>
                    <dd className="mt-3 font-heading text-2xl font-light">{f.text}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </Container>
        </section>
      )}

      {/* ---------- Land & water ---------- */}
      <section aria-labelledby="land-title" className="relative isolate overflow-hidden bg-uli py-24 text-nzu sm:py-36">
        {image(c, "landImage") && (
          <div className="absolute inset-0 -z-10">
            <CmsImage image={image(c, "landImage")!} decorative sizes="100vw" className="object-cover opacity-50" />
          </div>
        )}
        <div
          className="absolute inset-0 -z-10 bg-linear-to-b from-uli via-uli/85 to-uli/95 lg:bg-linear-to-r lg:from-uli lg:via-uli/85 lg:to-uli/50"
          aria-hidden
        />
        <Container className="relative grid gap-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <Eyebrow index="04" className="text-gold">
              {text(c, "landEyebrow")}
            </Eyebrow>
            <h2 id="land-title" className="mt-6 text-[clamp(2.5rem,5.5vw,4.75rem)] leading-[0.98] font-light tracking-[-0.035em]">
              <Accent>{text(c, "landTitle")}</Accent>
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-nzu/80">{text(c, "landLead", vars)}</p>
            <Link
              href="/our-land"
              className="group mt-10 inline-flex min-h-11 items-center gap-3 text-xs font-bold tracking-[0.22em] text-gold uppercase"
            >
              Explore our land <span className="h-px w-10 bg-current transition-all duration-500 group-hover:w-16" aria-hidden />
            </Link>
          </Reveal>
          <Stagger className="grid gap-px overflow-hidden rounded-3xl border border-nzu/10 bg-nzu/10 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            {land.slice(0, 3).map((f) => (
              <StaggerItem key={f._id} className="bg-uli/80 p-8 backdrop-blur-md">
                <FeatureIcon name={f.meta} className="size-6 text-gold" />
                <h3 className="mt-6 font-heading text-2xl font-light">{f.title}</h3>
                <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-nzu/75">{f.text}</p>
              </StaggerItem>
            ))}
            <StaggerItem className="bg-uli/80 p-8 backdrop-blur-md">
              <FeatureIcon name="people" className="size-6 text-gold" />
              <h3 className="mt-6 font-heading text-2xl font-light">Neighbours</h3>
              <p className="mt-3 text-sm leading-relaxed text-nzu/75">{site.settings.neighbours.join(" · ")}</p>
            </StaggerItem>
          </Stagger>
        </Container>
      </section>

      {/* ---------- Rhythm of the week ---------- */}
      {marketDays.length > 0 && (
        <section aria-labelledby="rhythm-title" className="py-24 sm:py-36">
          <Container>
            <SectionHeading
              index="05"
              id="rhythm-title"
              eyebrow={text(c, "rhythmEyebrow")}
              title={text(c, "rhythmTitle")}
              lead={text(c, "rhythmLead")}
            />
            <Stagger className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border bg-border md:grid-cols-4">
              {marketDays.map((d, i) => (
                <StaggerItem key={d._id} className="group relative bg-card px-6 py-10 text-center">
                  <div className="mx-auto flex h-16 items-end justify-center gap-1.5" aria-hidden>
                    {marketDays.map((_, b) => (
                      <span
                        key={b}
                        className={cn("beat w-1.5 rounded-full", b === i ? "h-16 bg-primary" : "h-10 bg-muted-foreground/35")}
                      />
                    ))}
                  </div>
                  <p className="mt-8 font-heading text-5xl font-light">{d.title}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{d.text}</p>
                  {d.meta && (
                    <p className="mt-4 inline-flex rounded-full border border-primary/40 px-3 py-1 text-[0.62rem] font-bold tracking-[0.22em] text-primary uppercase">
                      {d.meta}
                    </p>
                  )}
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        </section>
      )}

      {/* ---------- Cultural heritage ---------- */}
      {culture.length > 0 && (
        <section aria-labelledby="culture-title" className="bg-secondary py-24 sm:py-36">
          <Container>
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
              <SectionHeading
                index="06"
                id="culture-title"
                eyebrow={text(c, "cultureEyebrow")}
                title={text(c, "cultureTitle")}
                lead={text(c, "cultureLead")}
              />
              <Reveal>
                <Link
                  href="/our-culture"
                  className="group inline-flex min-h-11 shrink-0 items-center gap-3 text-xs font-bold tracking-[0.22em] text-primary uppercase"
                >
                  Discover our culture <span className="h-px w-10 bg-current transition-all duration-500 group-hover:w-16" aria-hidden />
                </Link>
              </Reveal>
            </div>
            <Stagger className="mt-16 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
              {culture.map((item, i) => (
                <StaggerItem
                  key={item._id}
                  className={cn(
                    "card-luxe group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-[1.5rem] bg-uli p-5 text-nzu",
                    i === culture.length - 1 && culture.length % 2 === 1 && "col-span-2 aspect-[16/10] lg:col-span-1 lg:aspect-[3/4]"
                  )}
                >
                  {item.image && (
                    <CmsImage
                      image={item.image}
                      sizes="(min-width: 1024px) 20vw, 50vw"
                      className="-z-10 object-cover transition-transform duration-[1.6s] ease-(--ease-luxe) group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 -z-10 bg-linear-to-t from-uli via-uli/40 via-45% to-transparent" aria-hidden />
                  <span aria-hidden className="absolute top-5 left-5 font-heading text-sm text-gold/90 italic">
                    0{i + 1}
                  </span>
                  <h3 className="font-heading text-2xl font-light sm:text-3xl">{item.subtitle || item.title}</h3>
                  <p className="mt-1 text-xs leading-snug text-nzu/80 sm:text-sm">{item.meta}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        </section>
      )}

      {/* ---------- Latest from the journal ---------- */}
      {posts.length > 0 && (
        <section aria-labelledby="journal-title" className="py-24 sm:py-36">
          <Container>
            <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
              <SectionHeading index="07" id="journal-title" eyebrow="The Journal" title="Latest from *home*" />
              <Reveal>
                <Link href="/blog" className="group inline-flex min-h-11 items-center gap-3 text-xs font-bold tracking-[0.22em] text-primary uppercase">
                  All stories <span className="h-px w-10 bg-current transition-all duration-500 group-hover:w-16" aria-hidden />
                </Link>
              </Reveal>
            </div>
            <Stagger className="mt-16 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => (
                <StaggerItem key={p._id}>
                  <PostCard post={p} />
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        </section>
      )}

      {/* ---------- Questions ---------- */}
      {faqs.length > 0 && (
        <section aria-labelledby="faq-title" className={posts.length > 0 ? "pb-24 sm:pb-36" : "py-24 sm:py-36"}>
          <Container className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHeading index="08" id="faq-title" eyebrow="Questions & Answers" title="Nomeh, *answered*" />
              <Reveal>
                <Link href="/faq" className="group mt-10 inline-flex min-h-11 items-center gap-3 text-xs font-bold tracking-[0.22em] text-primary uppercase">
                  All questions <span className="h-px w-10 bg-current transition-all duration-500 group-hover:w-16" aria-hidden />
                </Link>
              </Reveal>
            </div>
            <div className="border-t lg:col-span-8">
              {faqs.slice(0, 5).map((f, i) => (
                <FaqItem key={f.id} faq={f} open={i === 0} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* ---------- Call to action ---------- */}
      <section aria-labelledby="blog-cta" className="pb-24 sm:pb-36">
        <Container>
          <Reveal className="relative isolate overflow-hidden rounded-[2rem] bg-uli px-7 py-20 text-nzu shadow-luxe sm:rounded-[2.75rem] sm:px-16 sm:py-28">
            {image(c, "blogImage") && (
              <div className="absolute inset-y-0 right-0 -z-10 w-full lg:w-[62%]">
                <CmsImage image={image(c, "blogImage")!} decorative sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover opacity-45 lg:opacity-90" />
                <div
                  className="absolute inset-0 bg-linear-to-t from-uli via-uli/75 to-uli/30 lg:bg-linear-to-r lg:from-uli lg:via-uli/55 lg:to-transparent"
                  aria-hidden
                />
              </div>
            )}
            <div className="noise pointer-events-none absolute inset-0 -z-10 opacity-[0.12]" aria-hidden />
            <div className="relative max-w-xl">
              <h2 id="blog-cta" className="text-[clamp(2.5rem,5.5vw,4.5rem)] leading-[0.98] font-light tracking-[-0.035em]">
                <Accent>{text(c, "blogTitle")}</Accent>
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-nzu/85">{text(c, "blogLead")}</p>
              <Link
                href="/blog"
                className="group mt-10 inline-flex h-14 items-center gap-3 rounded-full bg-nzu px-8 text-xs font-bold tracking-[0.2em] text-uli uppercase transition-all duration-500 hover:-translate-y-0.5 hover:bg-gold"
              >
                Read the journal <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  )
}
