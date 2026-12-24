import type { AsteroidVariant, BossKind, BuffKind } from "./config"

export type EnemyType = "asteroid" | "scout" | "gunner" | "kamikaze" | "sniper" | "minelayer" | "carrier" | "bearer" | "drone" | "boss"

export interface Enemy {
  id: number
  type: EnemyType
  x: number
  y: number
  vx: number
  vy: number
  r: number
  hp: number
  maxHp: number
  shield: number
  maxShield: number
  armor: number
  age: number
  t1: number // general purpose timers (meaning depends on type)
  t2: number
  t3: number
  state: number
  phase: number
  flash: number
  elite: boolean
  score: number
  drop: number
  // asteroid
  size: 1 | 2 | 3
  variant: AsteroidVariant
  rot: number
  spin: number
  shape: number[]
  // misc
  baseX: number
  aimX: number
  aimY: number
  dir: number
  boss?: BossKind
  name?: string
}

export type EBulletKind = "aimed" | "burst" | "heavy" | "ring" | "missile" | "shard"

export interface EBullet {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  dmg: number
  kind: EBulletKind
  hp: number
  life: number
  color: string
}

export interface PBullet {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  dmg: number
  pierce: number
  color: string
  kind: "bullet" | "missile" | "drone"
  hit: number[]
  life: number
}

export interface Mine {
  x: number
  y: number
  vy: number
  r: number
  arm: number
  fuse: number
  hp: number
}

export interface Beam {
  x: number
  y: number
  angle: number
  width: number
  active: boolean
}

export interface Pickup {
  x: number
  y: number
  vy: number
  r: number
  kind: BuffKind
  t: number
  life: number
}

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  size: number
  color: string
}

export interface FloatText {
  x: number
  y: number
  vy: number
  text: string
  color: string
  life: number
  max: number
  size: number
}

export interface Ring {
  x: number
  y: number
  r: number
  max: number
  life: number
  maxLife: number
  color: string
}

export interface BgStar {
  x: number
  y: number
  z: number
}

export interface Player {
  x: number
  y: number
  hp: number
  maxHp: number
  shield: number
  sinceHit: number
  invuln: number
  tier: number
  levels: { dmg: number; size: number; rate: number; speed: number }
  timers: { spread: number; rapid: number; missile: number; laser: number; drone: number; magnet: number; score: number }
  cooldown: number
  missileCd: number
  droneCd: number
  droneAngle: number
  laserOn: boolean
}

/** Everything enemy / weapon behaviour modules need from the engine. */
export interface World {
  w: number
  h: number
  time: number
  wave: number
  player: Player
  enemies: Enemy[]
  ebullets: EBullet[]
  mines: Mine[]
  beams: Beam[]
  rnd(a: number, b: number): number
  ebullet(b: Partial<EBullet> & { x: number; y: number; vx: number; vy: number }): void
  aimed(x: number, y: number, speed: number, dmg: number, angleOffset?: number, kind?: EBulletKind): void
  ring(x: number, y: number, n: number, speed: number, dmg: number, rot?: number): void
  spawnEnemy(type: Exclude<EnemyType, "boss" | "asteroid">, x: number, y: number, elite?: boolean): Enemy
  dropMine(x: number, y: number): void
  explode(x: number, y: number, radius: number, playerDmg: number, enemyDmg: number, color: string): void
  banner(text: string, t?: number): void
  shake(n: number): void
  clearEBullets(): void
  addText(x: number, y: number, text: string, color: string, size?: number): void
  addRing(x: number, y: number, max: number, color: string, life?: number): void
  burst(x: number, y: number, n: number, color: string, speed: number): void
}
