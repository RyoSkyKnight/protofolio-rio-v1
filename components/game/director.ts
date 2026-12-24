import { ASTEROID, BOSS_ORDER, DIRECTOR, ENEMY, type AsteroidVariant, type BossKind, type EnemyKey } from "./config"

export type SpawnItem = { kind: "asteroid" } | { kind: "ship"; type: EnemyKey; count: number } | { kind: "boss"; boss: BossKind }

const SHIP_KEYS: EnemyKey[] = ["scout", "gunner", "kamikaze", "sniper", "minelayer", "bearer", "carrier"]

export const isBossWave = (wave: number) => wave % 5 === 0
export const bossFor = (wave: number): BossKind => BOSS_ORDER[(wave / 5 - 1) % BOSS_ORDER.length]
export const maxShooters = (wave: number) => Math.min(8, DIRECTOR.maxShootersBase + Math.floor(wave / 2))
export const spawnInterval = (wave: number) => Math.max(0.4, 1.1 - wave * 0.05)
export const eliteChance = (wave: number) =>
  wave < DIRECTOR.eliteFromWave ? 0 : Math.min(DIRECTOR.eliteMax, DIRECTOR.eliteBase + (wave - DIRECTOR.eliteFromWave) * DIRECTOR.eliteStep)

function shuffle<T>(a: T[]) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Builds the spawn queue for a wave from a point budget. */
export function buildWave(wave: number): SpawnItem[] {
  if (isBossWave(wave)) {
    const q: SpawnItem[] = Array.from({ length: 5 }, () => ({ kind: "asteroid" as const }))
    return [{ kind: "boss", boss: bossFor(wave) }, ...q]
  }
  const budget = DIRECTOR.baseBudget + DIRECTOR.budgetPerWave * wave
  const unlocked = SHIP_KEYS.filter((k) => ENEMY[k].unlock <= wave)
  const shipBudget = unlocked.length ? budget * (1 - DIRECTOR.asteroidShare) : 0
  const items: SpawnItem[] = []
  const asteroids = Math.round((budget - shipBudget) / 1.4)
  for (let i = 0; i < asteroids; i++) items.push({ kind: "asteroid" })

  let left = shipBudget
  let guard = 0
  while (unlocked.length && left > 2 && guard++ < 40) {
    // newer enemy types are slightly more likely so the wave feels fresh
    const pool = unlocked.flatMap((k) => Array(1 + Math.max(0, wave - ENEMY[k].unlock < 2 ? 1 : 0)).fill(k) as EnemyKey[])
    const type = pool[Math.floor(Math.random() * pool.length)]
    const cost = ENEMY[type].cost
    if (cost > left) {
      if (unlocked.every((k) => ENEMY[k].cost > left)) break
      continue
    }
    const group = cost <= 4 && left >= cost * 2 && Math.random() < 0.4 ? 2 : 1
    items.push({ kind: "ship", type, count: group })
    left -= cost * group
  }
  return shuffle(items)
}

export function pickVariant(wave: number): AsteroidVariant {
  const r = Math.random()
  if (wave >= ASTEROID.unlock.golden && r < 0.03) return "golden"
  if (wave >= ASTEROID.unlock.metal && r < 0.15) return "metal"
  if (wave >= ASTEROID.unlock.explosive && r < 0.3) return "explosive"
  if (wave >= ASTEROID.unlock.ice && r < 0.45) return "ice"
  return "rock"
}

export function pickSize(): 1 | 2 | 3 {
  const r = Math.random()
  return r < 0.3 ? 3 : r < 0.6 ? 2 : 1
}
