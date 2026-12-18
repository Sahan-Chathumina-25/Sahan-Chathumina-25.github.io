import { db, rowToProject, insertProject } from "../src/db.js";

const seedProjects = [
  {
    id: "prj-001",
    title: "Ceylon Brew House",
    slug: "ceylon-brew-house",
    summary:
      "An academic WordPress and WooCommerce café website for a luxury Sri Lankan café.",
    description:
      "An academic website development project for a luxury Sri Lankan café, built using WordPress, Elementor and WooCommerce. Includes responsive layouts and online shopping functionality.",
    thumbnail: "/images/projects/ceylon-brew-house.webp",
    gallery: [
      "/images/projects/ceylon-brew-house.webp",
      "/images/projects/ceylon-brew-house-2.webp",
    ],
    categories: ["cafe-restaurant", "ecommerce"],
    technologies: ["WordPress", "Elementor", "WooCommerce"],
    type: "Academic Project",
    liveUrl: "https://ceylonbrewhouse.cfd/",
    caseStudy: {
      overview:
        "A luxury Sri Lankan café brand taken from brief to a working online presence. The site presents the café identity, menu and atmosphere through responsive Elementor layouts, while WooCommerce handles the online shopping flow — product browsing through to checkout.",
    },
    featured: true,
    status: "published",
  },
  {
    id: "prj-002",
    title: "Personal Portfolio",
    slug: "personal-portfolio",
    summary:
      "My personal web development portfolio presenting professional identity, skills and selected work.",
    description:
      "A personal website project focused on presenting professional identity, development skills and selected work.",
    thumbnail: "/images/projects/personal-portfolio.webp",
    gallery: [
      "/images/projects/personal-portfolio.webp",
      "/images/projects/personal-portfolio-2.webp",
    ],
    categories: ["personal-portfolio"],
    technologies: ["Next.js", "TypeScript", "Tailwind CSS"],
    type: "Personal Project",
    liveUrl: "https://sahancs.dev/",
    caseStudy: {
      overview:
        "A responsive portfolio website showcasing skills, projects and professional background — designed and developed end to end as the centrepiece of my own professional identity, from art direction and typography through to build, accessibility and deployment.",
    },
    featured: true,
    status: "published",
  },
  {
    id: "prj-003",
    title: "Cybersecurity Research Platform",
    slug: "cybersecurity-research-platform",
    summary: "An independent technical research and documentation platform.",
    description:
      "A platform documenting cybersecurity research, vulnerability analysis and technical findings.",
    thumbnail: "/images/projects/cybersecurity-research-platform.webp",
    gallery: [
      "/images/projects/cybersecurity-research-platform.webp",
      "/images/projects/cybersecurity-research-platform-2.webp",
    ],
    categories: ["other-web-applications"],
    technologies: ["Jekyll", "GitHub Pages"],
    type: "Independent Research Project",
    liveUrl: "https://research.sahancs.is-a.dev/",
    caseStudy: {
      overview:
        "A documentation platform for independent security research — source-code audits, vulnerability analysis and technical findings published as structured, readable reports for a technical audience.",
    },
    featured: true,
    status: "published",
  },
];

let inserted = 0;
for (const project of seedProjects) {
  const existing = db
    .prepare("SELECT id FROM projects WHERE slug = ?")
    .get(project.slug);
  if (existing) {
    console.log(`Skip (exists): ${project.slug}`);
    continue;
  }
  insertProject(project);
  inserted += 1;
  console.log(`Seeded: ${project.slug}`);
}

const total = db.prepare("SELECT COUNT(*) AS n FROM projects").get().n;
console.log(`Done. Inserted ${inserted}, total projects in DB: ${total}.`);
