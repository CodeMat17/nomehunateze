"use client"

import { useCallback, useState } from "react"
import { toast } from "sonner"
import { revalidateSite } from "@/app/dashboard/actions"
import { errorMessage } from "@/components/dashboard/kit"

/**
 * Runs a save, then refreshes the public site's cache. Shows toasts for
 * success and failure. Returns the save result, or false if it failed.
 */
export function useSave() {
  const [saving, setSaving] = useState(false)

  const run = useCallback(async <T,>(fn: () => Promise<T>, success = "Saved and published") => {
    setSaving(true)
    try {
      const result = await fn()
      try {
        await revalidateSite()
      } catch {
        toast.warning("Saved, but the live site didn't refresh. Save again to publish the change.")
        return result
      }
      toast.success(success)
      return result
    } catch (e) {
      toast.error(errorMessage(e))
      return false as const
    } finally {
      setSaving(false)
    }
  }, [])

  return { saving, run }
}
