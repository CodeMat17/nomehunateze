"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { useQuery } from "convex/react"
import { BookOpenText, PenLine, Search, Star } from "lucide-react"
import { api } from "@/convex/_generated/api"
import { cloudinaryThumb } from "@/lib/cloudinary"
import { cn } from "@/lib/utils"
import { EmptyState, Input, LoadingBlock, PageHeader, StatusPill, relativeTime } from "@/components/dashboard/kit"
import { Button } from "@/components/ui/button"

type Filter = "all" | "published" | "draft"

export default function PostsIndex() {
  const posts = useQuery(api.posts.list)
  const [filter, setFilter] = useState<Filter>("all")
  const [q, setQ] = useState("")

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase()
    return (posts ?? []).filter(
      (p) => (filter === "all" || p.status === filter) && (!term || `${p.title} ${p.tag} ${p.excerpt}`.toLowerCase().includes(term))
    )
  }, [posts, filter, q])

  const count = (f: Filter) => (posts ?? []).filter((p) => f === "all" || p.status === f).length

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Content"
        title="Journal"
        description="News, heritage notes and stories from home."
        actions={
          <Button size="lg" className="h-10 px-4" nativeButton={false} render={<Link href="/dashboard/posts/new" />}>
            <PenLine /> New story
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl border bg-muted/40 p-1 text-sm" role="tablist" aria-label="Filter stories">
          {(["all", "published", "draft"] as const).map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={cn(
                "h-8 rounded-lg px-3.5 capitalize transition-colors",
                filter === f ? "bg-background font-medium shadow-xs" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {f === "draft" ? "Drafts" : f} <span className="ml-1 text-xs text-muted-foreground tabular-nums">{count(f)}</span>
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search stories…" aria-label="Search stories" className="pl-10" />
        </div>
      </div>

      {!posts ? (
        <LoadingBlock />
      ) : shown.length === 0 ? (
        <EmptyState
          icon={<BookOpenText className="size-5" />}
          title={posts.length ? "No stories match" : "No stories yet"}
          description={posts.length ? "Try another filter or search." : "Write the first story for the journal."}
          action={
            !posts.length && (
              <Button size="lg" className="h-10 px-4" nativeButton={false} render={<Link href="/dashboard/posts/new" />}>
                <PenLine /> New story
              </Button>
            )
          }
        />
      ) : (
        <ul className="divide-y overflow-hidden rounded-2xl border bg-card shadow-xs">
          {shown.map((p) => (
            <li key={p._id}>
              <Link href={`/dashboard/posts/${p._id}`} className="group flex items-center gap-4 p-4 transition-colors hover:bg-muted/40 sm:p-5">
                <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                  {p.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element -- dashboard thumbnail
                    <img src={cloudinaryThumb(p.cover.src, 160)} alt="" className="size-full object-cover" />
                  ) : (
                    <span className="grid size-full place-items-center font-heading text-2xl text-primary/70 italic">{p.title.charAt(0)}</span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-medium group-hover:text-primary">{p.title}</span>
                    {p.featured && <Star className="size-3.5 shrink-0 fill-primary text-primary" aria-label="Featured" />}
                  </span>
                  <span className="mt-1 block truncate text-sm text-muted-foreground">{p.excerpt}</span>
                  <span className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="rounded-full border px-2 py-px">{p.tag}</span>
                    <span>Edited {relativeTime(p.updatedAt)}</span>
                  </span>
                </span>
                <StatusPill status={p.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
