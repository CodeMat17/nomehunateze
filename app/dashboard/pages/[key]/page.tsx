"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useCallback, useMemo, useState } from "react"
import { useMutation, useQuery } from "convex/react"
import { ArrowLeft, ExternalLink, RotateCcw } from "lucide-react"
import { api } from "@/convex/_generated/api"
import { PAGE_DEFS, PAGE_KEYS, type PageKey } from "@/convex/lib/content"
import type { CmsImage, PageValue } from "@/convex/lib/validators"
import { Card, Field, Input, LoadingBlock, PageHeader, Textarea } from "@/components/dashboard/kit"
import { ImageField } from "@/components/dashboard/image-field"
import { SaveBar, SeoPreview, useEditorGuards } from "@/components/dashboard/extras"
import { useSave } from "@/components/dashboard/use-save"
import { useConfirm } from "@/components/dashboard/confirm"
import { Button } from "@/components/ui/button"

export default function PageEditor() {
  const { key } = useParams<{ key: string }>()
  const valid = (PAGE_KEYS as readonly string[]).includes(key)
  const def = valid ? PAGE_DEFS[key as PageKey] : null
  const remote = useQuery(api.pages.get, valid ? { key } : "skip")
  const viewer = useQuery(api.auth.viewer)
  const save = useMutation(api.pages.save)
  const reset = useMutation(api.pages.reset)
  const confirm = useConfirm()
  const { saving, run } = useSave()
  // Local edits; null means "showing the saved version".
  const [edits, setEdits] = useState<Record<string, PageValue> | null>(null)
  const draft = edits ?? remote ?? null

  const dirty = useMemo(() => !!draft && !!remote && JSON.stringify(draft) !== JSON.stringify(remote), [draft, remote])

  const onSave = useCallback(async () => {
    if (!draft || !dirty) return
    const ok = await run(() => save({ key, content: draft }))
    if (ok !== false) setEdits(null)
  }, [draft, dirty, run, save, key])

  useEditorGuards(dirty, onSave)

  if (!def) return <p className="text-sm text-muted-foreground">Unknown page.</p>
  if (!draft) return <LoadingBlock />

  const set = (k: string, v: PageValue) => setEdits((d) => ({ ...(d ?? draft), [k]: v }))
  const str = (k: string) => (typeof draft[k] === "string" ? (draft[k] as string) : "")

  return (
    <div className="space-y-8 pb-24">
      <Link href="/dashboard/pages" className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" aria-hidden /> All pages
      </Link>
      <PageHeader
        eyebrow="Page"
        title={def.label}
        description={def.description}
        actions={
          <>
            {viewer?.role === "admin" && (
              <Button
                variant="ghost"
                size="lg"
                className="h-10 px-3"
                onClick={async () => {
                  if (
                    await confirm({
                      title: `Reset ${def.label} to default content?`,
                      description: "All edits to this page’s copy and imagery will be removed.",
                      confirmLabel: "Reset page",
                      destructive: true,
                    })
                  ) {
                    const ok = await run(() => reset({ key }), "Page reset")
                    if (ok !== false) setEdits(null)
                  }
                }}
              >
                <RotateCcw /> Reset
              </Button>
            )}
            <Button variant="outline" size="lg" className="h-10 px-4" nativeButton={false} render={<a href={def.path} target="_blank" rel="noopener" />}>
              <ExternalLink /> View page
            </Button>
            <Button size="lg" className="h-10 px-4" disabled={!dirty || saving} onClick={onSave}>
              {saving ? "Saving…" : "Save & publish"}
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {def.groups
            .filter((g) => g.title !== "Search & sharing")
            .map((group) => (
              <Card key={group.title} title={group.title}>
                <div className="grid gap-6">
                  {group.fields.map((f) =>
                    f.type === "image" ? (
                      <ImageField
                        key={f.key}
                        label={f.label}
                        help={f.help}
                        value={draft[f.key] as CmsImage | undefined}
                        onChange={(img) => img && set(f.key, img)}
                      />
                    ) : (
                      <Field key={f.key} label={f.label} help={f.help}>
                        {(id) =>
                          f.type === "textarea" ? (
                            <Textarea id={id} value={str(f.key)} onChange={(e) => set(f.key, e.target.value)} rows={4} />
                          ) : (
                            <Input id={id} value={str(f.key)} onChange={(e) => set(f.key, e.target.value)} />
                          )
                        }
                      </Field>
                    )
                  )}
                </div>
              </Card>
            ))}
        </div>

        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <Card title="Search & sharing" description="How this page appears on Google and social media.">
            <div className="space-y-5">
              <SeoPreview title={str("seoTitle")} description={str("seoDescription")} path={def.path} />
              <Field label="SEO title" counter={{ value: str("seoTitle").length, ideal: [30, 60] }}>
                {(id) => <Input id={id} value={str("seoTitle")} onChange={(e) => set("seoTitle", e.target.value)} />}
              </Field>
              <Field label="Meta description" counter={{ value: str("seoDescription").length, ideal: [110, 160] }}>
                {(id) => (
                  <Textarea id={id} rows={4} value={str("seoDescription")} onChange={(e) => set("seoDescription", e.target.value)} />
                )}
              </Field>
            </div>
          </Card>
          <Card title="Writing tips">
            <ul className="list-disc space-y-2 pl-4 text-xs leading-relaxed text-muted-foreground">
              <li>
                Wrap words in <code className="rounded bg-muted px-1">*asterisks*</code> in titles to set them in bronze italic.
              </li>
              <li>
                <code className="rounded bg-muted px-1">{"{subVillages}"}</code> inserts the live number of sub-villages.
              </li>
              <li>Describe every image in its alt text — it helps visitors who use screen readers, and search rankings.</li>
              <li>Press Ctrl / ⌘ + S to save.</li>
            </ul>
          </Card>
        </div>
      </div>

      <SaveBar dirty={dirty} saving={saving} onSave={onSave} onDiscard={() => setEdits(null)} />
    </div>
  )
}
