import type { Metadata } from "next"
import { getCollection, getPage, image, plain, text } from "@/lib/cms"
import { PAGE_KEYWORDS, pageMetadata } from "@/lib/seo"
import { cn } from "@/lib/utils"
import { Container, PageHero, SectionHeading } from "@/components/section"
import { Reveal, Stagger, StaggerItem } from "@/components/motion"
import { CmsImage } from "@/components/site/cms-image"

export async function generateMetadata(): Promise<Metadata> {
  const c = await getPage("our-culture")
  return pageMetadata({
    title: plain(text(c, "seoTitle")),
    description: text(c, "seoDescription"),
    path: "/our-culture",
    keywords: PAGE_KEYWORDS["our-culture"],
  })
}

const STATUS_STYLE: Record<string, string> = {
  Urgent: "border-destructive/40 text-destructive",
  "At Risk": "border-warning/50 text-warning",
  "In Progress": "border-primary/40 text-primary",
  Digitized: "border-success/50 text-success",
}

export default async function OurCulturePage() {
  const [c, artifacts, preservation] = await Promise.all([
    getPage("our-culture"),
    getCollection("culture"),
    getCollection("preservation"),
  ])

  return (
    <>
      <PageHero
        eyebrow={text(c, "heroEyebrow")}
        title={text(c, "heroTitle")}
        lead={text(c, "heroLead")}
        image={image(c, "heroImage")}
        position={text(c, "heroPosition")}
        crumbs={[{ href: "/", label: "Home" }, { label: "Our Culture" }]}
      />

      <section className="py-24 sm:py-36" aria-labelledby="artifacts">
        <Container>
          <SectionHeading index="01" id="artifacts" eyebrow={text(c, "artifactsEyebrow")} title={text(c, "artifactsTitle")} />
          <div className="mt-20 space-y-24 sm:space-y-32">
            {artifacts.map((a, i) => (
              <Reveal key={a._id} as="article" className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
                {a.image && (
                  <div className={cn("lg:col-span-5", i % 2 && "lg:order-2 lg:col-start-8")}>
                    <div className="reveal-img frame-gold relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-uli shadow-luxe">
                      <CmsImage image={a.image} sizes="(min-width: 1024px) 38vw, 100vw" className="object-cover" />
                    </div>
                  </div>
                )}
                <div className={cn("lg:col-span-6", i % 2 ? "lg:col-start-1 lg:row-start-1" : "lg:col-start-7")}>
                  <span aria-hidden className="font-heading text-8xl leading-none font-light text-primary/20 italic">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h2 className="mt-4 text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.02] font-light tracking-[-0.03em]">{a.title}</h2>
                  <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">{a.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {preservation.length > 0 && (
        <section className="bg-secondary py-24 sm:py-36" aria-labelledby="preservation">
          <Container>
            <SectionHeading
              index="02"
              id="preservation"
              eyebrow={text(c, "preservationEyebrow")}
              title={text(c, "preservationTitle")}
              lead={text(c, "preservationLead")}
            />
            <Stagger className="mt-16 grid gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2">
              {preservation.map((p) => (
                <StaggerItem key={p._id} className="flex min-h-24 items-center justify-between gap-6 bg-card px-7 py-6">
                  <span>
                    <span className="block font-heading text-xl font-light">{p.title}</span>
                    {p.text && <span className="mt-1 block text-sm text-muted-foreground">{p.text}</span>}
                  </span>
                  {p.meta && (
                    <span
                      className={cn(
                        "shrink-0 rounded-full border px-3 py-1 text-[0.62rem] font-bold tracking-[0.2em] uppercase",
                        STATUS_STYLE[p.meta] ?? "border-border text-muted-foreground"
                      )}
                    >
                      {p.meta}
                    </span>
                  )}
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        </section>
      )}
    </>
  )
}
