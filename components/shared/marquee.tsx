export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items]
  return (
    <div
      className="relative overflow-hidden py-4 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]"
      aria-label={`Technologies: ${items.join(", ")}`}
    >
      <ul className="animate-marquee flex w-max gap-3" aria-hidden>
        {row.map((t, i) => (
          <li key={i} className="glass rounded-full px-5 py-2 text-sm font-medium text-purple-100/90 whitespace-nowrap">
            {t}
          </li>
        ))}
      </ul>
    </div>
  )
}
