import { ASTEROID, BOSS, DIRECTOR, DMG, ENEMY, type AsteroidVariant, type BossKind, type EnemyKey } from "./config"
import type { Enemy, EnemyType, World } from "./entities"

const rnd = (a: number, b: number) => a + Math.random() * (b - a)
let nextId = 1

function blank(type: EnemyType, x: number, y: number): Enemy {
  return {
    id: nextId++,
    type,
    x,
    y,
    vx: 0,
    vy: 0,
    r: 10,
    hp: 1,
    maxHp: 1,
    shield: 0,
    maxShield: 0,
    armor: 0,
    age: 0,
    t1: 0,
    t2: 0,
    t3: 0,
    state: 0,
    phase: 1,
    flash: 0,
    elite: false,
    score: 0,
    drop: 0,
    size: 1,
    variant: "rock",
    rot: 0,
    spin: 0,
    shape: [],
    baseX: x,
    aimX: 0,
    aimY: 0,
    dir: 1,
  }
}

export const hpScale = (wave: number) => 1 + (wave - 1) * DIRECTOR.hpScalePerWave

export function createAsteroid(x: number, y: number, size: 1 | 2 | 3, variant: AsteroidVariant, vx: number, vy: number, wave: number): Enemy {
  const e = blank("asteroid", x, y)
  e.size = size
  e.variant = variant
  e.r = ASTEROID.radius[size]
  e.maxHp = e.hp = ASTEROID.hp[size] * ASTEROID.variantHp[variant] * (variant === "golden" ? 1 : hpScale(wave))
  e.armor = variant === "metal" ? ASTEROID.metalArmor : 0
  e.vx = vx
  e.vy = variant === "golden" ? Math.max(vy, 220) : vy
  e.rot = Math.random() * Math.PI * 2
  e.spin = rnd(-1.5, 1.5)
  e.shape = Array.from({ length: 9 }, () => rnd(0.78, 1.1))
  e.score = ASTEROID.score[size] * (variant === "golden" ? 6 : variant === "metal" ? 2 : 1)
  e.drop = Math.min(1, ASTEROID.drop[size] * ASTEROID.variantDrop[variant])
  return e
}

export function createShip(type: EnemyKey, x: number, y: number, wave: number, elite: boolean): Enemy {
  const s = ENEMY[type]
  const e = blank(type, x, y)
  e.r = s.r
  e.maxHp = e.hp = s.hp * hpScale(wave) * (elite ? 1.8 : 1)
  e.score = s.score * (elite ? 2 : 1)
  e.drop = elite ? 1 : s.drop
  e.elite = elite
  e.t2 = Math.random() * Math.PI * 2
  e.t3 = rnd(150, 230) // target y for ships that stop and hover (below the HUD)
  e.t1 = rnd(0.8, 1.6)
  if (type === "bearer") e.maxShield = e.shield = 12 * hpScale(wave)
  if (type === "kamikaze") e.t3 = rnd(150, 210)
  if (type === "carrier") e.t1 = 3
  return e
}

export function createBoss(kind: BossKind, w: number, wave: number): Enemy {
  const b = BOSS[kind]
  const cycle = Math.floor((wave / 5 - 1) / 3)
  const e = blank("boss", w / 2, -110)
  e.boss = kind
  e.name = b.name
  e.r = b.r
  e.maxHp = e.hp = b.hp * (1 + 0.35 * cycle) * (1 + (wave - 5) * 0.015)
  e.score = b.score * (1 + cycle * 0.5)
  e.drop = 1
  e.baseX = w / 2
  e.t1 = 1.5
  e.t2 = 3
  e.t3 = kind === "swarmqueen" ? 7 : 3
  e.t3 = kind === "lasercore" ? 3 : e.t3
  return e
}

export function updateEnemy(world: World, e: Enemy, dt: number) {
  e.age += dt
  e.flash = Math.max(0, e.flash - dt * 6)
  const p = world.player
  const f = e.elite ? 0.75 : 1 // elites shoot faster

  switch (e.type) {
    case "asteroid":
      e.x += e.vx * dt
      e.y += e.vy * dt
      e.rot += e.spin * dt
      return

    case "scout": {
      if (e.state === 0) {
        e.y += 95 * dt
        if (e.y >= e.t3) e.state = 1
      } else {
        e.y += 22 * dt
        e.x = e.baseX + Math.sin(e.age * 1.6 + e.t2) * 90
        e.t1 -= dt
        if (e.t1 <= 0 && e.y > 0) {
          e.t1 = rnd(1.6, 2.4) * f
          world.aimed(e.x, e.y + 14, 250 + world.wave * 5, DMG.bullet)
        }
      }
      return
    }

    case "gunner": {
      if (e.state === 0) {
        e.y += 115 * dt
        if (e.y >= e.t3) {
          e.state = 1
          e.vx = Math.random() < 0.5 ? 110 : -110
          e.t1 = 1
          e.t2 = 0 // burst shots left
          e.baseX = 0 // reuse as burst timer
        }
      } else if (e.state === 1) {
        e.x += e.vx * dt
        if (e.x < 50 || e.x > world.w - 50) e.vx *= -1
        if (e.t2 > 0) {
          e.baseX -= dt
          if (e.baseX <= 0) {
            world.aimed(e.x, e.y + 16, 310, DMG.burst, 0, "burst")
            e.t2--
            e.baseX = 0.14
            if (e.t2 === 0) e.t1 = rnd(1.8, 2.6) * f
          }
        } else {
          e.t1 -= dt
          if (e.t1 <= 0) {
            e.t2 = 3
            e.baseX = 0
          }
        }
        if (e.age > 28) {
          e.state = 3
          e.vy = -170
        }
      } else if (e.state === 3) {
        e.y += e.vy * dt
        if (e.y < -80) e.state = 99
      }
      return
    }

    case "kamikaze": {
      if (e.state === 0) {
        e.y += 140 * dt
        if (e.y >= e.t3) {
          e.state = 1
          e.t1 = 0.8
        }
      } else if (e.state === 1) {
        e.t1 -= dt
        if (e.t1 > 0.2) {
          e.aimX = p.x
          e.aimY = p.y
        }
        e.x += Math.sin(e.age * 40) * 30 * dt
        if (e.t1 <= 0) {
          const a = Math.atan2(e.aimY - e.y, e.aimX - e.x)
          const sp = e.elite ? 640 : 520
          e.vx = Math.cos(a) * sp
          e.vy = Math.sin(a) * sp
          e.state = 2
        }
      } else {
        e.x += e.vx * dt
        e.y += e.vy * dt
      }
      return
    }

    case "sniper": {
      if (e.state === 0) {
        const tx = e.baseX
        const ty = e.t3 + 40
        const dx = tx - e.x
        const dy = ty - e.y
        const d = Math.hypot(dx, dy)
        if (d < 8) {
          e.state = 1
          e.t1 = 0.95
        } else {
          e.x += (dx / d) * 220 * dt
          e.y += (dy / d) * 220 * dt
        }
      } else if (e.state === 1) {
        e.t1 -= dt
        if (e.t1 > 0.25) {
          e.aimX = p.x
          e.aimY = p.y
        }
        if (e.t1 <= 0) {
          const a = Math.atan2(e.aimY - e.y, e.aimX - e.x)
          world.ebullet({ x: e.x, y: e.y + 10, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, r: 5, dmg: DMG.heavy, kind: "heavy", color: "#bef264" })
          e.state = 2
          e.t1 = rnd(2.0, 2.8) * f
        }
      } else if (e.state === 2) {
        e.t1 -= dt
        if (e.t1 <= 0) {
          e.state = 1
          e.t1 = 0.95
        }
      }
      if (e.age > 26 && e.state !== 3) {
        e.state = 3
        e.vy = -200
      }
      if (e.state === 3) {
        e.y += e.vy * dt
        if (e.y < -80) e.state = 99
      }
      return
    }

    case "minelayer": {
      e.x += e.dir * 95 * dt
      e.t1 -= dt
      if (e.t1 <= 0) {
        e.t1 = 1.3 * f
        world.dropMine(e.x, e.y + 22)
      }
      return
    }

    case "carrier": {
      if (e.state === 0) {
        e.y += 45 * dt
        if (e.y >= 190) e.state = 1
      } else {
        e.x = e.baseX + Math.sin(e.age * 0.5) * 140
        e.t1 -= dt
        if (e.t1 <= 0) {
          e.t1 = 4 * f
          const drones = world.enemies.reduce((n, o) => n + (o.type === "drone" ? 1 : 0), 0)
          if (drones < 8) {
            world.spawnEnemy("drone", e.x - 20, e.y + 22)
            world.spawnEnemy("drone", e.x + 20, e.y + 22)
          }
        }
      }
      return
    }

    case "bearer": {
      if (e.state === 0) {
        e.y += 70 * dt
        if (e.y >= 220) e.state = 1
      } else {
        e.x = e.baseX + Math.sin(e.age * 0.9 + e.t2) * 110
        e.t1 -= dt
        if (e.t1 <= 0) {
          e.t1 = 2.2 * f
          for (const off of [-0.3, 0, 0.3]) world.aimed(e.x, e.y + 20, 260, DMG.burst, off, "burst")
        }
      }
      return
    }

    case "drone": {
      e.y += 130 * dt
      e.x += Math.sin(e.age * 3 + e.t2) * 110 * dt
      e.t1 -= dt
      if (e.t1 <= 0 && e.t1 > -1) {
        e.t1 = -5 // single shot
        world.aimed(e.x, e.y, 230, DMG.burst, 0, "burst")
      }
      return
    }

    case "boss":
      updateBoss(world, e, dt)
  }
}

function updateBoss(world: World, e: Enemy, dt: number) {
  const p = world.player
  const targetY = e.boss === "lasercore" ? 190 : 200
  if (e.state === 0) {
    e.y += 80 * dt
    if (e.y >= targetY) {
      e.y = targetY
      e.state = 1
    }
    return
  }

  const ratio = e.hp / e.maxHp
  const phase = ratio <= 0.33 ? 3 : ratio <= 0.66 ? 2 : 1
  if (phase !== e.phase) {
    e.phase = phase
    world.banner(`${e.name}: PHASE ${phase}`, 1.8)
    world.clearEBullets()
    world.addRing(e.x, e.y, 260, "#f0abfc", 0.7)
    world.shake(16)
    e.t1 = 1.2
    e.t2 = 2
  }

  const w = world.w
  switch (e.boss) {
    case "mothership": {
      e.x = w / 2 + Math.sin(e.age * (0.55 + 0.12 * e.phase)) * w * 0.3
      e.t1 -= dt
      e.t2 -= dt
      e.t3 -= dt
      if (e.t1 <= 0) {
        e.t1 = e.phase === 1 ? 1.5 : 1.25
        const offs = e.phase === 1 ? [-0.25, 0, 0.25] : [-0.5, -0.25, 0, 0.25, 0.5]
        for (const o of offs) world.aimed(e.x, e.y + 40, 250, DMG.bullet, o)
      }
      if (e.t2 <= 0) {
        if (e.phase === 2) {
          e.t2 = 5.5
          const scouts = world.enemies.reduce((n, o) => n + (o.type === "scout" ? 1 : 0), 0)
          if (scouts < 4) {
            world.spawnEnemy("scout", e.x - 50, e.y + 30)
            world.spawnEnemy("scout", e.x + 50, e.y + 30)
          }
        } else {
          e.t2 = 3.4
          world.aimed(e.x, e.y + 40, 420, DMG.heavy, 0, "heavy")
        }
      }
      if (e.phase === 3 && e.t3 <= 0) {
        e.t3 = 2.6
        world.ring(e.x, e.y + 20, 14, 190, DMG.bullet, Math.random() * 6)
      }
      return
    }

    case "lasercore": {
      e.x = w / 2 + Math.sin(e.age * 0.4) * w * 0.22
      // beam cycle: warn 1.0s, fire 1.8s, rest 1.0s
      const cycle = 3.8
      const c = e.age % cycle
      const warn = c < 1.0
      const fire = c >= 1.0 && c < 2.8
      if (warn || fire) {
        const sweep = Math.sin(e.age * 0.9) * 0.5
        const down = Math.PI / 2
        const angles =
          e.phase === 1
            ? [down + 0.45 + sweep, down - 0.45 + sweep]
            : e.phase === 2
              ? [down + 0.55 + sweep, down + sweep, down - 0.55 + sweep]
              : [0, 1, 2, 3].map((k) => e.age * 0.7 + (k * Math.PI) / 2)
        for (const a of angles) world.beams.push({ x: e.x, y: e.y, angle: a, width: 16, active: fire })
      }
      e.t3 -= dt
      if (e.t3 <= 0) {
        e.t3 = 3.2
        world.dropMine(e.x + rnd(-60, 60), e.y + 40)
      }
      if (e.phase >= 2) {
        e.t1 -= dt
        if (e.t1 <= 0) {
          e.t1 = e.phase === 2 ? 3.6 : 2.4
          for (const side of [-1, 1]) {
            world.ebullet({ x: e.x + side * 30, y: e.y + 30, vx: side * 90, vy: 150, r: 7, dmg: DMG.missile, kind: "missile", hp: 2, life: 6, color: "#fb923c" })
          }
        }
      }
      return
    }

    case "swarmqueen": {
      const baseY = targetY
      if (e.state === 1) {
        e.x = w / 2 + Math.sin(e.age * 0.7) * w * 0.35
        e.y = baseY + Math.sin(e.age * 1.3) * 14
        e.t1 -= dt
        e.t2 -= dt
        if (e.t1 <= 0) {
          e.t1 = 5.5
          const kami = world.enemies.reduce((n, o) => n + (o.type === "kamikaze" ? 1 : 0), 0)
          if (kami < 6) {
            world.spawnEnemy("kamikaze", e.x - 40, e.y + 30)
            world.spawnEnemy("kamikaze", e.x + 40, e.y + 30)
          }
          if (e.phase >= 2) {
            world.spawnEnemy("drone", e.x - 70, e.y + 20)
            world.spawnEnemy("drone", e.x + 70, e.y + 20)
          }
        }
        if (e.t2 <= 0) {
          e.t2 = e.phase === 3 ? 2.6 : 3.4
          world.ring(e.x, e.y + 20, e.phase === 3 ? 18 : 12, e.phase === 3 ? 200 : 170, DMG.burst, Math.random() * 6)
        }
        if (e.phase === 3) {
          e.t3 -= dt
          if (e.t3 <= 0) {
            e.state = 2
            e.t3 = 0.9
          }
        }
      } else if (e.state === 2) {
        // telegraph the charge
        e.t3 -= dt
        e.aimX = p.x
        if (e.t3 <= 0) {
          e.state = 3
          const a = Math.atan2(world.h * 0.62 - e.y, e.aimX - e.x)
          e.vx = Math.cos(a) * 640
          e.vy = Math.sin(a) * 640
        }
      } else if (e.state === 3) {
        e.x += e.vx * dt
        e.y += e.vy * dt
        if (e.y >= world.h * 0.6 || e.x < 40 || e.x > w - 40) e.state = 4
      } else if (e.state === 4) {
        const dx = w / 2 - e.x
        const dy = baseY - e.y
        const d = Math.hypot(dx, dy)
        if (d < 10) {
          e.state = 1
          e.t3 = 7
        } else {
          e.x += (dx / d) * 280 * dt
          e.y += (dy / d) * 280 * dt
        }
      }
      return
    }
  }
}
