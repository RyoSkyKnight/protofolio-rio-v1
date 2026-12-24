import Image from "next/image"
import { Bot, ChartNoAxesCombined, ExternalLink, Github, Layers, Receipt, type LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Planet } from "@/components/background/planet"
import { Reveal } from "@/components/shared/reveal"
import { SectionHeading } from "@/components/shared/section-heading"
import { SpotlightCard } from "@/components/shared/spotlight-card"
import { projects, type Project } from "@/data/projects"

const ACCENT: Record<Project["accent"], string> = {
  violet: "from-violet-500/30 via-purple-500/20 to-fuchsia-500/20",
  emerald: "from-emerald-500/30 via-teal-500/20 to-cyan-500/20",
  rose: "from-rose-500/30 via-pink-500/20 to-purple-500/20",
  amber: "from-amber-500/30 via-orange-500/20 to-yellow-500/20",
  cyan: "from-cyan-500/30 via-sky-500/20 to-blue-500/20",
  blue: "from-blue-500/30 via-indigo-500/20 to-purple-500/20",
}

const GLYPHS: Record<string, LucideIcon> = {
  billing: Receipt,
  leads: ChartNoAxesCombined,
  data: Layers,
  bot: Bot,
}

const STATUS_LABEL = { live: "In production", developing: "In development", school: "School project" } as const

function Thumb({ p }: { p: Project }) {
  const Glyph = (p.glyph && GLYPHS[p.glyph]) || Layers
  return (
    <div className={`relative aspect-[16/8] overflow-hidden bg-gradient-to-br ${ACCENT[p.accent]}`}>
      {p.image ? (
        <Image src={p.image} alt={`${p.title} screenshot`} fill unoptimized sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" />
      ) : (
        <div className="flex h-full items-center justify-center">
          <Glyph className="h-14 w-14 text-white/70 transition duration-500 group-hover:scale-110" strokeWidth={1.4} />
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0f0d28]/80 via-transparent to-transparent" />
    </div>
  )
}

export function Projects() {
  return (
    <section id="projects" className="relative overflow-hidden px-4 py-24">
      <Planet variant="neptune" className="-right-48 top-32 opacity-40" />
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading eyebrow="Projects" title="Selected work" subtitle="Production systems, side projects and school work. Internal systems are described generically." />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {projects.map((p, i) => (
            <Reveal key={p.title} delay={(i % 2) * 80}>
              <SpotlightCard className="h-full" contentClassName="flex flex-col">
                <Thumb p={p} />
                <div className="flex flex-1 flex-col p-6">
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <h3 className="text-xl font-semibold text-white">{p.title}</h3>
                    {p.status && (
                      <span className="shrink-0 rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] text-purple-200/80">{STATUS_LABEL[p.status]}</span>
                    )}
                  </div>
                  <p className="mb-4 flex-1 text-[0.95rem] leading-relaxed text-slate-300">{p.description}</p>
                  <div className="mb-4 flex flex-wrap gap-1.5">
                    {p.technologies.map((t) => (
                      <Badge key={t} variant="outline" className="border-purple-400/25 bg-purple-500/10 text-xs text-purple-100">
                        {t}
                      </Badge>
                    ))}
                  </div>
                  {(p.liveUrl || p.githubUrl) && (
                    <div className="flex gap-3 text-sm">
                      {p.liveUrl && (
                        <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-purple-200 transition hover:text-white">
                          <ExternalLink className="h-4 w-4" /> Live
                        </a>
                      )}
                      {p.githubUrl && (
                        <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-purple-200 transition hover:text-white">
                          <Github className="h-4 w-4" /> Code
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
