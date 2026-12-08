import Image from "next/image"
import Link from "next/link"
import { nav } from "@/lib/site"
import type { SiteSettings } from "@/convex/lib/validators"
import { isWebUrl } from "@/convex/lib/url"

type Village = { slug: string; order: number; name: string }

const SOCIAL_LABELS: Record<string, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  x: "X (Twitter)",
  youtube: "YouTube",
  whatsapp: "WhatsApp",
}

export function SiteFooter({
  settings,
  villages,
  totalSubVillages,
}: {
  settings: SiteSettings
  villages: Village[]
  totalSubVillages: number
}) {
  // Only http(s) links are rendered, even if an unsafe one reached the database.
  const socials = Object.entries(settings.socials).filter((entry): entry is [string, string] => !!entry[1] && isWebUrl(entry[1]))
  return (
    <footer className="relative mt-auto overflow-hidden bg-uli text-nzu">
      <div className="hairline h-px w-full" aria-hidden />
      <div className="uli-texture pointer-events-none absolute inset-0 opacity-[0.03]" aria-hidden />
      <div className="noise pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden />

      <div className="relative mx-auto max-w-360 px-5 pt-24 pb-10 sm:px-8 lg:px-12">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-4">
              <Image src="/logo.webp" alt="" width={64} height={64} className="size-16 rounded-full object-contain" />
              <p className="font-heading text-3xl leading-none font-light tracking-[-0.03em]">
                {settings.siteName.split(" ")[0]}{" "}
                <span className="accent">{settings.siteName.split(" ").slice(1).join(" ")}</span>
              </p>
            </div>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-nzu/75">
              An ancient Igbo community in {settings.region.replace(/ · /g, ", ")} — founded upon four ancestral villages and{" "}
              {totalSubVillages} recognized sub-villages. Bordered by {settings.neighbours.join(", ")}.
            </p>
            <figure className="mt-10 border-l border-gold/40 pl-5">
              <blockquote className="font-heading text-2xl font-light text-gold italic">{settings.motto}</blockquote>
              <figcaption className="mt-1 text-sm text-nzu/70">{settings.mottoMeaning}</figcaption>
            </figure>
          </div>

          <nav aria-label="The four villages" className="lg:col-span-3 lg:col-start-7">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.3em] text-gold">The Four Villages</p>
            <ul className="mt-5">
              {villages.map((v) => (
                <li key={v.slug}>
                  <Link
                    href={`/villages/${v.slug}`}
                    className="inline-flex min-h-11 items-center gap-3 text-sm text-nzu/85 transition-colors hover:text-gold"
                  >
                    <span className="font-heading text-gold/70 italic">{v.order}</span> {v.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer" className="lg:col-span-2">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.3em] text-gold">Explore</p>
            <ul className="mt-5">
              {[...nav, { href: "/faq", label: "FAQs" }].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="inline-flex min-h-11 items-center text-sm text-nzu/85 transition-colors hover:text-gold">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {(socials.length > 0 || settings.contactEmail) && (
            <div className="lg:col-span-2">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.3em] text-gold">Connect</p>
              <ul className="mt-5">
                {settings.contactEmail && (
                  <li>
                    <a href={`mailto:${settings.contactEmail}`} className="inline-flex min-h-11 items-center text-sm break-all text-nzu/85 hover:text-gold">
                      {settings.contactEmail}
                    </a>
                  </li>
                )}
                {socials.map(([key, url]) => (
                  <li key={key}>
                    <a href={url} rel="noopener me" className="inline-flex min-h-11 items-center text-sm text-nzu/85 hover:text-gold">
                      {SOCIAL_LABELS[key] ?? key}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <p
          aria-hidden
          className="pointer-events-none mt-20 font-heading text-[clamp(5rem,22vw,20rem)] leading-[0.8] font-light tracking-[-0.06em] text-nzu/[0.06] select-none"
        >
          Nomeh
        </p>

        <div className="mt-8 flex flex-col gap-3 border-t border-nzu/10 pt-6 text-xs text-nzu/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.siteName} Heritage. {settings.footerNote}
          </p>
          {/* <p className="flex gap-6">
            <Link href="/sign-in" rel="nofollow" className="inline-flex min-h-11 items-center underline-offset-4 hover:text-gold hover:underline">
              Staff sign in
            </Link>
          </p> */}
        </div>
      </div>
    </footer>
  )
}
