import Link from "next/link"
import { cn } from "@/lib/utils"
import { SITE_URL } from "@/lib/site"
import { jsonLdHtml } from "@/lib/structured-data"
import type { CmsImage as CmsImageType } from "@/convex/lib/validators"
import { Reveal } from "@/components/motion"
import { EmergingPhoto } from "@/components/emerging-photo"
import { Accent } from "@/components/site/accent"

export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[90rem] px-5 sm:px-8 lg:px-12", className)}>{children}</div>
}

export function Eyebrow({
  children,
  index,
  className,
}: {
  children: React.ReactNode
  index?: string
  className?: string
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-4 text-[0.7rem] font-semibold uppercase tracking-[0.38em] text-primary",
        className
      )}
    >
      {index && <span className="eyebrow-index font-heading text-sm tracking-normal normal-case italic">{index}</span>}
      <span aria-hidden className="h-px w-10 bg-current opacity-60" />
      {children}
    </p>
  )
}

export function SectionHeading({
  eyebrow,
  index,
  title,
  lead,
  className,
  as: Tag = "h2",
  id,
  align = "left",
}: {
  eyebrow: string
  index?: string
  title: string
  lead?: React.ReactNode
  className?: string
  as?: "h1" | "h2"
  id?: string
  align?: "left" | "center"
}) {
  return (
    <Reveal className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      <Eyebrow index={index} className={align === "center" ? "justify-center" : undefined}>
        {eyebrow}
      </Eyebrow>
      <Tag
        id={id}
        className="mt-6 text-[clamp(2.5rem,5.5vw,4.75rem)] leading-[0.98] font-light tracking-[-0.035em]"
      >
        <Accent>{title}</Accent>
      </Tag>
      {lead && <p className="mt-6 text-lg leading-relaxed text-muted-foreground sm:text-xl">{lead}</p>}
    </Reveal>
  )
}

export type Crumb = { href?: string; label: string }

/** BreadcrumbList structured data. The last crumb (the current page) may omit its URL. */
export function BreadcrumbJsonLd({ items }: { items: Crumb[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: `${SITE_URL}${c.href === "/" ? "" : c.href}` } : {}),
    })),
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(data) }} />
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-2 text-xs tracking-[0.2em] text-nzu/70 uppercase">
        {items.map((c, i) => (
          <li key={c.label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden className="text-gold/60">/</span>}
            {c.href ? (
              <Link href={c.href} className="inline-flex min-h-11 items-center hover:text-gold">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-nzu">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function PageHero({
  eyebrow,
  title,
  lead,
  image,
  position,
  crumbs,
  children,
}: {
  eyebrow: string
  title: string
  lead: React.ReactNode
  image?: CmsImageType
  position?: string
  crumbs?: Crumb[]
  children?: React.ReactNode
}) {
  return (
    <section className="relative isolate overflow-hidden bg-uli text-nzu">
      {image && (
        <EmergingPhoto
          image={image}
          preload
          position={position}
          className="h-[58svh] max-h-[36rem] lg:w-[60%]"
        />
      )}
      <div className="noise pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden />
      <Container
        className={cn(
          "relative flex flex-col justify-end pb-16 lg:justify-center lg:pt-36 lg:pb-24",
          image ? "min-h-160 pt-[38svh] lg:min-h-184" : "min-h-112 pt-36"
        )}
      >
        {crumbs && (
          <div className="rise mb-6">
            <Breadcrumbs items={crumbs} />
            <BreadcrumbJsonLd items={crumbs} />
          </div>
        )}
        <div className="max-w-3xl">
          <p className="rise flex items-center gap-4 text-[0.68rem] font-semibold uppercase tracking-[0.42em] text-gold">
            <span aria-hidden className="h-px w-12 bg-linear-to-r from-transparent to-gold" />
            {eyebrow}
          </p>
          <h1 className="rise mt-6 text-[clamp(3.2rem,10vw,7.5rem)] leading-[0.9] font-light tracking-[-0.045em] [animation-delay:120ms]">
            <Accent>{title}</Accent>
          </h1>
          <p className="rise mt-8 max-w-xl text-base leading-relaxed text-nzu/80 [animation-delay:240ms] sm:text-lg lg:text-xl">
            {lead}
          </p>
          {children}
        </div>
      </Container>
      <div className="hairline absolute inset-x-0 bottom-0 h-px" aria-hidden />
    </section>
  )
}
