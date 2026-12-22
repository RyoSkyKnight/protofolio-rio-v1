export const profile = {
  name: "Satrio Wicaksono",
  nickname: "Rio",
  role: "Full Stack Web Developer",
  headline: "Internal systems, billing & dashboards",
  typedTexts: ["Satrio Wicaksono", "Teamworks Is A Universe", "Hi, I am Rio"],
  summary:
    "I build the internal systems behind registration, payments, check-in and the academic side of a language school: Laravel and Go on the backend, Next.js, Vue.js and Angular on the frontend.",
  about: [
    "Full stack web developer with 2.5+ years of experience at Language Center in Pare, Kediri. I work on registration and billing, leads dashboards, data models in Metabase and n8n automations, and I coordinate requirements and user testing with other divisions.",
    "I have presented data analysis (data flow, chart types, how the numbers are calculated) to the Board of Directors, and I am comfortable talking to non-technical teams.",
  ],
  location: "Jombang, Indonesia",
  workLocation: "Pare, Kediri",
  availability: "Open to full stack / web developer roles",
  email: "satriowicsk@gmail.com",
  // wa.me needs digits only, with country code and no leading 0 or +
  whatsapp: "62881010938955",
  whatsappLabel: "+62 881-0109-38955",
  stats: [
    { value: "2.5+", label: "years building" },
    { value: "13", label: "branches served" },
    { value: "13k+", label: "registrations / year" },
    { value: "21k+", label: "payment records / year" },
  ],
} as const

export const socials = {
  github: "https://github.com/RyoSkyKnight",
  linkedin: "https://www.linkedin.com/in/satrio-wicaksono-60b14a335",
  instagram: "https://www.instagram.com/rio_mario56/",
  email: `mailto:${profile.email}`,
  whatsapp: `https://wa.me/${profile.whatsapp}?text=${encodeURIComponent("Hello, I would like to get in touch with you!")}`,
} as const
