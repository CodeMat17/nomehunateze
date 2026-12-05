"use client"

import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <button
      type="button"
      aria-label="Toggle light and dark theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={cn("grid size-11 place-items-center rounded-full transition-colors hover:bg-nzu/10", className)}
    >
      <Sun className="size-[1.1rem] dark:hidden" aria-hidden />
      <Moon className="hidden size-[1.1rem] dark:block" aria-hidden />
    </button>
  )
}
