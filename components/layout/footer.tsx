import { Github, Instagram, Linkedin, Mail } from "lucide-react"
import { profile, socials } from "@/data/profile"

export function Footer() {
  const links = [
    { href: socials.github, label: "GitHub", Icon: Github },
    { href: socials.linkedin, label: "LinkedIn", Icon: Linkedin },
    { href: socials.email, label: "Email", Icon: Mail },
    { href: socials.instagram, label: "Instagram", Icon: Instagram },
  ]
  return (
    <footer className="border-t border-white/10 px-4 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
        <p className="text-sm text-purple-200/70">
          © {new Date().getFullYear()} {profile.name}. Built with Next.js, Tailwind CSS and a bit of stardust.
        </p>
        <ul className="flex gap-3">
          {links.map(({ href, label, Icon }) => (
            <li key={label}>
              <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" aria-label={label} className="glass block rounded-full p-2.5 text-purple-200 transition hover:text-white hover:border-purple-400/40">
                <Icon className="h-4 w-4" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
