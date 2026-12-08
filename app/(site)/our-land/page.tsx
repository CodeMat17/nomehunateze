import type { Metadata } from "next"
import { Compass } from "lucide-react"
import { getCollection, getPage, getSite, image, plain, text } from "@/lib/cms"
import { PAGE_KEYWORDS, pageMetadata } from "@/lib/seo"
import { Container, PageHero, SectionHeading } from "@/components/section"
import { Reveal, Stagger, StaggerItem } from "@/components/motion"
import { CmsImage } from "@/components/site/cms-image"
import { FeatureIcon } from "@/components/site/feature-icon"

export async function generateMetadata(): Promise<Metadata> {
  const c = await getPage("our-land")
  return pageMetadata({
    title: plain(text(c, "seoTitle")),
    description: text(c, "seoDescription"),
    path: "/our-land",
    keywords: PAGE_KEYWORDS["our-land"],
  })
}

const PLACEMENT: Record<string, string> = {
  North: "top-0 left-1/2 -translate-x-1/2 text-center",
  South: "bottom-0 left-1/2 -translate-x-1/2 text-center",
  East: "top-1/2 right-0 -translate-y-1/2 text-right",
  West: "top-1/2 left-0 -translate-y-1/2",
  Northeast: "top-[4%] right-0 text-right",
  Northwest: "top-[4%] left-0",
  Southeast: "bottom-[4%] right-0 text-right",
  Southwest: "bottom-[4%] left-0",
}

export default async function OurLandPage() {
  const [c, site, borders, features] = await Promise.all([
    getPage("our-land"),
    getSite(),
    getCollection("borders"),
    getCollection("landFeatures"),
  ])
  const vars = { subVillages: site.totalSubVillages, neighbours: site.settings.neighbours.join(", ") }
  const heritageImage = image(c, "heritageImage")

  return (
    <>
      <PageHero
        eyebrow={text(c, "heroEyebrow")}
        title={text(c, "heroTitle")}
        lead={text(c, "heroLead", vars)}
        image={image(c, "heroImage")}
        position={text(c, "heroPosition")}
        crumbs={[{ href: "/", label: "Home" }, { label: "Our Land" }]}
      />

      <section className="py-24 sm:py-36" aria-labelledby="neighbours">
        <Container className="grid items-center gap-16 lg:grid-cols-12">
          <SectionHeading
            className="lg:col-span-6"
            index="01"
            id="neighbours"
            eyebrow={text(c, "neighboursEyebrow")}
            title={text(c, "neighboursTitle")}
            lead={text(c, "neighboursLead", vars)}
          />
          <Reveal className="lg:col-span-5 lg:col-start-8">
            <div className="relative mx-auto aspect-square w-full max-w-md">
              <div className="absolute inset-[14%] rounded-full border border-dashed border-primary/30" aria-hidden />
              <div className="absolute inset-[26%] grid place-items-center rounded-full bg-uli text-center text-nzu shadow-luxe">
                <div>
                  <Compass className="mx-auto size-6 text-gold" aria-hidden />
                  <p className="mt-2 font-heading text-3xl font-light">Nomeh</p>
                </div>
              </div>
              <ul aria-label="Neighbouring communities">
                {/* Neighbours sharing a direction are shown together, e.g. "Oduma · Ogbaku". */}
                {Object.entries(Object.groupBy(borders, (b) => b.subtitle ?? "")).map(([direction, group]) => (
                  <li key={direction} className={`absolute ${PLACEMENT[direction] ?? "hidden"}`}>
                    <span className="block text-[0.62rem] tracking-[0.3em] text-muted-foreground uppercase">{direction}</span>
                    <span className="font-heading text-2xl font-light text-primary">
                      {group?.map((b) => b.title).join(" · ")}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="bg-secondary py-24 sm:py-36" aria-labelledby="heritage">
        <Container>
          <SectionHeading index="02" id="heritage" eyebrow={text(c, "heritageEyebrow")} title={text(c, "heritageTitle")} />
          <div className="mt-16 grid gap-10 lg:grid-cols-12">
            {heritageImage && (
              <Reveal className="lg:col-span-5">
                <div className="reveal-img relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-luxe lg:sticky lg:top-28">
                  <CmsImage image={heritageImage} sizes="(min-width: 1024px) 38vw, 100vw" className="object-cover" />
                </div>
              </Reveal>
            )}
            <Stagger className="grid gap-px self-start overflow-hidden rounded-3xl border bg-border lg:col-span-7">
              {features.map((f, i) => (
                <StaggerItem key={f._id} className="flex flex-col gap-6 bg-card p-8 sm:flex-row sm:p-10">
                  <span className="grid size-14 shrink-0 place-items-center rounded-full border border-primary/30 text-primary">
                    <FeatureIcon name={f.meta} className="size-6" />
                  </span>
                  <div>
                    <p className="text-[0.65rem] font-semibold tracking-[0.3em] text-muted-foreground uppercase">
                      {String(i + 1).padStart(2, "0")} · {f.subtitle}
                    </p>
                    <h3 className="mt-2 font-heading text-3xl font-light">{f.title}</h3>
                    <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{f.text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </Container>
      </section>
    </>
  )
}
