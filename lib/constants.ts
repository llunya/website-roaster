import { Persona, Intensity, Template } from "./types";

export const PERSONAS: Persona[] = [
  {
    id: "designer",
    name: "Cynical Sr. Designer",
    icon: "📐",
    role: "FAANG Design Veteran",
    quote: "Another design, another day of visual trauma.",
    color: "from-blue-500 to-indigo-600 shadow-blue-950/20",
    bgColor: "bg-blue-950/20 border-blue-900/40 text-blue-300",
  },
  {
    id: "vc",
    name: "Venture Capital Bro",
    icon: "💼",
    role: "Series A Evangelist",
    quote: "Where's the AI? This doesn't look like a bento grid.",
    color: "from-emerald-500 to-teal-600 shadow-emerald-950/20",
    bgColor: "bg-emerald-950/20 border-emerald-900/40 text-emerald-300",
  },
  {
    id: "sis",
    name: "Sarcastic Tech Sis",
    icon: "💻",
    role: "Front-end Meme Dealer",
    quote: "That button spacing has personal beef with me.",
    color: "from-fuchsia-500 to-pink-600 shadow-fuchsia-950/20",
    bgColor: "bg-fuchsia-950/20 border-fuchsia-900/40 text-fuchsia-300",
  },
  {
    id: "ramsay",
    name: "Gordon Ramsay of UX",
    icon: "🍳",
    role: "3 Michelin-star Accessibility Critic",
    quote: "IT'S UX SLOP! The typography is frozen RAW!",
    color: "from-red-500 to-orange-600 shadow-red-950/20",
    bgColor: "bg-red-950/20 border-red-900/40 text-red-300",
  },
];

export const INTENSITIES: Intensity[] = [
  {
    id: "crispy",
    name: "Slightly Crispy",
    icon: "🪵",
    desc: "Gentle constructive feedback. High-quality tips with mild humor.",
    badgeColor:
      "bg-green-500/10 text-green-400 border border-green-500/20 text-xs px-2.5 py-1 rounded-full",
    bgColor: "hover:bg-green-950/10 border-slate-800",
  },
  {
    id: "welldone",
    name: "Well Done",
    icon: "🔥",
    desc: "Sharp, biting design logic. Pointing out structural gaps clearly.",
    badgeColor:
      "bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs px-2.5 py-1 rounded-full",
    bgColor: "hover:bg-amber-950/10 border-slate-800",
  },
  {
    id: "incinerated",
    name: "Incinerated / Flamed",
    icon: "🌋",
    desc: "Ruthless technical brutality. Pure, raw comedy backed by solid design principles.",
    badgeColor:
      "bg-red-500/10 text-red-400 border border-red-500/20 text-xs px-2.5 py-1 rounded-full",
    bgColor: "hover:bg-red-950/10 border-slate-800",
  },
];

export const TEMPLATES: Template[] = [
  {
    name: "Corporate CRM",
    url: "https://enterprise-cloudsolve.io",
    description:
      "A business dashboard with 40-field signup form, generic corporate cliparts of handshakes, and excessive purple gradients.",
    intensity: "welldone",
    persona: "designer",
    previewText: "🏢 Enterprise Slop",
  },
  {
    name: "Crypto Meme Dog",
    url: "https://shibaplant-token.finance",
    description:
      "Flashing rocket banners, 3D coin rotation widgets, neon green highlights, and no clear value proposition.",
    intensity: "incinerated",
    persona: "vc",
    previewText: "🐕 Shiba Web3",
  },
  {
    name: "Vaporwave Synth Portfolio",
    url: "https://vibe-programmer.dev",
    description:
      "A dark portfolio using neon grids, glowing fonts, auto-playing synthwave music, and custom scrollbars.",
    intensity: "crispy",
    persona: "sis",
    previewText: "🎹 Retro scanlines",
  },
];
