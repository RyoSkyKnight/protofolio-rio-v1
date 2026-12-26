import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import "./animations.css"
import { SpaceCursor } from "@/components/shared/space-cursor"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

const description =
  "Portfolio of Satrio Wicaksono, a full stack web developer building internal systems, billing and dashboards with Laravel, Go, Next.js, Vue and Angular."

export const metadata: Metadata = {
  title: "Satrio Wicaksono | Full Stack Web Developer",
  description,
  openGraph: {
    title: "Satrio Wicaksono | Full Stack Web Developer",
    description,
    type: "website",
  },
  twitter: { card: "summary", title: "Satrio Wicaksono | Full Stack Web Developer", description },
}

export const viewport: Viewport = { themeColor: "#0f0d28", colorScheme: "dark" }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body className={`font-sans ${inter.variable} antialiased`}>
        {children}
        <SpaceCursor />
      </body>
    </html>
  )
}
