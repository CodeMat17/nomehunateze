"use client"

import Link from "next/link"
import { useQuery } from "convex/react"
import { ArrowUpRight, Map as MapIcon, Plus } from "lucide-react"
import { api } from "@/convex/_generated/api"
import { cloudinaryThumb } from "@/lib/cloudinary"
import { toneVar } from "@/lib/site"
import { EmptyState, LoadingBlock, PageHeader, relativeTime } from "@/components/dashboard/kit"
import { Button } from "@/components/ui/button"

export default function VillagesIndex() {
  const villages = useQuery(api.villages.list)
  const total = (villages ?? []).reduce((n, v) => n + v.subVillages.length, 0)

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Content"
        title="Villages"
        description={villages ? `${villages.length} ancestral villages · ${total} sub-villages` : "The ancestral villages and their sub-villages."}
        actions={
          <Button size="lg" className="h-10 px-4" nativeButton={false} render={<Link href="/dashboard/villages/new" />}>
            <Plus /> Add village
          </Button>
        }
      />
      {!villages ? (
        <LoadingBlock />
      ) : villages.length === 0 ? (
        <EmptyState icon={<MapIcon className="size-5" />} title="No villages yet" description="Import the starter content from the overview, or add a village." />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {villages.map((v) => (
            <li key={v._id} className="group relative overflow-hidden rounded-2xl border bg-card shadow-xs transition-colors hover:border-primary/50">
              <span className="absolute inset-x-0 top-0 z-10 h-1" style={{ background: toneVar(v.tone) }} aria-hidden />
              {v.image && (
                // eslint-disable-next-line @next/next/no-img-element -- dashboard preview
                <img src={cloudinaryThumb(v.image.src, 800)} alt="" className="h-36 w-full object-cover" />
              )}
              <div className="flex items-start gap-4 p-5">
                <span className="font-heading text-5xl leading-none font-light italic" style={{ color: toneVar(v.tone) }} aria-hidden>
                  {v.order}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-heading text-xl">
                    <Link href={`/dashboard/villages/${v._id}`} className="after:absolute after:inset-0 group-hover:text-primary">
                      {v.name}
                    </Link>
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {v.epithet} · {v.subVillages.length} sub-villages · {v.square}
                  </p>
                  <p className="mt-3 text-xs text-muted-foreground">Edited {relativeTime(v.updatedAt)}</p>
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-primary" aria-hidden />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
