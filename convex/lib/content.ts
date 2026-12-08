/*
  The content model shared by the public site, the CMS dashboard and the seed.

  Every public page is described by a PageDef: groups of typed fields, each with
  a default. Stored page content is merged over these defaults, so the site
  always renders — even before anything has been edited — and new fields can be
  added here without a migration.

  In titles, wrap words in *asterisks* to set them in the accent style.
*/
import { photos, type Photo } from "./photos"
import type { CmsImage, CollectionKey, PageValue, SiteSettings } from "./validators"

export const img = (p: Photo, alt = p.alt): CmsImage => ({ src: p.src, width: p.width, height: p.height, alt })

export type FieldType = "text" | "textarea" | "image"
export type FieldDef = { key: string; label: string; type: FieldType; help?: string; default: PageValue }
export type PageDef = {
  key: PageKey
  label: string
  path: string
  description: string
  groups: { title: string; fields: FieldDef[] }[]
}

const t = (key: string, label: string, value: string, help?: string): FieldDef => ({
  key,
  label,
  type: "text",
  default: value,
  help,
})
const ta = (key: string, label: string, value: string, help?: string): FieldDef => ({
  key,
  label,
  type: "textarea",
  default: value,
  help,
})
const im = (key: string, label: string, value: CmsImage, help?: string): FieldDef => ({
  key,
  label,
  type: "image",
  default: value,
  help,
})

const seo = (title: string, description: string) => ({
  title: "Search & sharing",
  fields: [
    t("seoTitle", "SEO title", title, "Shown in search results and browser tabs. Aim for 50–60 characters."),
    ta("seoDescription", "Meta description", description, "Shown under the title in search results. Aim for 140–160 characters."),
  ],
})

const hero = (eyebrow: string, title: string, lead: string, image: CmsImage, position = "center") => ({
  title: "Hero",
  fields: [
    t("heroEyebrow", "Eyebrow", eyebrow),
    t("heroTitle", "Title", title, "Wrap words in *asterisks* to set them in bronze."),
    ta("heroLead", "Lead paragraph", lead),
    im("heroImage", "Hero image", image),
    t("heroPosition", "Image focal point", position, "CSS object-position, e.g. “50% 30%”."),
  ],
})

export const PAGE_KEYS = ["home", "our-story", "villages", "our-land", "our-culture", "blog", "faq"] as const
export type PageKey = (typeof PAGE_KEYS)[number]

export const PAGE_DEFS: Record<PageKey, PageDef> = {
  home: {
    key: "home",
    label: "Home",
    path: "/",
    description: "The front door of the website.",
    groups: [
      {
        title: "Hero",
        fields: [
          t("heroEyebrow", "Eyebrow", "Nkanu East · Enugu State"),
          t("heroTitle", "Title", "Nomeh", "The community name, set large."),
          t("heroTitleAccent", "Title accent", "Unateze", "Set in bronze italic beneath the title."),
          ta(
            "heroLead",
            "Lead paragraph",
            "One people. Four ancestral villages. {subVillages} sub-villages. The living story of an ancient Igbo community — from the journey out of Ogugu-Eze to the banks of the Nvuna River.",
            "{subVillages} is replaced with the live count."
          ),
          im("heroImage", "Hero image", img(photos.heroDancers)),
          t("heroPosition", "Image focal point", "58% 25%"),
          t("primaryCta", "Primary button", "Explore the Four Villages"),
          t("secondaryCta", "Secondary button", "Read Our Story"),
          t("heroNoteTitle", "Floating note — title", "Drum, ọja and ogene"),
          t("heroNoteText", "Floating note — text", "The music that gathers the people"),
        ],
      },
      {
        title: "The four villages",
        fields: [
          t("villagesEyebrow", "Eyebrow", "The Structure of Nomeh"),
          t("villagesTitle", "Title", "Founded upon *four* ancestral villages"),
          ta(
            "villagesLead",
            "Lead",
            "The traditional structure of Nomeh Unateze rests on four ancestral villages. Like the four market days that make one Igbo week, the four villages make one Nomeh. Together they hold {subVillages} recognized sub-villages, and each has its own village square."
          ),
          im("villagesImage", "Image", img(photos.villageAerial)),
        ],
      },
      {
        title: "The journey",
        fields: [
          t("journeyEyebrow", "Eyebrow", "From Ogugu-Eze"),
          t("journeyTitle", "Title", "A journey of ancestry, settlement and *identity*"),
          ta(
            "journeyP1",
            "First paragraph",
            "The history of Nomeh Unateze begins with Ogugu-Eze, traditionally remembered as part of Ogwugwu in Agbaogugu, in present-day Awgu Local Government Area of Enugu State — the homeland from which our people began their journey."
          ),
          ta(
            "journeyP2",
            "Second paragraph",
            "The migration is remembered through ancestral names, family histories, movement through different places and the gradual establishment of new settlements. Historical and academic writings also connect Nomeh Unateze and Nara Unateze with Ogugu-Eze, supporting this element of our oral tradition."
          ),
          ta(
            "journeyQuote",
            "Pull quote",
            "In time, settlement produced the distinctive organization of Nomeh — four ancestral villages and their {subVillages} recognized sub-villages."
          ),
          im("journeyImage", "Image", img(photos.basdenMarket)),
          t("journeyCaption", "Image caption", "Eke market in the early twentieth century."),
        ],
      },
      {
        title: "At a glance",
        fields: [
          t("glanceEyebrow", "Eyebrow", "Nomeh at a Glance"),
          t("glanceTitle", "Title", "A community shaped by land, water and *lineage*"),
        ],
      },
      {
        title: "Land & water",
        fields: [
          t("landEyebrow", "Eyebrow", "Land & Natural Heritage"),
          t("landTitle", "Title", "The Nvuna River and a level, *fruitful* land"),
          ta(
            "landLead",
            "Lead",
            "Nomeh lies in a predominantly level landscape that has long supported settlement, farming and movement between neighbouring communities. The Nvuna River and other streams have shaped the life, work and settlement of our people."
          ),
          im("landImage", "Background image", img(photos.landAerial)),
        ],
      },
      {
        title: "Rhythm of the week",
        fields: [
          t("rhythmEyebrow", "Eyebrow", "Izu — The Igbo Week"),
          t("rhythmTitle", "Title", "Four days. Four villages. *One rhythm.*"),
          ta(
            "rhythmLead",
            "Lead",
            "Nomeh keeps the ancient four-day Igbo market week. Eke is the principal market day, drawing trade from Nomeh and beyond."
          ),
        ],
      },
      {
        title: "Culture",
        fields: [
          t("cultureEyebrow", "Eyebrow", "Cultural Heritage"),
          t("cultureTitle", "Title", "The objects that carry our *memory*"),
          ta(
            "cultureLead",
            "Lead",
            "Ancestral symbols of the Igbo world — the kola bowl that opens every gathering, the ogene that calls the people, the udu, the ikenga and the masked ancestors."
          ),
        ],
      },
      {
        title: "Journal call-to-action",
        fields: [
          t("blogTitle", "Title", "News and notes from *home*."),
          ta(
            "blogLead",
            "Lead",
            "Community updates, stories from elders and reflections on life in Uhuafor, Amigbo, Ime-ama and Amukabi — for our people at home and abroad."
          ),
          im("blogImage", "Background image", img(photos.redCapChiefs)),
        ],
      },
      seo(
        "Nomeh Unateze — The Community of Four Ancestral Villages",
        "Nomeh Unateze is an ancient Igbo community in Nkanu East, Enugu State, founded upon four ancestral villages and 37 sub-villages. Discover its history, land and heritage."
      ),
    ],
  },
  "our-story": {
    key: "our-story",
    label: "Our Story",
    path: "/our-story",
    description: "History, migration and the timeline of Nomeh.",
    groups: [
      hero(
        "Our Story",
        "From *Ogugu-Eze*",
        "The ancestral journey of Nomeh Unateze — a story of migration and settlement, and of how a people transformed a new homeland into a community with its own identity, institutions and traditions.",
        img(photos.redCapChiefs)
      ),
      {
        title: "Introduction",
        fields: [
          t("introEyebrow", "Eyebrow", "Nomeh Unateze at a Glance"),
          t("introTitle", "Title", "An ancient Igbo *community*"),
          ta(
            "introP1",
            "First paragraph",
            "Nomeh Unateze is an ancient Igbo community in Nkanu East Local Government Area of Enugu State, Nigeria. It lies in a predominantly level landscape and shares boundaries with five communities: Nenwe, Oduma, Ogbaku, Mburubu and Ugbawka. Its geographical setting has historically supported settlement, farming and movement between neighbouring communities."
          ),
          ta(
            "introP2",
            "Second paragraph",
            "From its ancestral origins to its present-day communities, Nomeh has developed a distinctive social and traditional identity, preserved through its villages, lineages, customs, institutions and communal life."
          ),
        ],
      },
      {
        title: "Timeline",
        fields: [
          t("timelineEyebrow", "Eyebrow", "Timeline"),
          t("timelineTitle", "Title", "The journey of *Nomeh*", "Timeline items are edited under Collections → Timeline."),
        ],
      },
      {
        title: "Sources",
        fields: [
          t("sourcesEyebrow", "Eyebrow", "A note on sources"),
          ta(
            "sourcesText",
            "Text",
            "The detailed genealogy and the different stages of the migration remain matters best preserved through community memory and further documentation. This history records Ogugu-Eze as the principal ancestral origin of Nomeh without forcing every detail of the journey into a single version where further evidence may yet emerge."
          ),
        ],
      },
      seo(
        "Our Story — From Ogugu-Eze to the Four Villages of Nomeh",
        "The history of Nomeh Unateze: the ancestral journey from Ogugu-Eze in Awgu, settlement in Nkanu East, and the formation of the four ancestral villages and 37 sub-villages."
      ),
    ],
  },
  villages: {
    key: "villages",
    label: "Four Villages",
    path: "/villages",
    description: "The four ancestral villages overview.",
    groups: [
      hero(
        "The Structure of Nomeh",
        "The Four *Villages*",
        "The traditional structure of Nomeh Unateze is founded upon four ancestral villages. Each has its own sub-villages and its own village square — together, {subVillages} sub-villages and one people.",
        img(photos.landAerial)
      ),
      {
        title: "Village squares",
        fields: [
          t("squaresEyebrow", "Eyebrow", "Village Squares"),
          t("squaresTitle", "Title", "Where each village *gathers*"),
        ],
      },
      seo(
        "The Four Ancestral Villages of Nomeh",
        "Nomeh Unateze is founded upon four ancestral villages — Uhuafor, Amigbo, Ime-ama and Amukabi — with 37 recognized sub-villages and four village squares."
      ),
    ],
  },
  "our-land": {
    key: "our-land",
    label: "Our Land",
    path: "/our-land",
    description: "Geography, neighbours and natural heritage.",
    groups: [
      hero(
        "Land & Natural Heritage",
        "Our *Land*",
        "A predominantly level landscape, watered by the Nvuna River and its streams — land that has fed, sheltered and shaped the people of Nomeh for generations.",
        img(photos.river),
        "50% 40%"
      ),
      {
        title: "Neighbours",
        fields: [
          t("neighboursEyebrow", "Eyebrow", "Our Neighbours"),
          t("neighboursTitle", "Title", "Where Nomeh *stands*"),
          ta(
            "neighboursLead",
            "Lead",
            "Nomeh Unateze shares its boundaries with {neighbours} — communities bound to ours by land, movement and history.",
            "{neighbours} is replaced with the list from Site settings. Directions are edited under Collections → Borders."
          ),
        ],
      },
      {
        title: "Natural heritage",
        fields: [
          t("heritageEyebrow", "Eyebrow", "Natural Heritage"),
          t("heritageTitle", "Title", "Water, forest, *farmland*", "Items are edited under Collections → Land features."),
          im("heritageImage", "Image", img(photos.farmRidges)),
        ],
      },
      seo(
        "Our Land — The Nvuna River and Natural Heritage of Nomeh",
        "The land of Nomeh Unateze: the Nvuna River, streams, farmlands and level terrain of Nkanu East, bordered by Nenwe, Oduma, Ogbaku, Mburubu and Ugbawka."
      ),
    ],
  },
  "our-culture": {
    key: "our-culture",
    label: "Our Culture",
    path: "/our-culture",
    description: "Artifacts, rites and heritage preservation.",
    groups: [
      hero(
        "Our Culture",
        "The *Rhythm* of Nomeh",
        "Kola and ogene, clay and iron, mask and song — the Igbo heritage carried by the four villages of Nomeh from generation to generation.",
        img(photos.mmanwu),
        "50% 25%"
      ),
      {
        title: "Artifacts",
        fields: [
          t("artifactsEyebrow", "Eyebrow", "Ancestral Artifacts"),
          t("artifactsTitle", "Title", "Objects that hold *memory*", "Items are edited under Collections → Culture."),
        ],
      },
      {
        title: "Preservation",
        fields: [
          t("preservationEyebrow", "Eyebrow", "Heritage Preservation"),
          t("preservationTitle", "Title", "What we must not *lose*"),
          ta(
            "preservationLead",
            "Lead",
            "Heritage that may be disappearing is tracked, recorded and protected with the help of the community."
          ),
        ],
      },
      seo(
        "Our Culture — Igbo Heritage of Nomeh Unateze",
        "The culture of Nomeh Unateze: kola, ogene and drum, udu, ikenga, mmanwu masquerades, the four-day Igbo market week and the heritage kept alive across the four villages."
      ),
    ],
  },
  blog: {
    key: "blog",
    label: "Journal",
    path: "/blog",
    description: "The blog index.",
    groups: [
      hero(
        "The Journal",
        "News & *notes* from home",
        "Community updates, stories from elders and reflections on the land, culture and history of Nomeh Unateze.",
        img(photos.igboFamily),
        "50% 30%"
      ),
      seo(
        "Journal — News and Heritage Notes from Nomeh Unateze",
        "News, reflections and heritage notes from the four ancestral villages of Nomeh Unateze — Uhuafor, Amigbo, Ime-ama and Amukabi."
      ),
    ],
  },
  faq: {
    key: "faq",
    label: "FAQs",
    path: "/faq",
    description: "Frequently asked questions about Nomeh.",
    groups: [
      hero(
        "Questions & Answers",
        "Frequently asked *questions*",
        "Short, clear answers about Nomeh Unateze — where it is, its four ancestral villages and {subVillages} sub-villages, its history, land and culture.",
        img(photos.kola),
        "50% 45%"
      ),
      {
        title: "Questions",
        fields: [
          t("faqEyebrow", "Eyebrow", "Ajụjụ — Questions", "Questions and answers are edited under Collections → FAQs."),
          t("faqTitle", "Title", "What people ask about *Nomeh*"),
        ],
      },
      {
        title: "Closing note",
        fields: [
          t("askTitle", "Title", "Have a question we have not *answered*?"),
          ta(
            "askText",
            "Text",
            "Elders, historians and sons and daughters of Nomeh at home and abroad help keep this record accurate. If you have a question, a correction or a story to add, please get in touch."
          ),
        ],
      },
      seo(
        "FAQs — Nomeh Unateze, Nkanu East, Enugu State",
        "Answers to common questions about Nomeh Unateze: where it is, its four ancestral villages and 37 sub-villages, its origin at Ogugu-Eze, the Nvuna River and Igbo culture."
      ),
    ],
  },
}

export function pageDefaults(key: PageKey): Record<string, PageValue> {
  const out: Record<string, PageValue> = {}
  for (const g of PAGE_DEFS[key].groups) for (const f of g.fields) out[f.key] = f.default
  return out
}

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "Nomeh Unateze",
  tagline: "One people. Four ancestral villages. Thirty-seven sub-villages.",
  description:
    "Nomeh Unateze is an ancient Igbo community in Nkanu East LGA, Enugu State, Nigeria, founded upon four ancestral villages — Uhuafor, Amigbo, Ime-ama and Amukabi — and 37 recognized sub-villages.",
  keywords: [
    "Nomeh",
    "Nomeh Unateze",
    "Nomeh four villages",
    "Uhuafor",
    "Amigbo Alumangu",
    "Ime-ama Mkpuma Onu",
    "Amukabi",
    "Nkanu East",
    "Nomeh Nkanu East",
    "Nomeh Enugu",
    "Enugu State",
    "Nkanu",
    "Igbo community",
    "Igbo heritage",
    "Nomeh history",
    "Nomeh culture",
    "Nvuna River",
  ],
  region: "Nkanu East · Enugu State · Nigeria",
  motto: "“Igwe bụ ike”",
  mottoMeaning: "Unity is strength.",
  neighbours: ["Nenwe", "Oduma", "Ogbaku", "Mburubu", "Ugbawka"],
  socials: {},
  footerNote: "The digital memory, cultural archive and living story of our people.",
}

export const COLLECTION_DEFS: Record<
  CollectionKey,
  {
    label: string
    description: string
    usedOn: string
    fields: Partial<Record<"title" | "subtitle" | "text" | "meta" | "image", { label: string; help?: string; options?: string[] }>>
  }
> = {
  timeline: {
    label: "Timeline",
    description: "The stages of the journey of Nomeh.",
    usedOn: "Our Story",
    fields: {
      subtitle: { label: "Era" },
      title: { label: "Title" },
      text: { label: "Description" },
      meta: { label: "Source", help: "e.g. Oral tradition, Community record" },
    },
  },
  culture: {
    label: "Culture",
    description: "Ancestral artifacts and symbols.",
    usedOn: "Home, Our Culture",
    fields: {
      subtitle: { label: "Short name", help: "Used on the home page, e.g. Ogene" },
      title: { label: "Full title" },
      text: { label: "Description" },
      meta: { label: "Short caption", help: "One line for the home page" },
      image: { label: "Image" },
    },
  },
  landFeatures: {
    label: "Land features",
    description: "Rivers, farmland, forests and other natural heritage.",
    usedOn: "Home, Our Land",
    fields: {
      subtitle: { label: "Tab label" },
      title: { label: "Title" },
      text: { label: "Description" },
      meta: { label: "Icon", options: ["water", "farm", "forest", "terrain", "place", "people"] },
    },
  },
  facts: {
    label: "At a glance",
    description: "Key facts shown as a grid.",
    usedOn: "Home",
    fields: { title: { label: "Label" }, text: { label: "Value" } },
  },
  marketDays: {
    label: "Market days",
    description: "The four days of the Igbo week.",
    usedOn: "Home",
    fields: { title: { label: "Day" }, text: { label: "Note" }, meta: { label: "Badge", help: "Optional, e.g. Market day" } },
  },
  preservation: {
    label: "Preservation",
    description: "Heritage at risk and its status.",
    usedOn: "Our Culture",
    fields: {
      title: { label: "Item" },
      meta: { label: "Status", options: ["Urgent", "At Risk", "In Progress", "Digitized"] },
      text: { label: "Note" },
    },
  },
  borders: {
    label: "Borders",
    description: "Neighbouring communities by direction.",
    usedOn: "Our Land",
    fields: {
      subtitle: { label: "Direction", options: ["North", "Northeast", "East", "Southeast", "South", "Southwest", "West", "Northwest"] },
      title: { label: "Community" },
    },
  },
  faqs: {
    label: "FAQs",
    description: "Questions and answers. Shown on the FAQ page (with FAQ structured data) and the first few on Home.",
    usedOn: "FAQs, Home",
    fields: {
      subtitle: { label: "Topic", options: ["About Nomeh", "The villages", "History", "Land", "Culture"] },
      title: { label: "Question", help: "Write it the way people would ask it, e.g. “Where is Nomeh Unateze?”" },
      text: {
        label: "Answer",
        help: "Answer in the first sentence, then add detail. 40–80 words works best for search and AI answers. {subVillages}, {villages} and {neighbours} are replaced with the live values.",
      },
      meta: { label: "Related page", help: "Optional link for “Learn more”, e.g. /villages or /our-story" },
    },
  },
}

type SeedEntry = { title: string; subtitle?: string; text?: string; meta?: string; image?: CmsImage }

export const SEED_ENTRIES: Record<CollectionKey, SeedEntry[]> = {
  timeline: [
    {
      subtitle: "Ancestral homeland",
      title: "Ogugu-Eze",
      text: "Traditionally remembered as part of Ogwugwu in Agbaogugu, in present-day Awgu LGA — the homeland from which the journey began.",
      meta: "Oral tradition, supported by historical writings",
    },
    {
      subtitle: "The journey",
      title: "Migration and movement",
      text: "Remembered through ancestral names, family histories and movement through different places before new settlements were established.",
      meta: "Oral tradition",
    },
    {
      subtitle: "Settlement",
      title: "The beginning of a people",
      text: "Our forebears established themselves in their present territory. Families and kindreds grew, farmlands were cultivated and traditions preserved.",
      meta: "Oral tradition",
    },
    {
      subtitle: "Formation",
      title: "Four ancestral villages",
      text: "Over generations the distinctive traditional organization of Nomeh took shape — four ancestral villages and thirty-seven recognized sub-villages.",
      meta: "Community record",
    },
    {
      subtitle: "Today",
      title: "Nomeh at home and abroad",
      text: "A community shaped by ancestry, land, water, agriculture, tradition and the continuing bonds of its people at home and in the wider world.",
      meta: "Community record",
    },
  ],
  culture: [
    {
      subtitle: "Okwa Oji",
      title: "Okwa Oji — the kola bowl",
      text: "“Onye wetara oji wetara ndụ” — he who brings kola brings life. Every gathering in Igboland opens with the breaking and sharing of kola, offered first to the ancestors.",
      meta: "Kola is blessed and shared first.",
      image: img(photos.kola),
    },
    {
      subtitle: "Ogene",
      title: "Ogene — the iron bell",
      text: "The voice of the town crier and the backbone of Igbo music. Its two iron mouths speak high and low, keeping the rhythm that dancers and masquerades follow.",
      meta: "The iron bell that calls and keeps time.",
      image: img(photos.ogene),
    },
    {
      subtitle: "Udu",
      title: "Udu — pot of water and song",
      text: "Shaped from clay, the udu stores water and doubles as a drum: a hand over its side-hole releases a deep, liquid tone.",
      meta: "Clay pot of water — and of music.",
      image: img(photos.udu),
    },
    {
      subtitle: "Ikenga",
      title: "Ikenga — the strength of the right hand",
      text: "A horned figure honouring personal achievement, industry and the power to shape one’s own destiny.",
      meta: "The strength of the right hand.",
      image: img(photos.ikenga),
    },
    {
      subtitle: "Mmanwu",
      title: "Mmanwu — the masquerade",
      text: "Ancestral spirits made visible, appearing at festivals and rites to bless, judge and entertain the living.",
      meta: "Ancestral spirits among the living.",
      image: img(photos.mmanwu),
    },
  ],
  landFeatures: [
    {
      subtitle: "Streams & Rivers",
      title: "The Nvuna River",
      text: "The Nvuna is the principal river of Nomeh, a source of drinking water and irrigation and of deposits of building sand. Together with other streams and water bodies, it has shaped the life, work and settlement of our people.",
      meta: "water",
    },
    {
      subtitle: "Farmlands",
      title: "A farming people",
      text: "Agriculture is the traditional occupation of Nomeh. The level land supports farming through the year, and the rhythms of planting and harvest are woven into our festivals and communal life.",
      meta: "farm",
    },
    {
      subtitle: "Forests & Features",
      title: "Forests, hills and sacred places",
      text: "The forests, streams and traditional sites of each village are being documented with elders — their names, stories, significance and present condition — so that none is lost.",
      meta: "forest",
    },
    {
      subtitle: "Terrain",
      title: "A level landscape",
      text: "Predominantly level terrain that has long supported settlement, farming and movement between neighbouring communities.",
      meta: "terrain",
    },
  ],
  facts: [
    { title: "Location", text: "Nkanu East LGA, Enugu State, Nigeria" },
    { title: "People", text: "Nomeh Unateze" },
    { title: "Language", text: "Igbo" },
    { title: "Landscape", text: "Predominantly level terrain" },
    { title: "Traditional occupation", text: "Agriculture" },
    { title: "Principal river", text: "Nvuna River" },
    { title: "Neighbouring communities", text: "Nenwe, Oduma, Ogbaku, Mburubu and Ugbawka" },
    { title: "Ancestral villages", text: "Four" },
    { title: "Recognized sub-villages", text: "Thirty-seven" },
  ],
  marketDays: [
    { title: "Eke", text: "Principal market day", meta: "Market day" },
    { title: "Orie", text: "Second day of the week" },
    { title: "Afọ", text: "Third day of the week" },
    { title: "Nkwọ", text: "Fourth day of the week" },
  ],
  preservation: [
    { title: "Oral histories of elders", meta: "Urgent" },
    { title: "Traditional songs & dances", meta: "At Risk" },
    { title: "Local expressions & proverbs", meta: "At Risk" },
    { title: "Village sub-village structure", meta: "Digitized" },
  ],
  borders: [
    { subtitle: "North", title: "Ugbawka" },
    { subtitle: "East", title: "Mburubu" },
    { subtitle: "South", title: "Oduma" },
    { subtitle: "Southwest", title: "Ogbaku" },
    { subtitle: "West", title: "Nenwe" },
  ],
  faqs: [
    {
      subtitle: "About Nomeh",
      title: "Where is Nomeh Unateze?",
      text: "Nomeh Unateze is an Igbo community in Nkanu East Local Government Area of Enugu State, south-eastern Nigeria. It shares boundaries with {neighbours}, and lies in a predominantly level landscape watered by the Nvuna River.",
      meta: "/our-land",
    },
    {
      subtitle: "About Nomeh",
      title: "What is Nomeh Unateze?",
      text: "Nomeh Unateze, often called simply Nomeh, is an ancient Igbo community of four ancestral villages — Uhuafor, Amigbo, Ime-ama and Amukabi — and {subVillages} recognized sub-villages. Its people trace their origin to Ogugu-Eze in present-day Awgu, and its traditional occupation is agriculture.",
      meta: "/our-story",
    },
    {
      subtitle: "The villages",
      title: "What are the four villages of Nomeh?",
      text: "The four ancestral villages of Nomeh Unateze, in order of seniority, are {villages}. Each village has its own sub-villages and its own village square.",
      meta: "/villages",
    },
    {
      subtitle: "The villages",
      title: "Does Nomeh have two villages or four?",
      text: "Four. Ancestrally, Nomeh Unateze has a four-village structure: Uhuafor, Amigbo, Ime-ama and Amukabi. Accounts that describe Nomeh as two villages are not correct and do not reflect the community’s ancestral structure. Together the four villages have {subVillages} recognized sub-villages.",
      meta: "/villages",
    },
    {
      subtitle: "The villages",
      title: "Which is the eldest village in Nomeh?",
      text: "Uhuafor Echichi Mkpuma Afor is honoured as the eldest of the four ancestral villages of Nomeh Unateze. The full order of seniority is {villages}. The people of Uhuafor gather at Obodo Ishiogo, their village square.",
      meta: "/villages/uhuafor-echichi-mkpuma-afor",
    },
    {
      subtitle: "The villages",
      title: "How many sub-villages does Nomeh have?",
      text: "Nomeh Unateze has {subVillages} recognized sub-villages across its four ancestral villages: five in Uhuafor, seven in Amigbo, fourteen in Ime-ama — the most extensive — and eleven in Amukabi.",
      meta: "/villages",
    },
    {
      subtitle: "The villages",
      title: "What are the village squares of Nomeh?",
      text: "Each of the four ancestral villages of Nomeh Unateze has its own village square: Obodo Ishiogo for Uhuafor, Onu Anyi Amigbo for Amigbo, Onu Anyi Imeama for Ime-ama and Obodo Egbo for Amukabi.",
      meta: "/villages",
    },
    {
      subtitle: "History",
      title: "Where did the people of Nomeh come from?",
      text: "The people of Nomeh Unateze trace their ancestral origin to Ogugu-Eze, traditionally remembered as part of Ogwugwu in Agbaogugu, in present-day Awgu Local Government Area of Enugu State. Oral tradition remembers a migration through different places before settlement in what is now Nkanu East.",
      meta: "/our-story",
    },
    {
      subtitle: "History",
      title: "Are Nomeh Unateze and Nara Unateze related?",
      text: "Historical and academic writings connect both Nomeh Unateze and Nara Unateze with Ogugu-Eze, the ancestral homeland remembered in Nomeh’s oral tradition. The detailed genealogy is still being documented with elders, so this record does not force every detail into a single version.",
      meta: "/our-story",
    },
    {
      subtitle: "Land",
      title: "What is the main river in Nomeh?",
      text: "The Nvuna River is the principal river of Nomeh Unateze. It is a source of drinking water and irrigation and of deposits of building sand, and together with other streams it has shaped the life, work and settlement of the community.",
      meta: "/our-land",
    },
    {
      subtitle: "Land",
      title: "What is the traditional occupation of Nomeh people?",
      text: "Agriculture is the traditional occupation of Nomeh Unateze. The community’s predominantly level land supports farming through the year, and the rhythms of planting and harvest are woven into its festivals and communal life.",
      meta: "/our-land",
    },
    {
      subtitle: "Culture",
      title: "What language is spoken in Nomeh?",
      text: "The people of Nomeh Unateze speak Igbo. Nomeh belongs to the Nkanu area of Enugu State, and its proverbs, songs and local expressions are among the heritage the community is working to record and preserve.",
      meta: "/our-culture",
    },
    {
      subtitle: "Culture",
      title: "What are the market days in Nomeh?",
      text: "Nomeh Unateze keeps the four-day Igbo market week of Eke, Orie, Afọ and Nkwọ. Eke is the principal market day, drawing trade from Nomeh and beyond.",
    },
    {
      subtitle: "Culture",
      title: "What cultural traditions are important in Nomeh?",
      text: "Nomeh Unateze shares in Igbo traditions such as the breaking of kola (oji) that opens every gathering, the ogene iron bell and udu clay drum in music, the ikenga figure of personal achievement, and mmanwu masquerades that appear at festivals and rites.",
      meta: "/our-culture",
    },
    {
      subtitle: "Culture",
      title: "How is Nomeh’s heritage being preserved?",
      text: "Nomeh Unateze is recording the oral histories of its elders, its traditional songs and dances and its local expressions and proverbs, and has digitized the structure of its villages and sub-villages. This website is the community’s digital archive of that work.",
      meta: "/our-culture",
    },
  ],
}

export const SEED_VILLAGES = [
  {
    slug: "uhuafor-echichi-mkpuma-afor",
    order: 1,
    name: "Uhuafor Echichi Mkpuma Afor",
    shortName: "Uhuafor",
    epithet: "The Eldest",
    square: "Obodo Ishiogo",
    tone: "camwood" as const,
    summary:
      "Uhuafor Echichi Mkpuma Afor is honoured as the eldest of the four ancestral villages of Nomeh Unateze. Its people gather at Obodo Ishiogo, the village square.",
    subVillages: ["Igwesi Obodo", "Amanji", "UmuOchoene", "Umuenube", "UmuOjufuta"],
    image: img(photos.villageAerial),
  },
  {
    slug: "amigbo-alumangu",
    order: 2,
    name: "Amigbo Alumangu",
    shortName: "Amigbo",
    epithet: "Second in Seniority",
    square: "Onu Anyi Amigbo",
    tone: "ochre" as const,
    summary:
      "Amigbo Alumangu (also written Amaigbo) is the second in seniority of the four ancestral villages of Nomeh Unateze, after Uhuafor, with seven sub-villages whose people gather at Onu Anyi Amigbo.",
    subVillages: ["Obunegu", "Ogonogoegu", "Amegu", "Uhuorji", "Uhuru", "Umuekwosu", "Umunne"],
    image: img(photos.farmRidges),
  },
  {
    slug: "ime-ama-mkpuma-onu",
    order: 3,
    name: "Ime-ama Mkpuma Onu",
    shortName: "Ime-ama",
    epithet: "Third in Seniority",
    square: "Onu Anyi Imeama",
    tone: "forest" as const,
    summary:
      "Ime-ama Mkpuma Onu (also written Imeama Mkpumaonu) is the third in seniority of the four ancestral villages of Nomeh Unateze. With fourteen sub-villages it is the most extensive, and its square is Onu Anyi Imeama.",
    subVillages: [
      "Uhueke",
      "Uhu Akpalata",
      "Uhu Ikolo",
      "Umuchima",
      "Ishienu Uhueke",
      "Enuegu",
      "Aguobia",
      "Obeagu Imama",
      "Ebuno",
      "Uhuchoke",
      "Ogu",
      "Amakpu",
      "Akpatike",
      "Obeagu Bridge",
    ],
    image: img(photos.landAerial),
  },
  {
    slug: "amukabi-ngeneama-odudu",
    order: 4,
    name: "Amukabi Ngeneama Odudu",
    shortName: "Amukabi",
    epithet: "Fourth in Seniority",
    square: "Obodo Egbo",
    tone: "indigo" as const,
    summary:
      "Amukabi Ngeneama Odudu is the fourth in seniority of the four ancestral villages of Nomeh Unateze, with eleven sub-villages whose people gather at Obodo Egbo.",
    subVillages: [
      "Onu Afor",
      "Umu Igwe",
      "Obodo Ufu Ogilishi",
      "Obodo Ufu Orji",
      "Obodo Iboke",
      "Onu Eke",
      "Amobele",
      "Nji Igbuduanyi",
      "Obodo Okeama",
      "Amukabi Enu",
      "Obeagu Amukabi",
    ],
    image: img(photos.river),
  },
]
