"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useConvexAuth, useQuery } from "convex/react"
import {
  BookOpenText,
  ExternalLink,
  KeyRound,
  FileText,
  Images,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Map as MapIcon,
  Menu,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react"
import { api } from "@/convex/_generated/api"
import { COLLECTION_DEFS } from "@/convex/lib/content"
import { COLLECTIONS } from "@/convex/lib/validators"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "@/components/theme-toggle"
import { ConfirmProvider } from "@/components/dashboard/confirm"
import { Spinner } from "@/components/dashboard/kit"

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }>; admin?: boolean }

const MAIN: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/pages", label: "Pages", icon: FileText },
  { href: "/dashboard/posts", label: "Journal", icon: BookOpenText },
  { href: "/dashboard/villages", label: "Villages", icon: MapIcon },
  { href: "/dashboard/media", label: "Media library", icon: Images },
]
const ADMIN: NavItem[] = [
  { href: "/dashboard/settings", label: "Site settings", icon: Settings, admin: true },
  { href: "/dashboard/team", label: "Team & access", icon: Users, admin: true },
]

function active(pathname: string, href: string) {
  return href === "/dashboard" ? pathname === href : pathname.startsWith(href)
}

function NavLink({ item, pathname, onNavigate }: { item: NavItem; pathname: string; onNavigate?: () => void }) {
  const on = active(pathname, item.href)
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={on ? "page" : undefined}
      className={cn(
        "flex h-10 items-center gap-3 rounded-xl px-3 text-sm transition-colors",
        on ? "bg-primary/12 font-medium text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <item.icon className={cn("size-4.5", on && "text-primary")} />
      {item.label}
    </Link>
  )
}

function Sidebar({ isAdmin, onNavigate }: { isAdmin: boolean; onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-7">
      <ul className="space-y-0.5">
        {MAIN.map((item) => (
          <li key={item.href}>
            <NavLink item={item} pathname={pathname} onNavigate={onNavigate} />
          </li>
        ))}
      </ul>
      <div>
        <p className="px-3 text-[0.62rem] font-semibold tracking-[0.25em] text-muted-foreground uppercase">Collections</p>
        <ul className="mt-2 space-y-0.5">
          {COLLECTIONS.map((key) => (
            <li key={key}>
              <NavLink
                item={{ href: `/dashboard/collections/${key}`, label: COLLECTION_DEFS[key].label, icon: ListOrdered }}
                pathname={pathname}
                onNavigate={onNavigate}
              />
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="px-3 text-[0.62rem] font-semibold tracking-[0.25em] text-muted-foreground uppercase">Administration</p>
        <ul className="mt-2 space-y-0.5">
          {ADMIN.filter((i) => !i.admin || isAdmin).map((item) => (
            <li key={item.href}>
              <NavLink item={item} pathname={pathname} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}

function Brand() {
  return (
    <Link href="/dashboard" className="flex items-center gap-3">
      <Image src="/logo.webp" alt="" width={36} height={36} className="size-9 rounded-full" />
      <span className="leading-none">
        <span className="block font-heading text-lg">Nomeh</span>
        <span className="mt-0.5 block text-[0.55rem] font-semibold tracking-[0.35em] text-primary uppercase">Studio</span>
      </span>
    </Link>
  )
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  // Wait for Convex to settle auth before asking who is signed in, so a
  // signed-in user never briefly looks signed out.
  const { isLoading: authLoading, isAuthenticated } = useConvexAuth()
  const viewer = useQuery(api.auth.viewer, isAuthenticated ? {} : "skip")
  const signedOut = !authLoading && (!isAuthenticated || viewer === null)
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  // Close the mobile drawer on navigation.
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (signedOut) router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`)
  }, [signedOut, router, pathname])

  const signOut = async () => {
    await authClient.signOut()
    router.replace("/sign-in")
  }

  if (viewer === undefined || viewer === null) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background text-sm text-muted-foreground" role="status">
        <span className="flex items-center gap-2">
          <Spinner /> {signedOut ? "Redirecting to sign in…" : "Opening the studio…"}
        </span>
      </div>
    )
  }

  if (!viewer.role) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background px-6">
        <div className="max-w-md text-center">
          <ShieldCheck className="mx-auto size-10 text-primary" aria-hidden />
          <h1 className="mt-6 font-heading text-3xl font-light">No dashboard access</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            You are signed in as <strong className="text-foreground">{viewer.email}</strong>, but this account has not been given a
            role. Ask an administrator to add you from Team &amp; access.
          </p>
          <button onClick={signOut} className="mt-8 inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm hover:bg-muted">
            <LogOut className="size-4" aria-hidden /> Sign out
          </button>
        </div>
      </div>
    )
  }

  const isAdmin = viewer.role === "admin"
  const initials = (viewer.name || viewer.email)
    .split(/[\s@.]+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("")

  return (
    <ConfirmProvider>
      <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[17rem_1fr]">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-dvh flex-col border-r bg-card/40 px-4 py-6 lg:flex">
          <div className="px-2">
            <Brand />
          </div>
          <div className="mt-9 flex-1 overflow-y-auto">
            <Sidebar isAdmin={isAdmin} />
          </div>
          <div className="mt-6 flex items-center gap-3 rounded-2xl border bg-background/60 p-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
              {initials}
            </span>
            <Link href="/dashboard/account" className="min-w-0 flex-1 rounded-lg hover:text-primary" title="Your account">
              <span className="block truncate text-sm font-medium">{viewer.name || viewer.email}</span>
              <span className="block text-xs text-muted-foreground">{viewer.superAdmin ? "Super-admin" : viewer.role === "admin" ? "Admin" : "Editor"}</span>
            </Link>
            <button onClick={signOut} className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="Sign out">
              <LogOut className="size-4" aria-hidden />
            </button>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b bg-background/80 px-4 backdrop-blur-xl sm:px-8">
            <div className="flex items-center gap-3 lg:hidden">
              <button
                onClick={() => setOpen(true)}
                className="grid size-10 place-items-center rounded-xl hover:bg-muted"
                aria-label="Open navigation"
              >
                <Menu className="size-5" aria-hidden />
              </button>
              <Brand />
            </div>
            <p className="hidden text-xs text-muted-foreground lg:block">
              Changes publish to the live site as soon as you save.
            </p>
            <div className="flex items-center gap-1">
              <a
                href="/"
                target="_blank"
                rel="noopener"
                className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <ExternalLink className="size-4" aria-hidden /> <span className="hidden sm:inline">View site</span>
              </a>
              <ThemeToggle className="size-10 rounded-xl hover:bg-muted" />
            </div>
          </header>

          <main id="main" className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
            {children}
          </main>
        </div>

        {/* Mobile drawer */}
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
            <button className="absolute inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setOpen(false)} aria-label="Close navigation" />
            <div className="absolute inset-y-0 left-0 flex w-[19rem] max-w-[85vw] flex-col overflow-y-auto border-r bg-background px-4 py-5 shadow-2xl">
              <div className="flex items-center justify-between px-2">
                <Brand />
                <button onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-xl hover:bg-muted" aria-label="Close navigation">
                  <X className="size-5" aria-hidden />
                </button>
              </div>
              <div className="mt-8 flex-1">
                <Sidebar isAdmin={isAdmin} onNavigate={() => setOpen(false)} />
              </div>
              <Link href="/dashboard/account" onClick={() => setOpen(false)} className="mt-6 flex h-10 items-center gap-3 rounded-xl px-3 text-sm text-muted-foreground hover:bg-muted">
                <KeyRound className="size-4" aria-hidden /> Your account
              </Link>
              <button onClick={signOut} className="mt-1 flex h-10 items-center gap-3 rounded-xl px-3 text-sm text-muted-foreground hover:bg-muted">
                <LogOut className="size-4" aria-hidden /> Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </ConfirmProvider>
  )
}
