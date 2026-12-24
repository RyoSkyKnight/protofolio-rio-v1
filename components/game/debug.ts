// Dev-only test hooks. Imported dynamically behind `process.env.NODE_ENV !== "production"`,
// so this module is not part of the production bundle.
import { BUFFS, type BossKind, type BuffKind, type EnemyKey } from "./config"
import { createAsteroid, createBoss } from "./enemies"
import type { StarShooter } from "./engine"

const rnd = (a: number, b: number) => a + Math.random() * (b - a)

/* eslint-disable @typescript-eslint/no-explicit-any */
export function installDebug(game: StarShooter) {
  const g = game as any
  const spawnAt = (type: string, variant?: string, size?: number) => {
    const x = g.w / 2 + rnd(-120, 120)
    if (type === "asteroid") {
      g.enemies.push(createAsteroid(x, -40, (size ?? 3) as 1 | 2 | 3, (variant ?? "rock") as never, 0, 90, g.wave || 1))
    } else if (type === "boss") {
      g.enemies.push(createBoss((variant ?? "mothership") as BossKind, g.w, Math.max(5, g.wave)))
    } else {
      g.spawnEnemy(type as EnemyKey, x, -30, variant === "elite")
    }
  }
  ;(window as unknown as Record<string, unknown>).__ssDebug = {
    god: (on = true) => (g.god = on),
    spawn: spawnAt,
    giveBuff: (kind: BuffKind, n = 1) => {
      for (let i = 0; i < n; i++) g.collect({ x: g.player.x, y: g.player.y, vy: 0, r: 1, kind, t: 0, life: 1 })
    },
    setWave: (n: number) => {
      g.wave = n - 1
      g.enemies.length = 0
      g.nextWave()
    },
    clear: () => {
      g.queue.length = 0
      g.enemies.length = 0
      g.ebullets.length = 0
      g.mines.length = 0
    },
    stats: () => ({
      hp: g.player.hp,
      maxHp: g.player.maxHp,
      shield: g.player.shield,
      tier: g.player.tier,
      levels: { ...g.player.levels },
      timers: { ...g.player.timers },
      enemies: g.enemies.length,
      ebullets: g.ebullets.length,
      pbullets: g.pbullets.length,
      pickups: g.pickups.length,
      particles: g.particles.length,
      wave: g.wave,
      score: g.score,
      kills: g.kills,
      collected: g.collected,
      queue: g.queue.length,
      status: g.status,
      barrels: g.stats.barrels.length,
      bulletR: g.stats.bulletR,
      dmg: g.stats.dmg,
    }),
    damage: (n: number) => g.hurt(n, 0),
    killAll: () => {
      for (const e of g.enemies.slice()) g.damageEnemy(e, 999, e.x, e.y)
    },
    pickupKinds: Object.keys(BUFFS),
  }
}

export function removeDebug() {
  delete (window as unknown as Record<string, unknown>).__ssDebug
}
