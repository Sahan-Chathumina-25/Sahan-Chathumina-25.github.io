import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", ".env") });

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === "") {
    console.warn(`[config] Warning: ${name} is not set.`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 4000),
  corsOrigins: (process.env.CORS_ORIGINS ?? "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  admin: {
    username: required("ADMIN_USERNAME", "admin"),
    password: required("ADMIN_PASSWORD", "change-me-strong-password"),
  },
  jwtSecret: required("JWT_SECRET", "change-me-to-a-long-random-secret"),
  contact: {
    to: required("CONTACT_TO", "chathuminacsahan25@gmail.com"),
  },
  smtp: {
    host: process.env.SMTP_HOST ?? "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT ?? 465),
    secure: (process.env.SMTP_SECURE ?? "true") === "true",
    user: process.env.SMTP_USER ?? "",
    pass: process.env.SMTP_PASS ?? "",
    from: process.env.SMTP_FROM ?? "",
  },
  dbPath: path.join(__dirname, "..", "data", "app.db"),
  adminDir: path.join(__dirname, "..", "admin"),
};
