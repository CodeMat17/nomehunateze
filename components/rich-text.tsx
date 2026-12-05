import type { ReactNode } from "react"
import { cloudinarySrcSet, cloudinaryWidth } from "@/lib/cloudinary"

/** A rich-text editor (Tiptap / ProseMirror) JSON node. */
export type RichNode = {
  type: string
  attrs?: Record<string, unknown>
  marks?: { type: string; attrs?: Record<string, unknown> }[]
  content?: RichNode[]
  text?: string
}

/**
 * Renders a Tiptap JSON document to React. Only the node and mark types the
 * dashboard editor produces are rendered; anything else is dropped, so no raw
 * HTML ever reaches the page.
 */
export function RichText({ doc, className }: { doc: RichNode; className?: string }) {
  return <div className={className ?? "prose-nomeh space-y-7 text-lg leading-[1.8] sm:text-xl"}>{renderChildren(doc)}</div>
}

/** Plain text of a document, for reading time and search snippets. */
export function richTextToPlain(node: RichNode | undefined): string {
  if (!node) return ""
  if (node.text) return node.text
  return (node.content ?? []).map(richTextToPlain).join(" ")
}

function renderChildren(node: RichNode): ReactNode {
  return node.content?.map((child, i) => renderNode(child, i))
}

function safeHref(href: unknown): string | null {
  if (typeof href !== "string") return null
  return /^(https?:|mailto:|\/|#)/i.test(href.trim()) ? href.trim() : null
}

function renderText(node: RichNode, key: number): ReactNode {
  let out: ReactNode = node.text
  for (const mark of node.marks ?? []) {
    switch (mark.type) {
      case "bold":
        out = <strong className="font-semibold">{out}</strong>
        break
      case "italic":
        out = <em>{out}</em>
        break
      case "underline":
        out = <u>{out}</u>
        break
      case "strike":
        out = <s>{out}</s>
        break
      case "code":
        out = <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">{out}</code>
        break
      case "link": {
        const href = safeHref(mark.attrs?.href)
        if (href) {
          const external = /^https?:/i.test(href)
          out = (
            <a
              href={href}
              className="font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {out}
            </a>
          )
        }
        break
      }
    }
  }
  return <span key={key}>{out}</span>
}

function renderNode(node: RichNode, key: number): ReactNode {
  switch (node.type) {
    case "text":
      return renderText(node, key)
    case "hardBreak":
      return <br key={key} />
    case "paragraph":
      return node.content?.length ? <p key={key}>{renderChildren(node)}</p> : null
    case "heading": {
      const level = Number(node.attrs?.level)
      if (level === 3 || level === 4) {
        return (
          <h3 key={key} className="pt-4 font-heading text-2xl leading-tight font-normal sm:text-3xl">
            {renderChildren(node)}
          </h3>
        )
      }
      return (
        <h2 key={key} className="pt-10 font-heading text-3xl leading-tight font-light tracking-[-0.025em] sm:text-4xl">
          {renderChildren(node)}
        </h2>
      )
    }
    case "bulletList":
      return (
        <ul key={key} className="list-disc space-y-3 pl-6 marker:text-primary">
          {renderChildren(node)}
        </ul>
      )
    case "orderedList":
      return (
        <ol key={key} start={Number(node.attrs?.start) || 1} className="list-decimal space-y-3 pl-6 marker:text-primary">
          {renderChildren(node)}
        </ol>
      )
    case "listItem":
      return (
        <li key={key} className="pl-1 [&>p+p]:mt-2">
          {renderChildren(node)}
        </li>
      )
    case "blockquote":
      return (
        <blockquote key={key} className="space-y-3 border-l border-primary/60 py-1 pl-7 font-heading text-2xl leading-snug font-light italic sm:text-3xl">
          {renderChildren(node)}
        </blockquote>
      )
    case "codeBlock":
      return (
        <pre key={key} className="overflow-x-auto rounded-2xl bg-uli p-5 text-sm text-nzu">
          <code>{renderChildren(node)}</code>
        </pre>
      )
    case "horizontalRule":
      return (
        <div key={key} className="flex justify-center gap-3 py-6" aria-hidden>
          <span className="size-1.5 rotate-45 bg-primary/60" />
          <span className="size-1.5 rotate-45 bg-primary/60" />
          <span className="size-1.5 rotate-45 bg-primary/60" />
        </div>
      )
    case "image": {
      const src = safeHref(node.attrs?.src)
      if (!src) return null
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : ""
      const width = Number(node.attrs?.width) || undefined
      const height = Number(node.attrs?.height) || undefined
      const caption = typeof node.attrs?.title === "string" ? node.attrs.title : ""
      return (
        <figure key={key} className="py-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary srcSet is generated here */}
          <img
            src={cloudinaryWidth(src, 1600)}
            srcSet={cloudinarySrcSet(src)}
            sizes="(min-width: 768px) 46rem, 100vw"
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
            className="h-auto w-full rounded-2xl"
          />
          {caption && <figcaption className="mt-3 text-center text-sm text-muted-foreground">{caption}</figcaption>}
        </figure>
      )
    }
    default:
      return null
  }
}
