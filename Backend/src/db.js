import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { config } from "./config.js";

fs.mkdirSync(path.dirname(config.dbPath), { recursive: true });

export const db = new DatabaseSync(config.dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS projects (
    id           TEXT PRIMARY KEY,
    title        TEXT NOT NULL,
    slug         TEXT NOT NULL UNIQUE,
    summary      TEXT NOT NULL DEFAULT '',
    description  TEXT NOT NULL DEFAULT '',
    thumbnail    TEXT NOT NULL DEFAULT '',
    gallery      TEXT NOT NULL DEFAULT '[]',
    categories   TEXT NOT NULL DEFAULT '[]',
    technologies TEXT NOT NULL DEFAULT '[]',
    type         TEXT NOT NULL DEFAULT '',
    live_url     TEXT,
    case_study   TEXT,
    featured     INTEGER NOT NULL DEFAULT 0,
    status       TEXT NOT NULL DEFAULT 'draft'
                 CHECK (status IN ('published', 'draft')),
    created_at   TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS messages (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    email      TEXT NOT NULL,
    subject    TEXT NOT NULL DEFAULT '',
    message    TEXT NOT NULL,
    ip         TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

function parseJson(value, fallback) {
  if (value == null) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function rowToProject(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    description: row.description,
    thumbnail: row.thumbnail,
    gallery: parseJson(row.gallery, []),
    categories: parseJson(row.categories, []),
    technologies: parseJson(row.technologies, []),
    type: row.type,
    liveUrl: row.live_url ?? undefined,
    caseStudy: parseJson(row.case_study, undefined),
    featured: Boolean(row.featured),
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function insertProject(project) {
  db.prepare(
    `INSERT INTO projects
       (id, title, slug, summary, description, thumbnail, gallery,
        categories, technologies, type, live_url, case_study, featured, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    project.id,
    project.title,
    project.slug,
    project.summary ?? "",
    project.description ?? "",
    project.thumbnail ?? "",
    JSON.stringify(project.gallery ?? []),
    JSON.stringify(project.categories ?? []),
    JSON.stringify(project.technologies ?? []),
    project.type ?? "",
    project.liveUrl ?? null,
    project.caseStudy != null ? JSON.stringify(project.caseStudy) : null,
    project.featured ? 1 : 0,
    project.status ?? "draft",
  );
}
