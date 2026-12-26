import type { PostCategory, PostFormat, PostLanguage, ProjectItem } from "./types";

export const SITE = {
  name: "Gyaneshor Singh",
  shortName: "Gyaneshor",
  handle: "@gyaneshorsingh1",
  url: "https://www.gyaneshor.com.np",
  title: "Gyaneshor Singh — Developer & Youth Voice Creator",
  description:
    "Full-stack MERN & Next.js developer and content creator sharing practical software engineering guides, build logs, and sharp youth-voice perspectives from Nepal.",
  location: "Nepal",
  email: "gyaneshor4@gmail.com",
  phone: "+977-9811010510",
  whatsapp: "https://wa.me/9779811010510",
  avatar: "/images/avatar.png",
  ogImage: "/images/og-image.jpg",
  contactEndpoint:
    "https://script.google.com/macros/s/AKfycbzL2IriTIpqRFGSeMOmHCX5jHOSnk6-wcWdIMc-DXyZbukN8JLeUfG_vEzeru2_t6Oj5Q/exec",
  socials: [
    {
      label: "GitHub",
      href: "https://github.com/gyaneshorsingh1",
      handle: "gyaneshorsingh1",
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/gyaneshor-prasad-singh/",
      handle: "gyaneshor-prasad-singh",
    },
    {
      label: "TikTok",
      href: "https://www.tiktok.com/@gyaneshorsingh",
      handle: "@gyaneshorsingh",
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/gyaneshor_singh/",
      handle: "@gyaneshor_singh",
    },
    {
      label: "Facebook",
      href: "https://www.facebook.com/gyaneshor1/",
      handle: "gyaneshor1",
    },
  ],
} as const;

export const CATEGORIES: Record<
  PostCategory,
  { label: string; shortLabel: string; description: string; tone: "cobalt" | "vermilion" | "emerald" | "amber" }
> = {
  development: {
    label: "Development",
    shortLabel: "Dev",
    description: "Full-stack architecture, Next.js, MERN builds, performance, and real engineering lessons.",
    tone: "cobalt",
  },
  "youth-voice": {
    label: "Youth Voice",
    shortLabel: "Youth Voice",
    description: "Civic awareness, student realities, digital culture, and honest perspectives from Nepal's young generation.",
    tone: "vermilion",
  },
  tutorials: {
    label: "Tutorials",
    shortLabel: "Tutorial",
    description: "Step-by-step developer walkthroughs, tooling workflows, and reusable code recipes.",
    tone: "emerald",
  },
  essays: {
    label: "Essays",
    shortLabel: "Essay",
    description: "Long-form creator notes, commentary, and lessons learned while building in public.",
    tone: "amber",
  },
};

export const FORMAT_LABELS: Record<PostFormat, string> = {
  article: "Article",
  video: "Video Essay",
  reel: "Reel Note",
  guide: "Guide",
};

export const LANGUAGE_LABELS: Record<PostLanguage, string> = {
  en: "English",
  ne: "नेपाली",
  bilingual: "EN / नेपाली",
};

export const SKILLS = [
  "Next.js",
  "React.js",
  "TypeScript",
  "Node.js",
  "Express.js",
  "MongoDB",
  "JavaScript (ES6+)",
  "Tailwind CSS",
  "HTML5 & CSS3",
  "REST APIs",
  "Git & GitHub",
  "SEO Optimization",
  "Python",
  "Content Creation",
  "C & Java (Basics)",
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "maasparsh",
    title: "MaaSparsh",
    tagline: "Ayurveda & Wellness E-Commerce Platform",
    description:
      "A full-stack e-commerce storefront featuring product catalogs, category filtering, shopping cart state management, streamlined checkout, responsive UI across devices, and technical SEO optimization.",
    url: "https://maasparsh.com",
    stack: ["MongoDB", "Express.js", "React.js", "Node.js", "CSS3", "SEO"],
    year: "2025",
    category: "Full-Stack E-Commerce",
    accent: "cobalt",
  },
  {
    id: "rarerobo",
    title: "Rare Robo",
    tagline: "AI & Robotics Showcase Platform",
    description:
      "An interactive web experience presenting robotics and AI-driven solutions with crisp visual storytelling, fluid responsiveness, and clean component architecture.",
    url: "https://rarerobo.netlify.app",
    stack: ["React.js", "JavaScript", "CSS3", "Responsive UI"],
    year: "2025",
    category: "Interactive Web",
    accent: "vermilion",
  },
  {
    id: "mountvita",
    title: "MountVita",
    tagline: "Digital Service Provider Platform",
    description:
      "A service marketplace landing and registration experience built to help users discover digital services, internships, and platform offerings with clean navigation.",
    url: "https://mockvita.com/",
    image: "/images/projects/mountvita.png",
    stack: ["HTML5", "CSS3", "JavaScript", "UI Design"],
    year: "2024",
    category: "Web Platform",
    accent: "slate",
  },
  {
    id: "weatherapp",
    title: "Weather App",
    tagline: "Real-Time Forecast & City Search",
    description:
      "A live weather dashboard powered by OpenWeather API featuring instant city search, current temperature, humidity, wind speed, and a 5-day forecast layout.",
    url: "https://gyaneshorsingh1.github.io/weatherapp/",
    repoUrl: "https://github.com/gyaneshorsingh1/weatherapp",
    image: "/images/projects/weatherapp.png",
    stack: ["JavaScript", "OpenWeather API", "HTML5", "CSS3"],
    year: "2024",
    category: "API Integration",
    accent: "cobalt",
  },
  {
    id: "tempconverter",
    title: "Temperature Converter",
    tagline: "Instant Unit Conversion Utility",
    description:
      "A lightweight, zero-latency browser utility for real-time Celsius and Fahrenheit conversion built with clean vanilla JavaScript event handling.",
    url: "https://gyaneshorsingh1.github.io/tempconverter/",
    repoUrl: "https://github.com/gyaneshorsingh1/tempconverter",
    image: "/images/projects/tempconverter.png",
    stack: ["HTML5", "CSS3", "JavaScript"],
    year: "2024",
    category: "Micro Utility",
    accent: "slate",
  },
];
