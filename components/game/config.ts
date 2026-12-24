// Balance tables for Star Shooter. Tweak numbers here, not in the engine.

export type BuffKind =
  | "dmg" | "size" | "rate" | "speed" // permanent (stack to a max level)
  | "spread" | "shield" | "rapid" | "missile" | "laser" | "drone" | "magnet" | "score" // timed
  | "bomb" | "nova" | "heal" | "ship" // instant

export type Rarity = "common" | "rare" | "epic"

export interface BuffDef {
  label: string
  letter: string
  color: string
  rarity: Rarity
  weight: number
  desc: string
  perm?: boolean
  max?: number
  duration?: number
}

export const BUFFS: Record<BuffKind, BuffDef> = {
  dmg: { label: "Damage+", letter: "D", color: "#f97316", rarity: "common", weight: 10, perm: true, max: 5, desc: "+25% bullet damage per level" },
  size: { label: "Big Shot", letter: "B", color: "#38bdf8", rarity: "common", weight: 8, perm: true, max: 5, desc: "Bigger bullets; Lv3 and Lv5 pierce" },
  rate: { label: "Fire Rate+", letter: "R", color: "#facc15", rarity: "common", weight: 8, perm: true, max: 5, desc: "Shoot faster" },
  speed: { label: "Speed+", letter: "F", color: "#4ade80", rarity: "common", weight: 6, perm: true, max: 5, desc: "Move faster" },
  spread: { label: "Laravel: Spread", letter: "L", color: "#ff2d20", rarity: "common", weight: 8, duration: 14, desc: "Extra angled barrels" },
  shield: { label: "Next.js: Shield", letter: "N", color: "#f5f3ff", rarity: "common", weight: 7, desc: "Refill shield + short invulnerability" },
  rapid: { label: "Go: Rapid Fire", letter: "G", color: "#00add8", rarity: "common", weight: 7, duration: 10, desc: "Much faster shooting" },
  score: { label: "Vue: Score x2", letter: "V", color: "#42b883", rarity: "common", weight: 6, duration: 20, desc: "Double score" },
  magnet: { label: "Magnet", letter: "U", color: "#f472b6", rarity: "common", weight: 5, duration: 15, desc: "Pulls pickups in" },
  heal: { label: "Repair", letter: "+", color: "#4ade80", rarity: "common", weight: 8, desc: "Restore 30% HP" },
  missile: { label: "Homing Missiles", letter: "M", color: "#fb923c", rarity: "rare", weight: 5, duration: 12, desc: "Auto-seeking missiles with blast" },
  drone: { label: "Wingmen", letter: "W", color: "#5eead4", rarity: "rare", weight: 5, duration: 15, desc: "Orbiting drones that shoot" },
  laser: { label: "Laser Beam", letter: "Z", color: "#f0abfc", rarity: "rare", weight: 3, duration: 6, desc: "Piercing beam" },
  bomb: { label: "Bomb", letter: "!", color: "#ef4444", rarity: "rare", weight: 3, desc: "Clears bullets, big damage to all" },
  nova: { label: "Angular: Nova", letter: "A", color: "#dd0031", rarity: "rare", weight: 2, desc: "Clears bullets, damages all, +500" },
  ship: { label: "Ship Upgrade", letter: "T", color: "#fde047", rarity: "epic", weight: 2, desc: "Bigger ship, more barrels, +25 max HP" },
}

export const PERM_BUFFS: BuffKind[] = ["dmg", "size", "rate", "speed"]
export const TIMED_BUFFS: BuffKind[] = ["spread", "rapid", "missile", "laser", "drone", "magnet", "score"]

export const PLAYER = {
  baseHp: 100,
  hpPerTier: 25,
  maxTier: 5,
  baseShield: 40,
  shieldRegenDelay: 5,
  shieldRegenRate: 12,
  baseFireInterval: 0.2,
  holdFireFactor: 0.55,
  baseSpeed: 420,
  radius: 12,
  bulletSpeed: 720,
}

// damage dealt to the player (HP) by each source
export const DMG = {
  asteroid: [0, 10, 18, 28] as const,
  bullet: 10,
  burst: 8,
  heavy: 22,
  missile: 22,
  shard: 6,
  mine: 30,
  kamikaze: 35,
  bossBody: 30,
  beamPerSec: 25,
}

export type EnemyKey = "scout" | "gunner" | "kamikaze" | "sniper" | "minelayer" | "carrier" | "bearer" | "drone"

export interface EnemyStat {
  hp: number
  r: number
  score: number
  drop: number
  cost: number
  unlock: number
  label: string
}

export const ENEMY: Record<EnemyKey, EnemyStat> = {
  scout: { hp: 5, r: 20, score: 150, drop: 0.12, cost: 3, unlock: 2, label: "Scout" },
  gunner: { hp: 9, r: 22, score: 220, drop: 0.16, cost: 4, unlock: 3, label: "Gunner" },
  kamikaze: { hp: 4, r: 16, score: 160, drop: 0.1, cost: 3, unlock: 4, label: "Kamikaze" },
  sniper: { hp: 8, r: 20, score: 260, drop: 0.2, cost: 5, unlock: 6, label: "Sniper" },
  minelayer: { hp: 14, r: 26, score: 320, drop: 0.3, cost: 6, unlock: 7, label: "Mine Layer" },
  bearer: { hp: 14, r: 26, score: 340, drop: 0.3, cost: 6, unlock: 8, label: "Shield Bearer" },
  carrier: { hp: 40, r: 40, score: 700, drop: 0.8, cost: 10, unlock: 9, label: "Carrier" },
  drone: { hp: 2, r: 10, score: 40, drop: 0.03, cost: 1, unlock: 99, label: "Drone" },
}

export type AsteroidVariant = "rock" | "ice" | "explosive" | "metal" | "golden"

export const ASTEROID = {
  radius: [0, 14, 24, 38] as const,
  hp: [0, 1, 3, 6] as const,
  score: [0, 20, 40, 60] as const,
  drop: [0, 0.05, 0.09, 0.16] as const,
  variantHp: { rock: 1, ice: 0.6, explosive: 1, metal: 3, golden: 2.5 } as Record<AsteroidVariant, number>,
  variantDrop: { rock: 1, ice: 1.4, explosive: 1.6, metal: 3, golden: 99 } as Record<AsteroidVariant, number>,
  unlock: { rock: 1, ice: 2, explosive: 3, metal: 5, golden: 2 } as Record<AsteroidVariant, number>,
  metalArmor: 0.4,
}

export type BossKind = "mothership" | "lasercore" | "swarmqueen"
export const BOSS: Record<BossKind, { name: string; hp: number; r: number; score: number }> = {
  mothership: { name: "MOTHERSHIP", hp: 140, r: 66, score: 2500 },
  lasercore: { name: "LASER CORE", hp: 180, r: 56, score: 3200 },
  swarmqueen: { name: "SWARM QUEEN", hp: 220, r: 54, score: 4000 },
}
export const BOSS_ORDER: BossKind[] = ["mothership", "lasercore", "swarmqueen"]

export const DIRECTOR = {
  hpScalePerWave: 0.06,
  baseBudget: 12,
  budgetPerWave: 6,
  asteroidShare: 0.55,
  eliteFromWave: 4,
  eliteBase: 0.08,
  eliteStep: 0.01,
  eliteMax: 0.25,
  maxShootersBase: 3,
  waveBreather: 2,
  pityKills: 12,
}

export const CAPS = { particles: 400, ebullets: 160, texts: 40, rings: 30 }
