import { Reveal } from "./reveal"

export function SectionHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <Reveal className="text-center mb-14">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-purple-300/80 mb-3">{eyebrow}</p>
      <h2 className="text-4xl md:text-5xl font-bold text-white">{title}</h2>
      {subtitle && <p className="mt-4 text-lg text-purple-200/80 max-w-2xl mx-auto">{subtitle}</p>}
    </Reveal>
  )
}
