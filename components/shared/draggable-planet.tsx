"use client"

import { useEffect, useRef } from "react"

/**
 * Hero centerpiece (replaces the portrait): a ringed planet you can grab and fling.
 * Hover tilts the light toward the cursor, drag moves it with rubber-band resistance,
 * and on release it springs back to its orbit. Reduced-motion users get a static planet.
 */
export function DraggablePlanet() {
  const wrap = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = wrap.current
    const inner = body.current
    if (!el || !inner) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    let x = 0
    let y = 0
    let vx = 0
    let vy = 0
    let dragging = false
    let startX = 0
    let startY = 0
    let raf = 0
    let last = performance.now()

    // soft resistance: the farther you pull, the heavier it gets
    const rubber = (d: number) => d / (1 + Math.abs(d) / 220)

    const render = () => {
      inner.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${x * 0.04}deg)`
    }

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.04)
      last = now
      if (!dragging) {
        const k = 90 // spring stiffness
        const c = 9 // damping
        vx += (-k * x - c * vx) * dt
        vy += (-k * y - c * vy) * dt
        x += vx * dt
        y += vy * dt
        if (Math.abs(x) < 0.05 && Math.abs(y) < 0.05 && Math.abs(vx) < 0.05 && Math.abs(vy) < 0.05) {
          x = y = vx = vy = 0
          render()
          raf = 0
          return
        }
      }
      render()
      raf = requestAnimationFrame(tick)
    }
    const kick = () => {
      if (reduce) return
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    }

    const light = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      el.style.setProperty("--lx", `${((e.clientX - r.left) / r.width) * 100}%`)
      el.style.setProperty("--ly", `${((e.clientY - r.top) / r.height) * 100}%`)
    }

    const down = (e: PointerEvent) => {
      if (reduce) return
      dragging = true
      startX = e.clientX
      startY = e.clientY
      vx = vy = 0
      el.setPointerCapture(e.pointerId)
      el.dataset.grabbing = "true"
      document.documentElement.dataset.grabbing = "true"
      kick()
    }
    const move = (e: PointerEvent) => {
      light(e)
      if (!dragging) return
      const nx = rubber(e.clientX - startX)
      const ny = rubber(e.clientY - startY)
      vx = (nx - x) * 18
      vy = (ny - y) * 18
      x = nx
      y = ny
    }
    const up = (e: PointerEvent) => {
      if (!dragging) return
      dragging = false
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
      delete el.dataset.grabbing
      delete document.documentElement.dataset.grabbing
      kick()
    }
    const leave = () => {
      el.style.setProperty("--lx", "32%")
      el.style.setProperty("--ly", "28%")
    }

    el.addEventListener("pointerdown", down)
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerup", up)
    el.addEventListener("pointercancel", up)
    el.addEventListener("pointerleave", leave)
    return () => {
      cancelAnimationFrame(raf)
      delete document.documentElement.dataset.grabbing
      el.removeEventListener("pointerdown", down)
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerup", up)
      el.removeEventListener("pointercancel", up)
      el.removeEventListener("pointerleave", leave)
    }
  }, [])

  return (
    <div
      ref={wrap}
      data-cursor="drag"
      aria-label="Draggable planet"
      role="img"
      className="group relative flex h-72 w-72 touch-none select-none items-center justify-center sm:h-80 sm:w-80"
      style={{ ["--lx" as string]: "32%", ["--ly" as string]: "28%" }}
    >
      <div ref={body} className="relative h-full w-full will-change-transform">
        <div className="animate-float-gentle absolute inset-0 flex items-center justify-center">
          {/* halo grows when hovered or grabbed */}
          <div className="absolute inset-[-12%] rounded-full bg-gradient-to-br from-purple-500/35 via-violet-500/20 to-cyan-400/25 blur-3xl transition-opacity duration-500 animate-pulse-glow group-hover:opacity-100 group-data-[grabbing=true]:opacity-100" />

          {/* ring: back half */}
          <Ring className="z-0" />

          {/* sphere */}
          <div
            className="relative z-10 h-[62%] w-[62%] overflow-hidden rounded-full shadow-[0_0_60px_rgba(168,85,247,0.45)] ring-1 ring-white/10 transition-shadow duration-300 group-hover:shadow-[0_0_90px_rgba(168,85,247,0.7)]"
            style={{
              background:
                "radial-gradient(circle at var(--lx) var(--ly), #e9d5ff 0%, #a78bfa 22%, #6d28d9 52%, #2e1065 82%, #1a0b3d 100%)",
            }}
          >
            <div className="absolute left-0 right-0 top-[28%] h-3 bg-gradient-to-r from-transparent via-fuchsia-300/25 to-transparent blur-[1px]" />
            <div className="absolute left-0 right-0 top-[44%] h-5 bg-gradient-to-r from-transparent via-indigo-200/20 to-transparent blur-[2px]" />
            <div className="absolute left-0 right-0 top-[62%] h-2 bg-gradient-to-r from-transparent via-cyan-200/20 to-transparent blur-[1px]" />
            <div className="absolute right-[18%] top-[36%] h-6 w-10 rounded-full bg-fuchsia-400/25 blur-[3px]" />
            <div className="absolute inset-0 rounded-full bg-gradient-to-l from-black/45 via-transparent to-transparent" />
          </div>

          {/* ring: front half passes over the sphere */}
          <Ring className="z-20" front />

          {/* moons */}
          <div className="animate-spin-slow absolute inset-[2%] z-30 rounded-full">
            <span className="absolute -top-1 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_16px_#22d3ee]" />
          </div>
          <div className="animate-spin-slower absolute inset-[14%] z-30 rounded-full">
            <span className="absolute -bottom-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-fuchsia-300 shadow-[0_0_14px_#e879f9]" />
          </div>
        </div>
      </div>

      <p className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] uppercase tracking-[0.25em] text-purple-200/50 transition-opacity group-data-[grabbing=true]:opacity-0">
        drag me
      </p>
    </div>
  )
}

function Ring({ className = "", front = false }: { className?: string; front?: boolean }) {
  return (
    <div
      className={`pointer-events-none absolute left-1/2 top-1/2 h-[92%] w-[92%] ${className}`}
      style={{
        transform: "translate(-50%, -50%) rotate(-22deg) scaleY(0.26)",
        clipPath: front ? "inset(50% 0 0 0)" : undefined,
      }}
    >
      <div className="absolute inset-0 rounded-full border-[7px] border-purple-300/45 shadow-[0_0_20px_rgba(192,132,252,0.45)]" />
      <div className="absolute inset-[9%] rounded-full border-2 border-blue-300/35" />
      <div className="absolute inset-[-6%] rounded-full border border-dashed border-purple-200/25" />
    </div>
  )
}
