"use client"

import { useParams } from "next/navigation"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import type { Id } from "@/convex/_generated/dataModel"
import { LoadingBlock } from "@/components/dashboard/kit"
import { PostEditor } from "@/components/dashboard/post-editor"

export default function EditPostPage() {
  const { id } = useParams<{ id: string }>()
  const post = useQuery(api.posts.get, { id: id as Id<"posts"> })
  if (post === undefined) return <LoadingBlock />
  if (post === null) return <p className="text-sm text-muted-foreground">This story no longer exists.</p>
  // Remount when the saved version changes so the editor starts from it.
  return <PostEditor key={post.updatedAt} post={post} />
}
