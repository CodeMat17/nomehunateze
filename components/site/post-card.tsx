import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { CmsImage as CmsImageType } from "@/convex/lib/validators"
import { CmsImage } from "@/components/site/cms-image"
import { formatDate, isoDate } from "@/lib/site"
import { cn } from "@/lib/utils"

export type PostSummary = {
  _id: string
  slug: string
  title: string
  excerpt: string
  tag: string
  cover?: CmsImageType
  publishedAt?: number
}

export function PostCard({ post, className, headingLevel = "h3" }: { post: PostSummary; className?: string; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel
  return (
    <article className={cn("group relative flex h-full flex-col", className)}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-uli">
        {post.cover ? (
          <CmsImage
            image={post.cover}
            decorative
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-[1.4s] ease-(--ease-luxe) group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_30%_20%,oklch(0.3_0.05_62),var(--uli)_70%)]">
            <span aria-hidden className="uli-texture absolute inset-0 opacity-[0.08]" />
            <span aria-hidden className="relative font-heading text-7xl font-light text-gold/80 italic">
              {post.title.charAt(0)}
            </span>
          </div>
        )}
        <span className="absolute top-4 left-4 rounded-full bg-uli/70 px-3 py-1 text-[0.65rem] font-semibold tracking-[0.2em] text-nzu uppercase backdrop-blur">
          {post.tag}
        </span>
      </div>
      <div className="flex flex-1 flex-col pt-6">
        {post.publishedAt && (
          <time dateTime={isoDate(post.publishedAt)} className="text-xs tracking-[0.15em] text-muted-foreground uppercase">
            {formatDate(post.publishedAt)}
          </time>
        )}
        <H className="mt-3 text-2xl leading-tight font-normal tracking-[-0.02em] sm:text-[1.7rem]">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 group-hover:text-primary">
            {post.title}
          </Link>
        </H>
        <p className="mt-3 line-clamp-3 flex-1 text-[0.95rem] leading-relaxed text-muted-foreground">{post.excerpt}</p>
        <span aria-hidden className="mt-5 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
          Read the story <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </article>
  )
}
