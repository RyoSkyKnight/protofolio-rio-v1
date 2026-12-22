export type Project = {
  title: string
  description: string
  image?: string
  /** Shown instead of a screenshot when there is none. */
  glyph?: string
  technologies: string[]
  liveUrl?: string
  githubUrl?: string
  status?: "live" | "developing" | "school"
  accent: "violet" | "emerald" | "rose" | "amber" | "cyan" | "blue"
}

// Rules for this list live in PROJECT_KNOWLEDGE.md (local only): no internal system names,
// no usage/impact claims for apps that are not live, no links to private repos.
export const projects: Project[] = [
  {
    title: "Internal Registration & Billing System",
    description:
      "Maintaining and extending the production system behind course registration and payments across 13 branches: virtual-account bill sync, instalment and down-payment reminders by WhatsApp and email, and accounting checks with an audit trail.",
    glyph: "billing",
    technologies: ["Laravel", "Angular", "MySQL", "Docker"],
    status: "live",
    accent: "violet",
  },
  {
    title: "Leads Dashboard",
    description:
      "React dashboard for the CS and sales team with funnels, breakdowns, filters and CSV export, running on Go and PostgreSQL services. Companion Laravel lead service handles webhook intake and automatic lead labels.",
    glyph: "leads",
    technologies: ["React", "Go", "PostgreSQL", "Laravel"],
    status: "live",
    accent: "cyan",
  },
  {
    title: "Unified Registration Frontend",
    description:
      "One Next.js frontend for offline and online registration, CS inquiry and landing pages, with Meta and TikTok Pixel + CAPI tracking, event deduplication and SHA-256 hashed user data.",
    image: "/images/projects/registrasi-offline.webp",
    technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Zod", "Zustand"],
    liveUrl: "https://registrasi.kampunginggris.id/",
    status: "live",
    accent: "emerald",
  },
  {
    title: "Metabase Data Models & n8n Automation",
    description:
      "Data models joining several databases for Marketing and Sales dashboards, Python scripts that merge microservice data into one raw dataset, and n8n workflows that send WhatsApp notifications through Qontak.",
    glyph: "data",
    technologies: ["Metabase", "SQL", "Python", "n8n", "PostgreSQL"],
    status: "live",
    accent: "rose",
  },
  {
    title: "Teacher Specification System",
    description:
      "Centralised teacher data management built during my internship with Laravel Jetstream, Livewire and Tailwind CSS.",
    image: "/images/projects/teacher-management.webp",
    technologies: ["Laravel", "Livewire", "MySQL", "Tailwind CSS", "Alpine.js"],
    githubUrl: "https://github.com/DevKILC/teacher-specification",
    status: "live",
    accent: "blue",
  },
  {
    title: "Kawai AI Discord Bot",
    description:
      "A Discord bot with 76 slash commands, powered by the Gemini API. Public repository with documentation.",
    glyph: "bot",
    technologies: ["Node.js", "Discord API", "Gemini API", "Supabase"],
    githubUrl: "https://github.com/RyoSkyKnight/Kawai-AI-Bot-Discord",
    accent: "violet",
  },
  {
    title: "Kimo Academic Frontend",
    description:
      "Student management frontend with role-based access, weekly scoring, exams and certificates. Currently in development.",
    image: "/images/projects/kimo-academic.webp",
    technologies: ["Vue.js", "Pinia", "Tailwind CSS"],
    status: "developing",
    accent: "rose",
  },
  {
    title: "Cashier App (school final project)",
    description:
      "Web-based cashier for small businesses covering sales, inventory and reporting. Built with Laravel and Livewire.",
    image: "/images/projects/kasir.webp",
    technologies: ["Laravel", "Livewire", "MySQL", "Alpine.js"],
    githubUrl: "https://github.com/RyoSkyKnight/kasir-app-laravel-main",
    status: "school",
    accent: "amber",
  },
]
