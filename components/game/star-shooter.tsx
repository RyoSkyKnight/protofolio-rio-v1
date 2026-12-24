"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Pause, Play, RotateCcw, X, Mail } from "lucide-react"
import { StarShooter as Engine, type GameStatus, type GameSummary } from "./engine"
import { useGameInput } from "./use-game-input"
import { BUFFS, ENEMY, type BuffKind } from "./config"

const KEYS_HINT = [
  ["Move", "Mouse / touch / WASD / arrows"],
  ["Rapid fire", "Hold click / touch / Space"],
  ["Pause · Quit", "P · Esc"],
] as const

const EMPTY: GameSummary = { score: 0, high: 0, wave: 0, newHigh: false, kills: 0, bestCombo: 0, collected: 0, tier: 1, loadout: [] }

const LEGEND_GROUPS: Array<{ title: string; kinds: BuffKind[] }> = [
  { title: "Upgrades (stack to Lv5)", kinds: ["dmg", "size", "rate", "speed"] },
  { title: "Timed", kinds: ["spread", "rapid", "missile", "laser", "drone", "magnet", "score"] },
  { title: "Instant", kinds: ["shield", "heal", "bomb", "nova", "ship"] },
]

function Legend() {
  return (
    <div className="mt-4 max-h-44 space-y-3 overflow-y-auto pr-1 text-left text-xs">
      {LEGEND_GROUPS.map((g) => (
        <div key={g.title}>
          <p className="mb-1 font-semibold uppercase tracking-wider text-purple-300/80">{g.title}</p>
          <div className="flex flex-wrap gap-1.5">
            {g.kinds.map((k) => (
              <span key={k} title={BUFFS[k].desc} className="rounded-full border px-2 py-0.5" style={{ borderColor: BUFFS[k].color, color: BUFFS[k].color }}>
                {BUFFS[k].letter} · {BUFFS[k].label.replace(/^[A-Za-z.]+: /, "")}
              </span>
            ))}
          </div>
        </div>
      ))}
      <p className="text-purple-200/70">
        Enemies: {Object.values(ENEMY)
          .filter((e) => e.unlock < 99)
          .map((e) => e.label)
          .join(", ")}
        , plus 3 bosses and gold-ringed elites.
      </p>
    </div>
  )
}

export default function StarShooterOverlay({ onClose }: { onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const surfaceRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<Engine | null>(null)
  const [status, setStatus] = useState<GameStatus>("ready")
  const [summary, setSummary] = useState<GameSummary>(EMPTY)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const engine = new Engine(canvas, {
      onStatus: (s, sum) => {
        setStatus(s)
        setSummary(sum)
      },
    })
    engineRef.current = engine
    setSummary((p) => ({ ...p, high: engine.getHigh() }))
    const onResize = () => engine.resize()
    window.addEventListener("resize", onResize)
    return () => {
      window.removeEventListener("resize", onResize)
      engine.destroy()
      engineRef.current = null
    }
  }, [])

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null
    const { overflow, paddingRight } = document.body.style
    const bar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = "hidden"
    if (bar > 0) document.body.style.paddingRight = `${bar}px`
    // hide + pause the page behind the game (see .game-open in globals.css): much smoother frame times
    document.documentElement.classList.add("game-open")
    surfaceRef.current?.focus()
    return () => {
      document.documentElement.classList.remove("game-open")
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
      prevFocus?.focus?.()
    }
  }, [])

  const togglePause = useCallback(() => {
    const e = engineRef.current
    if (!e) return
    if (e.getStatus() === "playing") e.pause()
    else if (e.getStatus() === "paused") e.resume()
  }, [])

  useGameInput(engineRef, surfaceRef, { onEscape: onClose, onTogglePause: togglePause })

  const start = () => engineRef.current?.start()
  const contact = () => {
    onClose()
    requestAnimationFrame(() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" }))
  }

  return (
    <div
      ref={surfaceRef}
      role="dialog"
      aria-modal="true"
      aria-label="Star Shooter game"
      tabIndex={-1}
      className="fixed inset-0 z-[100] select-none overflow-hidden bg-gradient-to-b from-[#0a0820] to-[#150d36] outline-none"
      style={{ touchAction: "none", cursor: status === "playing" ? "none" : "default" }}
    >
      <canvas ref={canvasRef} className="absolute inset-0" />

      <div data-game-ui className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-3">
        <p className="text-sm font-semibold tracking-wide text-purple-200">
          <span className="text-gradient">Star Shooter</span>
        </p>
        <div className="flex gap-2">
          {(status === "playing" || status === "paused") && (
            <button onClick={togglePause} aria-label={status === "paused" ? "Resume" : "Pause"} className="glass rounded-full p-2 text-purple-100 hover:bg-white/10">
              {status === "paused" ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
          )}
          <button onClick={onClose} aria-label="Close game" className="glass rounded-full p-2 text-purple-100 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {status !== "playing" && (
        <div data-game-ui className="absolute inset-0 flex items-center justify-center overflow-y-auto p-4">
          <div className="glass my-auto w-full max-w-md rounded-3xl p-7 text-center shadow-2xl">
            {status === "ready" && (
              <>
                <h2 className="text-3xl font-extrabold text-white">Star Shooter</h2>
                <p className="mt-2 text-purple-200/80">Shoot meteors for upgrades, outlast shooters and bosses.</p>
                <dl className="mt-5 space-y-1 text-left text-sm">
                  {KEYS_HINT.map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <dt className="text-purple-300">{k}</dt>
                      <dd className="text-right text-white/90">{v}</dd>
                    </div>
                  ))}
                </dl>
                <Legend />
                {summary.high > 0 && <p className="mt-4 text-sm text-purple-300">Best score: {summary.high}</p>}
                <button onClick={start} autoFocus className="mt-5 w-full rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 py-3 font-semibold text-white shadow-lg shadow-purple-500/30 transition hover:scale-[1.02]">
                  Start
                </button>
              </>
            )}
            {status === "paused" && (
              <>
                <h2 className="text-3xl font-extrabold text-white">Paused</h2>
                <p className="mt-1 text-sm text-purple-300">
                  Wave {summary.wave} · Ship tier {summary.tier} · Score {summary.score}
                </p>
                <ul className="mt-4 space-y-1.5 text-left text-sm">
                  {summary.loadout.map((l) => (
                    <li key={l.label} className="flex items-center justify-between gap-3">
                      <span className="text-purple-200">{l.label}</span>
                      <span className="flex gap-1">
                        {Array.from({ length: l.max }, (_, i) => (
                          <span key={i} className={`h-2 w-4 rounded-sm ${i < l.level ? "bg-purple-400" : "bg-white/15"}`} />
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
                <button onClick={togglePause} autoFocus className="mt-6 w-full rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 py-3 font-semibold text-white">
                  Resume
                </button>
                <button onClick={onClose} className="mt-3 w-full rounded-xl border border-white/15 py-3 text-purple-100 hover:bg-white/5">
                  Quit
                </button>
              </>
            )}
            {status === "over" && (
              <>
                <h2 className="text-3xl font-extrabold text-white">Game over</h2>
                {summary.newHigh && <p className="mt-1 text-sm font-semibold text-amber-300">New high score!</p>}
                <p className="mt-4 text-5xl font-extrabold text-gradient">{summary.score}</p>
                <p className="mt-1 text-sm text-purple-300">Best {summary.high}</p>
                <dl className="mt-5 grid grid-cols-2 gap-2 text-sm">
                  {[
                    ["Wave", summary.wave],
                    ["Kills", summary.kills],
                    ["Best combo", summary.bestCombo],
                    ["Buffs", summary.collected],
                  ].map(([k, v]) => (
                    <div key={k as string} className="rounded-xl bg-white/5 px-3 py-2">
                      <dt className="text-xs text-purple-300">{k}</dt>
                      <dd className="text-lg font-bold text-white">{v}</dd>
                    </div>
                  ))}
                </dl>
                <button onClick={start} autoFocus className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 py-3 font-semibold text-white">
                  <RotateCcw className="h-4 w-4" /> Play again
                </button>
                <button onClick={contact} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-3 text-purple-100 hover:bg-white/5">
                  <Mail className="h-4 w-4" /> Contact me
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
