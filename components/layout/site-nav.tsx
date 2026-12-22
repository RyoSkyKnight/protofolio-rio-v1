"use client"

import { useEffect, useState } from "react"
import { Gamepad2, Menu, X } from "lucide-react"
import { useGame } from "@/components/game/game-launcher"
import { cn } from "@/lib/utils"

export const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
] as const

export function SiteNav() {
  const [active, setActive] = useState<string>("home")
  const [progress, setProgress] = useState(0)
  const [menu, setMenu] = useState(false)
  const { open: openGame } = useGame()

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const els = NAV_ITEMS.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: "-40% 0px -55% 0px" },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50 h-0.5 bg-transparent" aria-hidden>
        <div className="h-full bg-gradient-to-r from-purple-500 via-violet-400 to-blue-400" style={{ width: `${progress * 100}%` }} />
      </div>

      <header className="fixed inset-x-0 top-3 z-40 flex justify-center px-3">
        <nav aria-label="Main" className="glass flex w-full max-w-4xl items-center justify-between rounded-full px-3 py-2 shadow-lg shadow-black/20">
          <a href="#home" className="px-3 text-sm font-bold tracking-tight text-gradient">
            Rio<span className="text-white/60">.dev</span>
          </a>

          <ul className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((i) => (
              <li key={i.id}>
                <a
                  href={`#${i.id}`}
                  aria-current={active === i.id ? "page" : undefined}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-sm transition-colors",
                    active === i.id ? "bg-purple-500/25 text-white" : "text-purple-200/70 hover:text-white",
                  )}
                >
                  {i.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <button
              onClick={openGame}
              className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 px-3.5 py-1.5 text-sm font-medium text-white shadow-md shadow-purple-500/25 transition hover:scale-105"
            >
              <Gamepad2 className="h-4 w-4" /> Play
            </button>
            <button
              className="rounded-full p-2 text-purple-100 hover:bg-white/10 md:hidden"
              aria-label={menu ? "Close menu" : "Open menu"}
              aria-expanded={menu}
              onClick={() => setMenu((m) => !m)}
            >
              {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {menu && (
          <div className="glass absolute left-3 right-3 top-16 rounded-2xl p-2 md:hidden">
            {NAV_ITEMS.map((i) => (
              <a
                key={i.id}
                href={`#${i.id}`}
                onClick={() => setMenu(false)}
                className={cn("block rounded-xl px-4 py-3 text-sm", active === i.id ? "bg-purple-500/25 text-white" : "text-purple-200/80")}
              >
                {i.label}
              </a>
            ))}
          </div>
        )}
      </header>
    </>
  )
}
