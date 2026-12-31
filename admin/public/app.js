"use strict";
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const toast = (text, bad) => { const t = $("#toast"); t.textContent = text; t.className = bad ? "show bad" : "show"; clearTimeout(toast.t); toast.t = setTimeout(() => (t.className = ""), bad ? 8000 : 5000); };

async function post(url, body, isFile) {
  const r = await fetch(url, { method: "POST", headers: { "X-CSRF": document.body.dataset.csrf ?? "", ...(isFile ? {} : { "Content-Type": "application/json" }) }, body: isFile ? body : JSON.stringify(body ?? {}) });
  const d = await r.json().catch(() => ({ error: "The server didn't answer properly. Try again." }));
  if (r.status === 401) { location.href = "/admin/login"; }
  if (!r.ok) throw new Error(d.error);
  return d;
}
// Loader: shown while the next page opens or the page reloads after a save.
const loading = (on) => { document.body.classList.toggle("leaving", on); $("main")?.setAttribute("aria-busy", String(on)); };
function done(d, btn) {
  if (d.go || d.reload) loading(true);
  if (d.go) {
    if (btn && btn.classList.contains("go")) { btn.classList.add("ok"); return setTimeout(() => location.assign(d.go), 550); }
    return location.assign(d.go);
  }
  if (d.job) return watch();
  if (d.link) { const p = $("[data-link]") ?? $("main").appendChild(Object.assign(document.createElement("p"), { className: "link" })); p.hidden = false; p.textContent = d.link; }
  if (d.reload) { if (d.message) sessionStorage.setItem("toast", d.message); dirty(false); return location.reload(); }
  if (d.message) toast(d.message);
}
async function busy(btn, fn) {
  if (btn) { btn.disabled = true; btn.classList.add("spin"); }
  try { done(await fn(), btn); }
  catch (e) {
    toast(e.message || "No connection. Try again.", true);
    const card = btn?.closest(".auth-card");
    if (card) { card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake"); }
  } finally { if (btn) { btn.disabled = false; btn.classList.remove("spin"); } }
}
async function watch() {
  const card = $("[data-publish]");
  for (;;) {
    const j = await fetch("/admin/api/job").then((r) => r.json()).catch(() => null);
    if (j) { if (card) $("[data-job]", card).textContent = j.message; if (j.state !== "working") return toast(j.message, j.state === "failed"); if (!card) toast(j.message); }
    await new Promise((r) => setTimeout(r, 2500));
  }
}

let changed = false;
const dirty = (v) => { changed = v; const d = $("[data-dirty]"); if (d) d.hidden = !v; };
addEventListener("beforeunload", (e) => { if (changed) e.preventDefault(); });

// Read an edit form back into plain data.
const owned = (box) => $$("[data-k]", box).filter((e) => e.parentElement.closest("[data-row],[data-type=group],form") === box);
function value(el) {
  const t = el.dataset.type;
  if (t === "photo") return el.dataset.v;
  if (t === "group") return object(el);
  if (t === "list" || t === "rows") return [...$(".items", el).children].map((r) => (t === "list" ? value(owned(r)[0]) : object(r)));
  return el.value;
}
const object = (box) => Object.fromEntries(owned(box).map((e) => [e.dataset.k, value(e)]));

document.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target, btn = e.submitter ?? $("button", f);
  if (f.dataset.edit) return busy(btn, async () => { const d = await post(f.dataset.edit, object(f)); dirty(false); return d; });
  const ask = btn?.dataset.ask ?? f.dataset.ask;
  if (ask && !confirm(ask)) return;
  const body = Object.fromEntries(new FormData(f));
  if ("setup" in f.dataset) body.token = location.hash.slice(1);
  busy(btn, async () => { const d = await post(btn.dataset.to ?? f.dataset.form, body); $$("input[type=password]", f).forEach((i) => (i.value = "")); return d; });
});
// Phone menu: slides in from the left; Escape, the shaded area or a link closes it.
const menu = (open) => {
  const side = $("#side"); if (!side) return;
  document.body.classList.toggle("menu-open", open);
  $(".scrim").hidden = !open;
  $$("[data-menu][aria-expanded]").forEach((m) => m.setAttribute("aria-expanded", String(open)));
  if (open) $("a", side)?.focus(); else $(".menu-btn")?.focus({ preventScroll: true });
};
addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("menu-open")) menu(false); });
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-menu]")) return menu(!document.body.classList.contains("menu-open"));
  if (e.target.closest("#side a") && document.body.classList.contains("menu-open")) document.body.classList.remove("menu-open");
  const g = e.target.closest("a[data-go]");
  if (g) { g.classList.add("busy"); $("span", g).textContent = "Opening…"; return; }
  const b = e.target.closest("button");
  if (b && "reveal" in b.dataset) {
    const i = $("input", b.parentElement), show = i.type === "password";
    i.type = show ? "text" : "password";
    b.setAttribute("aria-pressed", String(show));
    b.setAttribute("aria-label", show ? "Hide password" : "Show password");
    return i.focus();
  }
  if (!b) return;
  if (b.dataset.post) { if (!b.dataset.ask || confirm(b.dataset.ask)) busy(b, () => post(b.dataset.post)); return; }
  const set = b.closest("fieldset"), items = set && $(":scope > .items", set), row = b.closest("[data-row]");
  if ("add" in b.dataset) { if (items.children.length >= +set.dataset.max) return toast(`You can have up to ${set.dataset.max}.`, true); items.append($(":scope > template", set).content.cloneNode(true)); $("input,textarea,select", items.lastElementChild)?.focus(); dirty(true); }
  if ("remove" in b.dataset) { if (items.children.length <= +set.dataset.min) return toast("Keep at least one.", true); row.remove(); dirty(true); }
  if (b.dataset.move) { const o = b.dataset.move < 0 ? row.previousElementSibling : row.nextElementSibling; if (o) { b.dataset.move < 0 ? o.before(row) : o.after(row); b.focus(); dirty(true); } }
});
document.addEventListener("input", (e) => { if (e.target.closest("[data-edit]") && e.target.type !== "file") dirty(true); });
document.addEventListener("change", (e) => {
  if (e.target.type !== "file" || !e.target.files[0]) return;
  const box = e.target.closest("[data-type=photo]"), file = e.target.files[0], label = e.target.parentElement;
  if (file.size > 20 * 1024 * 1024) return toast("That photo is over 20 MB. Choose a smaller one.", true);
  label.classList.add("loading");
  post("/admin/api/photo", file, true).then((d) => { box.dataset.v = d.src; $("img", box).src = d.preview; dirty(true); toast("Photo ready. Press Save to keep it."); }).catch((x) => toast(x.message, true)).finally(() => { label.classList.remove("loading"); e.target.value = ""; });
});

const waiting = sessionStorage.getItem("toast");
if (waiting) { sessionStorage.removeItem("toast"); toast(waiting); }
if ($("[data-publish=working]")) watch();
const setup = $("[data-setup]");
if (setup) post("/admin/api/setup", { token: location.hash.slice(1), check: true }).then((d) => { const n = $("[data-newname]"); if (d.name) { $("input", n).value = d.name; $("input", n).readOnly = true; } else $("input", n).required = true; }).catch((e) => { toast(e.message, true); setup.replaceWith(Object.assign(document.createElement("p"), { textContent: e.message })); });

// Sign-in page: Caps Lock warning, and the shake animation can be played again.
addEventListener("keyup", (e) => { const c = $("[data-caps]"); if (c && e.getModifierState && e.target.type === "password") c.hidden = !e.getModifierState("CapsLock"); });
document.addEventListener("animationend", (e) => { if (e.animationName === "shake") e.target.classList.remove("shake"); });
addEventListener("pageshow", (e) => { if (e.persisted) $$("a[data-go].busy").forEach((g) => { g.classList.remove("busy"); location.reload(); }); });

// Gentle motion: numbers on Home count up, and a thin bar runs across the top while the next page opens.
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!still) {
  $$("[data-count]").forEach((el) => {
    const end = Number(el.dataset.count); if (!end) return;
    const t0 = performance.now(), ms = Math.min(900, 300 + end * 60);
    const step = (t) => { const k = Math.min(1, (t - t0) / ms); el.textContent = String(Math.round(end * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(step); };
    el.textContent = "0"; requestAnimationFrame(step);
  });
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]");
  if (!a || !document.body.classList.contains("dash") || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.target || "go" in a.dataset || changed) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || !u.pathname.startsWith("/admin") || (u.pathname === location.pathname && u.hash)) return;
  loading(true);
});
addEventListener("pageshow", () => loading(false));
