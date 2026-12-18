import { Router } from "express";
import { config } from "../config.js";
import { signAdminToken, requireAuth } from "../auth.js";
import { db } from "../db.js";

export const authRouter = Router();

authRouter.post("/login", (req, res) => {
  const { username, password } = req.body ?? {};
  if (
    username !== config.admin.username ||
    password !== config.admin.password
  ) {
    return res.status(401).json({ error: "Invalid username or password." });
  }
  res.json({ token: signAdminToken() });
});

authRouter.get("/me", requireAuth, (req, res) => {
  res.json({ ok: true });
});

export const messagesRouter = Router();

messagesRouter.get("/", requireAuth, (req, res) => {
  const rows = db
    .prepare("SELECT * FROM messages ORDER BY created_at DESC LIMIT 200")
    .all();
  res.json({
    messages: rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      subject: row.subject,
      message: row.message,
      createdAt: row.created_at,
    })),
  });
});

messagesRouter.delete("/:id", requireAuth, (req, res) => {
  const result = db
    .prepare("DELETE FROM messages WHERE id = ?")
    .run(Number(req.params.id));
  if (result.changes === 0) {
    return res.status(404).json({ error: "Message not found." });
  }
  res.status(204).end();
});
