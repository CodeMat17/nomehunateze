"use client"

import { useEffect } from "react"
import { SITE_URL } from "@/lib/site"

/** Warns before leaving the page with unsaved changes; Ctrl/Cmd+S saves. */
export function useEditorGuards(dirty: boolean, save: () => void) {
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [dirty])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault()
        save()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [save])
}

/** How the page may appear in Google results. */
export function SeoPreview({ title, description, path }: { title: string; description: string; path: string }) {
  const host = SITE_URL.replace(/^https?:\/\//, "")
  const t = title.replace(/\*/g, "")
  return (
    <div className="rounded-xl border bg-background p-4" aria-label="Search result preview">
      <p className="text-[0.7rem] text-muted-foreground">
        {host}
        {path === "/" ? "" : ` › ${path.replace(/^\//, "").replace(/\//g, " › ")}`}
      </p>
      <p className="mt-1 line-clamp-1 text-lg text-[#1a0dab] dark:text-[#8ab4f8]">{t || "Untitled"}</p>
      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{description || "Add a description to control this snippet."}</p>
    </div>
  )
}

export function SaveBar({
  dirty,
  saving,
  onSave,
  onDiscard,
  label = "Save & publish",
}: {
  dirty: boolean
  saving: boolean
  onSave: () => void
  onDiscard?: () => void
  label?: string
}) {
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 transition-transform duration-300 lg:left-[17rem] ${dirty ? "translate-y-0" : "translate-y-full"}`}
      aria-hidden={!dirty}
    >
      <div className="mx-auto mb-4 flex max-w-3xl items-center justify-between gap-4 rounded-2xl border bg-popover/95 px-5 py-3 shadow-2xl backdrop-blur-xl">
        <p className="text-sm">
          <span className="mr-2 inline-block size-2 rounded-full bg-warning" aria-hidden />
          Unsaved changes
        </p>
        <div className="flex gap-2">
          {onDiscard && (
            <button
              type="button"
              onClick={onDiscard}
              tabIndex={dirty ? 0 : -1}
              className="h-9 rounded-xl px-4 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              Discard
            </button>
          )}
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            tabIndex={dirty ? 0 : -1}
            className="h-9 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {saving ? "Saving…" : label}
          </button>
        </div>
      </div>
    </div>
  )
}
