import { cn } from "@/lib/utils"

type Variant = "saturn" | "mars" | "jupiter" | "neptune"

/** Decorative planets lifted from the original hero/projects sections, now one reusable component. */
export function Planet({ variant, className }: { variant: Variant; className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute", className)}>
      {variant === "saturn" && <Saturn />}
      {variant === "mars" && <Mars />}
      {variant === "jupiter" && <Jupiter />}
      {variant === "neptune" && <Neptune />}
    </div>
  )
}

function Saturn() {
  return (
    <div className="relative h-96 w-96 animate-float-slow">
      <div className="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-yellow-300/40 via-orange-300/40 to-yellow-600/40 shadow-2xl animate-float-gentle">
        <div className="absolute inset-0 rounded-full opacity-60">
          <div className="absolute left-0 right-0 top-6 h-2 bg-gradient-to-r from-transparent via-yellow-600/30 to-transparent" />
          <div className="absolute left-0 right-0 top-12 h-1 bg-gradient-to-r from-transparent via-orange-400/40 to-transparent" />
          <div className="absolute left-0 right-0 top-16 h-2 bg-gradient-to-r from-transparent via-yellow-500/30 to-transparent" />
        </div>
      </div>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-spin-slow">
        <div className="h-64 w-64 animate-pulse-gentle rounded-full border-4 border-dashed border-yellow-400/20" />
        <div className="absolute left-4 top-4 h-56 w-56 rounded-full border-2 border-orange-300/30" />
        <div className="absolute left-8 top-8 h-48 w-48 rounded-full border border-dotted border-yellow-500/25" />
      </div>
      <div className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-yellow-400/10 blur-xl animate-pulse-glow" />
    </div>
  )
}

function Mars() {
  return (
    <div className="relative h-80 w-80 animate-planet-float-slow">
      <div className="absolute inset-0 overflow-hidden rounded-full bg-gradient-to-br from-orange-500 via-orange-700 to-red-900 shadow-2xl ring-1 ring-orange-200/10 animate-float-gentle">
        <div className="absolute inset-0 rounded-full bg-gradient-to-l from-black/30 via-transparent to-transparent mix-blend-multiply" />
        <div className="absolute left-1/2 top-0 h-10 w-24 -translate-x-1/2 rounded-b-full bg-orange-100/15 blur-[2px]" />
        <div className="absolute bottom-0 left-1/2 h-10 w-24 -translate-x-1/2 rounded-t-full bg-orange-100/10 blur-[2px]" />
        <div className="absolute left-[18%] top-[40%] h-4 w-[60%] -rotate-[10deg] rounded-full bg-red-900/40 blur-[2px]" />
        <div className="absolute left-[22%] top-[46%] h-3 w-[55%] -rotate-[12deg] rounded-full bg-red-800/35 blur-[2px]" />
        <div className="absolute right-[22%] top-[30%] h-6 w-24 rotate-[15deg] rounded-full bg-amber-900/35 blur-[1.5px]" />
        <div className="absolute left-14 top-10 h-10 w-10 rounded-full bg-amber-700/55" style={{ boxShadow: "inset 6px 6px 0 rgba(0,0,0,0.28)" }} />
        <div className="absolute right-16 top-28 h-8 w-8 rounded-full bg-amber-600/55" style={{ boxShadow: "inset 5px 5px 0 rgba(0,0,0,0.25)" }} />
        <div className="absolute bottom-16 left-10 h-12 w-12 rounded-full bg-amber-700/50" style={{ boxShadow: "inset 7px 7px 0 rgba(0,0,0,0.25)" }} />
      </div>
      <div className="absolute inset-0 rounded-full bg-orange-300/10 blur-2xl animate-pulse-glow" />
    </div>
  )
}

function Jupiter() {
  return (
    <div className="relative h-80 w-80">
      <div className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-orange-400/50 via-red-400/40 to-orange-600/50 shadow-2xl animate-float-gentle">
        <div className="absolute right-2 top-4 h-6 w-8 rounded-full bg-red-500/40 animate-pulse-gentle" />
        <div className="absolute inset-0 rounded-full opacity-50">
          <div className="absolute left-0 right-0 top-4 h-1 bg-gradient-to-r from-transparent via-orange-600/40 to-transparent" />
          <div className="absolute left-0 right-0 top-8 h-2 bg-gradient-to-r from-transparent via-red-400/30 to-transparent" />
          <div className="absolute left-0 right-0 top-14 h-1 bg-gradient-to-r from-transparent via-orange-500/40 to-transparent" />
        </div>
      </div>
      <div className="absolute left-8 top-8 h-2 w-2 rounded-full bg-gray-300/60 animate-float-particle" />
      <div className="absolute bottom-12 right-16 h-1 w-1 rounded-full bg-gray-400/50 animate-float-particle-slow" />
      <div className="absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-400/10 blur-xl animate-pulse-glow" />
    </div>
  )
}

function Neptune() {
  return (
    <div className="relative h-[28rem] w-[28rem] animate-float-slow">
      <div className="absolute left-1/2 top-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-gradient-to-br from-blue-400/70 via-blue-600/60 to-blue-900/70 shadow-2xl ring-1 ring-blue-300/20 animate-float-gentle">
        <div className="absolute inset-0 rounded-full bg-gradient-to-l from-blue-950/40 via-transparent to-transparent mix-blend-multiply" />
        <div className="absolute left-[-5%] top-[25%] h-8 w-[110%] rounded-full bg-blue-300/20 blur-md" />
        <div className="absolute left-[-5%] top-[45%] h-12 w-[110%] rounded-full bg-blue-400/25 blur-lg" />
        <div className="absolute left-[-5%] top-[65%] h-6 w-[110%] rounded-full bg-blue-300/15 blur-md" />
        <div className="absolute right-[20%] top-[35%] h-32 w-24 rotate-12 rounded-[45%] bg-blue-950/60 blur-sm" />
      </div>
      <div className="absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-400/15 blur-3xl animate-pulse-glow" />
    </div>
  )
}
