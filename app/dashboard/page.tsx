"use client"

import Link from "next/link"
import { useMutation, useQuery } from "convex/react"
import { ArrowUpRight, BookOpenText, CheckCircle2, CircleAlert, FileText, Images, Map as MapIcon, PenLine, Sparkles } from "lucide-react"
import { api } from "@/convex/_generated/api"
import { cn } from "@/lib/utils"
import { Card, LoadingBlock, PageHeader, StatusPill, relativeTime } from "@/components/dashboard/kit"
import { useSave } from "@/components/dashboard/use-save"
import { Button } from "@/components/ui/button"

function Stat({ label, value, hint, href, icon: Icon }: { label: string; value: number | string; hint?: string; href: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <Link href={href} className="group rounded-2xl border bg-card p-5 shadow-xs transition-colors hover:border-primary/50">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <Icon className="size-4 text-muted-foreground group-hover:text-primary" />
      </div>
      <p className="mt-3 font-heading text-4xl font-light tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </Link>
  )
}

export default function OverviewPage() {
  const data = useQuery(api.dashboard.overview)
  const needsSeed = useQuery(api.seed.needsSeed)
  const seed = useMutation(api.seed.run)
  const { saving, run } = useSave()

  if (!data) return <LoadingBlock />
  const { counts, viewer } = data
  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  const checklist = [
    { done: !needsSeed, label: "Content imported", detail: "Villages, collections, journal and media are in the database." },
    { done: data.cloudinaryConfigured, label: "Cloudinary connected", detail: "Uploads are optimized and served from Cloudinary’s CDN." },
    { done: counts.missingAlt === 0, label: "Every image described", detail: counts.missingAlt ? `${counts.missingAlt} image(s) need alt text.` : "All images have alt text." },
    { done: counts.cloudinary > 0, label: "Community photography", detail: "Upload the community’s own photographs to replace the bundled ones." },
  ]

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="Overview"
        title={
          <>
            {greeting}, <em className="text-primary">{viewer.name?.split(" ")[0] || "friend"}</em>
          </>
        }
        description="Everything on the Nomeh Unateze website is managed here."
        actions={
          <>
            <Button variant="outline" size="lg" className="h-10 px-4" nativeButton={false} render={<Link href="/dashboard/media" />}>
              <Images /> Upload images
            </Button>
            <Button size="lg" className="h-10 px-4" nativeButton={false} render={<Link href="/dashboard/posts/new" />}>
              <PenLine /> Write a story
            </Button>
          </>
        }
      />

      {needsSeed && viewer.role === "admin" && (
        <div className="flex flex-col gap-4 rounded-2xl border border-primary/40 bg-primary/5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-4">
            <Sparkles className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            <div>
              <p className="font-medium">Your database is empty</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Import the original website content — the four villages, collections, journal posts and photo library — to start editing.
              </p>
            </div>
          </div>
          <Button size="lg" className="h-10 shrink-0 px-4" disabled={saving} onClick={() => run(() => seed({}), "Starter content imported")}>
            Import starter content
          </Button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Published stories" value={counts.published} hint={`${counts.drafts} draft${counts.drafts === 1 ? "" : "s"}`} href="/dashboard/posts" icon={BookOpenText} />
        <Stat label="Villages" value={counts.villages} hint={`${counts.subVillages} sub-villages`} href="/dashboard/villages" icon={MapIcon} />
        <Stat label="Images" value={counts.media} hint={`${counts.cloudinary} on Cloudinary`} href="/dashboard/media" icon={Images} />
        <Stat label="Collection items" value={counts.entries} hint="Timeline, culture, facts…" href="/dashboard/collections/timeline" icon={FileText} />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card
          className="lg:col-span-3"
          title="Recently edited stories"
          actions={
            <Link href="/dashboard/posts" className="text-xs text-primary hover:underline">
              All stories
            </Link>
          }
        >
          {data.recentPosts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No stories yet.</p>
          ) : (
            <ul className="-my-3 divide-y">
              {data.recentPosts.map((p) => (
                <li key={p._id}>
                  <Link href={`/dashboard/posts/${p._id}`} className="group flex items-center gap-4 py-3">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium group-hover:text-primary">{p.title}</span>
                      <span className="text-xs text-muted-foreground">Edited {relativeTime(p.updatedAt)}</span>
                    </span>
                    <StatusPill status={p.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="lg:col-span-2" title="Site health">
          <ul className="space-y-4">
            {checklist.map((c) => (
              <li key={c.label} className="flex gap-3">
                {c.done ? (
                  <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-success" aria-label="Done" />
                ) : (
                  <CircleAlert className="mt-0.5 size-4.5 shrink-0 text-warning" aria-label="To do" />
                )}
                <span>
                  <span className="block text-sm font-medium">{c.label}</span>
                  <span className="text-xs text-muted-foreground">{c.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3" title="Activity" description="The latest changes by your team.">
          {data.activity.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing yet.</p>
          ) : (
            <ol className="relative space-y-5 border-l pl-6">
              {data.activity.map((a) => (
                <li key={a._id} className="relative">
                  <span className="absolute top-1.5 -left-[1.69rem] size-2 rounded-full bg-primary ring-4 ring-card" aria-hidden />
                  <p className="text-sm">
                    <span className="font-medium">{a.actor}</span> <span className="text-muted-foreground">{a.action}</span>{" "}
                    <span className="font-medium">{a.target}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">{relativeTime(a._creationTime)}</p>
                </li>
              ))}
            </ol>
          )}
        </Card>
        <Card className="lg:col-span-2" title="Quick links">
          <ul className="-my-2 divide-y">
            {[
              { href: "/dashboard/pages/home", label: "Edit the home page" },
              { href: "/dashboard/collections/timeline", label: "Update the timeline" },
              { href: "/dashboard/collections/culture", label: "Curate cultural artifacts" },
              ...(viewer.role === "admin" ? [{ href: "/dashboard/settings", label: "Site name, SEO & socials" }] : []),
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={cn("group flex items-center justify-between py-3 text-sm hover:text-primary")}>
                  {l.label}
                  <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-primary" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
