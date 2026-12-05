"use client"

import { useEffect, useRef, useState } from "react"
import { format } from "date-fns"
import { CalendarIcon, ClockIcon, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

const trigger =
  "flex h-11 w-full items-center gap-2 rounded-xl border border-input bg-background/60 px-3.5 text-left text-sm text-foreground shadow-xs transition-[border-color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 disabled:opacity-50"

const STEP = 15
const SLOTS = Array.from({ length: (24 * 60) / STEP }, (_, i) => i * STEP)
const DEFAULT_MINUTES = 9 * 60

const minutesOf = (d: Date) => d.getHours() * 60 + d.getMinutes()
const label = (m: number) => format(new Date(2000, 0, 1, Math.floor(m / 60), m % 60), "h:mm a")

/** Date + time picker (local time) storing epoch milliseconds. Each popover closes on selection. */
export function DateTimePicker({
  id,
  value,
  onChange,
  placeholder = "Pick a date",
}: {
  id?: string
  value?: number
  onChange: (ms: number | undefined) => void
  placeholder?: string
}) {
  const [dateOpen, setDateOpen] = useState(false)
  const [timeOpen, setTimeOpen] = useState(false)
  const current = value !== undefined ? new Date(value) : undefined
  const currentMinutes = current ? minutesOf(current) : undefined
  const slots = currentMinutes !== undefined && !SLOTS.includes(currentMinutes) ? [...SLOTS, currentMinutes].sort((a, b) => a - b) : SLOTS

  const listRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!timeOpen) return
    const frame = requestAnimationFrame(() => {
      listRef.current?.querySelector<HTMLElement>("[data-selected=true]")?.scrollIntoView({ block: "center" })
    })
    return () => cancelAnimationFrame(frame)
  }, [timeOpen])

  const pickDate = (day: Date | undefined) => {
    if (!day) return
    const m = currentMinutes ?? DEFAULT_MINUTES
    onChange(new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(m / 60), m % 60).getTime())
    setDateOpen(false)
  }

  const pickTime = (m: number) => {
    const base = current ?? new Date()
    onChange(new Date(base.getFullYear(), base.getMonth(), base.getDate(), Math.floor(m / 60), m % 60).getTime())
    setTimeOpen(false)
  }

  const thisYear = new Date().getFullYear()

  return (
    <div className="flex gap-2">
      <Popover open={dateOpen} onOpenChange={setDateOpen}>
        <PopoverTrigger id={id} className={cn(trigger, "flex-1")}>
          <CalendarIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span className={cn("truncate", !current && "text-muted-foreground/70")}>{current ? format(current, "d MMM yyyy") : placeholder}</span>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            selected={current}
            onSelect={pickDate}
            defaultMonth={current}
            captionLayout="dropdown"
            startMonth={new Date(2000, 0)}
            endMonth={new Date(thisYear + 5, 11)}
            className="rounded-lg border"
          />
        </PopoverContent>
      </Popover>

      <Popover open={timeOpen} onOpenChange={setTimeOpen}>
        <PopoverTrigger className={cn(trigger, "w-32 shrink-0")} aria-label="Pick a time">
          <ClockIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span className={cn("truncate", currentMinutes === undefined && "text-muted-foreground/70")}>
            {currentMinutes !== undefined ? label(currentMinutes) : "Time"}
          </span>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-36 p-1">
          <div ref={listRef} role="listbox" aria-label="Time" className="max-h-64 overflow-y-auto">
            {slots.map((m) => {
              const selected = m === currentMinutes
              return (
                <button
                  key={m}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  data-selected={selected}
                  onClick={() => pickTime(m)}
                  className={cn(
                    "w-full rounded-md px-2.5 py-1.5 text-left text-sm tabular-nums hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:outline-none",
                    selected && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                  )}
                >
                  {label(m)}
                </button>
              )
            })}
          </div>
        </PopoverContent>
      </Popover>

      {current && (
        <button
          type="button"
          onClick={() => onChange(undefined)}
          aria-label="Clear date"
          className="grid size-11 shrink-0 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  )
}
