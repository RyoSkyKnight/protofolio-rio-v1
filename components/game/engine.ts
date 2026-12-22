import {
  POWER_META,
  type Asteroid,
  type BgStar,
  type Boss,
  type Bullet,
  type Enemy,
  type Particle,
  type PowerKind,
  type PowerUp,
  type Ufo,
} from "./entities"

export type GameStatus = "ready" | "playing" | "paused" | "over"

export interface GameSummary {
  score: number
  high: number
  wave: number
  newHigh: boolean
}

export interface GameEvents {
  onStatus: (status: GameStatus, summary: GameSummary) => void
}

const HIGH_KEY = "rio-star-shooter-high-score"
const PURPLE = "#a855f7"
const BLUE = "#60a5fa"

const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const dist2 = (ax: number, ay: number, bx: number, by: number) => (ax - bx) ** 2 + (ay - by) ** 2

/** Remove items in place (no allocation per frame). */
function compact<T>(arr: T[], keep: (t: T) => boolean) {
  let j = 0
  for (let i = 0; i < arr.length; i++) if (keep(arr[i])) arr[j++] = arr[i]
  arr.length = j
}

/**
 * Self-contained canvas shooter. No React inside: the component only forwards input and
 * renders the menu / pause / game-over screens from the status events.
 */
export class StarShooter {
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private dpr = 1
  private raf = 0
  private last = 0
  private status: GameStatus = "ready"
  private events: GameEvents

  // input
  private target = { x: 0, y: 0 }
  private hasTarget = false
  private isTouch = false
  private pointerHeld = false
  private keys = new Set<string>()

  // world
  private ship = { x: 0, y: 0, r: 13, lives: 3, invuln: 0, shield: 0, double: 0, rapid: 0, cooldown: 0 }
  private bullets: Bullet[] = []
  private enemyBullets: Bullet[] = []
  private enemies: Enemy[] = []
  private powerUps: PowerUp[] = []
  private particles: Particle[] = []
  private bg: BgStar[] = []

  // progress
  private score = 0
  private high = 0
  private wave = 0
  private combo = 0
  private comboTimer = 0
  private toSpawn = { asteroids: 0, ufos: 0, boss: false }
  private spawnTimer = 0
  private waveDelay = 0
  private banner = { text: "", t: 0 }
  private shake = 0
  private time = 0

  constructor(
    private canvas: HTMLCanvasElement,
    events: GameEvents,
  ) {
    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("Canvas 2D not supported")
    this.ctx = ctx
    this.events = events
    try {
      this.high = Number(localStorage.getItem(HIGH_KEY)) || 0
    } catch {
      this.high = 0
    }
    this.resize()
    this.resetWorld()
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.loop)
  }

  // ---------- public API ----------
  getStatus() {
    return this.status
  }

  getHigh() {
    return this.high
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.w = window.innerWidth
    this.h = window.innerHeight
    this.canvas.width = Math.floor(this.w * this.dpr)
    this.canvas.height = Math.floor(this.h * this.dpr)
    this.canvas.style.width = `${this.w}px`
    this.canvas.style.height = `${this.h}px`
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    const n = Math.min(120, Math.floor((this.w * this.h) / 9000))
    this.bg = Array.from({ length: n }, () => ({ x: Math.random() * this.w, y: Math.random() * this.h, z: rnd(0.2, 1) }))
    this.ship.x = Math.min(Math.max(this.ship.x, 20), this.w - 20)
    this.ship.y = Math.min(this.ship.y || this.h * 0.8, this.h - 40)
  }

  start() {
    this.resetWorld()
    this.setStatus("playing")
    this.nextWave()
  }

  pause() {
    if (this.status === "playing") {
      this.keys.clear()
      this.pointerHeld = false
      this.setStatus("paused")
    }
  }

  resume() {
    if (this.status === "paused") {
      this.last = performance.now()
      this.setStatus("playing")
    }
  }

  destroy() {
    cancelAnimationFrame(this.raf)
  }

  pointerMove(x: number, y: number, touch: boolean) {
    this.isTouch = touch
    // keep the ship above the finger so it stays visible
    this.target.x = x
    this.target.y = touch ? y - 70 : y
    this.hasTarget = true
  }

  pointerDown(x: number, y: number, touch: boolean) {
    this.pointerMove(x, y, touch)
    this.pointerHeld = true
  }

  pointerUp() {
    this.pointerHeld = false
  }

  keyDown(code: string) {
    this.keys.add(code)
    // keyboard takes over from a stale pointer target
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS"].includes(code)) this.hasTarget = false
  }

  keyUp(code: string) {
    this.keys.delete(code)
  }

  // ---------- state ----------
  private setStatus(s: GameStatus) {
    this.status = s
    this.events.onStatus(s, { score: this.score, high: this.high, wave: this.wave, newHigh: s === "over" && this.score >= this.high && this.score > 0 })
  }

  private resetWorld() {
    this.ship = { x: this.w / 2, y: this.h * 0.8, r: 13, lives: 3, invuln: 1.5, shield: 0, double: 0, rapid: 0, cooldown: 0 }
    this.bullets.length = 0
    this.enemyBullets.length = 0
    this.enemies.length = 0
    this.powerUps.length = 0
    this.particles.length = 0
    this.score = 0
    this.wave = 0
    this.combo = 0
    this.comboTimer = 0
    this.toSpawn = { asteroids: 0, ufos: 0, boss: false }
    this.waveDelay = 0
    this.hasTarget = false
    this.pointerHeld = false
    this.keys.clear()
    this.target = { x: this.w / 2, y: this.h * 0.8 }
  }

  private nextWave() {
    this.wave++
    const boss = this.wave % 5 === 0
    this.toSpawn = {
      asteroids: boss ? 4 : 7 + this.wave * 3,
      ufos: boss ? 0 : this.wave >= 2 ? Math.floor(this.wave / 2) + 1 : 0,
      boss,
    }
    this.spawnTimer = 1
    this.banner = { text: boss ? `Wave ${this.wave}: Boss` : `Wave ${this.wave}`, t: 2 }
  }

  // ---------- loop ----------
  private loop = (now: number) => {
    const dt = Math.min((now - this.last) / 1000, 0.033)
    this.last = now
    this.time += dt
    if (this.status === "playing") this.update(dt)
    else this.updateIdle(dt)
    this.render()
    this.raf = requestAnimationFrame(this.loop)
  }

  private updateIdle(dt: number) {
    this.scrollBg(dt, 0.4)
    this.stepParticles(dt)
  }

  private scrollBg(dt: number, speed: number) {
    for (const s of this.bg) {
      s.y += s.z * 140 * speed * dt
      if (s.y > this.h) {
        s.y = -2
        s.x = Math.random() * this.w
      }
    }
  }

  private stepParticles(dt: number) {
    for (const p of this.particles) {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.life -= dt
    }
    compact(this.particles, (p) => p.life > 0)
  }

  private update(dt: number) {
    const ship = this.ship
    this.scrollBg(dt, 1)

    // --- ship movement ---
    const kx = (this.keys.has("ArrowRight") || this.keys.has("KeyD") ? 1 : 0) - (this.keys.has("ArrowLeft") || this.keys.has("KeyA") ? 1 : 0)
    const ky = (this.keys.has("ArrowDown") || this.keys.has("KeyS") ? 1 : 0) - (this.keys.has("ArrowUp") || this.keys.has("KeyW") ? 1 : 0)
    if (kx || ky) {
      const speed = 420
      const m = Math.hypot(kx, ky)
      ship.x += (kx / m) * speed * dt
      ship.y += (ky / m) * speed * dt
      this.target.x = ship.x
      this.target.y = ship.y
    } else if (this.hasTarget) {
      const k = 1 - Math.pow(0.0005, dt) // frame-rate independent ease
      ship.x += (this.target.x - ship.x) * k
      ship.y += (this.target.y - ship.y) * k
    }
    ship.x = Math.min(Math.max(ship.x, 18), this.w - 18)
    ship.y = Math.min(Math.max(ship.y, this.h * 0.25), this.h - 28)

    ship.invuln = Math.max(0, ship.invuln - dt)
    ship.shield = Math.max(0, ship.shield - dt)
    ship.double = Math.max(0, ship.double - dt)
    ship.rapid = Math.max(0, ship.rapid - dt)
    this.comboTimer -= dt
    if (this.comboTimer <= 0) this.combo = 0
    this.banner.t = Math.max(0, this.banner.t - dt)
    this.shake = Math.max(0, this.shake - dt * 30)

    // --- shooting ---
    ship.cooldown -= dt
    const hold = this.pointerHeld || this.keys.has("Space")
    let interval = hold ? 0.11 : 0.2
    if (ship.rapid > 0) interval *= 0.6
    if (ship.cooldown <= 0) {
      ship.cooldown = interval
      const y = ship.y - 16
      if (ship.double > 0) {
        this.bullets.push({ x: ship.x - 9, y, vx: 0, vy: -720, r: 3 }, { x: ship.x + 9, y, vx: 0, vy: -720, r: 3 })
        if (hold) {
          this.bullets.push({ x: ship.x, y, vx: -120, vy: -700, r: 3 }, { x: ship.x, y, vx: 120, vy: -700, r: 3 })
        }
      } else {
        this.bullets.push({ x: ship.x, y, vx: 0, vy: -720, r: 3 })
      }
    }

    // --- spawning ---
    this.spawn(dt)

    // --- bullets ---
    for (const b of this.bullets) {
      b.x += b.vx * dt
      b.y += b.vy * dt
    }
    compact(this.bullets, (b) => b.y > -20 && b.x > -20 && b.x < this.w + 20)
    for (const b of this.enemyBullets) {
      b.x += b.vx * dt
      b.y += b.vy * dt
    }
    compact(this.enemyBullets, (b) => b.y < this.h + 20 && b.y > -40 && b.x > -40 && b.x < this.w + 40)

    // --- enemies ---
    for (const e of this.enemies) this.moveEnemy(e, dt)
    compact(this.enemies, (e) => e.y < this.h + 120 && e.x > -160 && e.x < this.w + 160)

    // --- power-ups ---
    for (const p of this.powerUps) {
      p.y += p.vy * dt
      p.t += dt
    }
    compact(this.powerUps, (p) => p.y < this.h + 40)

    this.collide()
    this.stepParticles(dt)

    // engine trail
    if (Math.random() < 0.7) this.addParticle(ship.x + rnd(-3, 3), ship.y + 14, rnd(-20, 20), rnd(120, 220), rnd(0.15, 0.3), rnd(1.5, 3), Math.random() < 0.5 ? "#f59e0b" : "#ef4444")

    // --- wave progress ---
    const t = this.toSpawn
    if (t.asteroids === 0 && t.ufos === 0 && !t.boss && this.enemies.length === 0 && this.waveDelay <= 0) {
      this.waveDelay = 1.6
      if (this.wave > 0) this.score += 100 * this.wave
    }
    if (this.waveDelay > 0) {
      this.waveDelay -= dt
      if (this.waveDelay <= 0) this.nextWave()
    }
  }

  private spawn(dt: number) {
    const t = this.toSpawn
    if (t.asteroids === 0 && t.ufos === 0 && !t.boss) return
    this.spawnTimer -= dt
    if (this.spawnTimer > 0) return

    if (t.boss) {
      t.boss = false
      const hp = 40 + this.wave * 4
      const boss: Boss = { kind: "boss", x: this.w / 2, y: -90, vx: 90, r: 64, hp, maxHp: hp, shootIn: 2, enter: 1, flash: 0 }
      this.enemies.push(boss)
      this.spawnTimer = 3
      return
    }
    const ufoShare = t.ufos > 0 && (t.asteroids === 0 || Math.random() < 0.18)
    if (ufoShare) {
      t.ufos--
      const ufo: Ufo = {
        kind: "ufo",
        x: rnd(80, this.w - 80),
        baseX: 0,
        y: -30,
        vy: 55 + this.wave * 3,
        phase: Math.random() * Math.PI * 2,
        r: 20,
        hp: 4,
        shootIn: rnd(0.8, 1.6),
        flash: 0,
      }
      ufo.baseX = ufo.x
      this.enemies.push(ufo)
    } else {
      t.asteroids--
      const size = (Math.random() < 0.3 ? 3 : Math.random() < 0.6 ? 2 : 1) as 1 | 2 | 3
      this.enemies.push(this.makeAsteroid(rnd(30, this.w - 30), -50, size, rnd(-40, 40), 70 + this.wave * 7 + rnd(0, 60)))
    }
    this.spawnTimer = Math.max(0.35, 1.05 - this.wave * 0.06)
  }

  private makeAsteroid(x: number, y: number, size: 1 | 2 | 3, vx: number, vy: number): Asteroid {
    const r = size === 3 ? 38 : size === 2 ? 24 : 14
    const pts = 9
    return {
      kind: "asteroid",
      x,
      y,
      vx,
      vy,
      r,
      size,
      hp: size,
      rot: Math.random() * Math.PI * 2,
      spin: rnd(-1.5, 1.5),
      shape: Array.from({ length: pts }, () => rnd(0.78, 1.1)),
      flash: 0,
    }
  }

  private moveEnemy(e: Enemy, dt: number) {
    e.flash = Math.max(0, e.flash - dt * 6)
    if (e.kind === "asteroid") {
      e.x += e.vx * dt
      e.y += e.vy * dt
      e.rot += e.spin * dt
    } else if (e.kind === "ufo") {
      e.y += e.vy * dt
      e.phase += dt * 1.8
      e.x = e.baseX + Math.sin(e.phase) * 90
      e.shootIn -= dt
      if (e.shootIn <= 0 && e.y > 0 && e.y < this.h * 0.7) {
        e.shootIn = rnd(1.4, 2.2)
        this.aimedShot(e.x, e.y + 14, 240 + this.wave * 6)
      }
    } else {
      if (e.enter > 0) {
        e.y += 70 * dt
        if (e.y >= 110) e.enter = 0
      } else {
        e.x += e.vx * dt
        if (e.x < e.r || e.x > this.w - e.r) e.vx *= -1
        e.shootIn -= dt
        if (e.shootIn <= 0) {
          e.shootIn = Math.max(0.9, 1.5 - this.wave * 0.03)
          const n = 3 + Math.min(4, Math.floor(this.wave / 5))
          for (let i = 0; i < n; i++) {
            const a = Math.PI / 2 + (i - (n - 1) / 2) * 0.28
            this.enemyBullets.push({ x: e.x, y: e.y + e.r * 0.6, vx: Math.cos(a) * 230, vy: Math.sin(a) * 230, r: 5 })
          }
        }
      }
    }
  }

  private aimedShot(x: number, y: number, speed: number) {
    const a = Math.atan2(this.ship.y - y, this.ship.x - x)
    this.enemyBullets.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r: 4 })
  }

  // ---------- collisions ----------
  private collide() {
    const ship = this.ship

    for (const b of this.bullets) {
      if (b.y < -100) continue
      for (const e of this.enemies) {
        const rr = e.r + b.r
        if (dist2(b.x, b.y, e.x, e.y) <= rr * rr) {
          this.burst(b.x, b.y, 3, "#e9d5ff", 90)
          b.y = -1000 // consumed
          e.hp--
          e.flash = 1
          if (e.hp <= 0) this.killEnemy(e)
          break
        }
      }
    }
    compact(this.bullets, (b) => b.y > -100)
    compact(this.enemies, (e) => e.hp > 0)

    if (ship.invuln <= 0) {
      let hit = false
      for (const e of this.enemies) {
        const rr = e.r * 0.85 + ship.r * 0.7
        if (dist2(ship.x, ship.y, e.x, e.y) <= rr * rr) {
          hit = true
          if (e.kind === "asteroid") {
            e.hp = 0
            this.killEnemy(e, true)
          }
          break
        }
      }
      if (!hit) {
        for (const b of this.enemyBullets) {
          const rr = b.r + ship.r * 0.7
          if (dist2(ship.x, ship.y, b.x, b.y) <= rr * rr) {
            b.y = this.h + 1000
            hit = true
            break
          }
        }
      }
      if (hit) this.hurtShip()
      compact(this.enemies, (e) => e.hp > 0)
    }

    for (const p of this.powerUps) {
      const rr = p.r + ship.r + 6
      if (dist2(ship.x, ship.y, p.x, p.y) <= rr * rr) {
        this.applyPower(p.kind)
        p.y = this.h + 1000
      }
    }
  }

  private hurtShip() {
    const ship = this.ship
    if (ship.shield > 0) {
      ship.shield = 0
      ship.invuln = 1
      this.burst(ship.x, ship.y, 18, "#f5f3ff", 220)
      return
    }
    ship.lives--
    ship.invuln = 2.2
    ship.double = 0
    ship.rapid = 0
    this.combo = 0
    this.shake = 10
    this.burst(ship.x, ship.y, 36, "#f97316", 300)
    if (ship.lives <= 0) {
      const newHigh = this.score > this.high
      if (newHigh) {
        this.high = this.score
        try {
          localStorage.setItem(HIGH_KEY, String(this.high))
        } catch {
          /* private mode: high score just won't persist */
        }
      }
      this.setStatus("over")
    }
  }

  private killEnemy(e: Enemy, byCollision = false) {
    const base = e.kind === "asteroid" ? [0, 20, 40, 60][e.size] : e.kind === "ufo" ? 150 : 2000
    if (!byCollision) {
      this.combo++
      this.comboTimer = 2.2
      this.score += base * (1 + Math.min(4, Math.floor(this.combo / 5)))
    }
    this.burst(e.x, e.y, e.kind === "boss" ? 90 : e.kind === "ufo" ? 30 : 12 + (e.kind === "asteroid" ? e.size * 6 : 0), e.kind === "ufo" ? "#67e8f9" : e.kind === "boss" ? "#f0abfc" : "#c4b5fd", e.kind === "boss" ? 420 : 200)
    if (e.kind === "boss") this.shake = 18

    if (e.kind === "asteroid" && e.size > 1) {
      const s = (e.size - 1) as 1 | 2
      this.enemies.push(this.makeAsteroid(e.x - 8, e.y, s, e.vx - 60, e.vy + 10), this.makeAsteroid(e.x + 8, e.y, s, e.vx + 60, e.vy + 10))
    }
    const chance = e.kind === "boss" ? 1 : e.kind === "ufo" ? 0.4 : e.kind === "asteroid" && e.size === 3 ? 0.1 : 0.03
    if (Math.random() < chance) {
      const kinds: PowerKind[] = ["laravel", "next", "go", "vue", "angular"]
      this.powerUps.push({ x: e.x, y: e.y, vy: 90, r: 14, kind: kinds[Math.floor(Math.random() * kinds.length)], t: 0 })
    }
  }

  private applyPower(kind: PowerKind) {
    const ship = this.ship
    this.burst(ship.x, ship.y, 14, POWER_META[kind].color, 160)
    this.banner = { text: POWER_META[kind].label, t: 1.4 }
    switch (kind) {
      case "laravel":
        ship.double = 12
        break
      case "next":
        ship.shield = 14
        break
      case "go":
        ship.rapid = 10
        break
      case "vue":
        this.score += 500
        break
      case "angular":
        this.score += 500
        this.enemyBullets.length = 0
        break
    }
  }

  // ---------- fx ----------
  private addParticle(x: number, y: number, vx: number, vy: number, life: number, size: number, color: string) {
    if (this.particles.length > 500) return
    this.particles.push({ x, y, vx, vy, life, max: life, size, color })
  }

  private burst(x: number, y: number, n: number, color: string, speed: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      const s = rnd(speed * 0.2, speed)
      this.addParticle(x, y, Math.cos(a) * s, Math.sin(a) * s, rnd(0.3, 0.8), rnd(1.5, 3.5), color)
    }
  }

  // ---------- render ----------
  private render() {
    const { ctx, w, h } = this
    ctx.clearRect(0, 0, w, h)
    ctx.save()
    if (this.shake > 0) ctx.translate(rnd(-this.shake, this.shake) * 0.4, rnd(-this.shake, this.shake) * 0.4)

    // background stars
    for (const s of this.bg) {
      ctx.globalAlpha = 0.25 + s.z * 0.6
      ctx.fillStyle = "#fff"
      const len = this.status === "playing" ? s.z * 5 : 1.5
      ctx.fillRect(s.x, s.y, s.z * 1.8, len)
    }
    ctx.globalAlpha = 1

    for (const p of this.powerUps) this.drawPowerUp(p)
    for (const e of this.enemies) this.drawEnemy(e)

    // bullets
    ctx.shadowBlur = 10
    ctx.shadowColor = PURPLE
    ctx.fillStyle = "#f5d0fe"
    for (const b of this.bullets) {
      ctx.beginPath()
      ctx.roundRect(b.x - 1.8, b.y - 8, 3.6, 14, 2)
      ctx.fill()
    }
    ctx.shadowColor = "#ef4444"
    ctx.fillStyle = "#fca5a5"
    for (const b of this.enemyBullets) {
      ctx.beginPath()
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.shadowBlur = 0

    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max)
      ctx.fillStyle = p.color
      ctx.fillRect(p.x, p.y, p.size, p.size)
    }
    ctx.globalAlpha = 1

    if (this.status !== "over") this.drawShip()
    ctx.restore()

    this.drawHud()
  }

  private drawShip() {
    const { ctx, ship } = this
    if (ship.invuln > 0 && Math.floor(this.time * 14) % 2 === 0) return
    ctx.save()
    ctx.translate(ship.x, ship.y)
    if (ship.shield > 0) {
      ctx.strokeStyle = `rgba(233,213,255,${0.5 + 0.3 * Math.sin(this.time * 8)})`
      ctx.lineWidth = 2
      ctx.shadowColor = PURPLE
      ctx.shadowBlur = 14
      ctx.beginPath()
      ctx.arc(0, 0, 25, 0, Math.PI * 2)
      ctx.stroke()
      ctx.shadowBlur = 0
    }
    const flame = 8 + Math.random() * 6
    const fg = ctx.createLinearGradient(0, 8, 0, 8 + flame)
    fg.addColorStop(0, "#fde68a")
    fg.addColorStop(1, "rgba(239,68,68,0)")
    ctx.fillStyle = fg
    ctx.beginPath()
    ctx.moveTo(-5, 9)
    ctx.lineTo(0, 9 + flame)
    ctx.lineTo(5, 9)
    ctx.fill()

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
    ctx.fillStyle = BLUE
    ctx.beginPath()
    ctx.ellipse(0, -3, 3, 6, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  private drawEnemy(e: Enemy) {
    const { ctx } = this
    ctx.save()
    ctx.translate(e.x, e.y)
    if (e.kind === "asteroid") {
      ctx.rotate(e.rot)
      const n = e.shape.length
      ctx.beginPath()
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2
        const r = e.r * e.shape[i]
        ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r)
      }
      ctx.closePath()
      const g = ctx.createRadialGradient(-e.r * 0.3, -e.r * 0.3, e.r * 0.1, 0, 0, e.r)
      g.addColorStop(0, e.flash > 0 ? "#fff" : "#9ca3af")
      g.addColorStop(1, e.flash > 0 ? "#e9d5ff" : "#312e81")
      ctx.fillStyle = g
      ctx.fill()
      ctx.strokeStyle = "rgba(196,181,253,0.55)"
      ctx.lineWidth = 1.5
      ctx.stroke()
    } else {
      const boss = e.kind === "boss"
      const r = e.r
      const body = ctx.createRadialGradient(0, -r * 0.2, r * 0.1, 0, 0, r)
      body.addColorStop(0, e.flash > 0 ? "#fff" : "#d1d5db")
      body.addColorStop(0.7, e.flash > 0 ? "#e9d5ff" : boss ? "#6d28d9" : "#4b5563")
      body.addColorStop(1, boss ? "#2e1065" : "#1f2937")
      ctx.shadowColor = boss ? "#e879f9" : "#22d3ee"
      ctx.shadowBlur = boss ? 24 : 14
      ctx.fillStyle = body
      ctx.beginPath()
      ctx.ellipse(0, 0, r, r * 0.42, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = boss ? "rgba(240,171,252,0.7)" : "rgba(34,211,238,0.7)"
      ctx.beginPath()
      ctx.ellipse(0, -r * 0.22, r * 0.5, r * 0.3, 0, Math.PI, 0)
      ctx.fill()
      for (let i = -2; i <= 2; i++) {
        ctx.fillStyle = i % 2 ? "#22c55e" : "#ef4444"
        ctx.beginPath()
        ctx.arc(i * r * 0.32, r * 0.08, Math.max(1.5, r * 0.05), 0, Math.PI * 2)
        ctx.fill()
      }
      if (boss) {
        const bw = r * 2
        ctx.fillStyle = "rgba(255,255,255,0.15)"
        ctx.fillRect(-bw / 2, -r * 0.75, bw, 5)
        ctx.fillStyle = "#e879f9"
        ctx.fillRect(-bw / 2, -r * 0.75, bw * Math.max(0, e.hp / e.maxHp), 5)
      }
    }
    ctx.restore()
  }

  private drawPowerUp(p: PowerUp) {
    const { ctx } = this
    const meta = POWER_META[p.kind]
    const bob = Math.sin(p.t * 5) * 2
    ctx.save()
    ctx.translate(p.x, p.y + bob)
    ctx.shadowColor = meta.color
    ctx.shadowBlur = 16
    ctx.fillStyle = "rgba(15,13,40,0.9)"
    ctx.strokeStyle = meta.color
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(0, 0, p.r, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.shadowBlur = 0
    ctx.fillStyle = meta.color
    ctx.font = "bold 15px Inter, system-ui, sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(meta.letter, 0, 1)
    ctx.restore()
  }

  private drawHud() {
    const { ctx, w, ship } = this
    ctx.save()
    ctx.textBaseline = "top"
    ctx.fillStyle = "#e9d5ff"
    ctx.font = "600 13px Inter, system-ui, sans-serif"
    ctx.textAlign = "left"
    ctx.fillText("SCORE", 20, 70)
    ctx.font = "700 26px Inter, system-ui, sans-serif"
    ctx.fillStyle = "#fff"
    ctx.fillText(String(this.score), 20, 86)
    ctx.font = "500 12px Inter, system-ui, sans-serif"
    ctx.fillStyle = "rgba(233,213,255,0.7)"
    ctx.fillText(`BEST ${Math.max(this.high, this.score)}`, 20, 118)

    ctx.textAlign = "right"
    ctx.font = "600 13px Inter, system-ui, sans-serif"
    ctx.fillStyle = "#e9d5ff"
    ctx.fillText(`WAVE ${Math.max(1, this.wave)}`, w - 20, 70)
    // lives
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < ship.lives ? "#f472b6" : "rgba(255,255,255,0.15)"
      ctx.beginPath()
      const cx = w - 28 - i * 22
      const cy = 98
      ctx.moveTo(cx, cy + 6)
      ctx.bezierCurveTo(cx - 12, cy - 4, cx - 5, cy - 11, cx, cy - 4)
      ctx.bezierCurveTo(cx + 5, cy - 11, cx + 12, cy - 4, cx, cy + 6)
      ctx.fill()
    }
    // active power-ups
    ctx.font = "600 11px Inter, system-ui, sans-serif"
    let py = 120
    const timers: Array<[string, number, string]> = [
      ["L double", ship.double, POWER_META.laravel.color],
      ["N shield", ship.shield, POWER_META.next.color],
      ["G rapid", ship.rapid, POWER_META.go.color],
    ]
    for (const [label, t, color] of timers) {
      if (t <= 0) continue
      ctx.fillStyle = color
      ctx.fillText(`${label} ${t.toFixed(0)}s`, w - 20, py)
      py += 16
    }
    if (this.combo >= 5) {
      ctx.textAlign = "left"
      ctx.fillStyle = "#fbbf24"
      ctx.font = "700 14px Inter, system-ui, sans-serif"
      ctx.fillText(`COMBO x${1 + Math.min(4, Math.floor(this.combo / 5))}`, 20, 138)
    }
    if (this.banner.t > 0 && this.status === "playing") {
      ctx.globalAlpha = Math.min(1, this.banner.t)
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillStyle = "#fff"
      ctx.shadowColor = PURPLE
      ctx.shadowBlur = 20
      ctx.font = "800 34px Inter, system-ui, sans-serif"
      ctx.fillText(this.banner.text, w / 2, this.h * 0.32)
    }
    ctx.restore()
  }
}
