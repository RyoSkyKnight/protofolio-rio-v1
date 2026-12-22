import { SpaceBackground } from "@/components/background/space-background"
import { GameProvider } from "@/components/game/game-launcher"
import { Footer } from "@/components/layout/footer"
import { SiteNav } from "@/components/layout/site-nav"
import { About } from "@/components/sections/about"
import { Contact } from "@/components/sections/contact"
import { Experience } from "@/components/sections/experience"
import { Hero } from "@/components/sections/hero"
import { Projects } from "@/components/sections/projects"
import { Skills } from "@/components/sections/skills"

export default function Home() {
  return (
    <GameProvider>
      <SpaceBackground />
      <SiteNav />
      <main className="relative text-foreground">
        <Hero />
        <About />
        <Experience />
        <Skills />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </GameProvider>
  )
}
