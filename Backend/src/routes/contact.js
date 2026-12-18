import { Router } from "express";
import { db } from "../db.js";
import { sendContactNotification } from "../mailer.js";

export const contactRouter = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const attempts = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const list = (attempts.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_PER_WINDOW) {
    attempts.set(ip, list);
    return true;
  }
  list.push(now);
  attempts.set(ip, list);
  return false;
}

contactRouter.post("/", async (req, res) => {
  const ip = req.ip ?? "unknown";
  if (rateLimited(ip)) {
    return res
      .status(429)
      .json({ error: "Too many messages sent in a short time." });
  }

  const { name, email, message, company, subject } = req.body ?? {};
  const cleanName = String(name ?? "").trim();
  const cleanEmail = String(email ?? "").trim();
  const cleanMessage = String(message ?? "").trim();

  if (cleanName.length < 2 || cleanName.length > 80) {
    return res.status(400).json({ error: "Please enter a valid name." });
  }
  if (!EMAIL_RE.test(cleanEmail) || cleanEmail.length > 254) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (cleanMessage.length < 10 || cleanMessage.length > 5000) {
    return res
      .status(400)
      .json({ error: "Message should be between 10 and 5000 characters." });
  }

  // Honeypot: bots fill the hidden "company" field — accept silently.
  if (company) {
    return res.json({ ok: true });
  }

  // The frontend folds the subject into the message as "Subject: ...\n\n..."
  let cleanSubject = String(subject ?? "").trim();
  let body = cleanMessage;
  const subjectMatch = cleanMessage.match(/^Subject:\s*(.+)\n\n([\s\S]*)$/);
  if (!cleanSubject && subjectMatch) {
    cleanSubject = subjectMatch[1].trim();
    body = subjectMatch[2].trim();
  }

  db.prepare(
    "INSERT INTO messages (name, email, subject, message, ip) VALUES (?, ?, ?, ?, ?)",
  ).run(cleanName, cleanEmail, cleanSubject, body, ip);

  try {
    await sendContactNotification({
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject || "Website enquiry",
      message: body,
    });
  } catch (err) {
    console.error("[contact] Failed to send email:", err.message);
    return res.status(502).json({
      error:
        "Your message was saved but email delivery failed. Please try again shortly, or email directly.",
    });
  }

  res.json({ ok: true });
});
