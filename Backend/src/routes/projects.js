import { Router } from "express";
import { randomUUID } from "node:crypto";
import { db, rowToProject, insertProject } from "../db.js";
import { requireAuth } from "../auth.js";

export const projectsRouter = Router();

const PROJECT_FIELDS = [
  "title",
  "slug",
  "summary",
  "description",
  "thumbnail",
  "gallery",
  "categories",
  "technologies",
  "type",
  "liveUrl",
  "caseStudy",
  "featured",
  "status",
];

function sanitizeProject(body) {
  const project = {};
  for (const field of PROJECT_FIELDS) {
    if (body[field] !== undefined) project[field] = body[field];
  }
  if (project.gallery !== undefined && !Array.isArray(project.gallery)) {
    project.gallery = String(project.gallery)
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  }
  if (project.categories !== undefined && !Array.isArray(project.categories)) {
    project.categories = String(project.categories)
      .split(",")
      .map((slug) => slug.trim())
      .filter(Boolean);
  }
  if (
    project.technologies !== undefined &&
    !Array.isArray(project.technologies)
  ) {
    project.technologies = String(project.technologies)
      .split(",")
      .map((tech) => tech.trim())
      .filter(Boolean);
  }
  if (project.featured !== undefined) {
    project.featured =
      project.featured === true ||
      project.featured === 1 ||
      project.featured === "1" ||
      project.featured === "true";
  }
  if (project.status !== undefined) {
    project.status = project.status === "published" ? "published" : "draft";
  }
  if (project.caseStudy === "" || project.caseStudy === undefined) {
    delete project.caseStudy;
  } else if (typeof project.caseStudy === "string") {
    try {
      project.caseStudy = JSON.parse(project.caseStudy);
    } catch {
      project.caseStudy = { overview: project.caseStudy };
    }
  }
  return project;
}

function validateProject(project, { requireAll = false } = {}) {
  const errors = [];
  const check = (condition, message) => {
    if (condition) errors.push(message);
  };

  if (requireAll || project.title !== undefined) {
    check(!project.title?.trim(), "Title is required.");
  }
  if (requireAll || project.slug !== undefined) {
    check(
      !project.slug?.trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug),
      "Slug must be lowercase letters, numbers and hyphens.",
    );
  }
  if (project.slug) {
    const existing = db
      .prepare("SELECT id FROM projects WHERE slug = ?")
      .get(project.slug);
    if (existing && existing.id !== project.id) {
      errors.push("Slug is already in use.");
    }
  }
  return errors;
}

/* Public: list published projects */
projectsRouter.get("/", (req, res) => {
  const rows = db
    .prepare(
      "SELECT * FROM projects WHERE status = 'published' ORDER BY featured DESC, created_at DESC",
    )
    .all();
  res.json({ projects: rows.map(rowToProject) });
});

/* Public: single project by slug */
projectsRouter.get("/:slug", (req, res) => {
  const row = db
    .prepare("SELECT * FROM projects WHERE slug = ? AND status = 'published'")
    .get(req.params.slug);
  if (!row) return res.status(404).json({ error: "Project not found." });
  res.json({ project: rowToProject(row) });
});

/* Admin: list all projects (including drafts) */
projectsRouter.get("/admin/all", requireAuth, (req, res) => {
  const rows = db
    .prepare("SELECT * FROM projects ORDER BY featured DESC, created_at DESC")
    .all();
  res.json({ projects: rows.map(rowToProject) });
});

/* Admin: create project */
projectsRouter.post("/admin", requireAuth, (req, res) => {
  const project = sanitizeProject(req.body ?? {});
  const errors = validateProject(project, { requireAll: true });
  if (errors.length) return res.status(400).json({ error: errors.join(" ") });

  const record = {
    id: randomUUID(),
    gallery: [],
    categories: [],
    technologies: [],
    featured: false,
    status: "draft",
    ...project,
  };

  try {
    insertProject(record);
  } catch (err) {
    if (String(err).includes("UNIQUE")) {
      return res.status(409).json({ error: "Slug is already in use." });
    }
    throw err;
  }

  const row = db.prepare("SELECT * FROM projects WHERE id = ?").get(record.id);
  res.status(201).json({ project: rowToProject(row) });
});

/* Admin: update project */
projectsRouter.put("/admin/:id", requireAuth, (req, res) => {
  const existing = db
    .prepare("SELECT * FROM projects WHERE id = ?")
    .get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Project not found." });

  const project = sanitizeProject(req.body ?? {});
  const errors = validateProject({ ...rowToProject(existing), ...project });
  if (errors.length) return res.status(400).json({ error: errors.join(" ") });

  const merged = { ...rowToProject(existing), ...project };
  db.prepare(
    `UPDATE projects SET
       title = ?, slug = ?, summary = ?, description = ?, thumbnail = ?,
       gallery = ?, categories = ?, technologies = ?, type = ?,
       live_url = ?, case_study = ?, featured = ?, status = ?,
       updated_at = datetime('now')
     WHERE id = ?`,
  ).run(
    merged.title,
    merged.slug,
    merged.summary ?? "",
    merged.description ?? "",
    merged.thumbnail ?? "",
    JSON.stringify(merged.gallery ?? []),
    JSON.stringify(merged.categories ?? []),
    JSON.stringify(merged.technologies ?? []),
    merged.type ?? "",
    merged.liveUrl ?? null,
    merged.caseStudy != null ? JSON.stringify(merged.caseStudy) : null,
    merged.featured ? 1 : 0,
    merged.status ?? "draft",
    existing.id,
  );

  const row = db.prepare("SELECT * FROM projects WHERE id = ?").get(existing.id);
  res.json({ project: rowToProject(row) });
});

/* Admin: delete project */
projectsRouter.delete("/admin/:id", requireAuth, (req, res) => {
  const result = db
    .prepare("DELETE FROM projects WHERE id = ?")
    .run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: "Project not found." });
  }
  res.status(204).end();
});
