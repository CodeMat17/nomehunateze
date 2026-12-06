/** True for absolute http(s) URLs only: rejects javascript:, data: and the like. */
export function isWebUrl(value: string) {
  try {
    const url = new URL(value.trim())
    return url.protocol === "https:" || url.protocol === "http:"
  } catch {
    return false
  }
}
