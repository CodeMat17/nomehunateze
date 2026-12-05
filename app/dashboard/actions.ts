"use server"

import { revalidatePath, updateTag } from "next/cache"
import { api } from "@/convex/_generated/api"
import { fetchAuthQuery } from "@/lib/auth-server"
import { CMS_TAG } from "@/lib/cms"

/**
 * Called by the dashboard after every save: expires the cached CMS content so
 * the public pages are rebuilt with the change on their next request.
 */
export async function revalidateSite() {
  const viewer = await fetchAuthQuery(api.auth.viewer, {})
  if (!viewer?.role) throw new Error("Not authorized")
  updateTag(CMS_TAG)
  revalidatePath("/", "layout")
}
