"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Check, Link2, Mail, Share2 } from "lucide-react"
import { cn } from "cn"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

type Props = {
  url: string
  title: string
  text?: string
  /** Label next to the icon. */
  label?: string
  /** "dark" for use on the dark article header. */
  tone?: "dark" | "light"
  className?: string
}

/*
  Share button for journal posts. On phones and tablets it opens the system
  share sheet (WhatsApp, Messages, etc.); elsewhere, or if the sheet is not
  available, it opens a menu of share links plus "Copy link".
*/
export function ShareButton({ url, title, text, label = "Share", tone = "light", className }: Props) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  const links: { name: string; href: string; icon: ReactNode }[] = [
    { name: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`, icon: <WhatsAppIcon /> },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, icon: <FacebookIcon /> },
    { name: "X", href: `https://x.com/intent/post?text=${t}&url=${u}`, icon: <XIcon /> },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, icon: <LinkedInIcon /> },
    {
      name: "Email",
      href: `mailto:?subject=${t}&body=${encodeURIComponent(`${text ? `${text}\n\n` : ""}${url}`)}`,
      icon: <Mail className="size-4" />,
    },
  ]

  async function onOpenChange(next: boolean) {
    if (next && typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, text, url })
        return
      } catch (e) {
        // The user closed the sheet: done. Any other failure: fall back to the menu.
        if (e instanceof DOMException && e.name === "AbortError") return
      }
    }
    setOpen(next)
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt("Copy this link:", url)
    }
  }

  const item =
    "flex min-h-11 items-center gap-3 rounded-md px-3 text-sm text-popover-foreground transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none"

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger
        aria-label={`Share “${title}”`}
        className={cn(
          "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-semibold tracking-[0.18em] uppercase transition-colors focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none",
          tone === "dark"
            ? "border-nzu/25 text-nzu hover:border-gold hover:text-gold"
            : "border-border text-foreground hover:border-gold hover:text-gold",
          className
        )}
      >
        <Share2 className="size-4" aria-hidden />
        {label}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-60 gap-0.5 p-1.5">
        {links.map((l) => (
          <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" className={item} onClick={() => setOpen(false)}>
            <span className="grid size-5 place-items-center text-muted-foreground" aria-hidden>
              {l.icon}
            </span>
            {l.name}
          </a>
        ))}
        <button type="button" onClick={copy} className={cn(item, "w-full cursor-pointer text-left")}>
          <span className="grid size-5 place-items-center text-muted-foreground" aria-hidden>
            {copied ? <Check className="size-4 text-gold" /> : <Link2 className="size-4" />}
          </span>
          <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
        </button>
      </PopoverContent>
    </Popover>
  )
}

// lucide-react no longer ships brand logos; these are simple single-path marks.
const brand = "size-4 fill-current"

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className={brand}>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.01c0-5.2 4.24-9.44 9.45-9.44a9.4 9.4 0 0 1 6.68 2.77 9.38 9.38 0 0 1 2.76 6.68c0 5.21-4.24 9.44-9.44 9.44m8.04-17.49A11.3 11.3 0 0 0 12.05.67C5.78.67.68 5.77.68 12.04c0 2 .52 3.96 1.52 5.68L.58 23.33l5.73-1.5a11.33 11.33 0 0 0 5.73 1.47h.01c6.27 0 11.37-5.1 11.37-11.37 0-3.04-1.18-5.89-3.33-8.04" />
    </svg>
  )
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className={brand}>
      <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className={brand}>
      <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.63 7.58H.48l8.6-9.83L0 1.15h7.59l5.24 6.93zm-1.29 19.5h2.04L6.48 3.24H4.3z" />
    </svg>
  )
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className={brand}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13M7.12 20.45H3.56V9h3.56zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0" />
    </svg>
  )
}
