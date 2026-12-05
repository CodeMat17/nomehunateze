export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96)
}

/** Slug from `title`, suffixed (-2, -3, …) until it isn't in `taken`. */
export function uniqueSlug(title: string, taken: Iterable<string>, fallback = "post"): string {
  const used = new Set(taken)
  const base = slugify(title) || fallback
  if (!used.has(base)) return base
  for (let n = 2; ; n++) {
    const suffix = `-${n}`
    const candidate = `${base.slice(0, 96 - suffix.length).replace(/-+$/, "")}${suffix}`
    if (!used.has(candidate)) return candidate
  }
}
