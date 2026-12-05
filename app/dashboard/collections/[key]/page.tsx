"use client"

import { useParams } from "next/navigation"
import { useState } from "react"
import { useMutation, useQuery } from "convex/react"
import { ArrowDown, ArrowUp, ListOrdered, Pencil, Plus, Trash2 } from "lucide-react"
import { api } from "@/convex/_generated/api"
import type { Doc, Id } from "@/convex/_generated/dataModel"
import { COLLECTION_DEFS } from "@/convex/lib/content"
import { COLLECTIONS, type CmsImage, type CollectionKey } from "@/convex/lib/validators"
import { cloudinaryThumb } from "@/lib/cloudinary"
import { EmptyState, Field, Input, LoadingBlock, PageHeader, Select, Textarea } from "@/components/dashboard/kit"
import { ImageField } from "@/components/dashboard/image-field"
import { useSave } from "@/components/dashboard/use-save"
import { useConfirm } from "@/components/dashboard/confirm"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"

type Draft = { title: string; subtitle: string; text: string; meta: string; image?: CmsImage }
const blank: Draft = { title: "", subtitle: "", text: "", meta: "" }

export default function CollectionPage() {
  const { key } = useParams<{ key: string }>()
  const valid = (COLLECTIONS as readonly string[]).includes(key)
  const collection = key as CollectionKey
  const def = valid ? COLLECTION_DEFS[collection] : null
  const items = useQuery(api.entries.list, valid ? { collection } : "skip")
  const save = useMutation(api.entries.save)
  const move = useMutation(api.entries.move)
  const remove = useMutation(api.entries.remove)
  const confirm = useConfirm()
  const { saving, run } = useSave()

  const [editing, setEditing] = useState<{ id?: Id<"entries">; draft: Draft } | null>(null)

  if (!def) return <p className="text-sm text-muted-foreground">Unknown collection.</p>

  const open = (item?: Doc<"entries">) =>
    setEditing({
      id: item?._id,
      draft: item
        ? { title: item.title, subtitle: item.subtitle ?? "", text: item.text ?? "", meta: item.meta ?? "", image: item.image }
        : blank,
    })

  const setField = (k: keyof Draft, v: string | CmsImage | undefined) =>
    setEditing((e) => (e ? { ...e, draft: { ...e.draft, [k]: v } } : e))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    const d = editing.draft
    const ok = await run(() =>
      save({
        id: editing.id,
        collection,
        title: d.title,
        subtitle: def.fields.subtitle ? d.subtitle || undefined : undefined,
        text: def.fields.text ? d.text || undefined : undefined,
        meta: def.fields.meta ? d.meta || undefined : undefined,
        image: def.fields.image ? d.image : undefined,
      })
    )
    if (ok !== false) setEditing(null)
  }

  const order: (keyof Draft)[] = ["subtitle", "title", "text", "meta", "image"]

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={`Collection · Used on ${def.usedOn}`}
        title={def.label}
        description={def.description}
        actions={
          <Button size="lg" className="h-10 px-4" onClick={() => open()}>
            <Plus /> Add item
          </Button>
        }
      />

      {!items ? (
        <LoadingBlock />
      ) : items.length === 0 ? (
        <EmptyState icon={<ListOrdered className="size-5" />} title="Nothing here yet" description="Add the first item to this collection." />
      ) : (
        <ol className="divide-y overflow-hidden rounded-2xl border bg-card shadow-xs">
          {items.map((item, i) => (
            <li key={item._id} className="flex items-center gap-4 p-4 sm:p-5">
              <span className="w-6 text-center font-heading text-lg text-muted-foreground tabular-nums">{i + 1}</span>
              {item.image && (
                // eslint-disable-next-line @next/next/no-img-element -- dashboard thumbnail
                <img src={cloudinaryThumb(item.image.src, 128)} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
              )}
              <div className="min-w-0 flex-1">
                {item.subtitle && <p className="text-[0.65rem] font-semibold tracking-[0.2em] text-primary uppercase">{item.subtitle}</p>}
                <p className="truncate font-medium">{item.title}</p>
                {(item.text || item.meta) && <p className="mt-0.5 truncate text-sm text-muted-foreground">{item.text || item.meta}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <Button variant="ghost" size="icon-lg" aria-label={`Move ${item.title} up`} disabled={i === 0} onClick={() => move({ id: item._id, direction: "up" })}>
                  <ArrowUp />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-lg"
                  aria-label={`Move ${item.title} down`}
                  disabled={i === items.length - 1}
                  onClick={() => move({ id: item._id, direction: "down" })}
                >
                  <ArrowDown />
                </Button>
                <Button variant="ghost" size="icon-lg" aria-label={`Edit ${item.title}`} onClick={() => open(item)}>
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-lg"
                  aria-label={`Delete ${item.title}`}
                  className="text-muted-foreground hover:text-destructive"
                  onClick={async () => {
                    if (await confirm({ title: `Delete “${item.title}”?`, confirmLabel: "Delete", destructive: true })) {
                      await run(() => remove({ id: item._id }), "Item deleted")
                    }
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <Sheet open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <SheetContent side="right" className="w-full gap-0 sm:max-w-lg data-[side=right]:sm:max-w-lg">
          <SheetHeader className="border-b px-6 py-5">
            <SheetTitle className="font-heading text-xl font-normal">{editing?.id ? "Edit item" : `Add to ${def.label}`}</SheetTitle>
            <SheetDescription>{def.description}</SheetDescription>
          </SheetHeader>
          {editing && (
            <form onSubmit={submit} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
                {order.map((k) => {
                  const f = def.fields[k]
                  if (!f) return null
                  if (k === "image") {
                    return (
                      <ImageField key={k} label={f.label} optional value={editing.draft.image} onChange={(img) => setField("image", img)} />
                    )
                  }
                  const value = editing.draft[k] as string
                  return (
                    <Field key={k} label={f.label} help={f.help}>
                      {(id) =>
                        f.options ? (
                          <Select id={id} value={value} onChange={(e) => setField(k, e.target.value)}>
                            <option value="">—</option>
                            {f.options.map((o) => (
                              <option key={o} value={o}>
                                {o}
                              </option>
                            ))}
                          </Select>
                        ) : k === "text" ? (
                          <Textarea id={id} rows={5} value={value} onChange={(e) => setField(k, e.target.value)} />
                        ) : (
                          <Input id={id} value={value} onChange={(e) => setField(k, e.target.value)} required={k === "title"} />
                        )
                      }
                    </Field>
                  )
                })}
              </div>
              <div className="flex justify-end gap-2 border-t px-6 py-4">
                <Button type="button" variant="outline" size="lg" className="h-10 px-4" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
                <Button type="submit" size="lg" className="h-10 px-4" disabled={saving || !editing.draft.title.trim()}>
                  {saving ? "Saving…" : "Save & publish"}
                </Button>
              </div>
            </form>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
