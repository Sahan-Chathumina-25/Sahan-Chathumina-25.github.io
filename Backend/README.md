# Portfolio Backend

Express + SQLite backend for [sahancs.dev](https://sahancs.dev): project management, contact-form email notifications (Gmail SMTP) and a login-protected admin dashboard.

## Features

- **Projects API** — public endpoints for published projects, full CRUD for the admin
- **Contact form** — `POST /api/contact` sends an email via Gmail SMTP and stores the message (rate-limited, honeypot spam protection)
- **Admin dashboard** — `/admin` with login, project editor and inbox for contact messages

## Quick start

```bash
cd Backend
npm install
cp .env.example .env   # then edit .env
npm run seed           # loads your 3 existing projects into SQLite
npm run dev            # or: npm start
```

Server runs at `http://localhost:4000`. Admin: `http://localhost:4000/admin`.

## Environment variables (`.env`)

| Variable | Purpose |
| --- | --- |
| `PORT` | Server port (default `4000`) |
| `CORS_ORIGINS` | Comma-separated allowed origins |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Admin dashboard login |
| `JWT_SECRET` | Long random string for signing session tokens |
| `CONTACT_TO` | Email that receives contact notifications |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` | Gmail SMTP (`smtp.gmail.com`, `465`, `true`) |
| `SMTP_USER` / `SMTP_PASS` | Gmail address + [App Password](https://myaccount.google.com/apppasswords) |
| `SMTP_FROM` | From header, e.g. `Portfolio Contact <you@gmail.com>` |

> Gmail requires 2-Step Verification enabled, then generate an **App Password** (16 characters) for `SMTP_PASS`.

## API overview

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | Health check |
| `GET` | `/api/projects` | — | Published projects |
| `GET` | `/api/projects/:slug` | — | Single published project |
| `POST` | `/api/auth/login` | — | Returns admin JWT |
| `GET` | `/api/projects/admin/all` | Bearer | All projects incl. drafts |
| `POST` | `/api/projects/admin` | Bearer | Create project |
| `PUT` | `/api/projects/admin/:id` | Bearer | Update project |
| `DELETE` | `/api/projects/admin/:id` | Bearer | Delete project |
| `POST` | `/api/contact` | — | Send contact email (rate-limited) |
| `GET` | `/api/admin/messages` | Bearer | List received messages |
| `DELETE` | `/api/admin/messages/:id` | Bearer | Delete a message |

## Wiring the frontend

In `Frontend/.env.local`:

```env
NEXT_PUBLIC_CONTACT_ENDPOINT=http://localhost:4000/api/contact
NEXT_PUBLIC_PROJECTS_API=http://localhost:4000/api/projects
```

## Data

SQLite database at `data/app.db` (gitignored). Re-run `npm run seed` any time — existing projects are skipped.
