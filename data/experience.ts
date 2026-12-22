export type TimelineItem = {
  title: string
  org: string
  period: string
  type: "work" | "education"
  bullets: string[]
  tags?: string[]
}

export const experience: TimelineItem[] = [
  {
    title: "Full Stack Web Developer Staff",
    org: "Language Center · Pare, Kediri",
    period: "Jun 2025 – Present",
    type: "work",
    tags: ["Laravel", "Go", "PostgreSQL", "React", "Angular", "Vue.js", "n8n", "Metabase"],
    bullets: [
      "Maintain and extend a production registration and billing system (13,000+ registrations and 21,000+ payment records in 12 months, 13 branches): virtual-account bill sync, instalment and down-payment reminders over WhatsApp and email, accounting checks with audit history.",
      "Built a leads dashboard in React on a Go and PostgreSQL service for the CS and sales team, and extended the Laravel lead service with webhook intake and automatic lead labels.",
      "Built Metabase data models and dashboards across multiple databases, Python scripts that consolidate microservice data into one raw dataset, and n8n workflows that send WhatsApp messages through Qontak.",
      "Built Resume Camp reports; developing check-in and cashier terminals in Angular (JWT self check-in, split Cash + QRIS).",
      "Built one Next.js frontend for registration, CS inquiry and landing pages with Meta/TikTok Pixel and CAPI tracking; developing the Kimo Academic frontend in Vue.js.",
    ],
  },
  {
    title: "Full Stack Web Developer, Intern",
    org: "Language Center · Pare, Kediri",
    period: "Jul 2024 – 2025",
    type: "work",
    tags: ["Next.js", "TypeScript", "Laravel", "Tailwind CSS", "Metabase"],
    bullets: [
      "Built the offline registration form in Next.js and TypeScript to reduce registration bottlenecks.",
      "Built the Teacher Specification Management System in Laravel Jetstream and Tailwind CSS.",
      "Wrote Metabase queries for Marketing, Sales and Accounting dashboards and coordinated user testing with other divisions.",
    ],
  },
  {
    title: "B.Eng. Software Engineering",
    org: "Anwar Medika University",
    period: "2025 – Present",
    type: "education",
    bullets: ["Software engineering, database management, system design, web and mobile development. GPA 3.93 (through semester 2)."],
  },
  {
    title: "Software Engineering (RPL)",
    org: "SMK Bhakti Mulia Pare",
    period: "2022 – 2025",
    type: "education",
    bullets: ["Foundations in programming, web development, UI/UX basics and databases. Participant, Himaptika Mathematics Olympiad (UNP Kediri)."],
  },
]
