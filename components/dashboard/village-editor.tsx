"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useMemo, useState } from "react"
import { useMutation, useQuery } from "convex/react"
import { ArrowLeft, ExternalLink, Plus, Trash2, X } from "lucide-react"
import { api } from "@/convex/_generated/api"
import type { Doc } from "@/convex/_generated/dataModel"
import { TONES, type CmsImage, type Tone } from "@/convex/lib/validators"
import { slugify } from "@/convex/lib/slug"
import { toneVar } from "@/lib/site"
import { cn } from "@/lib/utils"
import { Card, Field, Input, PageHeader, Textarea } from "@/components/dashboard/kit"
import { ImageField } from "@/components/dashboard/image-field"
import { SaveBar, useEditorGuards } from "@/components/dashboard/extras"
import { useSave } from "@/components/dashboard/use-save"
import { useConfirm } from "@/components/dashboard/confirm"
import { Button } from "@/components/ui/button"

type Draft = {
  name: string
  shortName: string
  slug: string
  order: number
  epithet: string
  square: string
  tone: Tone
  summary: string
  story: string
  subVillages: string[]
  image?: CmsImage
}

export function VillageEditor({ village }: { village?: Doc<"villages"> }) {
  const router = useRouter()
  const save = useMutation(api.villages.save)
  const remove = useMutation(api.villages.remove)
  const viewer = useQuery(api.auth.viewer)
  const all = useQuery(api.villages.list)
  const confirm = useConfirm()
  const { saving, run } = useSave()

  const initial = useMemo<Draft>(
    () =>
      village
        ? {
            name: village.name,
            shortName: village.shortName,
            slug: village.slug,
            order: village.order,
            epithet: village.epithet,
            square: village.square,
            tone: village.tone,
            summary: village.summary,
            story: village.story ?? "",
            subVillages: village.subVillages,
            image: village.image,
          }
        : {
            name: "",
            shortName: "",
            slug: "",
            order: (all?.length ?? 0) + 1,
            epithet: "",
            square: "",
            tone: "gold",
            summary: "",
            story: "",
            subVillages: [],
          },
    [village, all?.length]
  )
  const [draft, setDraft] = useState<Draft>(initial)
  const [newSub, setNewSub] = useState("")
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial)
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }))

  const onSave = useCallback(async () => {
    const id = await run(() =>
      save({
        id: village?._id,
        ...draft,
        slug: draft.slug || slugify(draft.name),
        story: draft.story.trim() || undefined,
      })
    )
    if (id && !village) router.replace(`/dashboard/villages/${id}`)
  }, [draft, run, save, village, router])

  useEditorGuards(dirty, () => void onSave())

  const addSub = () => {
    const name = newSub.trim()
    if (!name || draft.subVillages.includes(name)) return
    set("subVillages", [...draft.subVillages, name])
    setNewSub("")
  }

  return (
    <div className="space-y-8 pb-24">
      <Link href="/dashboard/villages" className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" aria-hidden /> Villages
      </Link>
      <PageHeader
        eyebrow={village ? "Edit village" : "New village"}
        title={draft.name || "Untitled village"}
        actions={
          <>
            {village && viewer?.role === "admin" && (
              <Button
                variant="ghost"
                size="lg"
                className="h-10 px-3 text-destructive hover:text-destructive"
                onClick={async () => {
                  if (
                    await confirm({
                      title: `Delete ${village.name}?`,
                      description: "The village page and its sub-villages will be removed from the website.",
                      confirmLabel: "Delete village",
                      destructive: true,
                    })
                  ) {
                    const ok = await run(() => remove({ id: village._id }), "Village deleted")
                    if (ok !== false) router.replace("/dashboard/villages")
                  }
                }}
              >
                <Trash2 /> Delete
              </Button>
            )}
            {village && (
              <Button variant="outline" size="lg" className="h-10 px-4" nativeButton={false} render={<a href={`/villages/${village.slug}`} target="_blank" rel="noopener" />}>
                <ExternalLink /> View
              </Button>
            )}
            <Button size="lg" className="h-10 px-4" disabled={saving || !dirty || !draft.name.trim()} onClick={() => void onSave()}>
              {saving ? "Saving…" : "Save & publish"}
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Identity">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" className="sm:col-span-2">
                {(id) => (
                  <Input
                    id={id}
                    value={draft.name}
                    onChange={(e) => {
                      const name = e.target.value
                      setDraft((d) => ({ ...d, name, slug: village ? d.slug : slugify(name) }))
                    }}
                  />
                )}
              </Field>
              <Field label="Short name" help="Used in menus and the marquee.">
                {(id) => <Input id={id} value={draft.shortName} onChange={(e) => set("shortName", e.target.value)} />}
              </Field>
              <Field label="Seniority / epithet" help="e.g. The Eldest">
                {(id) => <Input id={id} value={draft.epithet} onChange={(e) => set("epithet", e.target.value)} />}
              </Field>
              <Field label="Village square">
                {(id) => <Input id={id} value={draft.square} onChange={(e) => set("square", e.target.value)} />}
              </Field>
              <Field label="Order" help="1 is shown first.">
                {(id) => (
                  <Input id={id} type="number" min={1} value={draft.order} onChange={(e) => set("order", Number(e.target.value) || 1)} />
                )}
              </Field>
              <Field label="URL" className="sm:col-span-2" help={`/villages/${draft.slug || "…"}`}>
                {(id) => <Input id={id} value={draft.slug} onChange={(e) => set("slug", slugify(e.target.value))} />}
              </Field>
            </div>
          </Card>

          <Card title="Story">
            <div className="space-y-5">
              <Field label="Summary" help="Shown in the village hero and in search results." counter={{ value: draft.summary.length, ideal: [100, 300] }}>
                {(id) => <Textarea id={id} rows={4} value={draft.summary} onChange={(e) => set("summary", e.target.value)} />}
              </Field>
              <Field label="Longer history (optional)" help="Separate paragraphs with a blank line.">
                {(id) => <Textarea id={id} rows={8} value={draft.story} onChange={(e) => set("story", e.target.value)} />}
              </Field>
            </div>
          </Card>

          <Card title="Sub-villages" description={`${draft.subVillages.length} recognized sub-villages`}>
            <ul className="flex flex-wrap gap-2" aria-label="Sub-villages">
              {draft.subVillages.map((s, i) => (
                <li key={s} className="inline-flex h-9 items-center gap-1 rounded-full border bg-background pr-1 pl-3.5 text-sm">
                  <span className="mr-1 text-xs text-muted-foreground tabular-nums">{i + 1}</span>
                  {s}
                  <button
                    type="button"
                    onClick={() => set("subVillages", draft.subVillages.filter((x) => x !== s))}
                    className="grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-destructive"
                    aria-label={`Remove ${s}`}
                  >
                    <X className="size-3.5" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex gap-2">
              <label htmlFor="new-sub" className="sr-only">
                New sub-village
              </label>
              <Input
                id="new-sub"
                value={newSub}
                onChange={(e) => setNewSub(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    addSub()
                  }
                }}
                placeholder="Add a sub-village and press Enter"
              />
              <Button variant="outline" size="lg" className="h-11 px-4" onClick={addSub} disabled={!newSub.trim()}>
                <Plus /> Add
              </Button>
            </div>
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <Card title="Colour" description="The village’s accent across the site.">
            <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Village colour">
              {TONES.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={draft.tone === t}
                  aria-label={t}
                  onClick={() => set("tone", t)}
                  className={cn(
                    "size-10 rounded-full ring-offset-2 ring-offset-card transition-transform hover:scale-110",
                    draft.tone === t && "ring-2 ring-foreground"
                  )}
                  style={{ background: toneVar(t) }}
                />
              ))}
            </div>
          </Card>
          <Card title="Image">
            <ImageField label="Village image" optional value={draft.image} onChange={(img) => set("image", img)} />
          </Card>
        </div>
      </div>

      <SaveBar dirty={dirty} saving={saving} onSave={() => void onSave()} onDiscard={() => setDraft(initial)} />
    </div>
  )
}
