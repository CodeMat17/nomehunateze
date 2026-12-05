import type { Metadata } from "next"
import { getCredits, getPage, plain, text } from "@/lib/cms"
import { PAGE_KEYWORDS, pageMetadata } from "@/lib/seo"
import { Container, PageHero } from "@/components/section"
import { Stagger, StaggerItem } from "@/components/motion"
import { CmsImage } from "@/components/site/cms-image"

export async function generateMetadata(): Promise<Metadata> {
  const c = await getPage("credits")
  return pageMetadata({
    title: plain(text(c, "seoTitle")),
    description: text(c, "seoDescription"),
    path: "/credits",
    keywords: PAGE_KEYWORDS["credits"],
  })
}

export default async function CreditsPage() {
  const [c, credits] = await Promise.all([getPage("credits"), getCredits()])

  return (
    <>
      <PageHero
        eyebrow={text(c, "heroEyebrow")}
        title={text(c, "heroTitle")}
        lead={text(c, "heroLead")}
        crumbs={[{ href: "/", label: "Home" }, { label: "Photo Credits" }]}
      />
      <section className="py-24 sm:py-32" aria-label="Credits">
        <Container>
          {credits.length === 0 ? (
            <p className="text-center text-muted-foreground">No credited photographs yet.</p>
          ) : (
            <Stagger className="grid gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {credits.map((p) => (
                <StaggerItem key={p._id} className="flex gap-5 bg-card p-5">
                  <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted">
                    <CmsImage image={p} decorative sizes="6rem" className="object-cover" />
                  </div>
                  <div className="min-w-0 text-sm">
                    <p className="line-clamp-2 font-medium">{p.alt}</p>
                    <p className="mt-2 text-muted-foreground">
                      {p.credit}
                      {p.license && (
                        <>
                          {" · "}
                          {p.sourceUrl ? (
                            <a href={p.sourceUrl} className="text-primary underline-offset-4 hover:underline" rel="noopener">
                              {p.license}
                            </a>
                          ) : (
                            p.license
                          )}
                        </>
                      )}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </Container>
      </section>
    </>
  )
}
