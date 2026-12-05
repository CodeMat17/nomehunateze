"use client"

import { useState } from "react"
import { ImageIcon, RefreshCw, X } from "lucide-react"
import type { CmsImage } from "@/convex/lib/validators"
import type { Doc } from "@/convex/_generated/dataModel"
import { cloudinaryThumb } from "@/lib/cloudinary"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Input } from "@/components/dashboard/kit"
import { MediaGrid, UploadDropzone } from "@/components/dashboard/media-library"

export const toCmsImage = (m: Doc<"media">): CmsImage => ({
  src: m.src,
  width: m.width,
  height: m.height,
  alt: m.alt,
  ...(m.publicId ? { publicId: m.publicId } : {}),
})

/** Opens the media library and returns the chosen image. */
export function MediaPicker({
  open,
  onOpenChange,
  onPick,
  currentSrc,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onPick: (img: CmsImage) => void
  currentSrc?: string
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-2xl data-[side=right]:sm:max-w-2xl">
        <SheetHeader className="border-b px-6 py-5">
          <SheetTitle className="font-heading text-xl font-normal">Choose an image</SheetTitle>
          <SheetDescription>Pick from the library or upload a new one.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <UploadDropzone
            compact
            onUploaded={(docs) => {
              onPick(toCmsImage(docs[0]))
              onOpenChange(false)
            }}
          />
          <MediaGrid
            pickMode
            onSelect={(m) => {
              onPick(toCmsImage(m))
              onOpenChange(false)
            }}
            selectedId={undefined}
          />
          {currentSrc && <p className="sr-only">Current image: {currentSrc}</p>}
        </div>
      </SheetContent>
    </Sheet>
  )
}

export function ImageField({
  label,
  value,
  onChange,
  help,
  optional,
  aspect = "aspect-video",
}: {
  label: string
  value: CmsImage | undefined
  onChange: (img: CmsImage | undefined) => void
  help?: string
  optional?: boolean
  aspect?: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="space-y-2">
      <p className="text-[0.8rem] font-medium text-foreground/90">{label}</p>
      {value ? (
        <div className="overflow-hidden rounded-2xl border bg-card">
          <div className={`relative ${aspect} max-h-72 w-full overflow-hidden bg-muted`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- dashboard preview */}
            <img src={cloudinaryThumb(value.src, 900)} alt="" className="size-full object-cover" />
            <div className="absolute top-3 right-3 flex gap-2">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex h-9 items-center gap-2 rounded-full bg-uli/80 px-3.5 text-xs font-medium text-nzu backdrop-blur hover:bg-uli"
              >
                <RefreshCw className="size-3.5" aria-hidden /> Replace
              </button>
              {optional && (
                <button
                  type="button"
                  onClick={() => onChange(undefined)}
                  className="grid size-9 place-items-center rounded-full bg-uli/80 text-nzu backdrop-blur hover:bg-uli"
                  aria-label={`Remove ${label.toLowerCase()}`}
                >
                  <X className="size-4" aria-hidden />
                </button>
              )}
            </div>
          </div>
          <div className="p-3">
            <label className="sr-only" htmlFor={`alt-${label}`}>
              Alt text for {label}
            </label>
            <Input
              id={`alt-${label}`}
              value={value.alt}
              onChange={(e) => onChange({ ...value, alt: e.target.value })}
              placeholder="Describe the image for screen readers and search engines"
              className="h-10 text-[0.8rem]"
            />
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="grid w-full place-items-center rounded-2xl border border-dashed px-6 py-10 text-sm text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
        >
          <ImageIcon className="mb-2 size-6" aria-hidden />
          Choose an image
        </button>
      )}
      {help && <p className="text-xs text-muted-foreground">{help}</p>}
      <MediaPicker open={open} onOpenChange={setOpen} onPick={onChange} currentSrc={value?.src} />
    </div>
  )
}
