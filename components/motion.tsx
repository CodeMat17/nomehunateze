import { cn } from "@/lib/utils"

/*
  Entrance motion done entirely in CSS (scroll-driven animations, see
  globals.css). Nothing here ships JavaScript, and reduced-motion users and
  older browsers simply see the content.
*/
export function Reveal({
  children,
  className,
  as: Tag = "div",
}: {
  children: React.ReactNode
  className?: string
  /** Kept for call-site compatibility; staggering comes from scroll position. */
  delay?: number
  as?: "div" | "section" | "article" | "figure" | "li"
}) {
  return <Tag className={cn("reveal", className)}>{children}</Tag>
}

export function Stagger({ children, className }: { children: React.ReactNode; className?: string }) {
  return <ul className={className}>{children}</ul>
}

export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return <li className={cn("reveal", className)}>{children}</li>
}

export function ScrollProgress() {
  return (
    <div
      aria-hidden
      className="scroll-progress fixed inset-x-0 top-0 z-60 h-px bg-linear-to-r from-camwood via-gold to-forest"
    />
  )
}
