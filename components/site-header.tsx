"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useRef } from "react"
import { Menu, X } from "lucide-react"
import { nav } from "@/lib/site"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "@/components/theme-toggle"

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href)
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group flex min-h-11 items-center gap-3", className)} aria-label="Nomeh Unateze — home">
      <Image src="/logo.webp" alt="" width={44} height={44} className="size-10 rounded-full object-contain sm:size-11" preload />
      <span className="flex flex-col leading-none">
        <span className="font-heading text-[1.4rem] font-normal tracking-tight">Nomeh</span>
        <span className="mt-1 text-[0.55rem] font-semibold uppercase tracking-[0.45em] text-gold">Unateze</span>
      </span>
    </Link>
  )
}

export function SiteHeader({ region, announcement }: { region: string; announcement?: string }) {
  const pathname = usePathname()
  const menu = useRef<HTMLDivElement>(null)
  const close = () => menu.current?.hidePopover()

  return (
    <header className="site-header fixed inset-x-0 top-0 z-50 text-nzu">
      {announcement && (
        <p className="border-b border-gold/20 bg-gold/10 px-5 py-2 text-center text-[0.7rem] font-medium tracking-[0.15em] text-gold uppercase">
          {announcement}
        </p>
      )}
      <div className="mx-auto flex h-20 max-w-[90rem] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <Logo />
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => {
              const active = isActive(pathname, item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative inline-flex min-h-11 items-center px-3.5 text-[0.72rem] font-semibold uppercase tracking-[0.2em] transition-colors hover:text-gold",
                      active ? "text-gold" : "text-nzu/85"
                    )}
                  >
                    {item.label}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-3.5 bottom-2 h-px origin-left bg-gold transition-transform duration-500",
                        active ? "scale-x-100" : "scale-x-0"
                      )}
                    />
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button
            type="button"
            popoverTarget="site-menu"
            className="grid size-11 place-items-center rounded-full text-nzu transition-colors hover:bg-nzu/10 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-5" aria-hidden />
          </button>
        </div>
      </div>

      <div id="site-menu" ref={menu} popover="auto" className="site-menu lg:hidden" aria-label="Menu">
        <div className="uli-texture pointer-events-none absolute inset-0 opacity-[0.05]" aria-hidden />
        <div className="relative flex h-full flex-col px-6 pt-5 pb-10">
          <div className="flex items-center justify-between">
            <Logo className="pointer-events-auto" />
            <button
              type="button"
              popoverTarget="site-menu"
              popoverTargetAction="hide"
              className="grid size-11 place-items-center rounded-full hover:bg-nzu/10"
              aria-label="Close menu"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-12">
            <ul>
              {nav.map((item, i) => (
                <li key={item.href} className="border-b border-nzu/10">
                  <Link
                    href={item.href}
                    onClick={close}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                    className="flex min-h-16 items-baseline gap-5 font-heading text-3xl font-light aria-[current=page]:text-gold"
                  >
                    <span className="font-sans text-xs text-nzu/60 tabular-nums">0{i + 1}</span>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="mt-auto text-xs tracking-[0.25em] text-nzu/70 uppercase">{region}</p>
        </div>
      </div>
    </header>
  )
}
