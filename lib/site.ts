export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://nomehunateze.com").replace(/\/$/, "")

export const nav = [
  { href: "/", label: "Home" },
  { href: "/our-story", label: "Our Story" },
  { href: "/villages", label: "Four Villages" },
  { href: "/our-land", label: "Our Land" },
  { href: "/our-culture", label: "Our Culture" },
  { href: "/blog", label: "Journal" },
]

/** Maps a village tone name to its CSS colour token. */
export const toneVar = (tone: string) => `var(--${tone})`

export function formatDate(ms: number | undefined) {
  if (!ms) return ""
  return new Date(ms).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Lagos",
  })
}

export const isoDate = (ms: number | undefined) => (ms ? new Date(ms).toISOString() : undefined)
