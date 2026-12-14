export interface JourneyEntry {
  id: string;
  year: string;
  title: string;
  description: string;
  tag?: string;
  highlight?: boolean;
}

/** Learning and development journey, derived from the supplied CV. */
export const journey: readonly JourneyEntry[] = [
  {
    id: "jrn-olevel",
    year: "2020",
    title: "A strong academic foundation",
    description:
      "Completed the G.C.E. Ordinary Level examination at Kegalu Vidyalaya with A grades in Mathematics and ICT — the subjects that pointed me towards technology.",
    tag: "School",
  },
  {
    id: "jrn-diploma",
    year: "2021 — 2022",
    title: "First steps into digital tools",
    description:
      "Diploma Course in Computer Science at SLTCA covering MS Office, Adobe Photoshop, video editing and graphic design — building the creative side of my skill set.",
    tag: "Diploma",
  },
  {
    id: "jrn-alevel",
    year: "2023",
    title: "Mathematics stream",
    description:
      "Completed the G.C.E. Advanced Level examination in the Mathematics Stream, with results in Mathematics, ICT and Physics.",
    tag: "A/L",
  },
  {
    id: "jrn-nibm",
    year: "2024",
    title: "Diving into network engineering",
    description:
      "Began the Higher National Diploma in Network Engineering at NIBM — Cisco Packet Tracer, troubleshooting, real-world devices, system administration and Linux.",
    tag: "NIBM",
    highlight: true,
  },
  {
    id: "jrn-webdev",
    year: "2026",
    title: "Turning to web development",
    description:
      "Certificate Course in Web Development at Ideacade Campus — WordPress, WooCommerce and Figma applied to real-world projects, and the decision to build my career around full-stack web development.",
    tag: "Ideacade",
    highlight: true,
  },
  {
    id: "jrn-work",
    year: "2026",
    title: "Selected work",
    description:
      "Building and publishing real projects: the Ceylon Brew House café site, this personal portfolio and an independent cybersecurity research platform.",
    tag: "Projects",
    highlight: true,
  },
];
