import path from "node:path";
import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { projectsRouter } from "./routes/projects.js";
import { contactRouter } from "./routes/contact.js";
import { authRouter, messagesRouter } from "./routes/auth.js";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.use(express.json({ limit: "1mb" }));
  app.use(
    cors({
      origin(origin, callback) {
        // Allow non-browser tools (no Origin header) and configured origins.
        if (!origin || config.corsOrigins.includes(origin)) {
          return callback(null, true);
        }
        callback(new Error(`Origin ${origin} not allowed by CORS.`));
      },
    }),
  );

  app.use(
    "/admin",
    express.static(config.adminDir, { index: "index.html" }),
  );
  app.get("/admin", (req, res) => {
    res.sendFile(path.join(config.adminDir, "index.html"));
  });

  app.get("/api/health", (req, res) => {
    res.json({ ok: true, service: "sahan-portfolio-backend" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/projects", projectsRouter);
  app.use("/api/contact", contactRouter);
  app.use("/api/admin/messages", messagesRouter);

  app.use((err, req, res, next) => {
    if (err.message?.startsWith("Origin ")) {
      return res.status(403).json({ error: err.message });
    }
    console.error("[server]", err);
    res.status(500).json({ error: "Internal server error." });
  });

  return app;
}
