const UPLOAD = "/image/upload/"

function isCloudinary(src: string) {
  return src.startsWith("https://res.cloudinary.com/") && src.includes(UPLOAD)
}

function withTransform(src: string, transform: string) {
  const i = src.indexOf(UPLOAD) + UPLOAD.length
  return `${src.slice(0, i)}${transform}/${src.slice(i)}`
}

/** A fixed-size Cloudinary rendition, e.g. for Open Graph images. Other URLs pass through. */
export function cloudinaryFill(src: string, width: number, height: number) {
  if (!isCloudinary(src)) return src
  return withTransform(src, `f_jpg,q_auto,c_fill,g_auto,w_${width},h_${height}`)
}

/** A width-limited, auto-format rendition. Other URLs pass through. */
export function cloudinaryWidth(src: string, width: number) {
  if (!isCloudinary(src)) return src
  return withTransform(src, `f_auto,q_auto,c_limit,w_${width}`)
}

/** A responsive srcSet for Cloudinary images, or undefined for other URLs. */
export function cloudinarySrcSet(src: string, widths = [480, 828, 1200, 1600]) {
  if (!isCloudinary(src)) return undefined
  return widths.map((w) => `${cloudinaryWidth(src, w)} ${w}w`).join(", ")
}

/** A small square thumbnail for the dashboard. */
export function cloudinaryThumb(src: string, size = 320) {
  if (!isCloudinary(src)) return src
  return withTransform(src, `f_auto,q_auto,c_fill,g_auto,w_${size},h_${size}`)
}
