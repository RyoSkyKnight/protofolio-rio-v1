"use client"

import { useEffect, useRef } from "react"

type Mode = "default" | "link" | "drag" | "grabbing" | "hidden"

const LINK_SELECTOR = 'a, button, [role="button"], summary, label[for]'
const TEXT_SELECTOR = "input, textarea, select, [contenteditable='true']"

/**
 * Space-themed cursor for mouse users: a glowing star that tracks the pointer plus a ring that
 * trails it. The ring swells over links, turns into a dashed "drag" orbit over [data-cursor="drag"]
 * elements and tightens while something is being dragged. Touch devices and text fields keep the
 * native cursor, and it stays out of the game overlay (which draws its own).
 */
export function SpaceCursor() {
  const star = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const s = star.current
    const r = ring.current
    if (!finePointer || !s || !r) return

    const root = document.documentElement
    root.classList.add("space-cursor")

    let tx = -100
    let ty = -100
    let rx = -100
    let ry = -100
    let raf = 0
    let seen = false
    let mode: Mode = "hidden"

    const setMode = (m: Mode) => {
      if (m === mode) return
      mode = m
      s.dataset.mode = m
      r.dataset.mode = m
    }

    const modeFor = (target: EventTarget | null): Mode => {
      if (root.dataset.grabbing === "true") return "grabbing"
      const el = target instanceof Element ? target : null
      if (!el) return "default"
      if (el.closest(TEXT_SELECTOR)) return "hidden"
      if (el.closest('[data-cursor="drag"]')) return "drag"
      if (el.closest(LINK_SELECTOR)) return "link"
      return "default"
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      tx = e.clientX
      ty = e.clientY
      if (!seen) {
        seen = true
        rx = tx
        ry = ty
      }
      setMode(modeFor(e.target))
    }
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") window.requestAnimationFrame(() => setMode(modeFor(e.target)))
    }
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === "mouse") window.requestAnimationFrame(() => setMode(modeFor(e.target)))
    }
    const onLeave = () => setMode("hidden")

    const loop = () => {
      rx += (tx - rx) * (reduce ? 1 : 0.18)
      ry += (ty - ry) * (reduce ? 1 : 0.18)
      s.style.transform = `translate3d(${tx}px, ${ty}px, 0)`
      r.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onDown, { passive: true })
    window.addEventListener("pointerup", onUp, { passive: true })
    document.addEventListener("pointerleave", onLeave)
    return () => {
      cancelAnimationFrame(raf)
      root.classList.remove("space-cursor")
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      document.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  return (
    <>
      <div ref={ring} data-mode="hidden" aria-hidden className="space-cursor-ring">
        <span className="space-cursor-ring-inner">
          <span className="space-cursor-label">drag</span>
        </span>
      </div>
      <div ref={star} data-mode="hidden" aria-hidden className="space-cursor-star">
        <svg viewBox="-12 -12 24 24" width="22" height="22">
          <path
            d="M0 -10 C1 -3 3 -1 10 0 C3 1 1 3 0 10 C-1 3 -3 1 -10 0 C-3 -1 -1 -3 0 -10 Z"
            fill="#f5ecff"
            stroke="#c084fc"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </>
  )
}
