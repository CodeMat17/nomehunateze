import { SITE_URL } from "@/lib/site"

/*
  schema.org identifiers for the community structure. Every page emits JSON-LD
  that refers to the same nodes by "@id", so search engines can join them into
  one graph:

    Nomeh Unateze (#place)
      └ containsPlace → 4 ancestral villages (/villages/<slug>#place)
          └ containsPlace → sub-villages (/villages/<slug>#<sub-village>)

  The community node itself is defined once, in app/(site)/layout.tsx.
*/

export const COMMUNITY_ID = `${SITE_URL}/#place`
export const ORG_ID = `${SITE_URL}/#org`

export const villageUrl = (slug: string) => `${SITE_URL}/villages/${slug}`
export const villageId = (slug: string) => `${villageUrl(slug)}#place`

const subVillageId = (slug: string, name: string) =>
  `${villageUrl(slug)}#${name.toLowerCase().normalize("NFKD").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "")}`

const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"]

type VillageLike = {
  slug: string
  order: number
  name: string
  shortName: string
  epithet: string
  square: string
  summary: string
  subVillages: string[]
  image?: { src: string }
}

/** A full Place node for one ancestral village, with its sub-villages. */
export function villagePlace(v: VillageLike, count: number, communityName: string) {
  const id = villageId(v.slug)
  const image = v.image ? (v.image.src.startsWith("http") ? v.image.src : `${SITE_URL}${v.image.src}`) : undefined
  return {
    "@type": "Place",
    "@id": id,
    name: v.name,
    alternateName: [v.shortName, `${v.shortName}, ${communityName}`],
    description: v.summary,
    url: villageUrl(v.slug),
    ...(image ? { image } : {}),
    containedInPlace: { "@id": COMMUNITY_ID },
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "Seniority",
        value: `${v.order} of ${count}`,
        description: `The ${ORDINALS[v.order - 1] ?? `#${v.order}`} of the ${count} ancestral villages of ${communityName}`,
      },
      { "@type": "PropertyValue", name: "Village square", value: v.square },
      { "@type": "PropertyValue", name: "Number of sub-villages", value: v.subVillages.length },
    ],
    containsPlace: v.subVillages.map((name) => ({
      "@type": "Place",
      "@id": subVillageId(v.slug, name),
      name,
      description: `A sub-village of ${v.name}, one of the ${count} ancestral villages of ${communityName}.`,
      containedInPlace: { "@id": id },
    })),
  }
}

/** Serialises JSON-LD for a <script> tag, escaping "<" so content cannot close the tag. */
export const jsonLdHtml = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c")
