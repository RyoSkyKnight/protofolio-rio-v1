import { Github, Linkedin, Mail, MapPin, MessageCircle } from "lucide-react"
import { Reveal } from "@/components/shared/reveal"
import { SectionHeading } from "@/components/shared/section-heading"
import { SpotlightCard } from "@/components/shared/spotlight-card"
import { profile, socials } from "@/data/profile"

const items = [
  { Icon: Mail, label: "Email", value: profile.email, href: socials.email },
  { Icon: MessageCircle, label: "WhatsApp", value: profile.whatsappLabel, href: socials.whatsapp },
  { Icon: Linkedin, label: "LinkedIn", value: "satrio-wicaksono", href: socials.linkedin },
  { Icon: Github, label: "GitHub", value: "RyoSkyKnight", href: socials.github },
]

export function Contact() {
  return (
    <section id="contact" className="relative px-4 py-24">
      <div className="mx-auto max-w-4xl">
        <SectionHeading eyebrow="Contact" title="Let's build something" subtitle={`${profile.availability}. Say hello and I'll get back to you.`} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {items.map(({ Icon, label, value, href }, i) => (
            <Reveal key={label} delay={(i % 2) * 70}>
              <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="block">
                <SpotlightCard className="p-5" contentClassName="flex items-center gap-4">
                  <span className="shrink-0 rounded-xl bg-gradient-to-br from-purple-500/30 to-blue-500/30 p-3 text-purple-100">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-sm text-purple-300/80">{label}</span>
                    <span className="block font-medium text-white">{value}</span>
                  </span>
                </SpotlightCard>
              </a>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-8 text-center">
          <p className="inline-flex items-center gap-2 text-sm text-purple-200/70">
            <MapPin className="h-4 w-4" /> {profile.location}, working in {profile.workLocation}
          </p>
        </Reveal>
      </div>
    </section>
  )
}
