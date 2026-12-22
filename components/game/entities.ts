export type PowerKind = "laravel" | "next" | "go" | "vue" | "angular"

export const POWER_META: Record<PowerKind, { letter: string; color: string; label: string }> = {
  laravel: { letter: "L", color: "#ff2d20", label: "Laravel: double shot" },
  next: { letter: "N", color: "#f5f3ff", label: "Next.js: shield" },
  go: { letter: "G", color: "#00add8", label: "Go: rapid fire" },
  vue: { letter: "V", color: "#42b883", label: "Vue: +500" },
  angular: { letter: "A", color: "#dd0031", label: "Angular: nova +500" },
}

export interface Bullet {
  x: number
  y: number
  vx: number
  vy: number
  r: number
}

export interface Asteroid {
  kind: "asteroid"
  x: number
  y: number
  vx: number
  vy: number
  r: number
  size: 1 | 2 | 3
  hp: number
  rot: number
  spin: number
  shape: number[]
  flash: number
}

export interface Ufo {
  kind: "ufo"
  x: number
  y: number
  baseX: number
  vy: number
  phase: number
  r: number
  hp: number
  shootIn: number
  flash: number
}

export interface Boss {
  kind: "boss"
  x: number
  y: number
  vx: number
  r: number
  hp: number
  maxHp: number
  shootIn: number
  enter: number
  flash: number
}

export type Enemy = Asteroid | Ufo | Boss

export interface PowerUp {
  x: number
  y: number
  vy: number
  r: number
  kind: PowerKind
  t: number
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

export interface BgStar {
  x: number
  y: number
  z: number
}
