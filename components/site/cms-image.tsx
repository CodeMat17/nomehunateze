import Image from "next/image"
import type { CmsImage as CmsImageType } from "@/convex/lib/validators"

type Props = {
  image: CmsImageType
  sizes: string
  className?: string
  /** Decorative images get an empty alt. */
  decorative?: boolean
  preload?: boolean
  position?: string
  fill?: boolean
}

/** A CMS image through next/image: Cloudinary resizes and picks AVIF/WebP. */
export function CmsImage({ image, sizes, className, decorative, preload, position, fill = true }: Props) {
  const alt = decorative ? "" : image.alt
  const style = position ? { objectPosition: position } : undefined
  if (fill) {
    return (
      <Image
        src={image.src}
        alt={alt}
        fill
        sizes={sizes}
        preload={preload}
        fetchPriority={preload ? "high" : undefined}
        className={className}
        style={style}
      />
    )
  }
  return (
    <Image
      src={image.src}
      alt={alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
      preload={preload}
      className={className}
      style={style}
    />
  )
}
