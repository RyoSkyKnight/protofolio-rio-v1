import { Briefcase, GraduationCap } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Reveal } from "@/components/shared/reveal"
import { SectionHeading } from "@/components/shared/section-heading"
import { SpotlightCard } from "@/components/shared/spotlight-card"
import { experience } from "@/data/experience"

export function Experience() {
  return (
    <section id="experience" className="relative px-4 py-24">
      <div className="mx-auto max-w-4xl">
        <SectionHeading eyebrow="Experience" title="Where I've been" subtitle="Two and a half years of shipping internal tools used day to day." />

        <ol className="relative space-y-8 border-l border-purple-400/25 pl-8 md:pl-10">
          {experience.map((item, i) => {
            const Icon = item.type === "work" ? Briefcase : GraduationCap
            return (
              <Reveal as="li" key={item.title + item.period} delay={i * 60} className="relative">
                <span className="absolute -left-[2.85rem] top-6 flex h-8 w-8 items-center justify-center rounded-full border border-purple-400/40 bg-[#1a1240] text-purple-200 shadow-[0_0_18px_rgba(168,85,247,0.35)] md:-left-[3.35rem]">
                  <Icon className="h-4 w-4" />
                </span>
                <SpotlightCard className="p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="text-xl font-semibold text-white">{item.title}</h3>
                    <span className="text-sm font-medium text-purple-300">{item.period}</span>
                  </div>
                  <p className="mb-3 text-purple-200/80">{item.org}</p>
                  <ul className="list-disc space-y-1.5 pl-5 text-[0.95rem] leading-relaxed text-slate-300 marker:text-purple-400">
                    {item.bullets.map((b) => (
                      <li key={b.slice(0, 30)}>{b}</li>
                    ))}
                  </ul>
                  {item.tags && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {item.tags.map((t) => (
                        <Badge key={t} variant="outline" className="border-purple-400/30 bg-purple-500/10 text-purple-200">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  )}
                </SpotlightCard>
              </Reveal>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
