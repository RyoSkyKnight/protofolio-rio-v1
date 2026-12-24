import { applyBuff, deriveStats, levelSummary, newPlayer, rollBuff, PITY_KILLS, type PlayerStats } from "./buffs"
import { BOSS, CAPS, DIRECTOR, DMG, ENEMY, PLAYER, type BuffKind, type EnemyKey } from "./config"
import { bossFor, buildWave, eliteChance, isBossWave, maxShooters, pickSize, pickVariant, spawnInterval, type SpawnItem } from "./director"
import { createAsteroid, createBoss, createShip, updateEnemy } from "./enemies"
import type { BgStar, Beam, EBullet, EBulletKind, Enemy, FloatText, Mine, PBullet, Particle, Pickup, Player, Ring, World } from "./entities"
import {
  drawBeam,
  drawDrones,
  drawEBullets,
  drawEnemy,
  drawEnemyBars,
  drawFx,
  drawHud,
  drawLaser,
  drawMines,
  drawPBullets,
  drawPickup,
  drawShip,
  drawTelegraphs,
  type HudState,
} from "./render"
import { dronePositions, fireDrone, fireMain, fireMissiles } from "./weapons"

export type GameStatus = "ready" | "playing" | "paused" | "over"

export interface GameSummary {
  score: number
  high: number
  wave: number
  newHigh: boolean
  kills: number
  bestCombo: number
  collected: number
  tier: number
  loadout: Array<{ label: string; level: number; max: number }>
}

export interface GameEvents {
  onStatus: (status: GameStatus, summary: GameSummary) => void
}

const HIGH_KEY = "rio-star-shooter-high-score"
const BULLET_COLORS: Record<EBulletKind, string> = { aimed: "#fca5a5", burst: "#fdba74", heavy: "#bef264", ring: "#f0abfc", missile: "#fb923c", shard: "#bae6fd" }
const BULLET_R: Record<EBulletKind, number> = { aimed: 4, burst: 3.5, heavy: 5, ring: 4, missile: 7, shard: 4 }

const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const dist2 = (ax: number, ay: number, bx: number, by: number) => (ax - bx) ** 2 + (ay - by) ** 2

function compact<T>(arr: T[], keep: (t: T) => boolean) {
  let j = 0
  for (let i = 0; i < arr.length; i++) if (keep(arr[i])) arr[j++] = arr[i]
  arr.length = j
}

/**
 * Self-contained canvas shooter. No React inside: the component only forwards input and
 * renders menu / pause / game-over from status events. Balance lives in config.ts.
 */
export class StarShooter implements World {
  // ---- World (shared with enemy behaviour modules) ----
  w = 0
  h = 0
  time = 0
  wave = 0
  player: Player
  enemies: Enemy[] = []
  ebullets: EBullet[] = []
  mines: Mine[] = []
  beams: Beam[] = []

  private ctx: CanvasRenderingContext2D
  private dpr = 1
  private raf = 0
  private last = 0
  private status: GameStatus = "ready"
  private events: GameEvents
  private stats: PlayerStats

  // input
  private target = { x: 0, y: 0 }
  private hasTarget = false
  private pointerHeld = false
  private keys = new Set<string>()

  // world
  private pbullets: PBullet[] = []
  private pickups: Pickup[] = []
  private particles: Particle[] = []
  private texts: FloatText[] = []
  private rings: Ring[] = []
  private bg: BgStar[] = []

  // progress
  private score = 0
  private high = 0
  private combo = 0
  private comboTimer = 0
  private bestCombo = 0
  private kills = 0
  private collected = 0
  private killsSinceDrop = 0
  private queue: SpawnItem[] = []
  private spawnTimer = 0
  private waveDelay = 0
  private bannerState = { text: "", t: 0 }
  private shakeAmt = 0
  private hurtFlash = 0
  private god = false
  private bossRef: Enemy | null = null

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
    this.player = newPlayer(this.w, this.h)
    this.stats = deriveStats(this.player)
    this.resetWorld()
    if (process.env.NODE_ENV !== "production") void import("./debug").then((m) => m.installDebug(this))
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
    if (this.player) {
      this.player.x = Math.min(Math.max(this.player.x, 20), this.w - 20)
      this.player.y = Math.min(this.player.y, this.h - 40)
    }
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
    if (process.env.NODE_ENV !== "production") void import("./debug").then((m) => m.removeDebug())
  }

  pointerMove(x: number, y: number, touch: boolean) {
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
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS"].includes(code)) this.hasTarget = false
  }
  keyUp(code: string) {
    this.keys.delete(code)
  }

  // ---------- World helpers ----------
  rnd = rnd

  ebullet(b: Partial<EBullet> & { x: number; y: number; vx: number; vy: number }) {
    const kind = b.kind ?? "aimed"
    if (this.ebullets.length >= CAPS.ebullets && kind !== "heavy" && kind !== "missile") return
    this.ebullets.push({
      r: BULLET_R[kind],
      dmg: DMG.bullet,
      kind,
      hp: 1,
      life: 8,
      color: BULLET_COLORS[kind],
      ...b,
    })
  }

  aimed(x: number, y: number, speed: number, dmg: number, angleOffset = 0, kind: EBulletKind = "aimed") {
    const a = Math.atan2(this.player.y - y, this.player.x - x) + angleOffset
    this.ebullet({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, dmg, kind })
  }

  ring(x: number, y: number, n: number, speed: number, dmg: number, rot = 0) {
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * Math.PI * 2
      this.ebullet({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, dmg, kind: "ring" })
    }
  }

  spawnEnemy(type: EnemyKey, x: number, y: number, elite = false): Enemy {
    const e = createShip(type, x, y, this.wave, elite)
    if (type === "sniper") e.baseX = x < this.w / 2 ? 60 : this.w - 60
    if (type === "minelayer") {
      e.dir = x < this.w / 2 ? 1 : -1
      e.x = e.dir > 0 ? -40 : this.w + 40
      e.y = rnd(150, 210)
    }
    this.enemies.push(e)
    return e
  }

  dropMine(x: number, y: number) {
    this.mines.push({ x, y, vy: 38, r: 13, arm: 0.9, fuse: 7, hp: 1 })
  }

  explode(x: number, y: number, radius: number, playerDmg: number, enemyDmg: number, color: string) {
    this.addRing(x, y, radius, color, 0.35)
    this.burst(x, y, 16 + Math.floor(radius / 5), color, 260)
    this.shake(Math.min(10, radius / 10))
    const p = this.player
    if (playerDmg > 0 && dist2(x, y, p.x, p.y) <= (radius + this.stats.radius) ** 2) this.hurt(playerDmg, 0.6)
    if (enemyDmg > 0) {
      for (const e of this.enemies.slice()) {
        if (e.hp > 0 && dist2(x, y, e.x, e.y) <= (radius + e.r) ** 2) this.damageEnemy(e, enemyDmg, e.x, e.y)
      }
    }
  }

  banner(text: string, t = 2) {
    this.bannerState = { text, t }
  }
  shake(n: number) {
    this.shakeAmt = Math.max(this.shakeAmt, n)
  }
  clearEBullets() {
    for (const b of this.ebullets) this.addParticleBurst(b.x, b.y, 2, b.color)
    this.ebullets.length = 0
  }

  addText(x: number, y: number, text: string, color: string, size = 12) {
    if (this.texts.length >= CAPS.texts) this.texts.shift()
    this.texts.push({ x, y, vy: -42, text, color, life: 0.9, max: 0.9, size })
  }

  addRing(x: number, y: number, max: number, color: string, life = 0.4) {
    if (this.rings.length >= CAPS.rings) this.rings.shift()
    this.rings.push({ x, y, r: 0, max, life, maxLife: life, color })
  }

  burst(x: number, y: number, n: number, color: string, speed: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      const s = rnd(speed * 0.2, speed)
      this.addParticle(x, y, Math.cos(a) * s, Math.sin(a) * s, rnd(0.3, 0.8), rnd(1.5, 3.5), color)
    }
  }

  private addParticleBurst(x: number, y: number, n: number, color: string) {
    this.burst(x, y, n, color, 120)
  }

  private addParticle(x: number, y: number, vx: number, vy: number, life: number, size: number, color: string) {
    if (this.particles.length >= CAPS.particles) return
    this.particles.push({ x, y, vx, vy, life, max: life, size, color })
  }

  // ---------- state ----------
  private summary(newHigh = false): GameSummary {
    return {
      score: this.score,
      high: this.high,
      wave: this.wave,
      newHigh,
      kills: this.kills,
      bestCombo: this.bestCombo,
      collected: this.collected,
      tier: this.player.tier,
      loadout: levelSummary(this.player).map((l) => ({ label: l.label, level: l.level, max: l.max })),
    }
  }

  private setStatus(s: GameStatus, newHigh = false) {
    this.status = s
    this.events.onStatus(s, this.summary(newHigh))
  }

  private resetWorld() {
    this.player = newPlayer(this.w, this.h)
    this.stats = deriveStats(this.player)
    this.pbullets.length = 0
    this.ebullets.length = 0
    this.enemies.length = 0
    this.mines.length = 0
    this.beams.length = 0
    this.pickups.length = 0
    this.particles.length = 0
    this.texts.length = 0
    this.rings.length = 0
    this.score = 0
    this.wave = 0
    this.combo = 0
    this.comboTimer = 0
    this.bestCombo = 0
    this.kills = 0
    this.collected = 0
    this.killsSinceDrop = 0
    this.queue = []
    this.waveDelay = 0
    this.bossRef = null
    this.hasTarget = false
    this.pointerHeld = false
    this.keys.clear()
    this.target = { x: this.w / 2, y: this.h * 0.8 }
  }

  private nextWave() {
    this.wave++
    this.queue = buildWave(this.wave)
    this.spawnTimer = 1.2
    if (isBossWave(this.wave)) this.banner(`WARNING: ${BOSS[bossFor(this.wave)].name}`, 2.4)
    else {
      const fresh = (Object.keys(ENEMY) as EnemyKey[]).find((k) => ENEMY[k].unlock === this.wave)
      this.banner(fresh ? `Wave ${this.wave}: new ${ENEMY[fresh].label}!` : `Wave ${this.wave}`, 2.2)
    }
  }

  // ---------- loop ----------
  private loop = (now: number) => {
    const dt = Math.min((now - this.last) / 1000, 0.033)
    this.last = now
    this.time += dt
    if (this.status === "playing") this.update(dt)
    else this.idle(dt)
    this.render()
    this.raf = requestAnimationFrame(this.loop)
  }

  private idle(dt: number) {
    this.scrollBg(dt, 0.4)
    this.updateFx(dt)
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

  private updateFx(dt: number) {
    for (const p of this.particles) {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.life -= dt
    }
    compact(this.particles, (p) => p.life > 0)
    for (const t of this.texts) {
      t.y += t.vy * dt
      t.life -= dt
    }
    compact(this.texts, (t) => t.life > 0)
    for (const r of this.rings) r.life -= dt
    compact(this.rings, (r) => r.life > 0)
  }

  private update(dt: number) {
    const p = this.player
    this.scrollBg(dt, 1)
    this.stats = deriveStats(p)
    const s = this.stats
    p.maxHp = s.maxHp

    // ----- movement -----
    const kx = (this.keys.has("ArrowRight") || this.keys.has("KeyD") ? 1 : 0) - (this.keys.has("ArrowLeft") || this.keys.has("KeyA") ? 1 : 0)
    const ky = (this.keys.has("ArrowDown") || this.keys.has("KeyS") ? 1 : 0) - (this.keys.has("ArrowUp") || this.keys.has("KeyW") ? 1 : 0)
    if (kx || ky) {
      const m = Math.hypot(kx, ky)
      p.x += (kx / m) * PLAYER.baseSpeed * s.speed * dt
      p.y += (ky / m) * PLAYER.baseSpeed * s.speed * dt
      this.target.x = p.x
      this.target.y = p.y
    } else if (this.hasTarget) {
      const k = 1 - Math.pow(0.0005, dt * s.speed)
      p.x += (this.target.x - p.x) * k
      p.y += (this.target.y - p.y) * k
    }
    p.x = Math.min(Math.max(p.x, 18), this.w - 18)
    p.y = Math.min(Math.max(p.y, this.h * 0.25), this.h - 28)

    // ----- timers -----
    p.invuln = Math.max(0, p.invuln - dt)
    p.sinceHit += dt
    if (p.sinceHit > PLAYER.shieldRegenDelay && p.shield < s.maxShield) p.shield = Math.min(s.maxShield, p.shield + PLAYER.shieldRegenRate * dt)
    for (const k of Object.keys(p.timers) as Array<keyof Player["timers"]>) p.timers[k] = Math.max(0, p.timers[k] - dt)
    p.droneAngle += dt * 2.4
    this.comboTimer -= dt
    if (this.comboTimer <= 0) this.combo = 0
    this.bannerState.t = Math.max(0, this.bannerState.t - dt)
    this.shakeAmt = Math.max(0, this.shakeAmt - dt * 30)
    this.hurtFlash = Math.max(0, this.hurtFlash - dt * 2.5)

    // ----- shooting -----
    const hold = this.pointerHeld || this.keys.has("Space")
    p.laserOn = p.timers.laser > 0
    if (!p.laserOn) {
      p.cooldown -= dt
      if (p.cooldown <= 0) {
        p.cooldown = s.interval * (hold ? PLAYER.holdFireFactor : 1)
        fireMain(this, p, s, this.pbullets)
      }
    }
    if (p.timers.missile > 0) {
      p.missileCd -= dt
      if (p.missileCd <= 0) {
        p.missileCd = 0.9
        fireMissiles(p, s, this.pbullets)
      }
    }
    const droneCount = p.timers.drone > 0 ? (p.tier >= 4 ? 3 : 2) : 0
    if (droneCount) {
      p.droneCd -= dt
      if (p.droneCd <= 0) {
        p.droneCd = 0.45
        for (const d of dronePositions(p, droneCount, s.scale)) fireDrone(d.x, d.y, s, this.pbullets)
      }
    }

    // ----- spawning -----
    this.runDirector(dt)

    // ----- player bullets -----
    for (const b of this.pbullets) {
      if (b.kind === "missile") this.steerMissile(b, dt)
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.life -= dt
    }
    compact(this.pbullets, (b) => b.life > 0 && b.y > -30 && b.y < this.h + 30 && b.x > -30 && b.x < this.w + 30)

    // ----- enemies -----
    this.beams.length = 0
    for (const e of this.enemies) updateEnemy(this, e, dt)
    compact(this.enemies, (e) => e.hp > 0 && e.state !== 99 && e.y < this.h + 140 && e.x > -240 && e.x < this.w + 240)
    this.bossRef = this.enemies.find((e) => e.type === "boss") ?? null

    // ----- enemy projectiles / mines / pickups -----
    for (const b of this.ebullets) {
      if (b.kind === "missile") {
        const a = Math.atan2(b.vy, b.vx)
        const want = Math.atan2(p.y - b.y, p.x - b.x)
        let d = want - a
        while (d > Math.PI) d -= Math.PI * 2
        while (d < -Math.PI) d += Math.PI * 2
        const na = a + Math.max(-2.1 * dt, Math.min(2.1 * dt, d))
        b.vx = Math.cos(na) * 190
        b.vy = Math.sin(na) * 190
        if (Math.random() < 0.5) this.addParticle(b.x, b.y, rnd(-10, 10), rnd(-10, 10), 0.3, 2, "#fdba74")
      }
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.life -= dt
    }
    for (const b of this.ebullets) if (b.kind === "missile" && b.life <= 0 && b.hp > 0) this.explode(b.x, b.y, 40, 0, 0, "#fb923c")
    compact(this.ebullets, (b) => b.life > 0 && b.hp > 0 && b.y < this.h + 30 && b.y > -60 && b.x > -60 && b.x < this.w + 60)

    for (const m of this.mines) {
      m.y += m.vy * dt
      m.arm -= dt
      m.fuse -= dt
    }
    for (const m of this.mines.slice()) {
      if (m.fuse <= 0 || m.hp <= 0) {
        this.explode(m.x, m.y, 70, DMG.mine, 4, "#f97316")
        m.hp = 0
      }
    }
    compact(this.mines, (m) => m.hp > 0 && m.y < this.h + 40)

    const magnetR = p.timers.magnet > 0 ? 280 : 70
    for (const pk of this.pickups) {
      pk.t += dt
      pk.life -= dt
      const d = Math.sqrt(dist2(pk.x, pk.y, p.x, p.y))
      if (d < magnetR) {
        const sp = (p.timers.magnet > 0 ? 520 : 300) * dt
        pk.x += ((p.x - pk.x) / (d || 1)) * sp
        pk.y += ((p.y - pk.y) / (d || 1)) * sp
      } else pk.y += pk.vy * dt
    }
    compact(this.pickups, (pk) => pk.life > 0 && pk.y < this.h + 40)

    this.collide(dt)
    this.updateFx(dt)

    // engine trail
    if (Math.random() < 0.7) this.addParticle(p.x + rnd(-3, 3), p.y + 14 * s.scale, rnd(-20, 20), rnd(120, 220), rnd(0.15, 0.3), rnd(1.5, 3), Math.random() < 0.5 ? "#f59e0b" : "#ef4444")

    // ----- wave progress -----
    if (this.queue.length === 0 && this.enemies.length === 0 && this.waveDelay <= 0 && this.wave > 0) {
      this.waveDelay = DIRECTOR.waveBreather
      this.addScore(100 * this.wave)
      this.banner(isBossWave(this.wave) ? "BOSS DEFEATED!" : "Wave cleared", 1.6)
    }
    if (this.waveDelay > 0) {
      this.waveDelay -= dt
      if (this.waveDelay <= 0) this.nextWave()
    }
  }

  private steerMissile(b: PBullet, dt: number) {
    let best: Enemy | null = null
    let bd = Infinity
    for (const e of this.enemies) {
      if (e.hp <= 0 || e.y < 0) continue
      const d = dist2(b.x, b.y, e.x, e.y)
      if (d < bd) {
        bd = d
        best = e
      }
    }
    const a = Math.atan2(b.vy, b.vx)
    if (best) {
      const want = Math.atan2(best.y - b.y, best.x - b.x)
      let d = want - a
      while (d > Math.PI) d -= Math.PI * 2
      while (d < -Math.PI) d += Math.PI * 2
      const na = a + Math.max(-5 * dt, Math.min(5 * dt, d))
      const sp = Math.min(420, Math.hypot(b.vx, b.vy) + 500 * dt)
      b.vx = Math.cos(na) * sp
      b.vy = Math.sin(na) * sp
    }
    if (Math.random() < 0.6) this.addParticle(b.x, b.y, rnd(-15, 15), rnd(20, 60), 0.3, 2, "#fdba74")
  }

  // ---------- director ----------
  private shooterCount() {
    let n = 0
    for (const e of this.enemies) if (e.type !== "asteroid" && e.type !== "drone" && e.type !== "boss") n++
    return n
  }

  private runDirector(dt: number) {
    if (!this.queue.length) return
    this.spawnTimer -= dt
    if (this.spawnTimer > 0) return
    const item = this.queue[0]
    if (item.kind === "ship" && this.shooterCount() >= maxShooters(this.wave)) {
      this.spawnTimer = 0.4
      return
    }
    this.queue.shift()
    this.spawnTimer = spawnInterval(this.wave)
    if (item.kind === "asteroid") {
      this.spawnAsteroid()
    } else if (item.kind === "boss") {
      const b = createBoss(item.boss, this.w, this.wave)
      this.enemies.push(b)
      this.spawnTimer = 3
    } else {
      for (let i = 0; i < item.count; i++) {
        const elite = Math.random() < eliteChance(this.wave)
        const x = item.type === "carrier" ? rnd(this.w * 0.25, this.w * 0.75) : rnd(70, this.w - 70)
        const e = this.spawnEnemy(item.type, x + i * 46, -30, elite)
        if (item.type === "kamikaze" || item.type === "scout" || item.type === "gunner") e.t3 += i * 20
      }
    }
  }

  private spawnAsteroid() {
    const variant = pickVariant(this.wave)
    const size = variant === "golden" ? 2 : pickSize()
    const e = createAsteroid(rnd(30, this.w - 30), -50, size, variant, rnd(-40, 40), 70 + this.wave * 7 + rnd(0, 60), this.wave)
    this.enemies.push(e)
  }

  // ---------- combat ----------
  private get comboMul() {
    return 1 + Math.min(4, Math.floor(this.combo / 5))
  }

  private addScore(n: number) {
    this.score += Math.round(n * (this.player.timers.score > 0 ? 2 : 1))
  }

  hurt(dmg: number, inv = 0.4) {
    const p = this.player
    if (this.god || p.invuln > 0 || this.status !== "playing") return
    p.sinceHit = 0
    let rest = dmg
    if (p.shield > 0) {
      const a = Math.min(p.shield, rest)
      p.shield -= a
      rest -= a
    }
    p.hp -= rest
    p.invuln = inv
    this.hurtFlash = rest > 0 ? 0.55 : 0.25
    this.shake(rest > 0 ? 6 : 3)
    this.addText(p.x, p.y - 26, `-${Math.round(dmg)}`, rest > 0 ? "#f87171" : "#67e8f9", 14)
    this.burst(p.x, p.y, rest > 0 ? 14 : 8, rest > 0 ? "#f97316" : "#67e8f9", 220)
    if (p.hp <= 0) this.gameOver()
  }

  private hurtDot(dps: number, dt: number) {
    const p = this.player
    if (this.god || p.invuln > 0.35 || this.status !== "playing") return
    p.sinceHit = 0
    let rest = dps * dt
    if (p.shield > 0) {
      const a = Math.min(p.shield, rest)
      p.shield -= a
      rest -= a
    }
    p.hp -= rest
    this.hurtFlash = Math.max(this.hurtFlash, 0.3)
    this.shake(3)
    if (p.hp <= 0) this.gameOver()
  }

  private gameOver() {
    const newHigh = this.score > this.high
    if (newHigh) {
      this.high = this.score
      try {
        localStorage.setItem(HIGH_KEY, String(this.high))
      } catch {
        /* private mode: high score just will not persist */
      }
    }
    this.burst(this.player.x, this.player.y, 60, "#f97316", 380)
    this.setStatus("over", newHigh)
  }

  damageEnemy(e: Enemy, dmg: number, x: number, y: number, dot = false) {
    if (e.hp <= 0) return
    let d = dmg
    if (e.armor > 0) d = Math.max(d * 0.35, d - e.armor)
    e.flash = 1
    if (e.shield > 0) {
      const a = Math.min(e.shield, d)
      e.shield -= a
      d -= a
      if (d <= 0) {
        if (!dot) this.addText(x, y - 6, String(Math.max(1, Math.round(a * 10))), "#67e8f9", 11)
        return
      }
    }
    e.hp -= d
    if (!dot) this.addText(x + rnd(-6, 6), y - 6, String(Math.max(1, Math.round(d * 10))), e.armor > 0 ? "#cbd5e1" : "#fff", 11)
    if (e.hp <= 0) this.killEnemy(e)
  }

  private killEnemy(e: Enemy, byCollision = false) {
    e.hp = Math.min(e.hp, 0)
    if (!byCollision) {
      this.combo++
      this.comboTimer = 2.2
      this.bestCombo = Math.max(this.bestCombo, this.combo)
      this.kills++
      this.addScore(e.score * this.comboMul)
    }
    const big = e.type === "boss" ? 90 : e.type === "carrier" ? 50 : e.type === "asteroid" ? 12 + e.size * 6 : 26
    this.burst(e.x, e.y, big, e.type === "asteroid" ? "#c4b5fd" : e.type === "boss" ? "#f0abfc" : "#67e8f9", e.type === "boss" ? 420 : 220)
    if (e.type === "boss") {
      this.shake(20)
      this.clearEBullets()
      this.mines.length = 0
      for (let i = 0; i < 3; i++) this.addRing(e.x, e.y, 200 + i * 90, "#f0abfc", 0.6 + i * 0.2)
    }

    if (e.type === "asteroid") {
      if (e.variant === "explosive") this.explode(e.x, e.y, 90, 18, 3 + this.wave * 0.2, "#ef4444")
      if (e.variant === "ice") {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + rnd(0, 1)
          this.ebullet({ x: e.x, y: e.y, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210, dmg: DMG.shard, kind: "shard", life: 1.1 })
        }
      }
      if (e.size > 1 && e.variant !== "ice" && e.variant !== "golden") {
        const s = (e.size - 1) as 1 | 2
        const child = e.variant === "explosive" ? "rock" : e.variant === "metal" ? "rock" : e.variant
        this.enemies.push(
          createAsteroid(e.x - 8, e.y, s, child, e.vx - 60, e.vy + 10, this.wave),
          createAsteroid(e.x + 8, e.y, s, child, e.vx + 60, e.vy + 10, this.wave),
        )
      }
    }
    if (e.type === "kamikaze") this.explode(e.x, e.y, 55, byCollision ? 0 : 10, 0, "#ef4444")
    if (byCollision) return

    // ----- drops -----
    if (e.type === "drone") return
    this.killsSinceDrop++
    const comboBoost = 1 + (this.comboMul - 1) * 0.1
    const guaranteed = e.drop >= 1 || this.killsSinceDrop >= PITY_KILLS
    if (e.type === "boss") {
      for (let i = 0; i < 3; i++) this.spawnPickup(e.x + (i - 1) * 40, e.y, rollBuff(this.player, 4, Math.random), 0)
      this.spawnPickup(e.x, e.y - 30, this.player.tier < PLAYER.maxTier ? "ship" : "heal", 0)
      this.killsSinceDrop = 0
    } else if (guaranteed || Math.random() < e.drop * comboBoost) {
      const boost = e.elite || e.variant === "metal" || e.variant === "golden" || e.type === "carrier" ? 2.5 : e.type === "asteroid" ? 1 : 1.4
      this.spawnPickup(e.x, e.y, rollBuff(this.player, boost, Math.random), 0)
      this.killsSinceDrop = 0
    }
  }

  private spawnPickup(x: number, y: number, kind: BuffKind, vyJitter: number) {
    this.pickups.push({ x, y, vy: 85 + vyJitter, r: 14, kind, t: 0, life: 10 })
  }

  private collect(pk: Pickup) {
    const p = this.player
    const res = applyBuff(p, pk.kind)
    this.collected++
    this.addText(p.x, p.y - 34, res.text, res.color, 14)
    this.addRing(p.x, p.y, 70, res.color, 0.4)
    this.burst(p.x, p.y, 14, res.color, 170)
    if (res.instant === "bomb") {
      this.clearEBullets()
      this.addRing(p.x, p.y, Math.max(this.w, this.h), "#ef4444", 0.7)
      this.shake(14)
      for (const e of this.enemies.slice()) this.damageEnemy(e, e.type === "boss" ? 20 : 30, e.x, e.y)
      for (const m of this.mines) m.fuse = 0
    } else if (res.instant === "nova") {
      this.clearEBullets()
      this.addRing(p.x, p.y, Math.max(this.w, this.h), "#dd0031", 0.8)
      this.shake(10)
      for (const e of this.enemies.slice()) this.damageEnemy(e, 10, e.x, e.y)
      this.addScore(500)
    }
  }

  // ---------- collisions ----------
  private collide(dt: number) {
    const p = this.player
    const pr = this.stats.radius

    // player bullets vs enemies / enemy missiles / mines
    for (const b of this.pbullets) {
      if (b.life <= 0) continue
      let consumed = false
      for (const e of this.enemies) {
        if (e.hp <= 0 || b.hit.includes(e.id)) continue
        const rr = e.r + b.r
        if (dist2(b.x, b.y, e.x, e.y) <= rr * rr) {
          if (b.kind === "missile") {
            this.explode(b.x, b.y, 54, 0, b.dmg * 1.5, "#fb923c")
            b.life = 0
            consumed = true
            break
          }
          this.burst(b.x, b.y, 2, "#e9d5ff", 90)
          this.damageEnemy(e, b.dmg, b.x, b.y)
          b.hit.push(e.id)
          if (b.pierce-- <= 0) {
            b.life = 0
            consumed = true
            break
          }
        }
      }
      if (consumed || b.life <= 0) continue
      for (const eb of this.ebullets) {
        if (eb.kind !== "missile") continue
        if (dist2(b.x, b.y, eb.x, eb.y) <= (eb.r + b.r + 3) ** 2) {
          eb.hp -= b.kind === "missile" ? 3 : 1
          if (eb.hp <= 0) this.explode(eb.x, eb.y, 38, 0, 0, "#fb923c")
          b.life = 0
          break
        }
      }
      if (b.life <= 0) continue
      for (const m of this.mines) {
        if (dist2(b.x, b.y, m.x, m.y) <= (m.r + b.r) ** 2) {
          m.hp = 0
          this.explode(m.x, m.y, 70, DMG.mine, 5, "#f97316")
          b.life = 0
          break
        }
      }
    }
    compact(this.pbullets, (b) => b.life > 0)

    // laser beam
    if (p.laserOn) {
      const dps = 30 * this.stats.dmg
      for (const e of this.enemies.slice()) {
        if (e.hp > 0 && e.y < p.y && Math.abs(e.x - p.x) < e.r + 12) this.damageEnemy(e, dps * dt, e.x, e.y, true)
      }
      for (const eb of this.ebullets) if (eb.y < p.y && Math.abs(eb.x - p.x) < 14 && eb.kind !== "missile") eb.life = 0
      for (const m of this.mines) if (m.y < p.y && Math.abs(m.x - p.x) < 20) m.fuse = 0
    }

    // enemies vs player
    for (const e of this.enemies.slice()) {
      if (e.hp <= 0) continue
      const rr = e.r * 0.8 + pr * 0.8
      if (dist2(p.x, p.y, e.x, e.y) > rr * rr) continue
      if (e.type === "asteroid") {
        this.hurt(DMG.asteroid[e.size], 0.7)
        e.hp = 0
        this.killEnemy(e, true)
      } else if (e.type === "kamikaze") {
        this.hurt(DMG.kamikaze, 1)
        e.hp = 0
        this.killEnemy(e, true)
      } else if (e.type === "drone") {
        this.hurt(12, 0.8)
        e.hp = 0
        this.killEnemy(e, true)
      } else if (e.type === "boss") this.hurt(DMG.bossBody, 1.1)
      else this.hurt(15, 1)
    }

    // enemy bullets vs player
    for (const b of this.ebullets) {
      if (b.life <= 0) continue
      const rr = b.r + pr * 0.7
      if (dist2(p.x, p.y, b.x, b.y) <= rr * rr) {
        if (b.kind === "missile") this.explode(b.x, b.y, 44, b.dmg, 0, "#fb923c")
        else this.hurt(b.dmg, 0.35)
        b.life = 0
        b.hp = 0
      }
    }

    // mines vs player
    for (const m of this.mines) {
      if (m.arm <= 0 && dist2(p.x, p.y, m.x, m.y) <= (50 + pr) ** 2) m.fuse = 0
    }

    // boss beams
    for (const bm of this.beams) {
      if (!bm.active) continue
      const dx = p.x - bm.x
      const dy = p.y - bm.y
      const c = Math.cos(bm.angle)
      const sn = Math.sin(bm.angle)
      const along = dx * c + dy * sn
      const perp = Math.abs(-dx * sn + dy * c)
      if (along > 0 && perp < bm.width + pr * 0.6) this.hurtDot(DMG.beamPerSec, dt)
    }

    // pickups
    for (const pk of this.pickups) {
      if (dist2(p.x, p.y, pk.x, pk.y) <= (pk.r + pr + 8) ** 2) {
        this.collect(pk)
        pk.life = 0
      }
    }
    compact(this.pickups, (pk) => pk.life > 0)
  }

  // ---------- render ----------
  private render() {
    const { ctx, w, h } = this
    ctx.clearRect(0, 0, w, h)
    ctx.save()
    if (this.shakeAmt > 0) ctx.translate(rnd(-this.shakeAmt, this.shakeAmt) * 0.4, rnd(-this.shakeAmt, this.shakeAmt) * 0.4)

    for (const s of this.bg) {
      ctx.globalAlpha = 0.25 + s.z * 0.6
      ctx.fillStyle = "#fff"
      ctx.fillRect(s.x, s.y, s.z * 1.8, this.status === "playing" ? s.z * 5 : 1.5)
    }
    ctx.globalAlpha = 1

    for (const pk of this.pickups) drawPickup(ctx, pk, this.time)
    drawMines(ctx, this.mines, this.time)
    drawTelegraphs(ctx, this.enemies, this.time)
    for (const e of this.enemies) drawEnemy(ctx, e, this.time)
    for (const e of this.enemies) drawEnemyBars(ctx, e)
    for (const b of this.beams) drawBeam(ctx, b, w, h, this.time)
    if (this.player.laserOn && this.status !== "over") drawLaser(ctx, this.player, this.time)
    drawPBullets(ctx, this.pbullets)
    drawEBullets(ctx, this.ebullets, this.time)
    if (this.player.timers.drone > 0 && this.status !== "over") drawDrones(ctx, dronePositions(this.player, this.player.tier >= 4 ? 3 : 2, this.stats.scale))
    drawFx(ctx, this.particles, this.rings, this.texts)
    if (this.status !== "over") drawShip(ctx, this.player, this.stats, this.time)
    ctx.restore()

    const hud: HudState = {
      w,
      h,
      score: this.score,
      best: this.high,
      combo: this.combo,
      comboMul: this.comboMul,
      wave: this.wave,
      player: this.player,
      stats: this.stats,
      boss: this.bossRef,
      banner: this.bannerState,
      hurtFlash: this.hurtFlash,
      status: this.status,
    }
    drawHud(ctx, hud, this.time)
  }
}
