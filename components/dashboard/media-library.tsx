"use client"

import { useMemo, useRef, useState } from "react"
import { useQuery } from "convex/react"
import { Check, ImagePlus, Search, UploadCloud } from "lucide-react"
import { api } from "@/convex/_generated/api"
import type { Doc } from "@/convex/_generated/dataModel"
import { cloudinaryThumb } from "@/lib/cloudinary"
import { cn } from "@/lib/utils"
import { Input, Spinner } from "@/components/dashboard/kit"
import { useUpload } from "@/components/dashboard/use-upload"

export function UploadDropzone({ onUploaded, compact }: { onUploaded?: (docs: Doc<"media">[]) => void; compact?: boolean }) {
  const { upload, progress, uploading } = useUpload()
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const status = useQuery(api.media.status)

  const handle = async (files: FileList | null) => {
    if (!files?.length) return
    const docs = await upload(Array.from(files))
    if (docs.length) onUploaded?.(docs)
    if (input.current) input.current.value = ""
  }

  if (status && !status.configured) {
    return (
      <div className="rounded-2xl border border-warning/40 bg-warning/10 p-4 text-sm">
        <p className="font-medium text-warning">Cloudinary is not connected</p>
        <p className="mt-1 text-muted-foreground">
          Set <code>CLOUDINARY_CLOUD_NAME</code>, <code>CLOUDINARY_API_KEY</code> and <code>CLOUDINARY_API_SECRET</code> in your Convex
          deployment to enable uploads.
        </p>
      </div>
    )
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        void handle(e.dataTransfer.files)
      }}
      className={cn(
        "relative grid place-items-center rounded-2xl border border-dashed text-center transition-colors",
        compact ? "px-4 py-6" : "px-6 py-12",
        over ? "border-primary bg-primary/5" : "border-input hover:border-primary/50"
      )}
    >
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        id="media-upload"
        onChange={(e) => void handle(e.target.files)}
        disabled={uploading}
      />
      {uploading ? (
        <div className="w-full max-w-sm space-y-3" role="status">
          {progress.map((p) => (
            <div key={p.name} className="text-left text-xs">
              <div className="flex justify-between gap-3">
                <span className="truncate">{p.name}</span>
                <span className="tabular-nums text-muted-foreground">{p.percent}%</span>
              </div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${p.percent}%` }} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <label htmlFor="media-upload" className="cursor-pointer">
          <UploadCloud className="mx-auto size-7 text-primary" aria-hidden />
          <span className="mt-3 block text-sm font-medium">Drop images here or click to upload</span>
          {!compact && (
            <span className="mt-1 block text-xs text-muted-foreground">
              JPEG, PNG, WebP, AVIF or HEIC up to 20 MB. Cloudinary optimizes and resizes them for every screen.
            </span>
          )}
        </label>
      )}
    </div>
  )
}

export function MediaGrid({
  selectedId,
  onSelect,
  pickMode,
}: {
  selectedId?: string
  onSelect: (m: Doc<"media">) => void
  pickMode?: boolean
}) {
  const media = useQuery(api.media.list)
  const [q, setQ] = useState("")
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!media) return []
    return term
      ? media.filter((m) => [m.alt, m.credit, m.publicId, m.src].some((s) => s?.toLowerCase().includes(term)))
      : media
  }, [media, q])

  return (
    <div>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by description, credit or file name…"
          aria-label="Search media"
          className="pl-10"
        />
      </div>
      {media === undefined ? (
        <div className="grid min-h-40 place-items-center text-sm text-muted-foreground">
          <Spinner />
        </div>
      ) : filtered.length === 0 ? (
        <p className="py-14 text-center text-sm text-muted-foreground">
          <ImagePlus className="mx-auto mb-3 size-6" aria-hidden />
          {media.length === 0 ? "No images yet. Upload your first." : "No images match your search."}
        </p>
      ) : (
        <ul className={cn("mt-4 grid gap-3", pickMode ? "grid-cols-3 sm:grid-cols-4" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5")}>
          {filtered.map((m) => {
            const selected = m._id === selectedId
            return (
              <li key={m._id}>
                <button
                  type="button"
                  onClick={() => onSelect(m)}
                  aria-pressed={selected}
                  className={cn(
                    "group relative block aspect-square w-full overflow-hidden rounded-xl border bg-muted text-left ring-offset-2 ring-offset-background transition-all",
                    selected ? "ring-2 ring-primary" : "hover:border-primary/60"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- small Cloudinary thumbnails */}
                  <img
                    src={cloudinaryThumb(m.src)}
                    alt={m.alt}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {!m.alt.trim() && (
                    <span className="absolute top-2 left-2 rounded-full bg-warning px-2 py-0.5 text-[0.6rem] font-semibold text-uli">
                      No alt text
                    </span>
                  )}
                  {!m.publicId && (
                    <span className="absolute right-2 bottom-2 rounded-full bg-uli/75 px-2 py-0.5 text-[0.6rem] text-nzu">Bundled</span>
                  )}
                  {selected && (
                    <span className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3.5" aria-hidden />
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
