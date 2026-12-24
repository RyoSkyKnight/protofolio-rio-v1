# protofolio-rio-v1

Personal portfolio of Satrio Wicaksono (Full Stack Web Developer). Dark space theme, scroll sections, and a built-in canvas shooter ("Star Shooter").

**Stack:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS 4, lucide-react. No game or animation libraries.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # tsc --noEmit
npm run build && npm start
```

## Structure

```
app/                 layout (metadata), page, globals.css (theme tokens), animations.css (keyframes)
components/
  background/        space-background (aurora + canvas starfield), planet
  layout/            site-nav (scroll-spy, progress bar), footer
  sections/          hero, about, experience, skills, projects, contact
  game/              star-shooter overlay, engine (pure TS), entities, input hook, launcher context
  shared/            reveal, spotlight-card, marquee, typing-animation, section-heading
  ui/                button, card, badge
data/                all copy: profile, experience, skills, projects
public/images/       avatar + project screenshots (WebP)
```

## Editing content

Text lives in `data/`, not in components:

- `data/profile.ts`: name, headline, about, contact, social links, hero stats
- `data/experience.ts`: work and education timeline
- `data/skills.ts`: skill groups and the tech marquee
- `data/projects.ts`: project cards (add a screenshot to `public/images/projects/` or use a `glyph`)

## Star Shooter

Open with the **Play** button in the navbar or hero. Mouse / touch to move (hold to rapid fire), WASD / arrows + Space on keyboard, `P` to pause, `Esc` to quit. High score is stored in `localStorage`.

Destroy meteors and enemies to drop buffs: permanent upgrades (damage, bullet size, fire rate, speed), timed power-ups (spread shot, rapid fire, homing missiles, drones, laser, magnet) and instant ones (shield, repair, bomb, nova, ship upgrade). Enemies shoot, dive, lay mines or launch drones; every 5th wave is a boss. HP, shield and enemy/boss health bars are shown on screen.

The game lives in `components/game/` (all balance numbers in `config.ts`), is lazy-loaded, and does not affect first page load.
