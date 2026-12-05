import type { Metadata } from "next"
import Link from "next/link"
import { getPage, getPosts, image, plain, text } from "@/lib/cms"
import { PAGE_KEYWORDS, pageMetadata } from "@/lib/seo"
import { formatDate, isoDate } from "@/lib/site"
import { Container, PageHero } from "@/components/section"
import { Reveal, Stagger, StaggerItem } from "@/components/motion"
import { CmsImage } from "@/components/site/cms-image"
import { PostCard } from "@/components/site/post-card"

export async function generateMetadata(): Promise<Metadata> {
  const c = await getPage("blog")
  const meta = await pageMetadata({
    title: plain(text(c, "seoTitle")),
    description: text(c, "seoDescription"),
    path: "/blog",
    keywords: PAGE_KEYWORDS.blog,
  })
  return { ...meta, alternates: { ...meta.alternates, types: { "application/rss+xml": "/blog/rss.xml" } } }
}

export default async function BlogPage() {
  const [c, posts] = await Promise.all([getPage("blog"), getPosts()])
  const [lead, ...rest] = [...posts].sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false))

  return (
    <>
      <PageHero
        eyebrow={text(c, "heroEyebrow")}
        title={text(c, "heroTitle")}
        lead={text(c, "heroLead")}
        image={image(c, "heroImage")}
        position={text(c, "heroPosition")}
        crumbs={[{ href: "/", label: "Home" }, { label: "Journal" }]}
      />

      <section className="py-24 sm:py-32" aria-label="Stories">
        <Container>
          {!lead ? (
            <p className="py-20 text-center text-lg text-muted-foreground">No stories yet. Check back soon.</p>
          ) : (
            <>
              <Reveal as="article" className="group relative grid items-center gap-10 border-b pb-20 lg:grid-cols-12">
                <div className="relative aspect-[16/10] overflow-hidden rounded-[2rem] bg-uli lg:col-span-7">
                  {lead.cover ? (
                    <CmsImage
                      image={lead.cover}
                      decorative
                      preload
                      sizes="(min-width: 1024px) 55vw, 100vw"
                      className="object-cover transition-transform duration-[1.6s] ease-(--ease-luxe) group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_30%_20%,oklch(0.3_0.05_62),var(--uli)_70%)]">
                      <span aria-hidden className="uli-texture absolute inset-0 opacity-[0.08]" />
                      <span aria-hidden className="relative font-heading text-[10rem] font-light text-gold/80 italic">
                        {lead.title.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
                <div className="lg:col-span-5">
                  <p className="flex items-center gap-3 text-[0.65rem] font-semibold tracking-[0.3em] text-primary uppercase">
                    <span>Latest</span>
                    <span aria-hidden className="h-px w-8 bg-current" />
                    <span>{lead.tag}</span>
                  </p>
                  <h2 className="mt-5 text-[clamp(2.2rem,4vw,3.5rem)] leading-[1.02] font-light tracking-[-0.03em]">
                    <Link href={`/blog/${lead.slug}`} className="after:absolute after:inset-0 group-hover:text-primary">
                      {lead.title}
                    </Link>
                  </h2>
                  <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{lead.excerpt}</p>
                  {lead.publishedAt && (
                    <time dateTime={isoDate(lead.publishedAt)} className="mt-6 block text-xs tracking-[0.15em] text-muted-foreground uppercase">
                      {formatDate(lead.publishedAt)}
                    </time>
                  )}
                </div>
              </Reveal>

              {rest.length > 0 && (
                <Stagger className="mt-20 grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
                  {rest.map((post) => (
                    <StaggerItem key={post._id}>
                      <PostCard post={post} headingLevel="h2" />
                    </StaggerItem>
                  ))}
                </Stagger>
              )}
            </>
          )}
        </Container>
      </section>
    </>
  )
}
