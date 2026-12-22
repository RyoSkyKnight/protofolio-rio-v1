export type SkillGroup = {
  title: string
  icon: "frontend" | "backend" | "data" | "tracking" | "tools" | "devops" | "ai"
  items: string[]
  note?: string
}

export const skillGroups: SkillGroup[] = [
  { title: "Frontend", icon: "frontend", items: ["Next.js", "React", "Vue.js", "Angular", "TypeScript", "JavaScript", "Tailwind CSS", "HTML / CSS"] },
  { title: "Backend", icon: "backend", items: ["Laravel", "PHP", "Go", "Python", "REST APIs"] },
  { title: "Data & Automation", icon: "data", items: ["MySQL", "PostgreSQL", "Metabase", "n8n"] },
  { title: "Tracking", icon: "tracking", items: ["Meta Pixel + CAPI", "TikTok Pixel + CAPI", "Google Analytics", "Clarity"] },
  { title: "Tools", icon: "tools", items: ["Git", "Docker", "Jira"] },
  {
    title: "DevOps (basic)",
    icon: "devops",
    items: ["Docker", "CapRover", "RunCloud", "GitLab"],
    note: "Working knowledge, deploy use",
  },
  { title: "AI Tools", icon: "ai", items: ["Claude Code", "Gemini CLI"], note: "Used for coding, debugging and code review" },
]

/** Single row for the tech marquee. */
export const marqueeTech = [
  "Laravel", "Go", "Next.js", "React", "Vue.js", "Angular", "TypeScript", "Tailwind CSS",
  "PostgreSQL", "MySQL", "Metabase", "n8n", "Docker", "Python", "Meta CAPI", "TikTok CAPI",
]
