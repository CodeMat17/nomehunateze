"use client"

/*
  next/image loader. Cloudinary images are resized on the fly and served in the
  best format the browser accepts (f_auto: AVIF/WebP) at an automatically tuned
  quality (q_auto). Images bundled in /public are already sized .webp files and
  are served as they are.
*/
type LoaderProps = { src: string; width: number; quality?: number }

const UPLOAD = "/image/upload/"

export default function cloudinaryLoader({ src, width, quality }: LoaderProps) {
  const i = src.indexOf(UPLOAD)
  if (src.startsWith("https://res.cloudinary.com/") && i !== -1) {
    const q = quality ? `q_${quality}` : "q_auto"
    const transform = `f_auto,${q},c_limit,w_${width},dpr_1`
    return `${src.slice(0, i + UPLOAD.length)}${transform}/${src.slice(i + UPLOAD.length)}`
  }
  // Local or other images: unchanged (width param keeps next/image happy).
  return src.includes("?") ? src : `${src}?w=${width}`
}
