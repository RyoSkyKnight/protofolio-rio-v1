import { BUFFS, DIRECTOR, PERM_BUFFS, PLAYER, type BuffKind } from "./config"
import type { Player } from "./entities"

export interface Barrel {
  dx: number
  angle: number
}

export interface PlayerStats {
  dmg: number
  bulletR: number
  pierce: number
  interval: number
  speed: number
  scale: number
  radius: number
  maxHp: number
  maxShield: number
  barrels: Barrel[]
  bulletColor: string
}

const DMG_COLORS = ["#f5d0fe", "#e9d5ff", "#a5f3fc", "#7dd3fc", "#fde68a", "#fdba74"]

export function newPlayer(w: number, h: number): Player {
  return {
    x: w / 2,
    y: h * 0.8,
    hp: PLAYER.baseHp,
    maxHp: PLAYER.baseHp,
    shield: PLAYER.baseShield,
    sinceHit: 99,
    invuln: 1.5,
    tier: 1,
    levels: { dmg: 0, size: 0, rate: 0, speed: 0 },
    timers: { spread: 0, rapid: 0, missile: 0, laser: 0, drone: 0, magnet: 0, score: 0 },
    cooldown: 0,
    missileCd: 0,
    droneCd: 0,
    droneAngle: 0,
    laserOn: false,
  }
}

export function deriveStats(p: Player): PlayerStats {
  const { levels, tier, timers } = p
  const barrels: Barrel[] = []
  if (tier === 1) barrels.push({ dx: 0, angle: 0 })
  else if (tier === 2) barrels.push({ dx: -8, angle: 0 }, { dx: 8, angle: 0 })
  else {
    barrels.push({ dx: -11, angle: 0 }, { dx: 0, angle: 0 }, { dx: 11, angle: 0 })
    if (tier >= 4) barrels.push({ dx: -15, angle: -0.16 }, { dx: 15, angle: 0.16 })
    if (tier >= 5) barrels.push({ dx: -18, angle: -0.32 }, { dx: 18, angle: 0.32 })
  }
  if (timers.spread > 0) {
    const a = tier >= 4 ? 0.46 : 0.24
    barrels.push({ dx: -6, angle: -a }, { dx: 6, angle: a })
  }
  const scale = 1 + 0.125 * (tier - 1)
  return {
    dmg: 1 + 0.25 * levels.dmg,
    bulletR: 3 + levels.size * 0.9,
    pierce: levels.size >= 5 ? 2 : levels.size >= 3 ? 1 : 0,
    interval: PLAYER.baseFireInterval * Math.pow(0.88, levels.rate) * (timers.rapid > 0 ? 0.6 : 1),
    speed: 1 + 0.1 * levels.speed,
    scale,
    radius: PLAYER.radius * scale * 0.95,
    maxHp: PLAYER.baseHp + PLAYER.hpPerTier * (tier - 1),
    maxShield: PLAYER.baseShield,
    barrels,
    bulletColor: DMG_COLORS[Math.min(DMG_COLORS.length - 1, levels.dmg)],
  }
}

export interface ApplyResult {
  text: string
  color: string
  instant?: "bomb" | "nova"
}

/** Applies a buff to the player. Returns what the engine should announce / trigger. */
export function applyBuff(p: Player, kind: BuffKind): ApplyResult {
  const def = BUFFS[kind]
  const res: ApplyResult = { text: def.label, color: def.color }
  if (def.perm) {
    const k = kind as "dmg" | "size" | "rate" | "speed"
    if (p.levels[k] < (def.max ?? 5)) p.levels[k]++
    res.text = `${def.label} Lv${p.levels[k]}`
    return res
  }
  if (def.duration) {
    const k = kind as keyof Player["timers"]
    p.timers[k] = Math.min(def.duration * 1.6, p.timers[k] + def.duration)
    return res
  }
  switch (kind) {
    case "shield":
      p.shield = PLAYER.baseShield
      p.invuln = Math.max(p.invuln, 2)
      break
    case "heal":
      p.hp = Math.min(deriveStats(p).maxHp, p.hp + deriveStats(p).maxHp * 0.3)
      break
    case "ship":
      if (p.tier < PLAYER.maxTier) {
        p.tier++
        p.hp = Math.min(deriveStats(p).maxHp, p.hp + PLAYER.hpPerTier + 20)
        res.text = `Ship Tier ${p.tier}`
      } else {
        p.hp = deriveStats(p).maxHp
        res.text = "Ship at max, full repair"
      }
      break
    case "bomb":
      res.instant = "bomb"
      break
    case "nova":
      res.instant = "nova"
      break
  }
  return res
}

/** Picks a buff to drop. `boost` raises the chance of rare/epic (elites, metal, bosses). */
export function rollBuff(p: Player, boost: number, rnd: () => number): BuffKind {
  const stats = deriveStats(p)
  const entries: Array<[BuffKind, number]> = []
  for (const k of Object.keys(BUFFS) as BuffKind[]) {
    const d = BUFFS[k]
    if (d.perm && p.levels[k as "dmg"] >= (d.max ?? 5)) continue
    let wgt = d.weight
    if (d.rarity === "rare") wgt *= boost
    if (d.rarity === "epic") wgt *= boost * (p.tier >= PLAYER.maxTier ? 0 : 1)
    if (k === "heal") wgt *= p.hp < stats.maxHp * 0.4 ? 3.5 : p.hp > stats.maxHp * 0.9 ? 0.3 : 1
    if (wgt > 0) entries.push([k, wgt])
  }
  const total = entries.reduce((s, [, w]) => s + w, 0)
  let r = rnd() * total
  for (const [k, w] of entries) {
    r -= w
    if (r <= 0) return k
  }
  return "heal"
}

export function levelSummary(p: Player) {
  return PERM_BUFFS.map((k) => ({ kind: k, label: BUFFS[k].label, level: p.levels[k as "dmg"], max: BUFFS[k].max ?? 5 }))
}

export const PITY_KILLS = DIRECTOR.pityKills
