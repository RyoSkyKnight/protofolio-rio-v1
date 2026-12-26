"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowDown } from "lucide-react"
import { Rocket, Ufo } from "@/components/background/scroll-flyers"

/**
 * Scroll chapters between sections, each one a short "mission":
 *   01 About me        - first contact: a UFO descends and scans (before About)
 *   02 Skills          - warp jump: charge, engage, hyperspace, arrive (before Skills)
 *   03 Selected work   - rocket launch: countdown, ignition, lift-off, orbit (before Projects)
 * A tall section supplies the scroll distance; a sticky 100vh stage plays the scene and scroll
 * position scrubs it. Because each chapter is its own section it never covers another section's
 * content, and it has a clear start and end. Reduced-motion users get a static, readable version
 * and everyone gets a "Skip" link.
 */

type Scene = "contact" | "warp" | "launch"
type Mission = {
  n: string
  scene: Scene
  title: string
  skipTo: string
  height: string
  steps: Array<{ at: number; label: string }>
  gauge: { label: string; unit: string }
  hint: string
  final: string
}

const IGNITION = 0.3 // launch: where the engines light
const LIFTOFF = 0.36
const ORBIT = 0.86

const MISSIONS: Record<1 | 2 | 3, Mission> = {
  1: {
    n: "01",
    scene: "contact",
    title: "About me",
    skipTo: "about",
    height: "230vh",
    steps: [
      { at: 0, label: "Signal detected" },
      { at: 0.2, label: "Approaching" },
      { at: 0.45, label: "Scanning" },
      { at: 0.82, label: "Contact established" },
    ],
    gauge: { label: "Signal", unit: "%" },
    hint: "Scroll to make contact",
    final: "Here is who I am",
  },
  2: {
    n: "02",
    scene: "warp",
    title: "Skills",
    skipTo: "skills",
    height: "230vh",
    steps: [
      { at: 0, label: "Charging" },
      { at: 0.28, label: "Engage" },
      { at: 0.36, label: "Warp" },
      { at: 0.86, label: "Arrived" },
    ],
    gauge: { label: "Warp factor", unit: "" },
    hint: "Scroll to jump",
    final: "Here is my toolkit",
  },
  3: {
    n: "03",
    scene: "launch",
    title: "Selected work",
    skipTo: "projects",
    height: "260vh",
    steps: [
      { at: 0, label: "T-3" },
      { at: 0.1, label: "T-2" },
      { at: 0.2, label: "T-1" },
      { at: IGNITION, label: "Ignition" },
      { at: LIFTOFF, label: "Lift-off" },
      { at: ORBIT, label: "Orbit reached" },
    ],
    gauge: { label: "Altitude", unit: "km" },
    hint: "Scroll to launch",
    final: "Here is what I shipped",
  },
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; kind: 0 | 1 }
type Star = { a: number; r0: number; sp: number; hue: 0 | 1 | 2 }

export function MissionInterlude({ mission }: { mission: 1 | 2 | 3 }) {
  const M = MISSIONS[mission]
  const scene = M.scene
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const vehicle = useRef<HTMLDivElement>(null)
  const glow = useRef<HTMLDivElement>(null)
  const flash = useRef<HTMLDivElement>(null)
  const rings = useRef<Array<HTMLDivElement | null>>([])
  const hint = useRef<HTMLParagraphElement>(null)
  const gauge = useRef<HTMLSpanElement>(null)
  const readout = useRef<HTMLSpanElement>(null)
  const [step, setStep] = useState(0)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduced(true)
      return
    }
    const sec = section.current
    const cv = canvas.current
    const ctx = cv?.getContext("2d")
    if (!sec || !cv || !ctx) return
    const veh = vehicle.current // rocket or UFO (null for the warp scene)

    let W = 0
    let H = 0
    let raf = 0
    let last = performance.now()
    let lastU = -1
    let curStep = 0
    const parts: P[] = []
    let streaks: Array<{ x: number; y0: number; d: number; hue: 0 | 1 }> = []
    let stars: Star[] = []

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = window.innerWidth
      H = window.innerHeight
      cv.width = Math.floor(W * dpr)
      cv.height = Math.floor(H * dpr)
      cv.style.width = `${W}px`
      cv.style.height = `${H}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      streaks = Array.from({ length: W < 640 ? 24 : 48 }, () => ({
        x: Math.random() * W,
        y0: Math.random() * H,
        d: 0.5 + Math.random() * 1.5,
        hue: Math.random() < 0.5 ? 0 : 1,
      }))
      stars = Array.from({ length: W < 640 ? 90 : 170 }, () => ({
        a: Math.random() * Math.PI * 2,
        r0: Math.random(),
        sp: 0.5 + Math.random() * 1.2,
        hue: (Math.random() < 0.4 ? 0 : Math.random() < 0.6 ? 1 : 2) as 0 | 1 | 2,
      }))
    }

    const emit = (x: number, y: number, vx: number, vy: number, kind: 0 | 1, size: number, life: number) => {
      if (parts.length < 380) parts.push({ x, y, vx, vy, life, max: life, size, kind })
    }

    const drawParticles = (dt: number) => {
      ctx.globalCompositeOperation = "lighter"
      for (let i = parts.length - 1; i >= 0; i--) {
        const q = parts[i]
        q.life -= dt
        if (q.life <= 0) {
          parts.splice(i, 1)
          continue
        }
        q.x += q.vx * dt
        q.y += q.vy * dt
        q.vx *= 0.97
        q.vy *= 0.97
        const k = q.life / q.max
        ctx.fillStyle =
          q.kind === 1
            ? scene === "contact"
              ? `rgba(103,232,249,${k})`
              : `rgba(196,181,253,${k * 0.14})`
            : k > 0.66
              ? `rgba(254,243,199,${k})`
              : k > 0.33
                ? `rgba(251,146,60,${k})`
                : `rgba(168,85,247,${k * 0.9})`
        ctx.beginPath()
        ctx.arc(q.x, q.y, q.size * (0.4 + k * 0.8), 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalCompositeOperation = "source-over"
    }

    const frame = (now: number) => {
      raf = 0
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const r = sec.getBoundingClientRect()
      const total = r.height - H
      if (r.bottom < -50 || r.top > H + 50 || total <= 0) {
        ctx.clearRect(0, 0, W, H)
        parts.length = 0
        return
      }
      const u = clamp(-r.top / total)
      const moving = Math.abs(u - lastU) > 0.0004
      lastU = u

      let idx = 0
      M.steps.forEach((s, i) => {
        if (u >= s.at) idx = i
      })
      if (idx !== curStep) {
        curStep = idx
        setStep(idx)
      }
      if (hint.current) hint.current.style.opacity = String(1 - clamp(u / 0.05))
      ctx.clearRect(0, 0, W, H)
      let gaugeFill = 0
      let readoutText = "000"
      let keepGoing = false

      if (scene === "launch" && veh) {
        const v = clamp((u - IGNITION - 0.04) / (ORBIT + 0.04 - IGNITION - 0.04)) // lift-off progress
        // size the rocket to the room left under the (fixed-height) label block
        const reserve = H * 0.19 + (W < 640 ? 130 : 160) + 12
        const bh = clamp(H * 0.86 - reserve, H * 0.24, Math.min(H * 0.52, W * 0.68))
        const bw = bh / 2
        const seat = H * 0.86 - bh / 2 // centre of the rocket while on the pad
        const cx = W / 2
        const cy = seat - Math.pow(v, 1.9) * (H * 0.86 + bh * 2)
        const sc = 1 + v * 0.22
        const amp = u < IGNITION ? 0.2 + 3.5 * Math.pow(u / IGNITION, 2) : 5 * (1 - clamp((u - IGNITION) / 0.25))
        const jx = (Math.random() - 0.5) * amp * 2
        const jy = (Math.random() - 0.5) * amp * 2
        veh.style.transform = `translate3d(${cx - bw / 2 + jx}px, ${cy - bh / 2 + jy}px, 0) scale(${sc})`
        veh.style.width = `${bw}px`
        veh.style.height = `${bh}px`
        const burning = u >= IGNITION
        veh.style.setProperty("--boost", String(0.7 + v * 2.2))
        // flames fade out as the rocket leaves; the whole thing is hidden once it is gone
        const flames = veh.firstElementChild as HTMLElement | null
        if (flames) flames.style.opacity = String(burning ? clamp((u - IGNITION) / 0.04) * 0.92 * (1 - clamp((v - 0.7) / 0.2)) : 0)
        veh.style.visibility = v >= 0.93 ? "hidden" : "visible"

        if (glow.current) glow.current.style.opacity = String(u < IGNITION ? 0.12 * (u / IGNITION) : 0.95 * Math.pow(1 - v, 1.5))
        rings.current.forEach((el, i) => {
          if (!el) return
          const k = clamp((u - IGNITION - i * 0.05) / 0.22)
          el.style.opacity = k > 0 && k < 1 ? String((1 - k) * 0.7) : "0"
          el.style.transform = `translate(-50%, 50%) scale(${0.15 + k * 3.4})`
        })
        if (flash.current) flash.current.style.opacity = String(Math.max(0, 0.26 - Math.abs(u - IGNITION) * 5))
        gaugeFill = v
        readoutText = String(Math.round(Math.pow(v, 1.6) * 408)).padStart(3, "0")

        if (v > 0.05 && v < 1) {
          ctx.lineCap = "round"
          for (const s of streaks) {
            const y = (s.y0 + u * H * 5 * s.d) % H
            const len = 20 + v * 180 * s.d
            const g = ctx.createLinearGradient(s.x, y, s.x, y - len)
            const c = s.hue === 0 ? "103,232,249" : "192,132,252"
            g.addColorStop(0, `rgba(${c},${0.55 * Math.min(1, v * 2)})`)
            g.addColorStop(1, `rgba(${c},0)`)
            ctx.strokeStyle = g
            ctx.lineWidth = 1 + s.d * 0.8
            ctx.beginPath()
            ctx.moveTo(s.x, y)
            ctx.lineTo(s.x, y - len)
            ctx.stroke()
          }
        }
        if (moving && burning && v < 1) {
          const nozzle = cy + (bh * sc) / 2 - bh * 0.06
          const n = 4 + Math.round(v * 8)
          for (let k = 0; k < n; k++) {
            const sp = 140 + Math.random() * 240
            const dx = (Math.random() - 0.5) * 0.8
            emit(cx + (Math.random() - 0.5) * bw * 0.3, nozzle, dx * sp, sp * (0.7 + Math.random() * 0.5), 0, 2.5 + Math.random() * 5, 0.6 + Math.random() * 0.6)
          }
          if (u < 0.62) {
            for (let k = 0; k < 2; k++) {
              const dir = Math.random() < 0.5 ? -1 : 1
              emit(cx + dir * Math.random() * bw * 0.3, H * 0.87, dir * (70 + Math.random() * 200), -(8 + Math.random() * 30), 1, 20 + Math.random() * 30, 1.2 + Math.random())
            }
          }
        }
        keepGoing = burning
      } else if (scene === "contact" && veh) {
        const bw = Math.min(W * 0.5, H * 0.46)
        const bh = bw * 0.625
        const cx = W / 2
        const enter = easeOut(clamp(u / 0.4))
        // the dome starts ~14% into the box; park it below the label block with a gap
        const reserve = H * 0.19 + (W < 640 ? 190 : 200) + 12
        const cyFinal = Math.max(H * 0.5, reserve + bh * 0.36 + 8)
        const cy = -bh + (cyFinal + bh) * enter + Math.sin(u * 38) * 7 * enter
        veh.style.width = `${bw}px`
        veh.style.height = `${bh}px`
        veh.style.transform = `translate3d(${cx - bw / 2}px, ${cy - bh / 2}px, 0) rotate(${Math.sin(u * 22) * 3}deg)`
        const beamOn = clamp((u - 0.38) / 0.14)
        const beam = veh.firstElementChild as HTMLElement | null
        if (beam) beam.style.opacity = String(beamOn)
        if (flash.current) flash.current.style.opacity = String(Math.max(0, 0.16 - Math.abs(u - 0.82) * 3))

        // beam geometry matches the .flyer-beam box inside <Ufo/>: top 58%, height 230%, width 120%
        const beamTop = cy - bh / 2 + bh * 0.58
        const beamLen = bh * 2.3
        const topHalf = bw * 1.2 * 0.1
        const botHalf = bw * 1.2 * 0.5
        if (beamOn > 0.3 && u < 0.95) {
          // a scan line sweeping down the beam, with a glow
          const f = ((u - 0.4) * 5) % 1
          const y = beamTop + f * beamLen
          const half = topHalf + (botHalf - topHalf) * f
          ctx.save()
          ctx.shadowColor = "rgba(103,232,249,0.9)"
          ctx.shadowBlur = 14
          ctx.strokeStyle = `rgba(207,250,254,${0.85 * beamOn})`
          ctx.lineWidth = 2.5
          ctx.beginPath()
          ctx.moveTo(cx - half, y)
          ctx.lineTo(cx + half, y)
          ctx.stroke()
          ctx.restore()
        }
        if (moving && beamOn > 0.2) {
          for (let k = 0; k < 2; k++) {
            const f = Math.random()
            const half = topHalf + (botHalf - topHalf) * f
            emit(cx + (Math.random() * 2 - 1) * half, beamTop + f * beamLen, (Math.random() - 0.5) * 16, -(20 + Math.random() * 50), 1, 1.2 + Math.random() * 2, 0.8 + Math.random() * 0.8)
          }
        }
        gaugeFill = clamp((u - 0.1) / 0.75)
        readoutText = String(Math.round(gaugeFill * 100)).padStart(3, "0")
        keepGoing = u > 0.38 && u < 0.95
      } else if (scene === "warp") {
        const maxR = Math.hypot(W, H) / 2
        const cx = W / 2
        const cy = H * 0.52
        // 0 while charging, eases up at "Engage", holds, then eases back down on arrival
        const wv = u < 0.3 ? 0 : u < 0.86 ? easeInOut(clamp((u - 0.3) / 0.14)) : 1 - easeInOut(clamp((u - 0.86) / 0.1))
        if (u < 0.3) {
          // energy ring collapsing toward the centre while the drive charges
          const k = u / 0.3
          const rad = maxR * 0.55 * (1 - k) + 18
          ctx.save()
          ctx.shadowColor = "rgba(168,85,247,0.9)"
          ctx.shadowBlur = 24
          ctx.strokeStyle = `rgba(216,180,254,${0.25 + 0.6 * k})`
          ctx.lineWidth = 2 + k * 3
          ctx.beginPath()
          ctx.arc(cx, cy, rad, 0, Math.PI * 2)
          ctx.stroke()
          ctx.strokeStyle = `rgba(103,232,249,${0.2 + 0.5 * k})`
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.arc(cx, cy, rad * 0.62, 0, Math.PI * 2)
          ctx.stroke()
          ctx.restore()
        }
        const bloom = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.6)
        bloom.addColorStop(0, `rgba(168,85,247,${0.38 * wv})`)
        bloom.addColorStop(0.5, `rgba(34,211,238,${0.1 * wv})`)
        bloom.addColorStop(1, "rgba(0,0,0,0)")
        ctx.fillStyle = bloom
        ctx.fillRect(0, 0, W, H)
        ctx.lineCap = "round"
        for (const s of stars) {
          const rr = (s.r0 + u * 1.6 * s.sp) % 1
          const dist = Math.pow(rr, 1.4) * maxR
          const len = 3 + wv * (40 + 360 * rr)
          const x1 = cx + Math.cos(s.a) * dist
          const y1 = cy + Math.sin(s.a) * dist
          const x0 = cx + Math.cos(s.a) * Math.max(0, dist - len)
          const y0 = cy + Math.sin(s.a) * Math.max(0, dist - len)
          const c = s.hue === 0 ? "103,232,249" : s.hue === 1 ? "192,132,252" : "255,255,255"
          const g = ctx.createLinearGradient(x0, y0, x1, y1)
          g.addColorStop(0, `rgba(${c},0)`)
          g.addColorStop(1, `rgba(${c},${0.25 + 0.65 * rr})`)
          ctx.strokeStyle = g
          ctx.lineWidth = 0.8 + rr * 2
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          ctx.lineTo(x1, y1)
          ctx.stroke()
        }
        if (flash.current) {
          const f = Math.max(0, 0.3 - Math.abs(u - 0.3) * 6, 0.22 - Math.abs(u - 0.86) * 5)
          flash.current.style.opacity = String(f)
        }
        gaugeFill = wv
        readoutText = (wv * 9.9).toFixed(1)
        keepGoing = u > 0.02 && u < 0.98
      }

      if (readout.current) readout.current.textContent = readoutText
      if (gauge.current) gauge.current.style.transform = `scaleY(${gaugeFill})`
      drawParticles(dt)
      if (parts.length > 0 || keepGoing) raf = requestAnimationFrame(frame)
    }
    const request = () => {
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }
    const onResize = () => {
      build()
      request()
    }

    build()
    request()
    window.addEventListener("scroll", request, { passive: true })
    window.addEventListener("resize", onResize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", request)
      window.removeEventListener("resize", onResize)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const lastStep = M.steps.length - 1
  const done = step === lastStep
  const label = reduced ? M.steps[lastStep].label : M.steps[step].label
  const countdown = scene === "launch" && step < 3

  return (
    <section
      ref={section}
      id={`mission-${mission}`}
      aria-label={`Mission ${M.n}: ${M.title}`}
      className="relative"
      style={reduced ? undefined : { height: M.height }}
    >
      <div className={reduced ? "relative flex min-h-[60vh] flex-col items-center justify-center overflow-hidden px-4 py-24" : "sticky top-0 h-screen overflow-hidden"}>
        {!reduced && <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0" />}

        {!reduced && (
          <>
            {scene === "launch" && (
              <>
                <div
                  ref={glow}
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-[-10vh] h-[65vh] opacity-0"
                  style={{ background: "radial-gradient(ellipse at 50% 100%, rgba(251,146,60,0.65), rgba(168,85,247,0.38) 38%, rgba(34,211,238,0.07) 62%, transparent 75%)" }}
                />
                {[0, 1].map((i) => (
                  <div
                    key={i}
                    ref={(el) => {
                      rings.current[i] = el
                    }}
                    aria-hidden
                    className="pointer-events-none absolute bottom-[14vh] left-1/2 h-[9vmax] w-[38vmax] rounded-[50%] border-[3px] opacity-0"
                    style={{ borderColor: i ? "rgba(103,232,249,0.9)" : "rgba(216,180,254,0.95)", boxShadow: "0 0 28px rgba(168,85,247,0.6)" }}
                  />
                ))}
                <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[14vh] h-px bg-gradient-to-r from-transparent via-purple-300/50 to-transparent" />
              </>
            )}
            <div ref={flash} aria-hidden className="pointer-events-none absolute inset-0 bg-white opacity-0 mix-blend-screen" />
          </>
        )}

        {/* header strip: sits below the fixed nav */}
        <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-4 px-5 pt-24 sm:px-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-purple-200/70">
            Mission {M.n} <span className="text-purple-200/40">·</span> {M.title}
          </p>
          <a
            href={`#${M.skipTo}`}
            className="glass pointer-events-auto rounded-full px-3.5 py-1.5 text-xs font-medium text-purple-100 transition hover:border-purple-400/50 hover:bg-purple-500/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-300"
          >
            Skip <ArrowDown className="ml-1 inline h-3 w-3" />
          </a>
        </div>

        {/* countdown / phase label */}
        <div
          className={
            reduced
              ? "relative z-10 text-center"
              : `pointer-events-none absolute inset-x-0 top-[19%] z-[4] px-4 text-center ${scene === "launch" ? "h-[130px] sm:h-[160px]" : "h-[190px] sm:h-[200px]"}`
          }
          aria-live="polite"
        >
          <p
            key={label}
            className={`launch-pop text-gradient font-bold uppercase tracking-[0.12em] ${countdown ? "text-7xl sm:text-8xl" : "text-[clamp(1.6rem,6.2vw,3.75rem)] leading-tight"}`}
          >
            {label}
          </p>
          {!reduced && (
            <p ref={hint} className="mt-4 font-mono text-xs uppercase tracking-[0.3em] text-purple-200/60">
              {M.hint}
            </p>
          )}
          {(done || reduced) && (
            <p className="launch-pop mt-5 inline-flex items-center gap-2 text-lg text-purple-100/90 sm:text-xl">
              {M.final} <ArrowDown className="h-5 w-5 animate-bounce" />
            </p>
          )}
        </div>

        {/* readout gauge */}
        {!reduced && (
          <div aria-hidden className="absolute bottom-[14vh] right-5 z-10 flex items-end gap-3 sm:right-10">
            <div className="text-right font-mono text-[11px] uppercase tracking-[0.2em] text-purple-200/70">
              <p className="text-purple-200/40">{M.gauge.label}</p>
              <p className="text-lg text-cyan-200">
                <span ref={readout}>000</span> {M.gauge.unit && <span className="text-xs text-cyan-200/60">{M.gauge.unit}</span>}
              </p>
            </div>
            <div className="h-28 w-1.5 overflow-hidden rounded-full bg-white/10 sm:h-36">
              <span ref={gauge} className="block h-full w-full origin-bottom rounded-full bg-gradient-to-t from-purple-400 to-cyan-300" style={{ transform: "scaleY(0)" }} />
            </div>
          </div>
        )}

        {/* the vehicle (rocket or UFO); the warp scene has none */}
        {scene === "launch" && (
          <div
            ref={vehicle}
            aria-hidden
            className={reduced ? "relative mt-10 h-48 w-24" : "absolute left-0 top-0 z-[5] will-change-transform"}
            style={reduced ? ({ ["--boost"]: "1.4" } as React.CSSProperties) : undefined}
          >
            <Rocket />
          </div>
        )}
        {scene === "contact" && (
          <div ref={vehicle} aria-hidden className={reduced ? "relative mt-10 h-24 w-40" : "absolute left-0 top-0 z-[5] will-change-transform"}>
            <Ufo />
          </div>
        )}
      </div>
    </section>
  )
}
