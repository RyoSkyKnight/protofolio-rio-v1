"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Image from "next/image"
import teacherManegement from "./images/teacher-management.png"
import registrasiOffline from "./images/registrasi-offline.png"
import kimoAcademic from "./images/kimo-academic.png"
import kasir from "./images/kasir.png"

const ExternalLinkIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
    />
  </svg>
)

const GithubIcon = () => (
  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-6.627-5.373-12-12-12z" />
  </svg>
)

const projects = [
  {
    title: "Teacher management system for Language Center",
    description:
      "A comprehensive platform for managing language courses, students, and instructors. Built with Laravel Blade for a seamless user experience.",
    image: teacherManegement,
    technologies: ["Laravel", "Blade", "MySQL", "Tailwind CSS", "Alpine.js", "Livewire"],
    liveUrl: "https://teacher.kampunginggrislc.com/",
    githubUrl: "https://github.com/DevKILC/teacher-specification",
    gradient: "from-blue-500/20 via-purple-500/15 to-cyan-500/20",
    hoverGradient: "hover:from-blue-400/30 hover:via-purple-400/25 hover:to-cyan-400/30",
  },
  {
    title: "Registration Offline Course for Language Center",
    description:
      "A user-friendly registration system for offline language courses, featuring real-time updates and secure data handling. Built with Next.js and Tailwind CSS.",
    image: registrasiOffline,
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Zod", "React Hook Form", "zustand"],
    liveUrl: "https://registrasi.kampunginggris.id/",
    githubUrl: "https://github.com/DevKILC/Registration-Member-Offline-v2",
    gradient: "from-green-500/20 via-emerald-500/15 to-teal-500/20",
    hoverGradient: "hover:from-green-400/30 hover:via-emerald-400/25 hover:to-teal-400/30",
  },
  {
    title: "Kimo Akademic V2 for Language Center ( FRONTEND ) - Student Management System",
    description:
      "A modern student management system for language centers, offering features like course scheduling, attendance tracking, teacher management, scoring, performance analytics, est. Built with Vue.js and Tailwind CSS.",
    image: kimoAcademic,
    technologies: ["Vue.js", "Javascript", "Pinia", "Tailwind CSS"],
    liveUrl: "https://kimo-academic-testing.developmentlc.lat/",
    githubUrl: "https://github.com/RyoSkyKnight/kimo-academic-v2",
    gradient: "from-purple-500/20 via-pink-500/15 to-rose-500/20",
    hoverGradient: "hover:from-purple-400/30 hover:via-pink-400/25 hover:to-rose-400/30",
  },
  {
    title: "Kasir Management System - Final Project for School",
    description:
      "A Website-based cashier management system that streamlines sales, inventory product management, and reporting for small businesses. Built with Laravel Livewire for better performance.",
    image: kasir,
    technologies: ["Laravel", "Livewire", "MySQL", "Tailwind CSS", "Alpine.js"],
    liveUrl: "#",
    githubUrl: "#",
    gradient: "from-orange-500/20 via-amber-500/15 to-yellow-500/20",
    hoverGradient: "hover:from-orange-400/30 hover:via-amber-400/25 hover:to-yellow-400/30",
  },
  {
    title: "Metabase Dashboard for Lead and Revenue Analytics",
    description:
      "A custom analytics dashboard built with Metabase to visualize lead generation and revenue metrics, enabling data-driven decision-making.",
    image: "/lms-dashboard.png",
    technologies: ["Metabase", "SQL", "PostgreSQL", "Data Visualization"],
    liveUrl: "#",
    githubUrl: "#",
    gradient: "from-pink-500/20 via-purple-500/15 to-violet-500/20",
    hoverGradient: "hover:from-pink-400/30 hover:via-purple-400/25 hover:to-violet-400/30",
  },
]

export function ProjectsSection() {
  return (
    <section className="py-20 px-4 relative">
      {/* Neptune - moved to right */}
      <div className="absolute right-10 top-40 w-[28rem] h-[28rem] animate-float-slow opacity-50">
        <div className="relative w-full h-full">
          {/* Neptune Body */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[32rem] h-[32rem] rounded-full 
                    bg-gradient-to-br from-blue-400/70 via-blue-600/60 to-blue-900/70 shadow-2xl
                    ring-1 ring-blue-300/20 animate-float-gentle overflow-hidden">
            {/* Atmospheric bands */}
            <div className="absolute inset-0 rounded-full 
                      bg-gradient-to-l from-blue-950/40 via-transparent to-transparent mix-blend-multiply"></div>

            {/* Storm bands (horizontal) */}
            <div className="absolute left-[-5%] top-[25%] w-[110%] h-8 rounded-full bg-blue-300/20 blur-md" />
            <div className="absolute left-[-5%] top-[45%] w-[110%] h-12 rounded-full bg-blue-400/25 blur-lg" />
            <div className="absolute left-[-5%] top-[65%] w-[110%] h-6 rounded-full bg-blue-300/15 blur-md" />

            {/* Great Dark Spot */}
            <div
              className="absolute top-[35%] right-[20%] w-24 h-32 rounded-[45%] bg-blue-950/60 blur-sm rotate-12"
            />

            {/* Atmospheric swirls */}
            <div className="absolute top-[20%] left-[30%] w-16 h-16 rounded-full bg-blue-200/10 blur-md" />
            <div className="absolute bottom-[25%] left-[15%] w-20 h-20 rounded-full bg-blue-300/15 blur-lg" />
            <div className="absolute top-[55%] right-[25%] w-12 h-12 rounded-full bg-blue-100/10 blur-md" />

            {/* Cloud details */}
            <div className="absolute inset-0 backdrop-contrast-110 backdrop-brightness-105 rounded-full"></div>
          </div>

          {/* Soft blue glow aura */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-blue-400/15 rounded-full blur-3xl animate-pulse-glow" />

          {/* Floating particles */}
          <div className="absolute top-6 left-8 w-1.5 h-1.5 bg-blue-200/60 rounded-full animate-float-particle" />
          <div className="absolute bottom-10 right-12 w-1 h-1 bg-blue-300/50 rounded-full animate-float-particle-slow" style={{ animationDelay: '1s' }} />
          <div className="absolute top-24 right-6 w-1.5 h-1.5 bg-blue-100/40 rounded-full animate-float-particle-fast" style={{ animationDelay: '2s' }} />
        </div>
      </div>

      {/* Venus - moved to left */}
      <div className="absolute left-10 bottom-20 animate-planet-float-medium opacity-0">
        <div className="relative w-[10rem] h-[10rem]">
          {/* Venus body */}
          <div className="absolute inset-0 rounded-full overflow-hidden shadow-2xl ring-1 ring-orange-200/20
                        bg-gradient-to-br from-orange-200 via-yellow-300 to-orange-400
                        animate-float-gentle">
            {/* Atmospheric haze */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-l from-orange-600/30 via-transparent to-transparent mix-blend-multiply" />

            {/* Thick sulfuric clouds (swirling patterns) */}
            <div className="absolute left-[10%] top-[20%] w-20 h-16 bg-yellow-200/40 rounded-[50%] rotate-12 blur-md" />
            <div className="absolute right-[15%] top-[35%] w-16 h-12 bg-orange-300/35 rounded-[45%] -rotate-6 blur-md" />
            <div className="absolute left-[20%] bottom-[25%] w-18 h-14 bg-yellow-300/30 rounded-[48%] rotate-6 blur-md" />

            {/* Atmospheric bands */}
            <div className="absolute left-[-10%] top-[40%] w-[120%] h-5 rounded-full bg-orange-200/20 blur-lg animate-[cloudslide_20s_linear_infinite]" />
            <div className="absolute left-[-15%] top-[55%] w-[130%] h-4 rounded-full bg-yellow-200/25 blur-lg animate-[cloudslide_24s_linear_infinite]" />
            <div className="absolute left-[-8%] top-[30%] w-[115%] h-3 rounded-full bg-orange-300/15 blur-md animate-[cloudslide_28s_linear_infinite]" />

            {/* Hot spots (subtle) */}
            <div className="absolute top-[15%] right-[20%] w-8 h-8 rounded-full bg-orange-400/30 blur-sm" />
            <div className="absolute bottom-[20%] left-[25%] w-10 h-10 rounded-full bg-yellow-400/25 blur-md" />
          </div>

          {/* Warm glow */}
          <div className="absolute inset-0 rounded-full bg-orange-300/20 blur-2xl animate-pulse-glow" />
        </div>

        {/* Tiny stars around */}
        <div className="absolute -top-2 -left-3 w-1 h-1 bg-orange-100/70 rounded-full animate-float-particle" />
        <div className="absolute -bottom-1 -right-4 w-1 h-1 bg-yellow-200/60 rounded-full animate-float-particle-slow" style={{ animationDelay: "1s" }} />
        <div className="absolute -top-5 right-6 w-1.5 h-1.5 bg-orange-200/60 rounded-full animate-float-particle-fast" style={{ animationDelay: "2s" }} />
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Featured Projects</h2>
          <p className="text-xl text-purple-200 max-w-2xl mx-auto">
            A showcase of my recent work and creative solutions
          </p>
        </div>

        <div className="flex flex-col gap-6">
          {/* First row - 3 cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.slice(0, 3).map((project, index) => (
              <Card
                key={project.title}
                className={`group animate-float-gentle-slow hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 overflow-hidden border border-white/20 bg-gradient-to-br from-slate-800/70 via-purple-900/50 to-blue-900/60 ${project.hoverGradient} backdrop-blur-md hover:border-purple-300/40`}
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="relative z-10">
                  <div className="relative overflow-hidden">
                    <Image
                      src={project.image || "/placeholder.svg"}
                      alt={project.title}
                      width={500}
                      height={300}
                      className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="bg-slate-800/90 backdrop-blur-sm hover:bg-slate-700/95 text-white border border-slate-600/50"
                        >
                          <ExternalLinkIcon />
                          <span className="ml-1">Live</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="bg-slate-800/90 backdrop-blur-sm border-slate-600/50 text-white hover:bg-slate-700/95"
                        >
                          <GithubIcon />
                          <span className="ml-1">Code</span>
                        </Button>
                      </div>
                    </div>
                  </div>

                  <CardHeader>
                    <h3 className="text-xl font-semibold text-white group-hover:text-purple-200 transition-colors pt-4">
                      {project.title}
                    </h3>
                  </CardHeader>

                  <CardContent className="pt-0">
                    <p className="text-gray-100 mb-4 leading-relaxed">{project.description}</p>

                    <div className="flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <Badge
                          key={tech}
                          variant="outline"
                          className="text-xs bg-slate-800/90 text-white border-slate-600/50 hover:bg-slate-700/95 hover:text-white transition-colors backdrop-blur-sm font-medium"
                        >
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>

          {/* Second row - 2 cards centered */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto w-full">
            {projects.slice(3, 5).map((project, index) => (
              <Card
                key={project.title}
                className={`group animate-float-gentle-slow hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 overflow-hidden border border-white/20 bg-gradient-to-br from-slate-800/70 via-purple-900/50 to-blue-900/60 ${project.hoverGradient} backdrop-blur-md hover:border-purple-300/40`}
                style={{ animationDelay: `${(index + 3) * 150}ms` }}
              >
                <div className="relative z-10">
                  <div className="relative overflow-hidden">
                    <Image
                      src={project.image || "/placeholder.svg"}
                      alt={project.title}
                      width={500}
                      height={300}
                      className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="bg-slate-800/90 backdrop-blur-sm hover:bg-slate-700/95 text-white border border-slate-600/50"
                        >
                          <ExternalLinkIcon />
                          <span className="ml-1">Live</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="bg-slate-800/90 backdrop-blur-sm border-slate-600/50 text-white hover:bg-slate-700/95"
                        >
                          <GithubIcon />
                          <span className="ml-1">Code</span>
                        </Button>
                      </div>
                    </div>
                  </div>

                  <CardHeader>
                    <h3 className="text-xl font-semibold text-white group-hover:text-purple-200 transition-colors pt-4">
                      {project.title}
                    </h3>
                  </CardHeader>

                  <CardContent className="pt-0">
                    <p className="text-gray-100 mb-4 leading-relaxed">{project.description}</p>

                    <div className="flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <Badge
                          key={tech}
                          variant="outline"
                          className="text-xs bg-slate-800/90 text-white border-slate-600/50 hover:bg-slate-700/95 hover:text-white transition-colors backdrop-blur-sm font-medium"
                        >
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}