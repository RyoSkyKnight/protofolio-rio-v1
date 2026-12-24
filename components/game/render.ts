import { BUFFS, PLAYER, TIMED_BUFFS, type BuffKind } from "./config"
import type { Beam, EBullet, Enemy, FloatText, Mine, PBullet, Particle, Pickup, Player, Ring } from "./entities"
import type { PlayerStats } from "./buffs"

type Ctx = CanvasRenderingContext2D
const TAU = Math.PI * 2
const PURPLE = "#a855f7"

// ---------- player ----------
export function drawShip(ctx: Ctx, p: Player, s: PlayerStats, time: number) {
  if (p.invuln > 0 && p.shield <= 0 && Math.floor(time * 14) % 2 === 0) return
  ctx.save()
  ctx.translate(p.x, p.y)
  ctx.scale(s.scale, s.scale)

  if (p.tier >= 5) {
    const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 38)
    g.addColorStop(0, "rgba(253,224,71,0.25)")
    g.addColorStop(1, "rgba(253,224,71,0)")
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(0, 0, 38, 0, TAU)
    ctx.fill()
  }

  // flame
  const flame = 8 + Math.random() * 6 + p.tier
  const fg = ctx.createLinearGradient(0, 8, 0, 8 + flame)
  fg.addColorStop(0, "#fde68a")
  fg.addColorStop(1, "rgba(239,68,68,0)")
  ctx.fillStyle = fg
  ctx.beginPath()
  ctx.moveTo(-5, 9)
  ctx.lineTo(0, 9 + flame)
  ctx.lineTo(5, 9)
  ctx.fill()

  // wing pods for higher tiers
  if (p.tier >= 3) {
    ctx.fillStyle = "#6366f1"
    for (const sx of [-1, 1]) {
      ctx.beginPath()
      ctx.roundRect(sx * 15 - 3, -4, 6, 16, 3)
      ctx.fill()
    }
  }
  if (p.tier >= 4) {
    ctx.fillStyle = "#c4b5fd"
    for (const sx of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(sx * 13, 2)
      ctx.lineTo(sx * 22, 14)
      ctx.lineTo(sx * 10, 10)
      ctx.fill()
    }
  }

  const g = ctx.createLinearGradient(-14, -16, 14, 14)
  g.addColorStop(0, "#e9d5ff")
  g.addColorStop(0.5, PURPLE)
  g.addColorStop(1, "#4338ca")
  ctx.fillStyle = g
  ctx.shadowColor = PURPLE
  ctx.shadowBlur = 12
  ctx.beginPath()
  ctx.moveTo(0, -18)
  ctx.lineTo(13, 12)
  ctx.lineTo(5, 8)
  ctx.lineTo(0, 12)
  ctx.lineTo(-5, 8)
  ctx.lineTo(-13, 12)
  ctx.closePath()
  ctx.fill()
  ctx.shadowBlur = 0

  // barrels
  ctx.fillStyle = "#e0e7ff"
  for (const b of s.barrels) {
    ctx.save()
    ctx.translate(b.dx, -14)
    ctx.rotate(b.angle)
    ctx.fillRect(-1.2, -5, 2.4, 6)
    ctx.restore()
  }
  ctx.fillStyle = "#60a5fa"
  ctx.beginPath()
  ctx.ellipse(0, -3, 3, 6, 0, 0, TAU)
  ctx.fill()
  ctx.restore()

  if (p.shield > 0) {
    const a = 0.25 + 0.5 * (p.shield / PLAYER.baseShield)
    ctx.save()
    ctx.strokeStyle = `rgba(165,243,252,${a})`
    ctx.fillStyle = `rgba(103,232,249,${a * 0.12})`
    ctx.lineWidth = 2
    ctx.shadowColor = "#22d3ee"
    ctx.shadowBlur = 14
    ctx.beginPath()
    ctx.arc(p.x, p.y, 24 * s.scale, 0, TAU)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }
}

export function drawDrones(ctx: Ctx, pos: Array<{ x: number; y: number }>) {
  ctx.save()
  ctx.shadowColor = "#5eead4"
  ctx.shadowBlur = 10
  for (const d of pos) {
    ctx.fillStyle = "#99f6e4"
    ctx.beginPath()
    ctx.arc(d.x, d.y, 5, 0, TAU)
    ctx.fill()
    ctx.fillStyle = "#0f766e"
    ctx.fillRect(d.x - 8, d.y - 1, 16, 2)
  }
  ctx.restore()
}

export function drawLaser(ctx: Ctx, p: Player, time: number) {
  const w = 12 + Math.sin(time * 40) * 2
  const g = ctx.createLinearGradient(p.x - w, 0, p.x + w, 0)
  g.addColorStop(0, "rgba(240,171,252,0)")
  g.addColorStop(0.5, "rgba(255,255,255,0.95)")
  g.addColorStop(1, "rgba(240,171,252,0)")
  ctx.save()
  ctx.fillStyle = g
  ctx.shadowColor = "#f0abfc"
  ctx.shadowBlur = 24
  ctx.fillRect(p.x - w, 0, w * 2, p.y - 20)
  ctx.restore()
}

// ---------- projectiles ----------
export function drawPBullets(ctx: Ctx, list: PBullet[]) {
  ctx.save()
  const glow = list.length < 36 // shadows are the costliest canvas op; drop them when the screen is busy
  for (const b of list) {
    ctx.shadowColor = b.color
    ctx.shadowBlur = glow ? 8 + b.r : 0
    ctx.fillStyle = b.color
    if (b.kind === "missile") {
      const a = Math.atan2(b.vy, b.vx)
      ctx.save()
      ctx.translate(b.x, b.y)
      ctx.rotate(a)
      ctx.beginPath()
      ctx.moveTo(8, 0)
      ctx.lineTo(-6, -4)
      ctx.lineTo(-6, 4)
      ctx.fill()
      ctx.fillStyle = "rgba(253,186,116,0.7)"
      ctx.fillRect(-14, -1.5, 8, 3)
      ctx.restore()
    } else {
      ctx.beginPath()
      ctx.roundRect(b.x - b.r * 0.55, b.y - b.r * 2.4, b.r * 1.1, b.r * 4.4, b.r * 0.5)
      ctx.fill()
    }
  }
  ctx.restore()
}

export function drawEBullets(ctx: Ctx, list: EBullet[], time: number) {
  ctx.save()
  const glow = list.length < 60
  for (const b of list) {
    ctx.shadowColor = b.color
    ctx.shadowBlur = glow ? 10 : 0
    ctx.fillStyle = b.color
    if (b.kind === "missile") {
      const a = Math.atan2(b.vy, b.vx)
      ctx.save()
      ctx.translate(b.x, b.y)
      ctx.rotate(a)
      ctx.beginPath()
      ctx.moveTo(10, 0)
      ctx.lineTo(-7, -5)
      ctx.lineTo(-7, 5)
      ctx.fill()
      ctx.fillStyle = `rgba(254,215,170,${0.5 + 0.4 * Math.sin(time * 30)})`
      ctx.fillRect(-16, -2, 9, 4)
      ctx.restore()
    } else if (b.kind === "heavy") {
      ctx.beginPath()
      ctx.arc(b.x, b.y, b.r, 0, TAU)
      ctx.fill()
      ctx.fillStyle = "#fff"
      ctx.beginPath()
      ctx.arc(b.x, b.y, b.r * 0.4, 0, TAU)
      ctx.fill()
    } else if (b.kind === "shard") {
      ctx.save()
      ctx.translate(b.x, b.y)
      ctx.rotate(Math.atan2(b.vy, b.vx))
      ctx.beginPath()
      ctx.moveTo(6, 0)
      ctx.lineTo(-4, -3)
      ctx.lineTo(-4, 3)
      ctx.fill()
      ctx.restore()
    } else {
      ctx.beginPath()
      ctx.arc(b.x, b.y, b.r, 0, TAU)
      ctx.fill()
    }
  }
  ctx.restore()
}

export function drawMines(ctx: Ctx, list: Mine[], time: number) {
  ctx.save()
  for (const m of list) {
    const armed = m.arm <= 0
    const blink = armed && Math.floor(time * (m.fuse < 1.5 ? 12 : 5)) % 2 === 0
    ctx.shadowColor = "#f97316"
    ctx.shadowBlur = armed ? 12 : 4
    ctx.fillStyle = "#374151"
    ctx.beginPath()
    ctx.arc(m.x, m.y, m.r, 0, TAU)
    ctx.fill()
    ctx.strokeStyle = "#9ca3af"
    ctx.lineWidth = 2
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + time
      ctx.beginPath()
      ctx.moveTo(m.x + Math.cos(a) * m.r, m.y + Math.sin(a) * m.r)
      ctx.lineTo(m.x + Math.cos(a) * (m.r + 5), m.y + Math.sin(a) * (m.r + 5))
      ctx.stroke()
    }
    ctx.fillStyle = blink ? "#ef4444" : "#7f1d1d"
    ctx.beginPath()
    ctx.arc(m.x, m.y, 4, 0, TAU)
    ctx.fill()
  }
  ctx.restore()
}

export function drawBeam(ctx: Ctx, b: Beam, w: number, h: number, time: number) {
  const len = Math.hypot(w, h) * 1.2
  ctx.save()
  ctx.translate(b.x, b.y)
  ctx.rotate(b.angle)
  if (b.active) {
    const g = ctx.createLinearGradient(0, -b.width, 0, b.width)
    g.addColorStop(0, "rgba(244,114,182,0)")
    g.addColorStop(0.5, "rgba(255,255,255,0.95)")
    g.addColorStop(1, "rgba(244,114,182,0)")
    ctx.fillStyle = g
    ctx.shadowColor = "#f472b6"
    ctx.shadowBlur = 24
    ctx.fillRect(0, -b.width, len, b.width * 2)
  } else {
    ctx.strokeStyle = `rgba(248,113,113,${0.35 + 0.35 * Math.sin(time * 24)})`
    ctx.lineWidth = 2
    ctx.setLineDash([10, 8])
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(len, 0)
    ctx.stroke()
  }
  ctx.restore()
}

// ---------- pickups / fx ----------
export function drawPickup(ctx: Ctx, pk: Pickup, time: number) {
  const def = BUFFS[pk.kind]
  const bob = Math.sin(pk.t * 5) * 2
  if (pk.life < 3 && Math.floor(time * 10) % 2 === 0) return
  ctx.save()
  ctx.translate(pk.x, pk.y + bob)
  const rare = def.rarity !== "common"
  ctx.shadowColor = def.color
  ctx.shadowBlur = def.rarity === "epic" ? 26 : rare ? 20 : 14
  ctx.fillStyle = "rgba(15,13,40,0.92)"
  ctx.strokeStyle = def.color
  ctx.lineWidth = def.rarity === "epic" ? 3 : 2
  ctx.beginPath()
  if (def.perm) {
    // permanent upgrades are hexagons so they read differently from timed buffs
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + Math.PI / 6
      ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * (pk.r + 2), Math.sin(a) * (pk.r + 2))
    }
    ctx.closePath()
  } else if (def.rarity === "epic") {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU - Math.PI / 2
      const r = i % 2 ? pk.r * 0.65 : pk.r * 1.25
      ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r)
    }
    ctx.closePath()
  } else {
    ctx.arc(0, 0, pk.r, 0, TAU)
  }
  ctx.fill()
  ctx.stroke()
  ctx.shadowBlur = 0
  ctx.fillStyle = def.color
  ctx.font = "bold 14px Inter, system-ui, sans-serif"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(def.letter, 0, 1)
  ctx.restore()
}

export function drawFx(ctx: Ctx, particles: Particle[], rings: Ring[], texts: FloatText[]) {
  for (const r of rings) {
    const t = 1 - r.life / r.maxLife
    ctx.globalAlpha = Math.max(0, 1 - t)
    ctx.strokeStyle = r.color
    ctx.lineWidth = 3 * (1 - t) + 1
    ctx.beginPath()
    ctx.arc(r.x, r.y, r.max * t, 0, TAU)
    ctx.stroke()
  }
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max)
    ctx.fillStyle = p.color
    ctx.fillRect(p.x, p.y, p.size, p.size)
  }
  ctx.globalAlpha = 1
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  for (const t of texts) {
    ctx.globalAlpha = Math.min(1, t.life / (t.max * 0.5))
    ctx.font = `700 ${t.size}px Inter, system-ui, sans-serif`
    ctx.fillStyle = "rgba(0,0,0,0.6)"
    ctx.fillText(t.text, t.x + 1, t.y + 1)
    ctx.fillStyle = t.color
    ctx.fillText(t.text, t.x, t.y)
  }
  ctx.globalAlpha = 1
}

// ---------- enemies ----------
const ASTEROID_COLORS: Record<string, [string, string, string]> = {
  rock: ["#9ca3af", "#312e81", "rgba(196,181,253,0.55)"],
  ice: ["#e0f2fe", "#0369a1", "rgba(186,230,253,0.8)"],
  explosive: ["#fca5a5", "#7f1d1d", "rgba(248,113,113,0.9)"],
  metal: ["#e5e7eb", "#4b5563", "rgba(255,255,255,0.8)"],
  golden: ["#fef08a", "#a16207", "rgba(253,224,71,0.95)"],
}

export function drawEnemy(ctx: Ctx, e: Enemy, time: number) {
  ctx.save()
  ctx.translate(e.x, e.y)
  const fl = e.flash > 0
  if (e.elite) {
    ctx.strokeStyle = `rgba(253,224,71,${0.6 + 0.3 * Math.sin(time * 8)})`
    ctx.lineWidth = 2
    ctx.shadowColor = "#fde047"
    ctx.shadowBlur = 14
    ctx.beginPath()
    ctx.arc(0, 0, e.r + 6, 0, TAU)
    ctx.stroke()
    ctx.shadowBlur = 0
  }

  switch (e.type) {
    case "asteroid": {
      ctx.rotate(e.rot)
      const [c1, c2, edge] = ASTEROID_COLORS[e.variant]
      const n = e.shape.length
      ctx.beginPath()
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU
        const r = e.r * e.shape[i]
        ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r)
      }
      ctx.closePath()
      const g = ctx.createRadialGradient(-e.r * 0.3, -e.r * 0.3, e.r * 0.1, 0, 0, e.r)
      g.addColorStop(0, fl ? "#fff" : c1)
      g.addColorStop(1, fl ? "#e9d5ff" : c2)
      if (e.variant === "explosive" || e.variant === "golden") {
        ctx.shadowColor = e.variant === "golden" ? "#fde047" : "#ef4444"
        ctx.shadowBlur = 14 + Math.sin(time * 8) * 4
      }
      ctx.fillStyle = g
      ctx.fill()
      ctx.strokeStyle = edge
      ctx.lineWidth = e.variant === "metal" ? 3 : 1.5
      ctx.stroke()
      ctx.shadowBlur = 0
      if (e.variant === "explosive") {
        ctx.fillStyle = `rgba(254,226,226,${0.5 + 0.5 * Math.sin(time * 10)})`
        ctx.beginPath()
        ctx.arc(0, 0, e.r * 0.28, 0, TAU)
        ctx.fill()
      }
      if (e.variant === "metal") {
        ctx.strokeStyle = "rgba(255,255,255,0.35)"
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(-e.r * 0.5, 0)
        ctx.lineTo(e.r * 0.5, 0)
        ctx.moveTo(0, -e.r * 0.5)
        ctx.lineTo(0, e.r * 0.5)
        ctx.stroke()
      }
      break
    }
    case "scout":
    case "drone": {
      const r = e.r
      ctx.shadowColor = "#22d3ee"
      ctx.shadowBlur = 14
      const body = ctx.createRadialGradient(0, -r * 0.2, r * 0.1, 0, 0, r)
      body.addColorStop(0, fl ? "#fff" : "#d1d5db")
      body.addColorStop(0.7, fl ? "#e9d5ff" : e.type === "drone" ? "#0e7490" : "#4b5563")
      body.addColorStop(1, "#1f2937")
      ctx.fillStyle = body
      ctx.beginPath()
      ctx.ellipse(0, 0, r, r * 0.42, 0, 0, TAU)
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = "rgba(34,211,238,0.7)"
      ctx.beginPath()
      ctx.ellipse(0, -r * 0.22, r * 0.5, r * 0.3, 0, Math.PI, 0)
      ctx.fill()
      if (e.type === "scout") {
        for (let i = -2; i <= 2; i++) {
          ctx.fillStyle = i % 2 ? "#22c55e" : "#ef4444"
          ctx.beginPath()
          ctx.arc(i * r * 0.32, r * 0.08, 1.8, 0, TAU)
          ctx.fill()
        }
      }
      break
    }
    case "gunner": {
      const r = e.r
      ctx.shadowColor = "#fb923c"
      ctx.shadowBlur = 12
      ctx.fillStyle = fl ? "#fff" : "#c2410c"
      ctx.beginPath()
      ctx.moveTo(0, r)
      ctx.lineTo(r, -r * 0.5)
      ctx.lineTo(r * 0.4, -r * 0.8)
      ctx.lineTo(0, -r * 0.4)
      ctx.lineTo(-r * 0.4, -r * 0.8)
      ctx.lineTo(-r, -r * 0.5)
      ctx.closePath()
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = "#1f2937"
      ctx.fillRect(-r * 0.7, -r * 0.1, 5, r * 0.9)
      ctx.fillRect(r * 0.7 - 5, -r * 0.1, 5, r * 0.9)
      ctx.fillStyle = "#fdba74"
      ctx.beginPath()
      ctx.arc(0, -r * 0.1, r * 0.22, 0, TAU)
      ctx.fill()
      break
    }
    case "kamikaze": {
      const r = e.r
      const warn = e.state === 1
      const pulse = warn ? Math.floor(time * 18) % 2 === 0 : false
      ctx.rotate(e.state === 2 ? Math.atan2(e.vy, e.vx) - Math.PI / 2 : 0)
      ctx.shadowColor = "#ef4444"
      ctx.shadowBlur = warn ? 22 : 12
      ctx.fillStyle = fl || pulse ? "#fff" : "#b91c1c"
      ctx.beginPath()
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU - Math.PI / 2
        const rr = i % 2 ? r * 0.55 : r * 1.15
        ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * rr, Math.sin(a) * rr)
      }
      ctx.closePath()
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = "#fecaca"
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.28, 0, TAU)
      ctx.fill()
      break
    }
    case "sniper": {
      const r = e.r
      ctx.shadowColor = "#bef264"
      ctx.shadowBlur = 12
      ctx.fillStyle = fl ? "#fff" : "#3f6212"
      ctx.beginPath()
      ctx.moveTo(0, r * 1.3)
      ctx.lineTo(r * 0.55, -r * 0.8)
      ctx.lineTo(0, -r * 0.4)
      ctx.lineTo(-r * 0.55, -r * 0.8)
      ctx.closePath()
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = "#d9f99d"
      ctx.fillRect(-1.5, r * 0.2, 3, r * 1.1)
      ctx.beginPath()
      ctx.arc(0, -r * 0.2, r * 0.22, 0, TAU)
      ctx.fill()
      break
    }
    case "minelayer": {
      const r = e.r
      ctx.shadowColor = "#f59e0b"
      ctx.shadowBlur = 10
      ctx.fillStyle = fl ? "#fff" : "#92400e"
      ctx.beginPath()
      ctx.roundRect(-r * 1.2, -r * 0.5, r * 2.4, r, 8)
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = "#1f2937"
      ctx.fillRect(-r * 0.4, r * 0.1, r * 0.8, r * 0.5)
      ctx.fillStyle = "#fbbf24"
      for (let i = -2; i <= 2; i++) ctx.fillRect(i * r * 0.45 - 2, -r * 0.3, 4, 4)
      break
    }
    case "carrier": {
      const r = e.r
      ctx.shadowColor = "#60a5fa"
      ctx.shadowBlur = 14
      const g = ctx.createLinearGradient(0, -r, 0, r)
      g.addColorStop(0, fl ? "#fff" : "#64748b")
      g.addColorStop(1, "#1e293b")
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.roundRect(-r * 1.3, -r * 0.55, r * 2.6, r * 1.1, 14)
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = "#0f172a"
      for (const sx of [-1, 1]) ctx.fillRect(sx * r * 0.55 - 8, r * 0.1, 16, r * 0.45)
      ctx.fillStyle = "#38bdf8"
      for (let i = -3; i <= 3; i++) ctx.fillRect(i * r * 0.3 - 2, -r * 0.35, 4, 4)
      break
    }
    case "bearer": {
      const r = e.r
      ctx.shadowColor = "#22d3ee"
      ctx.shadowBlur = 12
      ctx.fillStyle = fl ? "#fff" : "#155e75"
      ctx.beginPath()
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU
        ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r * 0.85)
      }
      ctx.closePath()
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = "#a5f3fc"
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.25, 0, TAU)
      ctx.fill()
      if (e.shield > 0) {
        ctx.strokeStyle = `rgba(103,232,249,${0.5 + 0.4 * (e.shield / e.maxShield)})`
        ctx.lineWidth = 4
        ctx.shadowColor = "#22d3ee"
        ctx.shadowBlur = 14
        ctx.beginPath()
        ctx.arc(0, 0, r + 12, Math.PI * 0.12, Math.PI * 0.88)
        ctx.stroke()
      }
      break
    }
    case "boss":
      drawBoss(ctx, e, time, fl)
      break
  }
  ctx.restore()
}

function drawBoss(ctx: Ctx, e: Enemy, time: number, fl: boolean) {
  const r = e.r
  if (e.boss === "mothership") {
    ctx.shadowColor = "#e879f9"
    ctx.shadowBlur = 26
    const g = ctx.createRadialGradient(0, -r * 0.2, r * 0.1, 0, 0, r)
    g.addColorStop(0, fl ? "#fff" : "#d1d5db")
    g.addColorStop(0.7, fl ? "#e9d5ff" : "#6d28d9")
    g.addColorStop(1, "#2e1065")
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.ellipse(0, 0, r, r * 0.42, 0, 0, TAU)
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.fillStyle = "rgba(240,171,252,0.7)"
    ctx.beginPath()
    ctx.ellipse(0, -r * 0.22, r * 0.5, r * 0.3, 0, Math.PI, 0)
    ctx.fill()
    for (let i = -4; i <= 4; i++) {
      ctx.fillStyle = (Math.floor(time * 4) + i) % 2 ? "#22c55e" : "#ef4444"
      ctx.beginPath()
      ctx.arc(i * r * 0.2, r * 0.1, 3, 0, TAU)
      ctx.fill()
    }
  } else if (e.boss === "lasercore") {
    ctx.shadowColor = "#f472b6"
    ctx.shadowBlur = 28
    ctx.save()
    ctx.rotate(time * 0.8)
    ctx.fillStyle = fl ? "#fff" : "#4c1d95"
    ctx.beginPath()
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU
      ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r)
    }
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = "#c084fc"
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.restore()
    ctx.shadowBlur = 0
    const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 0.5)
    cg.addColorStop(0, "#fff")
    cg.addColorStop(0.4, "#f472b6")
    cg.addColorStop(1, "rgba(244,114,182,0)")
    ctx.fillStyle = cg
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.5 + Math.sin(time * 6) * 3, 0, TAU)
    ctx.fill()
  } else {
    // swarm queen
    const warn = e.state === 2 && Math.floor(time * 16) % 2 === 0
    ctx.shadowColor = "#4ade80"
    ctx.shadowBlur = 24
    const wing = Math.sin(time * 14) * 0.25
    ctx.fillStyle = fl || warn ? "#fff" : "#14532d"
    for (const sx of [-1, 1]) {
      ctx.save()
      ctx.scale(sx, 1)
      ctx.rotate(wing)
      ctx.beginPath()
      ctx.ellipse(r * 0.9, -r * 0.2, r * 0.8, r * 0.28, -0.4, 0, TAU)
      ctx.fill()
      ctx.restore()
    }
    ctx.fillStyle = fl || warn ? "#fff" : "#166534"
    ctx.beginPath()
    ctx.ellipse(0, 0, r * 0.55, r * 0.85, 0, 0, TAU)
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.fillStyle = "#bbf7d0"
    for (const sx of [-1, 1]) {
      ctx.beginPath()
      ctx.arc(sx * r * 0.2, -r * 0.35, 5, 0, TAU)
      ctx.fill()
    }
  }
}

/** Mini health / shield bar above a damaged enemy. */
export function drawEnemyBars(ctx: Ctx, e: Enemy) {
  if (e.type === "boss") return
  const damaged = e.hp < e.maxHp || (e.maxShield > 0 && e.shield < e.maxShield)
  if (!damaged && e.type === "asteroid") return
  if (!damaged && !e.elite && e.type !== "carrier") return
  const w = Math.max(26, e.r * 1.6)
  const x = e.x - w / 2
  const y = e.y - e.r - 12
  ctx.fillStyle = "rgba(0,0,0,0.55)"
  ctx.fillRect(x - 1, y - 1, w + 2, 6)
  const ratio = Math.max(0, e.hp / e.maxHp)
  ctx.fillStyle = ratio > 0.5 ? "#4ade80" : ratio > 0.25 ? "#facc15" : "#ef4444"
  ctx.fillRect(x, y, w * ratio, 4)
  if (e.maxShield > 0) {
    ctx.fillStyle = "rgba(0,0,0,0.55)"
    ctx.fillRect(x - 1, y - 6, w + 2, 5)
    ctx.fillStyle = "#22d3ee"
    ctx.fillRect(x, y - 5, w * Math.max(0, e.shield / e.maxShield), 3)
  }
}

export function drawTelegraphs(ctx: Ctx, enemies: Enemy[], time: number) {
  ctx.save()
  for (const e of enemies) {
    if (e.type === "sniper" && e.state === 1) {
      const lock = e.t1 <= 0.25
      ctx.strokeStyle = lock ? "rgba(239,68,68,0.95)" : "rgba(190,242,100,0.55)"
      ctx.lineWidth = lock ? 2.5 : 1.2
      ctx.setLineDash(lock ? [] : [6, 6])
      ctx.beginPath()
      ctx.moveTo(e.x, e.y)
      const a = Math.atan2(e.aimY - e.y, e.aimX - e.x)
      ctx.lineTo(e.x + Math.cos(a) * 1600, e.y + Math.sin(a) * 1600)
      ctx.stroke()
    }
    if (e.type === "kamikaze" && e.state === 1) {
      ctx.strokeStyle = `rgba(248,113,113,${0.3 + 0.4 * Math.sin(time * 20)})`
      ctx.lineWidth = 1.5
      ctx.setLineDash([4, 6])
      ctx.beginPath()
      ctx.moveTo(e.x, e.y)
      ctx.lineTo(e.aimX, e.aimY)
      ctx.stroke()
    }
    if (e.type === "boss" && e.boss === "swarmqueen" && e.state === 2) {
      ctx.strokeStyle = `rgba(74,222,128,${0.4 + 0.4 * Math.sin(time * 20)})`
      ctx.lineWidth = 3
      ctx.setLineDash([12, 8])
      ctx.beginPath()
      ctx.moveTo(e.x, e.y)
      ctx.lineTo(e.aimX, e.y + 1000)
      ctx.stroke()
    }
  }
  ctx.restore()
}

// ---------- HUD ----------
export interface HudState {
  w: number
  h: number
  score: number
  best: number
  combo: number
  comboMul: number
  wave: number
  player: Player
  stats: PlayerStats
  boss: Enemy | null
  banner: { text: string; t: number }
  hurtFlash: number
  status: string
}

function bar(ctx: Ctx, x: number, y: number, w: number, h: number, ratio: number, c1: string, c2: string) {
  ctx.fillStyle = "rgba(255,255,255,0.12)"
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, h / 2)
  ctx.fill()
  const rw = Math.max(0, Math.min(1, ratio)) * w
  if (rw > 1) {
    const g = ctx.createLinearGradient(x, 0, x + w, 0)
    g.addColorStop(0, c1)
    g.addColorStop(1, c2)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.roundRect(x, y, rw, h, h / 2)
    ctx.fill()
  }
}

export function drawHud(ctx: Ctx, s: HudState, time: number) {
  const { w, h, player: p } = s
  const k = w < 640 ? 0.82 : 1
  ctx.save()

  // low-HP / hit vignette
  const low = p.hp / s.stats.maxHp < 0.3
  const vig = Math.max(s.hurtFlash, low ? 0.25 + 0.15 * Math.sin(time * 6) : 0)
  if (vig > 0) {
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75)
    g.addColorStop(0, "rgba(239,68,68,0)")
    g.addColorStop(1, `rgba(239,68,68,${Math.min(0.6, vig)})`)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }

  ctx.textBaseline = "top"
  ctx.textAlign = "left"
  ctx.fillStyle = "#e9d5ff"
  ctx.font = `600 ${12 * k}px Inter, system-ui, sans-serif`
  ctx.fillText("SCORE", 16, 62)
  ctx.font = `700 ${24 * k}px Inter, system-ui, sans-serif`
  ctx.fillStyle = "#fff"
  ctx.fillText(String(s.score), 16, 77)
  ctx.font = `500 ${11 * k}px Inter, system-ui, sans-serif`
  ctx.fillStyle = "rgba(233,213,255,0.7)"
  ctx.fillText(`BEST ${Math.max(s.best, s.score)}`, 16, 77 + 28 * k)
  if (s.combo >= 5) {
    ctx.fillStyle = "#fbbf24"
    ctx.font = `700 ${13 * k}px Inter, system-ui, sans-serif`
    ctx.fillText(`COMBO x${s.comboMul}  (${s.combo})`, 16, 77 + 44 * k)
  }
  if (p.timers.score > 0) {
    ctx.fillStyle = BUFFS.score.color
    ctx.font = `700 ${11 * k}px Inter, system-ui, sans-serif`
    ctx.fillText("SCORE x2", 16, 77 + 62 * k)
  }

  // HP + shield (top center)
  const bw = Math.min(320, w * 0.42)
  const bx = (w - bw) / 2
  bar(ctx, bx, 62, bw, 5 * k + 2, p.shield / PLAYER.baseShield, "#22d3ee", "#a5f3fc")
  const hpRatio = p.hp / s.stats.maxHp
  const hy = 62 + 9 * k
  bar(ctx, bx, hy, bw, 14 * k, hpRatio, hpRatio > 0.5 ? "#16a34a" : hpRatio > 0.25 ? "#ca8a04" : "#dc2626", hpRatio > 0.5 ? "#4ade80" : hpRatio > 0.25 ? "#facc15" : "#f87171")
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillStyle = "#fff"
  ctx.font = `700 ${10 * k}px Inter, system-ui, sans-serif`
  ctx.fillText(`HP ${Math.ceil(p.hp)} / ${s.stats.maxHp}${p.shield > 0 ? `  +${Math.ceil(p.shield)}` : ""}   TIER ${p.tier}`, w / 2, hy + 7 * k)

  // wave (top right)
  ctx.textAlign = "right"
  ctx.textBaseline = "top"
  ctx.fillStyle = "#e9d5ff"
  ctx.font = `600 ${12 * k}px Inter, system-ui, sans-serif`
  ctx.fillText(`WAVE ${Math.max(1, s.wave)}`, w - 16, 62)

  // active buff chips: one centered row under the HP bar, so they never cover the play field sides
  const chips: Array<{ kind: BuffKind; pips: number; maxPips: number; timer: number; maxTimer: number }> = []
  for (const kind of ["dmg", "size", "rate", "speed"] as const) {
    if (p.levels[kind] > 0) chips.push({ kind, pips: p.levels[kind], maxPips: BUFFS[kind].max ?? 5, timer: 0, maxTimer: 0 })
  }
  for (const kind of TIMED_BUFFS) {
    const t = p.timers[kind as keyof Player["timers"]]
    if (t > 0) chips.push({ kind, pips: 0, maxPips: 0, timer: t, maxTimer: (BUFFS[kind].duration ?? 10) * 1.6 })
  }
  const chipR = 11 * k
  const step = chipR * 2 + 8 * k
  const rowY = hy + 14 * k + 8 + chipR
  const x0 = w / 2 - ((chips.length - 1) * step) / 2
  chips.forEach((c, i) => {
    const def = BUFFS[c.kind]
    const cx = x0 + i * step
    ctx.fillStyle = "rgba(15,13,40,0.85)"
    ctx.beginPath()
    ctx.arc(cx, rowY, chipR, 0, TAU)
    ctx.fill()
    ctx.strokeStyle = def.color
    ctx.lineWidth = 2
    ctx.beginPath()
    if (c.maxTimer > 0) ctx.arc(cx, rowY, chipR, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, c.timer / c.maxTimer))
    else ctx.arc(cx, rowY, chipR, 0, TAU)
    ctx.stroke()
    ctx.fillStyle = def.color
    ctx.font = `800 ${11 * k}px Inter, system-ui, sans-serif`
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(def.letter, cx, rowY + 1)
    if (c.maxPips > 0) {
      const pw = 3.5 * k
      for (let j = 0; j < c.maxPips; j++) {
        ctx.fillStyle = j < c.pips ? def.color : "rgba(255,255,255,0.18)"
        ctx.fillRect(cx - (c.maxPips * (pw + 1)) / 2 + j * (pw + 1), rowY + chipR + 3, pw, 3)
      }
    } else {
      ctx.fillStyle = "rgba(233,213,255,0.85)"
      ctx.font = `600 ${9 * k}px Inter, system-ui, sans-serif`
      ctx.fillText(`${Math.ceil(c.timer)}s`, cx, rowY + chipR + 7)
    }
  })
  const chipsBottom = chips.length ? rowY + chipR + 12 : hy + 14 * k + 4

  // boss bar
  if (s.boss && s.boss.hp > 0) {
    const b = s.boss
    const bw2 = Math.min(560, w * 0.72)
    const x = (w - bw2) / 2
    const y = chipsBottom + 16 * k
    ctx.textAlign = "center"
    ctx.textBaseline = "bottom"
    ctx.fillStyle = "#f5d0fe"
    ctx.font = `800 ${11 * k}px Inter, system-ui, sans-serif`
    ctx.fillText(`${b.name}  ·  PHASE ${b.phase}`, w / 2, y - 2)
    bar(ctx, x, y, bw2, 11 * k, b.hp / b.maxHp, "#a21caf", "#e879f9")
    ctx.fillStyle = "rgba(255,255,255,0.5)"
    for (const m of [0.33, 0.66]) ctx.fillRect(x + bw2 * m - 1, y, 2, 11 * k)
  }

  // banner
  if (s.banner.t > 0 && s.status === "playing") {
    ctx.globalAlpha = Math.min(1, s.banner.t)
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillStyle = "#fff"
    ctx.shadowColor = PURPLE
    ctx.shadowBlur = 20
    ctx.font = `800 ${Math.min(34, w / 12)}px Inter, system-ui, sans-serif`
    ctx.fillText(s.banner.text, w / 2, h * 0.3)
  }
  ctx.restore()
}
