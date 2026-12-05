"use client"

import { useId } from "react"
import { ConvexError } from "convex/values"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

/* ---------- Errors ---------- */

export function errorMessage(e: unknown): string {
  if (e instanceof ConvexError) {
    const data = e.data as { message?: string } | string
    return typeof data === "string" ? data : (data?.message ?? "Something went wrong.")
  }
  if (e instanceof Error) return e.message.replace(/^\[CONVEX[^\]]*\]\s*/, "").split("\n")[0]
  return "Something went wrong."
}

/* ---------- Form controls ---------- */

const control =
  "w-full rounded-xl border border-input bg-background/60 px-3.5 text-sm text-foreground shadow-xs transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 disabled:opacity-50 aria-invalid:border-destructive"

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(control, "h-11", className)} {...props} />
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-28 py-3 leading-relaxed", className)} {...props} />
}

export function Select({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <select className={cn(control, "h-11 appearance-none bg-[length:1rem] bg-[right_0.9rem_center] bg-no-repeat pr-10", className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }} {...props}>
      {children}
    </select>
  )
}

export function Field({
  label,
  help,
  children,
  className,
  counter,
}: {
  label: string
  help?: React.ReactNode
  /** Render prop receives the generated id for the control. */
  children: (id: string) => React.ReactNode
  className?: string
  counter?: { value: number; ideal: [number, number] }
}) {
  const id = useId()
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[0.8rem] font-medium text-foreground/90">
          {label}
        </label>
        {counter && (
          <span
            className={cn(
              "text-xs tabular-nums",
              counter.value === 0
                ? "text-muted-foreground"
                : counter.value < counter.ideal[0] || counter.value > counter.ideal[1]
                  ? "text-warning"
                  : "text-success"
            )}
          >
            {counter.value} / {counter.ideal[1]}
          </span>
        )}
      </div>
      {children(id)}
      {help && <p className="text-xs leading-relaxed text-muted-foreground">{help}</p>}
    </div>
  )
}

export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  description?: string
}) {
  const id = useId()
  return (
    <div className="flex items-start justify-between gap-4">
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-sm font-medium">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-muted-foreground">{description}</span>}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
          checked ? "border-primary bg-primary" : "border-input bg-muted"
        )}
      >
        <span
          className={cn(
            "inline-block size-4.5 rounded-full bg-background shadow transition-transform",
            checked ? "translate-x-[1.35rem]" : "translate-x-0.5"
          )}
        />
      </button>
    </div>
  )
}

/* ---------- Layout ---------- */

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  eyebrow?: string
}) {
  return (
    <div className="flex flex-col gap-5 border-b pb-7 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="text-[0.65rem] font-semibold tracking-[0.3em] text-primary uppercase">{eyebrow}</p>}
        <h1 className="mt-2 font-heading text-3xl font-light tracking-[-0.03em] sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Card({
  title,
  description,
  children,
  className,
  actions,
}: {
  title?: React.ReactNode
  description?: React.ReactNode
  children: React.ReactNode
  className?: string
  actions?: React.ReactNode
}) {
  return (
    <section className={cn("rounded-2xl border bg-card shadow-xs", className)}>
      {(title || actions) && (
        <header className="flex items-start justify-between gap-4 border-b px-6 py-4">
          <div>
            {title && <h2 className="font-heading text-lg font-normal">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      <div className="p-6">{children}</div>
    </section>
  )
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("size-4 animate-spin", className)} aria-hidden />
}

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="grid min-h-60 place-items-center text-sm text-muted-foreground" role="status">
      <span className="flex items-center gap-2">
        <Spinner /> {label}
      </span>
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-muted", className)} aria-hidden />
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed px-6 py-16 text-center">
      {icon && <div className="mb-4 grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">{icon}</div>}
      <p className="font-heading text-xl font-light">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function StatusPill({ status }: { status: "draft" | "published" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.7rem] font-medium",
        status === "published" ? "border-success/40 text-success" : "border-border text-muted-foreground"
      )}
    >
      <span className={cn("size-1.5 rounded-full", status === "published" ? "bg-success" : "bg-muted-foreground/60")} />
      {status === "published" ? "Published" : "Draft"}
    </span>
  )
}

export function relativeTime(ms: number) {
  const diff = Date.now() - ms
  const m = Math.round(diff / 60000)
  if (m < 1) return "just now"
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.round(h / 24)
  if (d < 30) return `${d}d ago`
  return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
}
