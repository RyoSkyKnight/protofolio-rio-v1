"use client"

import Image from "next/image"
import { ArrowRight, Gamepad2, Github, Linkedin, MessageCircle } from "lucide-react"
import { Planet } from "@/components/background/planet"
import { TypingAnimation } from "@/components/shared/typing-animation"
import { useGame } from "@/components/game/game-launcher"
import { profile, socials } from "@/data/profile"

export function Hero() {
  const { open: openGame } = useGame()

  return (
    <section id="home" className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 pb-16 pt-28">
      <Planet variant="saturn" className="-right-20 -top-20 opacity-30" />
      <Planet variant="jupiter" className="-bottom-24 -left-28 opacity-25" />
      <Planet variant="mars" className="-top-28 left-56 hidden opacity-60 lg:block" />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-8">
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            {profile.availability}
          </p>

          <div>
            <h1 className="mb-4 min-h-[1.2em] text-5xl font-bold md:text-7xl">
              <TypingAnimation texts={profile.typedTexts} className="text-gradient [&>*]:text-purple-400" typingSpeed={80} deletingSpeed={40} pauseDuration={3000} />
            </h1>
            <p className="mb-5 text-2xl text-purple-300 md:text-3xl">{profile.role}</p>
            <p className="max-w-xl text-lg leading-relaxed text-slate-300">{profile.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-3 font-medium text-white shadow-xl shadow-purple-500/25 transition hover:scale-105"
            >
              View projects <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </a>
            <button
              onClick={openGame}
              className="glass inline-flex items-center gap-2 rounded-xl px-6 py-3 font-medium text-purple-100 transition hover:border-purple-400/50 hover:bg-purple-500/15"
            >
              <Gamepad2 className="h-4 w-4" /> Play Star Shooter
            </button>
            <div className="ml-1 flex gap-2">
              <a href={socials.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="glass rounded-full p-3 text-purple-200 transition hover:scale-110 hover:text-white">
                <Github className="h-5 w-5" />
              </a>
              <a href={socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="glass rounded-full p-3 text-blue-200 transition hover:scale-110 hover:text-white">
                <Linkedin className="h-5 w-5" />
              </a>
              <a href={socials.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="glass rounded-full p-3 text-emerald-200 transition hover:scale-110 hover:text-white">
                <MessageCircle className="h-5 w-5" />
              </a>
            </div>
          </div>

          <dl className="grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
            {profile.stats.map((s) => (
              <div key={s.label} className="glass rounded-2xl px-4 py-3">
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-2xl font-bold text-white">{s.value}</dd>
                <p className="text-xs text-purple-200/70">{s.label}</p>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto flex h-[22rem] w-[22rem] items-center justify-center sm:h-[26rem] sm:w-[26rem]">
          <div className="absolute inset-0 animate-spin-slow rounded-full border border-dashed border-purple-400/30">
            <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-purple-400 shadow-[0_0_16px_#a855f7]" />
          </div>
          <div className="absolute inset-8 animate-spin-slower rounded-full border border-blue-400/25">
            <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_14px_#22d3ee]" />
          </div>
          <div className="absolute inset-16 rounded-full bg-gradient-to-br from-purple-500/30 via-violet-500/20 to-blue-500/30 blur-2xl animate-pulse-glow" />
          <div className="animate-float-gentle relative">
            <Image
              src="/images/avatar.webp"
              alt={`Portrait of ${profile.name}`}
              width={433}
              height={577}
              priority
              unoptimized
              className="h-72 w-auto drop-shadow-[0_0_30px_rgba(168,85,247,0.35)] sm:h-80"
            />
          </div>
        </div>
      </div>

      <a href="#about" aria-label="Scroll to about" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-purple-300/70 animate-scroll-hint sm:block">
        <span className="block h-9 w-5 rounded-full border border-purple-300/40 p-1">
          <span className="block h-1.5 w-1 mx-auto rounded-full bg-purple-300" />
        </span>
      </a>
    </section>
  )
}
