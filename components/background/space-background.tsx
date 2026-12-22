import { StarfieldCanvas } from "./starfield-canvas"

/**
 * Fixed full-page space backdrop. The gradient + aurora layers are the original theme,
 * unchanged; stars, small planets and shooting stars now live in one canvas.
 */
export function SpaceBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0 animate-gradient"
        style={{
          background: `linear-gradient(-45deg,
            rgba(15, 13, 40, 0.95) 0%,
            rgba(25, 23, 65, 0.9) 25%,
            rgba(44, 14, 68, 0.92) 50%,
            rgba(62, 29, 119, 0.88) 75%,
            rgba(15, 13, 40, 0.95) 100%)`,
          backgroundSize: "400% 400%",
        }}
      />
      <div
        className="absolute inset-0 animate-aurora-flow mix-blend-screen"
        style={{
          background: `
            radial-gradient(ellipse at 20% 50%, rgba(236, 72, 153, 0.2) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 20%, rgba(6, 182, 212, 0.2) 0%, transparent 50%),
            radial-gradient(ellipse at 40% 80%, rgba(16, 185, 129, 0.2) 0%, transparent 50%)`,
        }}
      />
      <div
        className="absolute inset-0 animate-aurora-flow-reverse mix-blend-color-dodge"
        style={{
          background: `
            radial-gradient(ellipse at 60% 30%, rgba(168, 85, 247, 0.15) 0%, transparent 50%),
            radial-gradient(ellipse at 10% 70%, rgba(245, 158, 11, 0.15) 0%, transparent 50%)`,
        }}
      />

      {/* Soft floating orbs (fixed positions, so no hydration differences) */}
      {ORBS.map((o, i) => (
        <div
          key={i}
          className={`absolute rounded-full blur-3xl ${o.anim}`}
          style={{ width: o.size, height: o.size, top: o.top, left: o.left, background: o.bg }}
        />
      ))}

      <StarfieldCanvas />

      {/* Dark overlay for text contrast */}
      <div className="absolute inset-0 bg-black/30 mix-blend-multiply" />
    </div>
  )
}

const ORBS = [
  { size: 220, top: "8%", left: "6%", anim: "animate-float-slow", bg: "radial-gradient(circle, rgba(168,85,247,0.3) 0%, rgba(236,72,153,0.15) 50%, transparent 100%)" },
  { size: 260, top: "55%", left: "78%", anim: "animate-float-medium", bg: "radial-gradient(circle, rgba(6,182,212,0.3) 0%, rgba(16,185,129,0.15) 50%, transparent 100%)" },
  { size: 200, top: "78%", left: "12%", anim: "animate-float-fast", bg: "radial-gradient(circle, rgba(124,58,237,0.3) 0%, rgba(79,70,229,0.15) 50%, transparent 100%)" },
  { size: 180, top: "30%", left: "52%", anim: "animate-float-slow", bg: "radial-gradient(circle, rgba(59,130,246,0.25) 0%, rgba(147,51,234,0.12) 50%, transparent 100%)" },
]
