const API = "";
const TOKEN_KEY = "portfolio_admin_token";

const $ = (selector) => document.querySelector(selector);

let projects = [];

/* ---------- helpers ---------- */

function token() {
  return localStorage.getItem(TOKEN_KEY);
}

async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body) headers["Content-Type"] = "application/json";
  if (token()) headers.Authorization = `Bearer ${token()}`;

  const res = await fetch(`${API}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (res.status === 401 && !path.startsWith("/api/auth/login")) {
    logout(false);
    throw new Error("Session expired. Please sign in again.");
  }
  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status}).`);
  return data;
}

function toast(message, kind = "ok") {
  const el = $("#toast");
  el.textContent = message;
  el.className = `toast ${kind}`;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add("hidden"), 2600);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/* ---------- views ---------- */

function showLogin() {
  $("#login-view").classList.remove("hidden");
  $("#dashboard-view").classList.add("hidden");
}

function showDashboard() {
  $("#login-view").classList.add("hidden");
  $("#dashboard-view").classList.remove("hidden");
}

function logout(notify = true) {
  localStorage.removeItem(TOKEN_KEY);
  showLogin();
  if (notify) toast("Signed out.");
}

/* ---------- auth ---------- */

$("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const errorEl = $("#login-error");
  errorEl.classList.add("hidden");
  try {
    const data = await api("/api/auth/login", {
      method: "POST",
      body: {
        username: $("#username").value.trim(),
        password: $("#password").value,
      },
    });
    localStorage.setItem(TOKEN_KEY, data.token);
    await bootDashboard();
  } catch (err) {
    errorEl.textContent = err.message;
    errorEl.classList.remove("hidden");
  }
});

$("#logout-btn").addEventListener("click", () => logout());

/* ---------- tabs ---------- */

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document
      .querySelectorAll(".tab")
      .forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const name = tab.dataset.tab;
    $("#projects-panel").classList.toggle("hidden", name !== "projects");
    $("#messages-panel").classList.toggle("hidden", name !== "messages");
    if (name === "messages") loadMessages();
  });
});

/* ---------- projects ---------- */

async function loadProjects() {
  const data = await api("/api/projects/admin/all");
  projects = data.projects;
  renderProjects();
}

function renderProjects() {
  const list = $("#projects-list");
  if (!projects.length) {
    list.innerHTML = `<div class="empty">No projects yet. Create your first one.</div>`;
    return;
  }
  list.innerHTML = projects
    .map(
      (p) => `
    <article class="card" data-id="${escapeHtml(p.id)}">
      <div class="info">
        <h3>
          <span class="badge ${p.status === "published" ? "ok" : "draft"}">${escapeHtml(p.status)}</span>
          ${p.featured ? '<span class="badge">featured</span>' : ""}
          ${escapeHtml(p.title)}
        </h3>
        <p>${escapeHtml(p.summary || p.slug)}</p>
      </div>
      <div class="card-actions">
        <button class="btn ghost" data-action="edit">Edit</button>
        <button class="btn danger" data-action="delete">Delete</button>
      </div>
    </article>`,
    )
    .join("");
}

$("#projects-list").addEventListener("click", async (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const card = button.closest(".card");
  const id = card.dataset.id;
  const project = projects.find((p) => p.id === id);
  if (!project) return;

  if (button.dataset.action === "edit") {
    openModal(project);
  } else if (button.dataset.action === "delete") {
    if (!confirm(`Delete "${project.title}"? This cannot be undone.`)) return;
    try {
      await api(`/api/projects/admin/${id}`, { method: "DELETE" });
      toast("Project deleted.");
      await loadProjects();
    } catch (err) {
      toast(err.message, "err");
    }
  }
});

/* ---------- project modal ---------- */

function openModal(project = null) {
  $("#modal-title").textContent = project ? "Edit project" : "New project";
  $("#field-id").value = project?.id ?? "";
  $("#field-title").value = project?.title ?? "";
  $("#field-slug").value = project?.slug ?? "";
  $("#field-summary").value = project?.summary ?? "";
  $("#field-description").value = project?.description ?? "";
  $("#field-thumbnail").value = project?.thumbnail ?? "";
  $("#field-type").value = project?.type ?? "";
  $("#field-gallery").value = (project?.gallery ?? []).join("\n");
  $("#field-categories").value = (project?.categories ?? []).join(", ");
  $("#field-technologies").value = (project?.technologies ?? []).join(", ");
  $("#field-live-url").value = project?.liveUrl ?? "";
  $("#field-case-study").value = project?.caseStudy?.overview ?? "";
  $("#field-featured").checked = Boolean(project?.featured);
  $("#field-status").checked = (project?.status ?? "published") === "published";
  $("#form-error").classList.add("hidden");
  $("#project-modal").classList.remove("hidden");
}

function closeModal() {
  $("#project-modal").classList.add("hidden");
}

$("#new-project-btn").addEventListener("click", () => openModal());
$("#modal-close").addEventListener("click", closeModal);
$("#cancel-project-btn").addEventListener("click", closeModal);
$("#project-modal").addEventListener("click", (event) => {
  if (event.target === $("#project-modal")) closeModal();
});

$("#project-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const errorEl = $("#form-error");
  errorEl.classList.add("hidden");

  const id = $("#field-id").value;
  const caseOverview = $("#field-case-study").value.trim();

  const body = {
    title: $("#field-title").value.trim(),
    slug: $("#field-slug").value.trim().toLowerCase(),
    summary: $("#field-summary").value.trim(),
    description: $("#field-description").value.trim(),
    thumbnail: $("#field-thumbnail").value.trim(),
    type: $("#field-type").value.trim(),
    gallery: $("#field-gallery")
      .value.split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    categories: $("#field-categories").value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    technologies: $("#field-technologies").value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    liveUrl: $("#field-live-url").value.trim() || undefined,
    caseStudy: caseOverview ? { overview: caseOverview } : undefined,
    featured: $("#field-featured").checked,
    status: $("#field-status").checked ? "published" : "draft",
  };

  try {
    if (id) {
      await api(`/api/projects/admin/${id}`, { method: "PUT", body });
      toast("Project updated.");
    } else {
      await api("/api/projects/admin", { method: "POST", body });
      toast("Project created.");
    }
    closeModal();
    await loadProjects();
  } catch (err) {
    errorEl.textContent = err.message;
    errorEl.classList.remove("hidden");
  }
});

/* ---------- messages ---------- */

async function loadMessages() {
  const list = $("#messages-list");
  list.innerHTML = `<div class="empty">Loading…</div>`;
  try {
    const data = await api("/api/admin/messages");
    if (!data.messages.length) {
      list.innerHTML = `<div class="empty">No messages yet.</div>`;
      return;
    }
    list.innerHTML = data.messages
      .map(
        (m) => `
      <article class="card message" data-id="${m.id}">
        <h3>${escapeHtml(m.subject || "No subject")}</h3>
        <div class="meta">
          <strong>${escapeHtml(m.name)}</strong> ·
          <a href="mailto:${escapeHtml(m.email)}" style="color:var(--purple)">${escapeHtml(m.email)}</a>
          · ${escapeHtml(m.createdAt)}
        </div>
        <div class="body">${escapeHtml(m.message)}</div>
        <div class="card-actions">
          <a class="btn ghost" href="mailto:${escapeHtml(m.email)}?subject=Re:${encodeURIComponent(" " + (m.subject || ""))}">Reply</a>
          <button class="btn danger" data-action="delete-msg">Delete</button>
        </div>
      </article>`,
      )
      .join("");
  } catch (err) {
    list.innerHTML = `<div class="empty">${escapeHtml(err.message)}</div>`;
  }
}

$("#messages-list").addEventListener("click", async (event) => {
  const button = event.target.closest("[data-action='delete-msg']");
  if (!button) return;
  const card = button.closest(".card");
  if (!confirm("Delete this message?")) return;
  try {
    await api(`/api/admin/messages/${card.dataset.id}`, { method: "DELETE" });
    toast("Message deleted.");
    await loadMessages();
  } catch (err) {
    toast(err.message, "err");
  }
});

$("#refresh-messages-btn").addEventListener("click", loadMessages);

/* ---------- boot ---------- */

async function bootDashboard() {
  try {
    await api("/api/auth/me");
    showDashboard();
    await loadProjects();
  } catch {
    showLogin();
  }
}

(async function init() {
  if (token()) {
    await bootDashboard();
  } else {
    showLogin();
  }
})();
