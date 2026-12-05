import type { CmsImage as CmsImageType } from "@/convex/lib/validators"
import { CmsImage } from "@/components/site/cms-image"
import { cn } from "@/lib/utils"

/*
  A photograph that emerges from a deep uli veil. On phones the veil rises from
  the bottom so text can sit over it; from lg up it sweeps in from the left.
  Must sit inside a `relative bg-uli` section.
*/
export function EmergingPhoto({
  image,
  preload,
  position = "center",
  className,
}: {
  image: CmsImageType
  preload?: boolean
  position?: string
  className?: string
}) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 h-[68svh] max-h-[46rem] overflow-hidden",
        "lg:inset-y-0 lg:right-0 lg:left-auto lg:h-auto lg:max-h-none lg:w-[66%]",
        className
      )}
    >
      <div className="emerge absolute inset-0">
        <CmsImage
          image={image}
          preload={preload}
          position={position}
          sizes="(min-width: 1024px) 66vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-[oklch(0.145_0.012_62/22%)] mix-blend-multiply" aria-hidden />
      <div className="veil-blur absolute inset-0 backdrop-blur-[6px]" aria-hidden />
      <div
        className="absolute inset-0 bg-linear-to-t from-uli from-6% via-uli/70 via-40% to-transparent to-78% lg:bg-linear-to-r lg:from-uli lg:from-0% lg:via-uli/65 lg:via-30% lg:to-transparent lg:to-75%"
        aria-hidden
      />
      <div
        className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--uli),transparent_22%)] lg:bg-[linear-gradient(to_bottom,var(--uli),transparent_18%,transparent_80%,var(--uli))]"
        aria-hidden
      />
    </div>
  )
}
