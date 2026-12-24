"use client"

import { useRef, type ReactNode, type MouseEvent } from "react"
import { cn } from "@/lib/utils"

/** Glass card with a soft purple spotlight that follows the cursor. */
export function SpotlightCard({
  children,
  className,
  contentClassName,
}: {
  children: ReactNode
  /** Classes for the outer card (size, padding, overflow). */
  className?: string
  /** Classes for the inner wrapper that actually holds the children (flex/grid layout goes here). */
  contentClassName?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty("--mx", `${e.clientX - r.left}px`)
    el.style.setProperty("--my", `${e.clientY - r.top}px`)
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      className={cn(
        "group glass relative overflow-hidden rounded-2xl transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-purple-400/40",
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: "radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), rgba(168,85,247,0.18), transparent 60%)",
        }}
      />
      <div className={cn("relative h-full", contentClassName)}>{children}</div>
    </div>
  )
}
