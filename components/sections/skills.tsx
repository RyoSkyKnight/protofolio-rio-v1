import { Bot, Boxes, Cloud, Code2, Database, Radar, Server, Wrench, type LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Reveal } from "@/components/shared/reveal"
import { SectionHeading } from "@/components/shared/section-heading"
import { SpotlightCard } from "@/components/shared/spotlight-card"
import { skillGroups, type SkillGroup } from "@/data/skills"

const ICONS: Record<SkillGroup["icon"], LucideIcon> = {
  frontend: Code2,
  backend: Server,
  data: Database,
  tracking: Radar,
  tools: Wrench,
  devops: Cloud,
  ai: Bot,
}

export function Skills() {
  return (
    <section id="skills" className="relative px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="Skills" title="Tools of the trade" subtitle="What I reach for when building and shipping." />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((g, i) => {
            const Icon = ICONS[g.icon] ?? Boxes
            return (
              <Reveal key={g.title} delay={(i % 3) * 70}>
                <SpotlightCard className="h-full p-6">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="rounded-xl bg-gradient-to-br from-purple-500/30 to-blue-500/30 p-2.5 text-purple-200">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="text-lg font-semibold text-white">{g.title}</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {g.items.map((s) => (
                      <Badge key={s} variant="outline" className="border-purple-400/25 bg-white/5 text-purple-100">
                        {s}
                      </Badge>
                    ))}
                  </div>
                  {g.note && <p className="mt-3 text-xs text-purple-300/70">{g.note}</p>}
                </SpotlightCard>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
