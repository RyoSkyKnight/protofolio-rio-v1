import { PLAYER } from "./config"
import type { PBullet, Player, World } from "./entities"
import type { PlayerStats } from "./buffs"

/** Fires the main gun. `hold` = rapid fire (pointer held / Space). */
export function fireMain(world: World, p: Player, s: PlayerStats, out: PBullet[]) {
  const y = p.y - 16 * s.scale
  for (const b of s.barrels) {
    out.push({
      x: p.x + b.dx * s.scale,
      y,
      vx: Math.sin(b.angle) * PLAYER.bulletSpeed,
      vy: -Math.cos(b.angle) * PLAYER.bulletSpeed,
      r: s.bulletR,
      dmg: s.dmg,
      pierce: s.pierce,
      color: s.bulletColor,
      kind: "bullet",
      hit: [],
      life: 2,
    })
  }
}

export function fireMissiles(p: Player, s: PlayerStats, out: PBullet[]) {
  for (const side of [-1, 1]) {
    out.push({
      x: p.x + side * 16 * s.scale,
      y: p.y,
      vx: side * 140,
      vy: -220,
      r: 5,
      dmg: s.dmg * 3,
      pierce: 0,
      color: "#fb923c",
      kind: "missile",
      hit: [],
      life: 3.5,
    })
  }
}

export function fireDrone(x: number, y: number, s: PlayerStats, out: PBullet[]) {
  out.push({ x, y, vx: 0, vy: -640, r: 2.6, dmg: s.dmg * 0.6, pierce: 0, color: "#5eead4", kind: "drone", hit: [], life: 1.6 })
}

export function dronePositions(p: Player, count: number, scale: number) {
  const pos: Array<{ x: number; y: number }> = []
  for (let i = 0; i < count; i++) {
    const a = p.droneAngle + (i / count) * Math.PI * 2
    pos.push({ x: p.x + Math.cos(a) * 46 * scale, y: p.y + Math.sin(a) * 22 * scale })
  }
  return pos
}
