"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useMemo, useState } from "react"
import { useMutation, useQuery } from "convex/react"
import { ArrowLeft, ExternalLink, Trash2 } from "lucide-react"
import { api } from "@/convex/_generated/api"
import type { Doc, Id } from "@/convex/_generated/dataModel"
import type { CmsImage } from "@/convex/lib/validators"
import { uniqueSlug } from "@/convex/lib/slug"
import { Card, Field, Input, PageHeader, StatusPill, Switch, Textarea } from "@/components/dashboard/kit"
import { ImageField } from "@/components/dashboard/image-field"
import { RichEditor } from "@/components/dashboard/rich-editor"
import { SaveBar, SeoPreview, useEditorGuards } from "@/components/dashboard/extras"
import { useSave } from "@/components/dashboard/use-save"
import { useConfirm } from "@/components/dashboard/confirm"
import { DateTimePicker } from "@/components/dashboard/date-time-picker"
import { Button } from "@/components/ui/button"

type Draft = {
  title: string
  slug: string
  excerpt: string
  tag: string
  author: string
  cover?: CmsImage
  content: Record<string, unknown>
  status: "draft" | "published"
  featured: boolean
  publishedAt?: number
  seoTitle: string
  seoDescription: string
}

const EMPTY: Draft = {
  title: "",
  slug: "",
  excerpt: "",
  tag: "News",
  author: "Nomeh Heritage Team",
  content: { type: "doc", content: [{ type: "paragraph" }] },
  status: "draft",
  featured: false,
  seoTitle: "",
  seoDescription: "",
}

const fromDoc = (p: Doc<"posts">): Draft => ({
  title: p.title,
  slug: p.slug,
  excerpt: p.excerpt,
  tag: p.tag,
  author: p.author,
  cover: p.cover,
  content: p.content,
  status: p.status,
  featured: p.featured ?? false,
  publishedAt: p.publishedAt,
  seoTitle: p.seoTitle ?? "",
  seoDescription: p.seoDescription ?? "",
})

export function PostEditor({ post }: { post?: Doc<"posts"> }) {
  const router = useRouter()
  const save = useMutation(api.posts.save)
  const remove = useMutation(api.posts.remove)
  const all = useQuery(api.posts.list)
  const confirm = useConfirm()
  const { saving, run } = useSave()
  const initial = useMemo(() => (post ? fromDoc(post) : EMPTY), [post])
  const [draft, setDraft] = useState<Draft>(initial)
  const [editorKey, setEditorKey] = useState(0)

  const dirty = JSON.stringify(draft) !== JSON.stringify(initial)
  const tags = useMemo(() => Array.from(new Set((all ?? []).map((p) => p.tag))).sort(), [all])
  // URL is derived from the title (read-only); the server applies the same rule on save.
  const slug = useMemo(() => {
    if (post && draft.title.trim() === post.title) return post.slug
    return uniqueSlug(draft.title.trim(), (all ?? []).filter((p) => p._id !== post?._id).map((p) => p.slug))
  }, [all, draft.title, post])

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }))

  const persist = useCallback(
    async (status: Draft["status"] = draft.status) => {
      const next = { ...draft, status }
      const id = await run(
        () =>
          save({
            id: post?._id as Id<"posts"> | undefined,
            ...next,
            slug,
            seoTitle: next.seoTitle || undefined,
            seoDescription: next.seoDescription || undefined,
            cover: next.cover,
          }),
        status === "published" && draft.status !== "published" ? "Published to the journal" : "Saved"
      )
      if (id && !post) router.replace(`/dashboard/posts/${id}`)
      return id
    },
    [draft, slug, run, save, post, router]
  )

  useEditorGuards(dirty, () => void persist())

  const published = (post?.status ?? "draft") === "published"

  return (
    <div className="space-y-8 pb-24">
      <Link href="/dashboard/posts" className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" aria-hidden /> Journal
      </Link>
      <PageHeader
        eyebrow={post ? "Edit story" : "New story"}
        title={draft.title || "Untitled story"}
        description={post ? <StatusPill status={post.status} /> : "Drafts stay private until you publish."}
        actions={
          <>
            {post && (
              <Button
                variant="ghost"
                size="lg"
                className="h-10 px-3 text-destructive hover:text-destructive"
                onClick={async () => {
                  if (
                    await confirm({
                      title: "Delete this story?",
                      description: "It will be removed from the website and cannot be recovered.",
                      confirmLabel: "Delete story",
                      destructive: true,
                    })
                  ) {
                    const ok = await run(() => remove({ id: post._id }), "Story deleted")
                    if (ok !== false) router.replace("/dashboard/posts")
                  }
                }}
              >
                <Trash2 /> Delete
              </Button>
            )}
            {published && post && (
              <Button variant="outline" size="lg" className="h-10 px-4" nativeButton={false} render={<a href={`/blog/${post.slug}`} target="_blank" rel="noopener" />}>
                <ExternalLink /> View
              </Button>
            )}
            {published ? (
              <>
                <Button variant="outline" size="lg" className="h-10 px-4" disabled={saving} onClick={() => void persist("draft")}>
                  Unpublish
                </Button>
                <Button size="lg" className="h-10 px-4" disabled={saving || !dirty} onClick={() => void persist("published")}>
                  Update
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" size="lg" className="h-10 px-4" disabled={saving || (!dirty && Boolean(post))} onClick={() => void persist("draft")}>
                  Save draft
                </Button>
                <Button size="lg" className="h-10 px-4" disabled={saving || !draft.title.trim()} onClick={() => void persist("published")}>
                  Publish
                </Button>
              </>
            )}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="space-y-4">
            <label htmlFor="post-title" className="sr-only">
              Title
            </label>
            <textarea
              id="post-title"
              value={draft.title}
              rows={1}
              onChange={(e) => {
                const title = e.target.value.replace(/\n/g, " ")
                set("title", title)
              }}
              placeholder="Story title"
              className="field-sizing-content w-full resize-none bg-transparent font-heading text-4xl leading-tight font-light tracking-[-0.03em] outline-none placeholder:text-muted-foreground/50 sm:text-5xl"
            />
            <Field label="Excerpt" help="One or two sentences shown on cards and in search results." counter={{ value: draft.excerpt.length, ideal: [80, 200] }}>
              {(id) => <Textarea id={id} rows={3} value={draft.excerpt} onChange={(e) => set("excerpt", e.target.value)} />}
            </Field>
          </div>
          <RichEditor key={editorKey} value={draft.content} onChange={(doc) => set("content", doc)} />
        </div>

        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <Card title="Details">
            <div className="space-y-5">
              <Field label="URL" help="Generated from the title. Changing the title changes the URL.">
                {(id) => <Input id={id} readOnly value={`/blog/${slug}`} className="cursor-default bg-muted/50 text-muted-foreground" />}
              </Field>
              <Field label="Category">
                {(id) => (
                  <>
                    <Input id={id} list="post-tags" value={draft.tag} onChange={(e) => set("tag", e.target.value)} />
                    <datalist id="post-tags">
                      {tags.map((t) => (
                        <option key={t} value={t} />
                      ))}
                    </datalist>
                  </>
                )}
              </Field>
              <Field label="Author">{(id) => <Input id={id} value={draft.author} onChange={(e) => set("author", e.target.value)} />}</Field>
              <Field label="Publish date" help="Leave empty to use the moment you publish.">
                {(id) => <DateTimePicker id={id} value={draft.publishedAt} onChange={(ms) => set("publishedAt", ms)} />}
              </Field>
              <Switch
                checked={draft.featured}
                onChange={(v) => set("featured", v)}
                label="Feature this story"
                description="Shown first on the journal page."
              />
            </div>
          </Card>

          <Card title="Cover image">
            <ImageField label="Cover" optional value={draft.cover} onChange={(img) => set("cover", img)} help="Shown on cards, at the top of the story and when shared." />
          </Card>

          <Card title="Search & sharing">
            <div className="space-y-5">
              <SeoPreview
                title={draft.seoTitle || draft.title}
                description={draft.seoDescription || draft.excerpt}
                path={`/blog/${slug}`}
              />
              <Field label="SEO title" help="Optional. Defaults to the story title." counter={{ value: (draft.seoTitle || draft.title).length, ideal: [30, 60] }}>
                {(id) => <Input id={id} value={draft.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} placeholder={draft.title} />}
              </Field>
              <Field
                label="Meta description"
                help="Optional. Defaults to the excerpt."
                counter={{ value: (draft.seoDescription || draft.excerpt).length, ideal: [110, 160] }}
              >
                {(id) => (
                  <Textarea id={id} rows={3} value={draft.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} placeholder={draft.excerpt} />
                )}
              </Field>
            </div>
          </Card>
        </div>
      </div>

      <SaveBar
        dirty={dirty}
        saving={saving}
        onSave={() => void persist()}
        label={draft.status === "published" ? "Update" : "Save draft"}
        onDiscard={() => {
          setDraft(initial)
          setEditorKey((k) => k + 1)
        }}
      />
    </div>
  )
}
