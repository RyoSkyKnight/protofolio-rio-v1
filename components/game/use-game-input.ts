"use client"

import { useEffect, type RefObject } from "react"
import type { StarShooter } from "./engine"

const GAME_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS", "Space"])

/** Forwards pointer / touch / keyboard input to the engine and auto-pauses when the tab is hidden. */
export function useGameInput(
  engineRef: RefObject<StarShooter | null>,
  surfaceRef: RefObject<HTMLElement | null>,
  opts: { onEscape: () => void; onTogglePause: () => void },
) {
  const { onEscape, onTogglePause } = opts

  useEffect(() => {
    const surface = surfaceRef.current
    if (!surface) return
    const eng = () => engineRef.current

    const isTouch = (e: PointerEvent) => e.pointerType === "touch" || e.pointerType === "pen"
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("[data-game-ui]")) return
      surface.setPointerCapture?.(e.pointerId)
      eng()?.pointerDown(e.clientX, e.clientY, isTouch(e))
    }
    const move = (e: PointerEvent) => eng()?.pointerMove(e.clientX, e.clientY, isTouch(e))
    const up = () => eng()?.pointerUp()

    const keydown = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        e.preventDefault()
        onEscape()
        return
      }
      if (e.code === "KeyP") {
        e.preventDefault()
        onTogglePause()
        return
      }
      if (GAME_KEYS.has(e.code)) {
        // keep Space from activating a focused button while playing
        if (eng()?.getStatus() === "playing") e.preventDefault()
        eng()?.keyDown(e.code)
      }
    }
    const keyup = (e: KeyboardEvent) => eng()?.keyUp(e.code)
    const hide = () => {
      if (document.hidden) eng()?.pause()
    }
    const blur = () => eng()?.pause()

    surface.addEventListener("pointerdown", down)
    surface.addEventListener("pointermove", move)
    surface.addEventListener("pointerup", up)
    surface.addEventListener("pointercancel", up)
    window.addEventListener("keydown", keydown)
    window.addEventListener("keyup", keyup)
    window.addEventListener("blur", blur)
    document.addEventListener("visibilitychange", hide)
    return () => {
      surface.removeEventListener("pointerdown", down)
      surface.removeEventListener("pointermove", move)
      surface.removeEventListener("pointerup", up)
      surface.removeEventListener("pointercancel", up)
      window.removeEventListener("keydown", keydown)
      window.removeEventListener("keyup", keyup)
      window.removeEventListener("blur", blur)
      document.removeEventListener("visibilitychange", hide)
    }
  }, [engineRef, surfaceRef, onEscape, onTogglePause])
}
