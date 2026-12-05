"use client"

import Link from "next/link"
import { useQuery } from "convex/react"
import { ArrowUpRight, ExternalLink } from "lucide-react"
import { api } from "@/convex/_generated/api"
import { LoadingBlock, PageHeader, relativeTime } from "@/components/dashboard/kit"

export default function PagesIndex() {
  const pages = useQuery(api.pages.list)
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Content"
        title="Pages"
        description="Headlines, copy, imagery and search settings for every page of the website."
      />
      {!pages ? (
        <LoadingBlock />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {pages.map((p) => (
            <li key={p.key} className="group relative rounded-2xl border bg-card p-6 shadow-xs transition-colors hover:border-primary/50">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-heading text-xl">
                    <Link href={`/dashboard/pages/${p.key}`} className="after:absolute after:inset-0">
                      {p.label}
                    </Link>
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-primary" aria-hidden />
              </div>
              <div className="mt-5 flex items-center justify-between text-xs text-muted-foreground">
                <span>{p.updatedAt ? `Edited ${relativeTime(p.updatedAt)}` : "Using default content"}</span>
                <a href={p.path} target="_blank" rel="noopener" className="relative z-10 inline-flex items-center gap-1 hover:text-primary">
                  {p.path} <ExternalLink className="size-3" aria-hidden />
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
