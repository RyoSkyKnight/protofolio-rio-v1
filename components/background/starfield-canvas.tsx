"use client"

import { useEffect, useRef } from "react"

type Star = { x: number; y: number; r: number; a: number; tw: number; ph: number; depth: number }
type Planet = { x: number; y: number; r: number; hue: [string, string]; glow: string; driftX: number; driftY: number; ph: number }
type Streak = { x: number; y: number; vx: number; vy: number; life: number; len: number; comet: boolean }

const PLANET_COLORS: Array<[string, string, string]> = [
  ["rgba(239,68,68,0.7)", "rgba(153,27,27,0.5)", "rgba(239,68,68,0.25)"],
  ["rgba(59,130,246,0.7)", "rgba(30,64,175,0.5)", "rgba(59,130,246,0.25)"],
  ["rgba(168,85,247,0.7)", "rgba(88,28,135,0.5)", "rgba(168,85,247,0.3)"],
  ["rgba(6,182,212,0.7)", "rgba(8,145,178,0.5)", "rgba(6,182,212,0.25)"],
  ["rgba(236,72,153,0.7)", "rgba(157,23,77,0.5)", "rgba(236,72,153,0.25)"],
  ["rgba(16,185,129,0.7)", "rgba(5,150,105,0.5)", "rgba(16,185,129,0.25)"],
  ["rgba(245,158,11,0.7)", "rgba(180,83,9,0.5)", "rgba(245,158,11,0.25)"],
]

/**
 * One canvas replaces the ~100 absolutely positioned divs of the old background:
 * parallax twinkling stars, small drifting planets, shooting stars and comets.
 * All randomness runs in useEffect, so there is no server/client hydration mismatch.
 */
export function StarfieldCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let w = 0
    let h = 0
    let dpr = 1
    let stars: Star[] = []
    let planets: Planet[] = []
    const streaks: Streak[] = []
    let scrollY = window.scrollY
    let px = 0
    let py = 0
    let raf = 0
    let last = performance.now()
    let nextStreak = last + 2500

    const rnd = (a: number, b: number) => a + Math.random() * (b - a)

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = Math.min(230, Math.floor((w * h) / 7000))
      stars = Array.from({ length: count }, () => {
        const depth = Math.random()
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.4 + depth * 1.3,
          a: 0.35 + depth * 0.55,
          tw: rnd(0.6, 2.4),
          ph: Math.random() * Math.PI * 2,
          depth,
        }
      })
      const pc = w < 640 ? 4 : 7
      planets = Array.from({ length: pc }, (_, i) => {
        const [c1, c2, glow] = PLANET_COLORS[i % PLANET_COLORS.length]
        return {
          x: Math.random() * w,
          y: Math.random() * h * 0.9,
          r: rnd(3, 22),
          hue: [c1, c2],
          glow,
          driftX: rnd(6, 16),
          driftY: rnd(8, 20),
          ph: Math.random() * Math.PI * 2,
        }
      })
    }

    const spawnStreak = (now: number) => {
      const comet = Math.random() < 0.3
      const fromLeft = Math.random() < 0.5
      streaks.push({
        x: fromLeft ? rnd(-100, w * 0.4) : rnd(w * 0.6, w + 100),
        y: rnd(-20, h * 0.5),
        vx: (fromLeft ? 1 : -1) * (comet ? rnd(70, 110) : rnd(420, 640)),
        vy: comet ? rnd(25, 45) : rnd(180, 320),
        life: 1,
        len: comet ? rnd(70, 110) : rnd(60, 120),
        comet,
      })
      nextStreak = now + rnd(2800, 7000)
    }

    const draw = (now: number, still: boolean) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      ctx.clearRect(0, 0, w, h)
      const t = now / 1000

      // planets (behind stars)
      for (const p of planets) {
        const ox = still ? 0 : Math.sin(t / p.driftX + p.ph) * 18
        const oy = still ? 0 : Math.cos(t / p.driftY + p.ph) * 14
        const x = p.x + ox - px * 6
        const y = p.y + oy - scrollY * 0.05
        const g = ctx.createRadialGradient(x - p.r * 0.3, y - p.r * 0.3, p.r * 0.1, x, y, p.r)
        g.addColorStop(0, p.hue[0])
        g.addColorStop(1, p.hue[1])
        ctx.save()
        ctx.shadowColor = p.glow
        ctx.shadowBlur = p.r * 1.2
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(x, y, p.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // stars with parallax
      for (const s of stars) {
        const tw = still ? 1 : 0.55 + 0.45 * Math.sin(t * s.tw + s.ph)
        let x = s.x - px * s.depth * 14
        let y = s.y - scrollY * s.depth * 0.12 - py * s.depth * 10
        y = ((y % h) + h) % h
        x = ((x % w) + w) % w
        ctx.globalAlpha = s.a * tw
        ctx.fillStyle = s.depth > 0.7 ? "#e9d5ff" : "#ffffff"
        ctx.beginPath()
        ctx.arc(x, y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      if (still) return

      if (now > nextStreak && streaks.length < 3) spawnStreak(now)

      for (let i = streaks.length - 1; i >= 0; i--) {
        const s = streaks[i]
        s.x += s.vx * dt
        s.y += s.vy * dt
        s.life -= dt * (s.comet ? 0.07 : 0.55)
        if (s.life <= 0 || s.x < -200 || s.x > w + 200 || s.y > h + 100) {
          streaks.splice(i, 1)
          continue
        }
        const mag = Math.hypot(s.vx, s.vy)
        const tx = s.x - (s.vx / mag) * s.len
        const ty = s.y - (s.vy / mag) * s.len
        const g = ctx.createLinearGradient(s.x, s.y, tx, ty)
        g.addColorStop(0, s.comet ? "rgba(103,232,249,0.9)" : "rgba(255,255,255,0.95)")
        g.addColorStop(1, "rgba(168,85,247,0)")
        ctx.globalAlpha = Math.min(1, s.life * 1.5)
        ctx.strokeStyle = g
        ctx.lineWidth = s.comet ? 2.5 : 1.5
        ctx.lineCap = "round"
        ctx.beginPath()
        ctx.moveTo(s.x, s.y)
        ctx.lineTo(tx, ty)
        ctx.stroke()
        ctx.fillStyle = "#fff"
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.comet ? 3 : 1.6, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    const loop = (now: number) => {
      draw(now, false)
      raf = requestAnimationFrame(loop)
    }

    const start = () => {
      cancelAnimationFrame(raf)
      last = performance.now()
      if (reduce) draw(last, true)
      else raf = requestAnimationFrame(loop)
    }

    const onScroll = () => {
      scrollY = window.scrollY
    }
    const onPointer = (e: PointerEvent) => {
      px = e.clientX / w - 0.5
      py = e.clientY / h - 0.5
    }
    const onResize = () => {
      build()
      start()
    }
    const onVisibility = () => {
      if (document.hidden || document.documentElement.classList.contains("game-open")) cancelAnimationFrame(raf)
      else start()
    }
    // pause while the game overlay covers the page
    const mo = new MutationObserver(onVisibility)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })

    build()
    start()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("pointermove", onPointer, { passive: true })
    window.addEventListener("resize", onResize)
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      mo.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("pointermove", onPointer)
      window.removeEventListener("resize", onResize)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [])

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />
}
