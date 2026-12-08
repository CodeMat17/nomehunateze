import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { ScrollProgress } from "@/components/motion"
import { getSite } from "@/lib/cms"
import { SITE_URL } from "@/lib/site"
import { COMMUNITY_ID, ORG_ID, jsonLdHtml, villageId, villageUrl } from "@/lib/structured-data"

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { settings, villages, totalSubVillages } = await getSite()

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Place",
        "@id": COMMUNITY_ID,
        name: settings.siteName,
        alternateName: ["Nomeh", `${settings.siteName} Community`],
        description: settings.description,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Nomeh",
          addressRegion: "Enugu State",
          addressCountry: "NG",
        },
        containedInPlace: { "@type": "AdministrativeArea", name: "Nkanu East Local Government Area" },
        // Full village nodes (with sub-villages) are on /villages and each village page; here they are
        // referenced by the same @id so every page describes one connected structure.
        containsPlace: villages.map((v) => ({ "@type": "Place", "@id": villageId(v.slug), name: v.name, url: villageUrl(v.slug) })),
        additionalProperty: [
          { "@type": "PropertyValue", name: "Ancestral villages", value: villages.length },
          { "@type": "PropertyValue", name: "Recognized sub-villages", value: totalSubVillages },
          { "@type": "PropertyValue", name: "Neighbouring communities", value: settings.neighbours.join(", ") },
        ],
      },
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: `${settings.siteName} Heritage`,
        description: settings.footerNote,
        url: SITE_URL,
        slogan: `${settings.motto} — ${settings.mottoMeaning}`,
        areaServed: { "@id": COMMUNITY_ID },
        knowsAbout: [
          `History of ${settings.siteName}`,
          ...villages.map((v) => v.name),
          "Nkanu East",
          "Igbo culture",
          "Igbo oral history",
        ],
        logo: `${SITE_URL}/logo.webp`,
        ...(settings.contactEmail ? { email: settings.contactEmail } : {}),
        sameAs: Object.values(settings.socials).filter(Boolean),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: settings.siteName,
        description: settings.description,
        inLanguage: "en-NG",
        publisher: { "@id": ORG_ID },
        about: { "@id": COMMUNITY_ID },
      },
    ],
  }

  return (
    <>
      <a
        href="#main"
        className="sr-only z-70 rounded-full bg-gold px-5 py-3 font-medium text-uli focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }}
      />
      <ScrollProgress />
      <SiteHeader region={settings.region} announcement={settings.announcement} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} villages={villages} totalSubVillages={totalSubVillages} />
    </>
  )
}
