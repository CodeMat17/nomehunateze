"use client"

import { useParams } from "next/navigation"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { LoadingBlock } from "@/components/dashboard/kit"
import { VillageEditor } from "@/components/dashboard/village-editor"

export default function EditVillagePage() {
  const { id } = useParams<{ id: string }>()
  const isNew = id === "new"
  const village = useQuery(api.villages.get, isNew ? "skip" : { id })
  const all = useQuery(api.villages.list)

  if (isNew) return all === undefined ? <LoadingBlock /> : <VillageEditor />
  if (village === undefined) return <LoadingBlock />
  if (village === null) return <p className="text-sm text-muted-foreground">This village no longer exists.</p>
  return <VillageEditor key={village.updatedAt} village={village} />
}
