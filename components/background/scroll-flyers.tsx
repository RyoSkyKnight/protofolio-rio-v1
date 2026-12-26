"use client"

import { useEffect, useRef } from "react"

/**
 * Scroll-driven space show: neon rockets that leave a plasma trail, UFOs with a holographic
 * tractor beam, comets, and warp-speed lines that appear when you scroll fast.
 * Everything is driven by scroll progress (nothing moves while the page is still): DOM flyers
 * get transform/opacity only, particles and speed lines are drawn on one canvas behind them.
 */

type Pose = { x: number; y: number; rot?: number; o: number }
type Kind = "rocket" | "ufo" | "comet"
type Flyer = {
  id: string
  kind: Kind
  w: number // px at desktop width, scaled down on phones
  aspect: number // height / width
  from: number // scroll progress where it enters
  to: number // scroll progress where it has left
  mobile: boolean // still shown below 640px
  pose: (t: number, w: number, h: number) => Pose
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const edge = (t: number, e = 0.1) => Math.min(clamp(t / e), clamp((1 - t) / e))
const deg = (r: number) => (r * 180) / Math.PI

const FLYERS: Flyer[] = [
  {
    id: "rocket-a", // the big launch
    kind: "rocket",
    w: 104,
    aspect: 2,
    from: 0.06,
    to: 0.27,
    mobile: true,
    pose: (t, w, h) => ({
      x: w * (0.86 - 0.07 * Math.sin(t * Math.PI * 1.4)),
      y: h * (1.3 - Math.pow(t, 1.25) * 1.75),
      o: edge(t, 0.06),
    }),
  },
  {
    id: "comet-a",
    kind: "comet",
    w: 300,
    aspect: 0.05,
    from: 0.27,
    to: 0.34,
    mobile: false,
    pose: (t, w, h) => ({ x: w * (1.1 - t * 1.25), y: h * (0.05 + t * 0.55), o: edge(t, 0.2) }),
  },
  {
    id: "ufo-a",
    kind: "ufo",
    w: 150,
    aspect: 0.62,
    from: 0.31,
    to: 0.5,
    mobile: true,
    pose: (t, w, h) => ({
      x: w * (-0.14 + t * 1.28),
      y: h * 0.28 + Math.sin(t * Math.PI * 5) * h * 0.05,
      rot: Math.sin(t * Math.PI * 9) * 7,
      o: edge(t, 0.08),
    }),
  },
  {
    id: "comet-b",
    kind: "comet",
    w: 260,
    aspect: 0.05,
    from: 0.5,
    to: 0.57,
    mobile: false,
    pose: (t, w, h) => ({ x: w * (-0.1 + t * 1.25), y: h * (0.1 + t * 0.6), o: edge(t, 0.2) }),
  },
  {
    id: "ufo-b",
    kind: "ufo",
    w: 120,
    aspect: 0.62,
    from: 0.82,
    to: 0.97,
    mobile: false,
    pose: (t, w, h) => ({
      x: w * (1.12 - t * 1.26),
      y: h * 0.6 + Math.sin(t * Math.PI * 4) * h * 0.05,
      rot: Math.sin(t * Math.PI * 8) * -7,
      o: edge(t, 0.08),
    }),
  },
]

type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; kind: 0 | 1 | 2 | 3 }
type Line = { x: number; y0: number; depth: number; len: number; hue: 0 | 1 | 2 }

export function ScrollFlyers() {
  const layer = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const items = useRef<Array<HTMLDivElement | null>>([])

  useEffect(() => {
    const root = layer.current
    const canvas = canvasRef.current
    if (!root || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.hidden = true
      canvas.hidden = true
      return
    }

    const missions = Array.from(document.querySelectorAll<HTMLElement>("section[id^=\"mission-\"]"))
    let W = 0
    let H = 0
    let raf = 0
    let lastY = window.scrollY
    let vel = 0
    let last = performance.now()
    const parts: Particle[] = []
    let lines: Line[] = []

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = window.innerWidth
      H = window.innerHeight
      canvas.width = Math.floor(W * dpr)
      canvas.height = Math.floor(H * dpr)
      canvas.style.width = `${W}px`
      canvas.style.height = `${H}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = W < 640 ? 26 : 56
      lines = Array.from({ length: n }, () => ({
        x: Math.random() * W,
        y0: Math.random() * H * 3,
        depth: 0.5 + Math.random() * 1.6,
        len: 0.6 + Math.random() * 0.9,
        hue: (Math.random() < 0.45 ? 0 : Math.random() < 0.6 ? 1 : 2) as 0 | 1 | 2,
      }))
    }

    const emit = (x: number, y: number, vx: number, vy: number, kind: 0 | 1 | 2 | 3, size: number, life: number) => {
      if (parts.length > 420) return
      parts.push({ x, y, vx, vy, life, max: life, size, kind })
    }

    const frame = (now: number) => {
      raf = 0
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const small = W < 640
      const y = window.scrollY
      const dy = y - lastY
      vel += (dy - vel) * 0.25
      lastY = y
      const max = document.documentElement.scrollHeight - H
      const p = max > 0 ? clamp(y / max) : 0
      const boost = clamp(Math.abs(vel) / 45)
      const moving = Math.abs(dy) > 0.5

      ctx.clearRect(0, 0, W, H)

      // warp-speed lines: only when scrolling fast
      if (boost > 0.08 && !missions.some((m) => { const r = m.getBoundingClientRect(); return r.top < H * 0.5 && r.bottom > H * 0.5 })) {
        ctx.lineCap = "round"
        for (const l of lines) {
          const yy = (((l.y0 - y * l.depth) % (H * 1.2)) + H * 1.2) % (H * 1.2) - H * 0.1
          const len = Math.min(220, Math.abs(vel) * l.depth * 2.2 * l.len)
          const dir = vel > 0 ? 1 : -1 // scrolling down: streaks trail below (things rush up)
          const g = ctx.createLinearGradient(l.x, yy, l.x, yy + dir * len)
          const c = l.hue === 0 ? "103,232,249" : l.hue === 1 ? "192,132,252" : "255,255,255"
          g.addColorStop(0, `rgba(${c},${0.5 * boost})`)
          g.addColorStop(1, `rgba(${c},0)`)
          ctx.strokeStyle = g
          ctx.lineWidth = 1 + l.depth * 0.7
          ctx.beginPath()
          ctx.moveTo(l.x, yy)
          ctx.lineTo(l.x, yy + dir * len)
          ctx.stroke()
        }
      }

      // while a mission chapter fills the screen it is the show: keep the ambient flyers out of it
      const inMission = missions.some((m) => {
        const r = m.getBoundingClientRect()
        return r.top < H * 0.5 && r.bottom > H * 0.5
      })

      FLYERS.forEach((f, i) => {
        const el = items.current[i]
        if (!el) return
        const t = (p - f.from) / (f.to - f.from)
        if (t <= 0 || t >= 1 || (small && !f.mobile) || inMission) {
          el.style.opacity = "0"
          el.style.visibility = "hidden"
          return
        }
        const s = small ? 0.62 : 1
        const pose = f.pose(t, W, H)
        // heading from the path itself, so rockets bank into their curves
        const ahead = f.pose(Math.min(1, t + 0.01), W, H)
        const hx = ahead.x - pose.x
        const hy = ahead.y - pose.y
        let rot = pose.rot ?? 0
        if (f.kind === "rocket") rot = deg(Math.atan2(hx, -hy)) + clamp(vel / 8, -1, 1) * 4
        if (f.kind === "comet") rot = deg(Math.atan2(hy, hx))
        const bw = f.w * s
        const bh = f.w * f.aspect * s
        el.style.visibility = "visible"
        el.style.opacity = String(pose.o)
        el.style.transform = `translate3d(${pose.x - bw / 2}px, ${pose.y - bh / 2}px, 0) rotate(${rot}deg) scale(${s})`
        el.style.setProperty("--boost", String(1 + boost * 1.2))

        if (!moving) return
        const a = (rot * Math.PI) / 180
        if (f.kind === "rocket") {
          // plasma trail from the nozzle, opposite to the heading
          const bx = -Math.sin(a)
          const by = Math.cos(a)
          const nx = pose.x + bx * bh * 0.5
          const ny = pose.y + by * bh * 0.5
          const n = 3 + Math.round(boost * 3)
          for (let k = 0; k < n; k++) {
            const sp = 90 + Math.random() * 120 + boost * 160
            const jitter = (Math.random() - 0.5) * 0.6
            emit(nx + (Math.random() - 0.5) * 8, ny, (bx + jitter) * sp, (by + jitter * 0.4) * sp, 0, 2 + Math.random() * 3.5, 0.55 + Math.random() * 0.4)
          }
        } else if (f.kind === "ufo") {
          // cyan sparkles falling out of the beam
          if (Math.random() < 0.7) {
            emit(pose.x + (Math.random() - 0.5) * bw * 0.7, pose.y + bh * (0.3 + Math.random() * 1.1), (Math.random() - 0.5) * 24, 16 + Math.random() * 30, 1, 1.2 + Math.random() * 1.8, 0.9 + Math.random() * 0.6)
          }
        } else {
          // comet dust
          const hxn = Math.cos(a)
          const hyn = Math.sin(a)
          emit(pose.x - hxn * bw * 0.45, pose.y - hyn * bw * 0.45, (Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30, 2, 1 + Math.random() * 2, 0.7 + Math.random() * 0.5)
        }
      })

      // particles (additive glow)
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
        const k = q.life / q.max // 1 -> 0
        let color: string
        if (q.kind === 0) color = k > 0.66 ? `rgba(254,243,199,${k})` : k > 0.33 ? `rgba(251,146,60,${k})` : `rgba(168,85,247,${k * 0.9})`
        else if (q.kind === 1) color = `rgba(103,232,249,${k})`
        else if (q.kind === 2) color = `rgba(216,180,254,${k})`
        else color = `rgba(196,181,253,${k * 0.16})`
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(q.x, q.y, q.size * (0.4 + k * 0.8), 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalCompositeOperation = "source-over"

      if (Math.abs(vel) > 0.1 || parts.length > 0) raf = requestAnimationFrame(frame)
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
  }, [])

  return (
    <>
      <canvas ref={canvasRef} aria-hidden className="scroll-flyers pointer-events-none fixed inset-0 z-[29]" />
      <div ref={layer} aria-hidden className="scroll-flyers pointer-events-none fixed inset-0 z-30 overflow-hidden">
        {FLYERS.map((f, i) => (
          <div
            key={f.id}
            ref={(el) => {
              items.current[i] = el
            }}
            className="absolute left-0 top-0 will-change-transform"
            style={{ width: f.w, height: f.w * f.aspect, opacity: 0, visibility: "hidden" }}
          >
            {f.kind === "rocket" && <Rocket />}
            {f.kind === "ufo" && <Ufo />}
            {f.kind === "comet" && <Comet />}
          </div>
        ))}
      </div>
    </>
  )
}

/** Sleek neon rocket, nose up. The flame is CSS so it can stretch with scroll speed. */
export function Rocket() {
  return (
    <>
      {/* opacity is set on this wrapper (a plain style, not inside the keyframes) so --flame-o updates reliably */}
      <span className="pointer-events-none absolute inset-0" style={{ opacity: "var(--flame-o, 1)" }}>
        <span className="flyer-flame-wide absolute left-1/2 top-[92%] h-[75%] w-[46%] -translate-x-1/2" />
        <span className="flyer-flame absolute left-1/2 top-[92%] h-[62%] w-[26%] -translate-x-1/2" />
      </span>
      <svg viewBox="0 0 100 200" className="relative block h-full w-full overflow-visible drop-shadow-[0_0_18px_rgba(168,85,247,0.8)]">
        <defs>
          <linearGradient id="rk-body" x1="0" x2="1">
            <stop offset="0" stopColor="#c4b5fd" />
            <stop offset="0.45" stopColor="#ffffff" />
            <stop offset="1" stopColor="#8b5cf6" />
          </linearGradient>
          <linearGradient id="rk-fin" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#a855f7" />
            <stop offset="1" stopColor="#4c1d95" />
          </linearGradient>
          <radialGradient id="rk-win" cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#ecfeff" />
            <stop offset="0.45" stopColor="#22d3ee" />
            <stop offset="1" stopColor="#0e7490" />
          </radialGradient>
        </defs>
        {/* fins */}
        <path d="M30 128 L6 176 L6 190 L34 166 Z" fill="url(#rk-fin)" stroke="#e9d5ff" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M70 128 L94 176 L94 190 L66 166 Z" fill="url(#rk-fin)" stroke="#e9d5ff" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M50 120 L42 178 L50 190 L58 178 Z" fill="#7c3aed" stroke="#e9d5ff" strokeWidth="1.2" strokeLinejoin="round" />
        {/* body */}
        <path d="M50 4 C70 30 80 66 80 112 L80 150 Q80 158 72 158 L28 158 Q20 158 20 150 L20 112 C20 66 30 30 50 4 Z" fill="url(#rk-body)" stroke="#ddd6fe" strokeWidth="1.5" />
        <path d="M50 4 C61 20 68 38 72 58 L28 58 C32 38 39 20 50 4 Z" fill="#f43f5e" opacity="0.9" />
        {/* neon stripes */}
        <rect x="20" y="118" width="60" height="5" fill="#22d3ee" opacity="0.9" />
        <rect x="20" y="130" width="60" height="2.5" fill="#a855f7" />
        {/* window */}
        <circle cx="50" cy="84" r="15" fill="#0f172a" stroke="#e0f2fe" strokeWidth="3" />
        <circle cx="50" cy="84" r="11.5" fill="url(#rk-win)" />
        <ellipse cx="45.5" cy="79.5" rx="3.6" ry="2.2" fill="#fff" opacity="0.85" />
        {/* nozzle */}
        <path d="M34 158 L66 158 L62 170 L38 170 Z" fill="#312e81" stroke="#c4b5fd" strokeWidth="1.2" />
      </svg>
    </>
  )
}

/** Neon saucer with a glass dome, a little alien and a holographic tractor beam. */
export function Ufo() {
  return (
    <>
      <span className="flyer-beam absolute left-1/2 top-[58%] h-[230%] w-[120%] -translate-x-1/2" />
      <svg viewBox="0 0 160 100" className="relative block h-full w-full overflow-visible drop-shadow-[0_0_16px_rgba(34,211,238,0.7)]">
        <defs>
          <linearGradient id="uf-disc" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#e9d5ff" />
            <stop offset="0.5" stopColor="#8b5cf6" />
            <stop offset="1" stopColor="#3b0764" />
          </linearGradient>
          <radialGradient id="uf-dome" cx="0.4" cy="0.25" r="0.9">
            <stop offset="0" stopColor="#ecfeff" stopOpacity="0.95" />
            <stop offset="0.6" stopColor="#67e8f9" stopOpacity="0.45" />
            <stop offset="1" stopColor="#0891b2" stopOpacity="0.55" />
          </radialGradient>
        </defs>
        {/* alien under the dome */}
        <g>
          <path d="M62 56 Q60 34 80 30 Q100 34 98 56 Z" fill="#86efac" />
          <ellipse cx="71" cy="45" rx="5.5" ry="8" fill="#052e16" transform="rotate(-18 71 45)" />
          <ellipse cx="89" cy="45" rx="5.5" ry="8" fill="#052e16" transform="rotate(18 89 45)" />
          <circle cx="69.5" cy="42.5" r="1.7" fill="#fff" />
          <circle cx="87.5" cy="42.5" r="1.7" fill="#fff" />
        </g>
        {/* dome */}
        <path d="M42 58 C42 14 118 14 118 58 Z" fill="url(#uf-dome)" stroke="#a5f3fc" strokeWidth="2" />
        <path d="M54 40 Q60 24 76 21" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        {/* disc */}
        <ellipse cx="80" cy="62" rx="74" ry="20" fill="url(#uf-disc)" stroke="#e9d5ff" strokeWidth="2" />
        <ellipse cx="80" cy="58" rx="74" ry="14" fill="none" stroke="#22d3ee" strokeWidth="2" opacity="0.8" />
        {/* rim lights */}
        {[22, 42, 62, 80, 98, 118, 138].map((cx, k) => (
          <circle key={cx} className="flyer-rim" style={{ animationDelay: `${k * 0.14}s` }} cx={cx} cy={64 + Math.sin((k / 6) * Math.PI) * 7} r="3.6" fill="#fde047" />
        ))}
        <path d="M52 78 Q80 92 108 78" fill="none" stroke="#c4b5fd" strokeWidth="2" opacity="0.7" />
      </svg>
    </>
  )
}

/** Bright head on the right, long fading tail to the left. */
function Comet() {
  return (
    <span className="flyer-comet absolute inset-0">
      <span className="flyer-comet-head absolute right-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full" />
    </span>
  )
}
