"use client"

import { useCallback, useState } from "react"
import { useAction, useMutation } from "convex/react"
import { toast } from "sonner"
import { api } from "@/convex/_generated/api"
import type { Doc } from "@/convex/_generated/dataModel"
import { errorMessage } from "@/components/dashboard/kit"

const MAX_BYTES = 20 * 1024 * 1024
const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif", "image/heic", "image/heif"]

type CloudinaryResponse = {
  public_id: string
  secure_url: string
  width: number
  height: number
  format: string
  bytes: number
  error?: { message: string }
}

export type UploadProgress = { name: string; percent: number }

const altFromName = (name: string) =>
  name
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\w/, (c) => c.toUpperCase())

function post(url: string, body: FormData, onProgress: (p: number) => void) {
  return new Promise<CloudinaryResponse>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", url)
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100))
    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText) as CloudinaryResponse
        if (xhr.status >= 200 && xhr.status < 300) resolve(json)
        else reject(new Error(json.error?.message ?? `Upload failed (${xhr.status})`))
      } catch {
        reject(new Error(`Upload failed (${xhr.status})`))
      }
    }
    xhr.onerror = () => reject(new Error("Network error while uploading."))
    xhr.send(body)
  })
}

/** Uploads files straight from the browser to Cloudinary with a signed request. */
export function useUpload() {
  const sign = useAction(api.media.signUpload)
  const create = useMutation(api.media.create)
  const [progress, setProgress] = useState<UploadProgress[]>([])

  const upload = useCallback(
    async (files: File[]): Promise<Doc<"media">[]> => {
      const valid = files.filter((f) => {
        if (!ACCEPT.includes(f.type)) {
          toast.error(`${f.name}: only image files can be uploaded.`)
          return false
        }
        if (f.size > MAX_BYTES) {
          toast.error(`${f.name}: images must be under 20 MB.`)
          return false
        }
        return true
      })
      if (!valid.length) return []
      setProgress(valid.map((f) => ({ name: f.name, percent: 0 })))
      const done: Doc<"media">[] = []
      try {
        for (const [i, file] of valid.entries()) {
          const s = await sign({})
          const body = new FormData()
          body.append("file", file)
          body.append("api_key", s.apiKey)
          body.append("timestamp", String(s.timestamp))
          body.append("signature", s.signature)
          body.append("folder", s.folder)
          const res = await post(`https://api.cloudinary.com/v1_1/${s.cloudName}/image/upload`, body, (percent) =>
            setProgress((p) => p.map((x, j) => (j === i ? { ...x, percent } : x)))
          )
          const doc = await create({
            publicId: res.public_id,
            src: res.secure_url,
            width: res.width,
            height: res.height,
            format: res.format,
            bytes: res.bytes,
            alt: altFromName(file.name),
          })
          if (doc) done.push(doc)
        }
        if (done.length) toast.success(done.length === 1 ? "Image uploaded" : `${done.length} images uploaded`)
      } catch (e) {
        toast.error(errorMessage(e))
      } finally {
        setProgress([])
      }
      return done
    },
    [sign, create]
  )

  return { upload, progress, uploading: progress.length > 0 }
}
