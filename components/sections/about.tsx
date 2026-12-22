import { Briefcase, GraduationCap, MapPin, Sparkles } from "lucide-react"
import { Reveal } from "@/components/shared/reveal"
import { SectionHeading } from "@/components/shared/section-heading"
import { SpotlightCard } from "@/components/shared/spotlight-card"
import { Marquee } from "@/components/shared/marquee"
import { marqueeTech } from "@/data/skills"
import { profile } from "@/data/profile"

export function About() {
  return (
    <section id="about" className="relative px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="About" title="Builder of internal systems" subtitle={profile.headline} />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
          <Reveal className="md:col-span-4">
            <SpotlightCard className="h-full p-7">
              <Sparkles className="mb-4 h-6 w-6 text-purple-300" />
              {profile.about.map((p) => (
                <p key={p.slice(0, 20)} className="mb-3 text-lg leading-relaxed text-slate-200 last:mb-0">
                  {p}
                </p>
              ))}
            </SpotlightCard>
          </Reveal>

          <Reveal delay={80} className="md:col-span-2">
            <SpotlightCard className="h-full p-7">
              <MapPin className="mb-4 h-6 w-6 text-cyan-300" />
              <h3 className="mb-1 font-semibold text-white">Based in</h3>
              <p className="text-purple-200/80">{profile.location}</p>
              <p className="text-sm text-purple-200/60">Working in {profile.workLocation}</p>
            </SpotlightCard>
          </Reveal>

          <Reveal delay={60} className="md:col-span-3">
            <SpotlightCard className="h-full p-7">
              <Briefcase className="mb-4 h-6 w-6 text-violet-300" />
              <h3 className="mb-1 font-semibold text-white">What I work on</h3>
              <ul className="space-y-1.5 text-purple-200/80">
                <li>Registration, billing and payment reminders</li>
                <li>Leads dashboards and CS tooling</li>
                <li>Data models, Metabase and n8n automation</li>
                <li>Ad tracking: Meta and TikTok Pixel + CAPI</li>
              </ul>
            </SpotlightCard>
          </Reveal>

          <Reveal delay={120} className="md:col-span-3">
            <SpotlightCard className="h-full p-7">
              <GraduationCap className="mb-4 h-6 w-6 text-blue-300" />
              <h3 className="mb-1 font-semibold text-white">Studying</h3>
              <p className="text-purple-200/80">B.Eng. Software Engineering, Anwar Medika University</p>
              <p className="text-sm text-purple-200/60">Languages: Bahasa Indonesia (native), English (basic to working)</p>
            </SpotlightCard>
          </Reveal>
        </div>

        <Reveal className="mt-10">
          <Marquee items={marqueeTech} />
        </Reveal>
      </div>
    </section>
  )
}
