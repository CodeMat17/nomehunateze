"use client"

import { useState } from "react"
import { useAction, useMutation, useQuery } from "convex/react"
import { Copy, ExternalLink, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { api } from "@/convex/_generated/api"
import type { Doc } from "@/convex/_generated/dataModel"
import { cloudinaryThumb } from "@/lib/cloudinary"
import { Field, Input, PageHeader } from "@/components/dashboard/kit"
import { MediaGrid, UploadDropzone } from "@/components/dashboard/media-library"
import { useSave } from "@/components/dashboard/use-save"
import { useConfirm } from "@/components/dashboard/confirm"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"

function Details({ media, onClose }: { media: Doc<"media">; onClose: () => void }) {
  const update = useMutation(api.media.update)
  const remove = useAction(api.media.remove)
  const confirm = useConfirm()
  const { saving, run } = useSave()
  const [d, setD] = useState({
    alt: media.alt,
    credit: media.credit ?? "",
    license: media.license ?? "",
    sourceUrl: media.sourceUrl ?? "",
  })

  const url = media.src.startsWith("http") ? media.src : `${window.location.origin}${media.src}`

  return (
    <form
      className="flex flex-1 flex-col overflow-hidden"
      onSubmit={async (e) => {
        e.preventDefault()
        await run(() => update({ id: media._id, ...d }), "Image details saved")
      }}
    >
      <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
        {/* eslint-disable-next-line @next/next/no-img-element -- dashboard preview */}
        <img src={cloudinaryThumb(media.src, 900)} alt="" className="aspect-square w-full rounded-2xl border object-cover" />
        <dl className="grid grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl border p-3">
            <dt className="text-muted-foreground">Size</dt>
            <dd className="mt-1 font-medium tabular-nums">
              {media.width} × {media.height}
            </dd>
          </div>
          <div className="rounded-xl border p-3">
            <dt className="text-muted-foreground">Format</dt>
            <dd className="mt-1 font-medium uppercase">{media.format ?? media.src.split(".").pop()}</dd>
          </div>
          <div className="rounded-xl border p-3">
            <dt className="text-muted-foreground">Source</dt>
            <dd className="mt-1 font-medium">{media.publicId ? "Cloudinary" : "Bundled"}</dd>
          </div>
        </dl>
        <Field label="Alt text" help="Describe what the image shows. Required for accessibility and SEO.">
          {(id) => <Input id={id} value={d.alt} onChange={(e) => setD({ ...d, alt: e.target.value })} required />}
        </Field>
        <Field label="Photographer / credit">
          {(id) => <Input id={id} value={d.credit} onChange={(e) => setD({ ...d, credit: e.target.value })} />}
        </Field>
        <Field label="Licence" help="e.g. CC BY 4.0. Images with a credit or licence are listed on /credits.">
          {(id) => <Input id={id} value={d.license} onChange={(e) => setD({ ...d, license: e.target.value })} />}
        </Field>
        <Field label="Source link">
          {(id) => <Input id={id} type="url" value={d.sourceUrl} onChange={(e) => setD({ ...d, sourceUrl: e.target.value })} />}
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-9 px-3"
            onClick={async () => {
              await navigator.clipboard.writeText(url)
              toast.success("Image URL copied")
            }}
          >
            <Copy /> Copy URL
          </Button>
          <Button type="button" variant="outline" size="lg" className="h-9 px-3" nativeButton={false} render={<a href={url} target="_blank" rel="noopener" />}>
            <ExternalLink /> Open original
          </Button>
        </div>
      </div>
      <div className="flex justify-between gap-2 border-t px-6 py-4">
        <Button
          type="button"
          variant="ghost"
          size="lg"
          className="h-10 px-3 text-destructive hover:text-destructive"
          onClick={async () => {
            if (
              await confirm({
                title: "Delete this image?",
                description: media.publicId
                  ? "It will be deleted from Cloudinary. Pages still using it will show a broken image until replaced."
                  : "It will be removed from the library. The bundled file stays in the project.",
                confirmLabel: "Delete image",
                destructive: true,
              })
            ) {
              const ok = await run(() => remove({ id: media._id }), "Image deleted")
              if (ok !== false) onClose()
            }
          }}
        >
          <Trash2 /> Delete
        </Button>
        <Button type="submit" size="lg" className="h-10 px-4" disabled={saving}>
          {saving ? "Saving…" : "Save details"}
        </Button>
      </div>
    </form>
  )
}

export default function MediaPage() {
  const media = useQuery(api.media.list)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = media?.find((m) => m._id === selectedId) ?? null

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Assets"
        title="Media library"
        description="Every photograph on the site. Uploads go to Cloudinary, which serves them in the best format and size for each visitor."
      />
      <UploadDropzone onUploaded={(docs) => setSelectedId(docs[0]._id)} />
      <MediaGrid selectedId={selectedId ?? undefined} onSelect={(m) => setSelectedId(m._id)} />

      <Sheet open={selected !== null} onOpenChange={(o) => !o && setSelectedId(null)}>
        <SheetContent side="right" className="w-full gap-0 sm:max-w-md data-[side=right]:sm:max-w-md">
          <SheetHeader className="border-b px-6 py-5">
            <SheetTitle className="font-heading text-xl font-normal">Image details</SheetTitle>
            <SheetDescription className="truncate">{selected?.publicId ?? selected?.src}</SheetDescription>
          </SheetHeader>
          {selected && <Details key={selected._id} media={selected} onClose={() => setSelectedId(null)} />}
        </SheetContent>
      </Sheet>
    </div>
  )
}
