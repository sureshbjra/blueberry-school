// Dashboard for blueberryschool.in. nginx sends /admin here; nothing else can reach it.
import { randomBytes, timingSafeEqual } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import * as db from "./db.mjs";
import * as site from "./publish.mjs";
import { Invalid, sections, validate } from "./schema.mjs";
import * as store from "./store.mjs";
import { editForm, html, page, raw, when } from "./views.mjs";

const ORIGIN = process.env.ADMIN_ORIGIN ?? "https://blueberryschool.in";
const PORT = Number(process.env.PORT ?? 3102);
const HOURS = 12;
class Refuse extends Error { constructor(status, message) { super(message); this.status = status; } }

// ---- sessions (kept in memory: restarting the dashboard signs everyone out)
const sessions = new Map();
function signIn(res, who) {
  const id = randomBytes(32).toString("base64url");
  sessions.set(store.sha(id), { name: who.name, v: store.user(who.name).v, csrf: randomBytes(24).toString("base64url"), exp: Date.now() + HOURS * 3600_000 });
  res.setHeader("Set-Cookie", `__Secure-bb=${id}; Path=/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${HOURS * 3600}`);
}
function session(req) {
  const id = /(?:^|;\s*)__Secure-bb=([\w-]+)/.exec(req.headers.cookie ?? "")?.[1];
  const key = id && store.sha(id);
  const s = key && sessions.get(key);
  if (!s) return null;
  const u = store.user(s.name); // role is read fresh each time, so removing someone works at once
  if (!u || u.v !== s.v || s.exp < Date.now()) { sessions.delete(key); return null; }
  return { ...s, key, role: u.role, owner: u.role === "owner" };
}
setInterval(() => { for (const [k, s] of sessions) if (s.exp < Date.now()) sessions.delete(k); }, 600_000).unref();

// ---- slow down password guessing
const fails = new Map();
const recent = (k) => (fails.get(k) ?? []).filter((t) => t > Date.now() - 900_000);
const blocked = (ip, name) => recent(`ip ${ip}`).length >= 8 || recent(`user ${name}`).length >= 25;
const failed = (ip, name) => { for (const k of [`ip ${ip}`, `user ${name}`]) fails.set(k, [...recent(k), Date.now()]); if (fails.size > 5000) fails.clear(); };
const ipOf = (req) => String(req.headers["x-real-ip"] ?? req.socket.remoteAddress);
async function login(req, name, password) {
  const ip = ipOf(req);
  if (blocked(ip, name)) throw new Refuse(429, "Too many wrong tries. Wait 15 minutes and try again.");
  const u = await store.checkPassword(name, password);
  if (!u) { failed(ip, name); throw new Refuse(403, "That username or password isn't right."); }
  return u;
}
// Database, people and approval actions ask for the owner's password again.
async function ownerOnly(req, s, body) {
  if (!s.owner) throw new Refuse(403, "Only the owner can do this.");
  await login(req, s.name, String(body.confirm ?? "")).catch((e) => { throw e.status === 403 ? new Refuse(403, "Your password isn't right.") : e; });
}

async function readBody(req, max) {
  const parts = [];
  let n = 0;
  for await (const c of req) { n += c.length; if (n > max) throw new Refuse(413, "That file is too big."); parts.push(c); }
  return Buffer.concat(parts);
}
const json = (res, status, data) => { res.writeHead(status, { "Content-Type": "application/json" }); res.end(JSON.stringify(data)); };
const send = (res, body, status = 200) => { res.writeHead(status, { "Content-Type": "text/html; charset=utf-8" }); res.end(String(body)); };
const go = (res, to) => { res.writeHead(303, { Location: to }); res.end(); };

async function runAction(key, params, by, approver) {
  const message = await db.actions[key].run(params);
  store.log(by, `${db.actions[key].label} ${db.actions[key].describe(params)}`.trim() + (approver ? ` (approved by ${approver})` : ""));
  return message;
}
const pub = { label: "Publish the website" };
const actionLabel = (a) => (a === "publish" ? pub.label : db.actions[a].label);

// ---- pages
const statusCard = () => html`<section class="card" data-publish="${site.job.state}"><h2>Website</h2><p data-job>${site.job.message || "Saved changes go on the website when you publish."}</p><button data-post="/admin/api/publish" data-busy="Starting…">Publish to the website</button></section>`;
const confirmBox = raw('<label class="field">Your dashboard password<input type="password" name="confirm" autocomplete="current-password" required></label>');

function requestCards(s) {
  const all = store.requests().filter((r) => s.owner || r.by === s.name);
  if (!all.length) return "";
  return html`<section class="card notice"><h2>${s.owner ? "Waiting for your approval" : "Waiting for the owner"}</h2>
    ${all.map((r) => html`<form class="request" data-form="/admin/api/requests/${r.id}/approve">
      <p><b>${actionLabel(r.action)}</b> ${r.action === "publish" ? "" : db.actions[r.action].describe(r.params)}<br><small>Asked by ${r.by}, ${when(r.at)}</small></p>
      ${s.owner ? html`${confirmBox}<div class="row"><button>Approve and do it now</button><button type="button" class="quiet" data-post="/admin/api/requests/${r.id}/decline">Decline</button></div>` : ""}</form>`)}</section>`;
}

const pages = {
  async ""(s) {
    const d = await db.status();
    const saved = d.ready ? Object.fromEntries((await db.meta()).map((m) => [m.section, m])) : {};
    return ["Home", html`${requestCards(s)}
      ${d.ready ? statusCard() : html`<section class="card notice"><h2>Set up the database first</h2><p>${d.ok ? "The database is connected, but its tables haven't been created yet." : d.error}</p><p><a class="button" href="/admin/database">Open database setup</a></p></section>`}
      <section class="card"><h2>What would you like to change?</h2><ul class="tiles">${Object.entries(sections).map(([k, x]) => html`<li><a href="/admin/edit/${k}"><b>${x.title}</b><small>${saved[k] ? `Changed ${when(saved[k].updated_at)} by ${saved[k].updated_by}` : "Not changed yet"}</small></a></li>`)}</ul></section>`];
  },
  async edit(s, key) {
    if (!Object.hasOwn(sections, key)) throw new Refuse(404, "Page not found.");
    const d = await db.status();
    const now = site.merged(d.ready ? await db.readAll() : {})[key];
    const old = d.ready ? await db.history(key) : [];
    return [sections[key].title, html`${d.ready ? "" : html`<p class="notice card">You can look, but saving needs the database. <a href="/admin/database">Open database setup</a></p>`}
      ${editForm(key, sections[key], now, d.ready)}
      ${old.length > 1 ? html`<section class="card"><h2>Earlier versions</h2><ul class="plain">${old.slice(1).map((h) => html`<li>${when(h.saved_at)} by ${h.saved_by} <button class="quiet small" data-post="/admin/api/restore/${key}/${h.id}" data-ask="Bring back this version? It replaces what is saved now.">Bring back</button></li>`)}</ul></section>` : ""}`];
  },
  async database(s) {
    const d = await db.status();
    const verb = (t) => (s.owner ? t : `Ask the owner to: ${t.toLowerCase()}`);
    const box = s.owner ? confirmBox : "";
    return ["Database", html`${requestCards(s)}
      <section class="card"><h2>Connection</h2>
        <p class="state ${d.ok ? "good" : "bad"}">${d.ok ? (d.ready ? "Connected and ready" : "Connected, but the tables are missing") : d.error}</p>
        ${d.url ? html`<p><code>${d.url}</code><br><small>The password is kept in the .env file on the server and is never shown.</small></p>` : ""}
        ${s.owner ? "" : html`<p>Only the owner can change the database. You can ask here, and nothing happens until the owner approves.</p>`}</section>
      <section class="card"><h2>1. Database URL and password</h2><form data-form="/admin/api/db/connect">
        <label class="field">Database URL<input name="url" required spellcheck="false" autocomplete="off" value="${d.url ? d.url.replace(":********", "") : "postgresql://blueberryschool@127.0.0.1:5432/blueberryschool"}"></label>
        <label class="field">Database password<input type="password" name="password" autocomplete="new-password"><small>Leave empty to keep the current one.</small></label>${box}<button>${verb("Test and save")}</button></form></section>
      <section class="card"><h2>2. Create a database</h2><p>Makes a new, empty database for this site and starts using it. The old one is kept.</p><form data-form="/admin/api/db/create" data-ask="${s.owner ? "Create a new, empty database and switch to it?" : ""}">
        <label class="field">Name<input name="name" required pattern="blueberryschool(_[a-z0-9]{1,30})?" placeholder="blueberryschool_2" autocomplete="off"></label>${box}<button>${verb("Create database")}</button></form></section>
      <section class="card"><h2>3. Create the tables</h2><p>${d.ready ? "Done. Running it again is safe and changes nothing." : "Needed once before you can save changes."}</p><form data-form="/admin/api/db/tables">${box}<button>${verb("Create tables")}</button></form></section>
      <section class="card"><h2>Change the database password</h2><p>Sets a new random password and saves it on the server. Nobody sees it.</p><form data-form="/admin/api/db/password">${box}<button>${verb("Change password")}</button></form></section>`];
  },
  async people(s) {
    if (!s.owner) throw new Refuse(403, "Only the owner can see this page.");
    return ["People", html`<section class="card"><h2>Who can sign in</h2><ul class="plain">${store.users().map((u) => html`<li><b>${u.name}</b> <span class="tag">${u.role}</span>${u.role === "owner" ? "" : html`<form data-form="/admin/api/people/${u.name}/remove" class="inline"><input type="password" name="confirm" placeholder="Your password" aria-label="Your dashboard password" autocomplete="current-password" required><button class="quiet small">Remove</button><button class="quiet small" data-to="/admin/api/people/${u.name}/reset">New password link</button></form>`}</li>`)}</ul></section>
      <section class="card"><h2>Add a developer</h2><p>Developers can edit content. Publishing and every database change wait for your approval.</p><form data-form="/admin/api/people">${confirmBox}<button>Create an invitation link</button></form><p class="link" data-link hidden></p></section>`];
  },
  async activity() {
    return ["Activity", html`<section class="card"><ul class="plain">${store.activity().map((a) => html`<li><small>${when(a.at)}</small><br><b>${a.who}</b> ${a.what}</li>`)}</ul></section>`];
  },
  async account(s) {
    return ["My account", html`<section class="card"><h2>Change my password</h2><form data-form="/admin/api/account"><label class="field">Current password<input type="password" name="confirm" autocomplete="current-password" required></label><label class="field">New password<input type="password" name="password" minlength="10" autocomplete="new-password" required><small>At least 10 characters.</small></label><button>Change password</button></form></section>`];
  },
};

// ---- actions
const api = {
  async save(req, s, body, key) {
    if (!Object.hasOwn(sections, key)) throw new Refuse(404, "Not found.");
    const value = await validate(key, body, site.defaults, { photoSize: site.photoSize });
    await db.save(key, value, s.name);
    store.log(s.name, `Saved ${sections[key].title}`);
    return { message: "Saved. Publish when you're ready to show it on the website." };
  },
  async restore(req, s, body, key, id) {
    if (!Object.hasOwn(sections, key) || !/^\d{1,15}$/.test(id ?? "")) throw new Refuse(404, "Not found.");
    const v = await db.version(key, id);
    if (!v) throw new Refuse(404, "That version is gone.");
    await db.save(key, await validate(key, v, site.defaults, { photoSize: site.photoSize }), s.name);
    store.log(s.name, `Brought back an earlier version of ${sections[key].title}`);
    return { reload: true };
  },
  async publish(req, s) {
    if (!s.owner) { store.addRequest(s.name, "publish", {}); store.log(s.name, "Asked to publish the website"); return { message: "Sent to the owner for approval." }; }
    return startPublish(s.name);
  },
  async db(req, s, body, key) {
    if (!Object.hasOwn(db.actions, key)) throw new Refuse(404, "Not found.");
    if (s.owner) await ownerOnly(req, s, body); // before anything else happens
    const params = db.actions[key].prepare(body);
    if (!s.owner) {
      store.addRequest(s.name, key, params);
      store.log(s.name, `Asked to: ${db.actions[key].label} ${db.actions[key].describe(params)}`.trim());
      return { message: "Sent to the owner for approval. Nothing has changed yet." };
    }
    return { message: await runAction(key, params, s.name), reload: true };
  },
  async requests(req, s, body, id, verb) {
    if (!s.owner) throw new Refuse(403, "Only the owner can do this.");
    if (verb === "approve") await ownerOnly(req, s, body);
    else if (verb !== "decline") throw new Refuse(404, "Not found.");
    const r = store.takeRequest(id);
    if (!r) throw new Refuse(404, "That request has expired or was already handled.");
    if (verb === "decline") { store.log(s.name, `Declined ${r.by}'s request: ${actionLabel(r.action)}`); return { reload: true }; }
    if (r.action === "publish") return startPublish(r.by, s.name);
    return { message: await runAction(r.action, r.params, r.by, s.name), reload: true };
  },
  async people(req, s, body, name, verb) {
    await ownerOnly(req, s, body);
    if (name === undefined) { store.log(s.name, "Created a developer invitation"); return { link: `${ORIGIN}/admin/setup#${store.invite({ role: "developer" })}`, message: "Send this link to the developer. It works once, for 24 hours." }; }
    const u = store.user(name);
    if (!u || u.role === "owner") throw new Refuse(404, "Not found.");
    if (verb === "remove") { store.removeUser(name); store.log(s.name, `Removed ${name}`); return { reload: true }; }
    if (verb === "reset") { store.log(s.name, `Created a new password link for ${name}`); return { link: `${ORIGIN}/admin/setup#${store.invite({ role: u.role, name })}`, message: `Send this link to ${name}. It works once, for 24 hours.` }; }
    throw new Refuse(404, "Not found.");
  },
  async account(req, s, body, a, b, res) {
    await login(req, s.name, String(body.confirm ?? ""));
    const bad = store.passwordProblem(body.password);
    if (bad) throw new Refuse(400, bad);
    await store.setPassword(s.name, body.password);
    store.log(s.name, "Changed their dashboard password");
    signIn(res, s);
    return { message: "Password changed. Other devices were signed out.", reload: true };
  },
  async logout(req, s, body, a, b, res) {
    sessions.delete(s.key);
    res.setHeader("Set-Cookie", "__Secure-bb=; Path=/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=0");
    return { go: "/admin/login" };
  },
};
async function startPublish(by, approver) {
  const d = await db.status();
  if (!d.ready) throw new Refuse(409, "The database isn't ready, so nothing was published.");
  if (!site.publish(site.merged(await db.readAll()), by)) throw new Refuse(409, "The website is already being published. Wait a minute.");
  if (approver) store.log(approver, `Approved publishing for ${by}`);
  return { job: true };
}

const assets = { "app.js": "text/javascript", "app.css": "text/css" };
async function handle(req, res) {
  const url = new URL(req.url, ORIGIN);
  const parts = url.pathname.split("/").slice(2).filter(Boolean).map(decodeURIComponent);
  const [a = "", b, c, d] = parts;

  if (req.method === "GET" || req.method === "HEAD") {
    if (a === "assets" && Object.hasOwn(assets, b ?? "")) { res.writeHead(200, { "Content-Type": assets[b], "Cache-Control": "no-cache" }); return res.end(fs.readFileSync(new URL(`public/${b}`, import.meta.url))); }
    const s = session(req);
    if (a === "login") return s ? go(res, "/admin") : send(res, page({ title: "Sign in", body: html`<section class="card narrow"><h2>Sign in</h2><form data-form="/admin/api/login"><label class="field">Username<input name="name" autocomplete="username" autocapitalize="none" required></label><label class="field">Password<input type="password" name="password" autocomplete="current-password" required></label><button>Sign in</button></form></section>` }));
    if (a === "setup") return send(res, page({ title: "Set your password", body: html`<section class="card narrow"><h2>Set up your login</h2><form data-form="/admin/api/setup" data-setup><label class="field" data-newname>Choose a username<input name="name" autocomplete="username" autocapitalize="none" pattern="[a-z0-9][a-z0-9._\\-]{2,30}"><small>Small letters and numbers, at least 3.</small></label><label class="field">Choose a password<input type="password" name="password" minlength="10" autocomplete="new-password" required><small>At least 10 characters.</small></label><button>Save and sign in</button></form></section>` }));
    if (!s) return go(res, "/admin/login");
    if (a === "photo") {
      const f = site.uploadFile(b ?? "");
      if (!f || !fs.existsSync(f)) throw new Refuse(404, "Not found.");
      res.writeHead(200, { "Content-Type": "image/webp", "Cache-Control": "private, max-age=86400" });
      return fs.createReadStream(f).pipe(res);
    }
    if (a === "api" && b === "job") return json(res, 200, { state: site.job.state, message: site.job.message });
    if (!Object.hasOwn(pages, a)) throw new Refuse(404, "Page not found.");
    const [title, body] = await pages[a](s, b);
    return send(res, page({ title, body, s, at: a === "edit" ? `edit/${b}` : a, waiting: s.owner ? store.requests().length : 0 }));
  }

  if (req.method !== "POST" || a !== "api") throw new Refuse(405, "Not allowed.");
  if (req.headers.origin !== ORIGIN) throw new Refuse(403, "This request came from another site.");
  if (b === "login" || b === "setup") {
    const body = JSON.parse((await readBody(req, 10_000)).toString() || "{}");
    if (b === "login") {
      const name = String(body.name ?? "").trim().toLowerCase();
      signIn(res, await login(req, name, String(body.password ?? "")));
      store.log(name, "Signed in");
      return json(res, 200, { go: "/admin" });
    }
    if (blocked(ipOf(req), "")) throw new Refuse(429, "Too many tries. Wait 15 minutes.");
    const inv = store.findInvite(body.token);
    if (!inv) { failed(ipOf(req), "setup"); throw new Refuse(403, "This link has expired or was already used. Ask for a new one."); }
    if (body.check) return json(res, 200, { name: inv.name });
    const name = inv.name ?? String(body.name ?? "").trim().toLowerCase();
    if (!store.NAME.test(name)) throw new Refuse(400, "Use 3 to 31 small letters or numbers for the username.");
    const bad = store.passwordProblem(body.password);
    if (bad) throw new Refuse(400, bad);
    const r = await store.acceptInvite(body.token, name, body.password);
    if (r.error) throw new Refuse(400, r.error);
    signIn(res, r);
    store.log(r.name, inv.name ? "Set a new password" : `Joined as ${r.role}`);
    return json(res, 200, { go: "/admin" });
  }

  const s = session(req);
  if (!s) throw new Refuse(401, "Please sign in again.");
  const t = Buffer.from(String(req.headers["x-csrf"] ?? "")), want = Buffer.from(s.csrf);
  if (t.length !== want.length || !timingSafeEqual(t, want)) throw new Refuse(403, "Please reload the page and try again.");
  if (b === "photo") {
    const id = randomBytes(12).toString("hex");
    try { await site.addPhoto(await readBody(req, 20 * 1024 * 1024), id); }
    catch (e) { throw e instanceof Refuse ? e : new Refuse(400, "That file isn't a photo we can use. Choose a JPG, PNG or WebP."); }
    store.log(s.name, "Uploaded a photo");
    return json(res, 200, { src: `/images/uploads/${id}-1600.webp`, preview: `/admin/photo/${id}-480.webp` });
  }
  if (!Object.hasOwn(api, b ?? "")) throw new Refuse(404, "Not found.");
  const body = JSON.parse((await readBody(req, 300_000)).toString() || "{}");
  if (!body || typeof body !== "object") throw new Refuse(400, "The form was incomplete.");
  return json(res, 200, await api[b](req, s, body, c, d, res));
}

http.createServer((req, res) => {
  res.setHeader("Content-Security-Policy", "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  handle(req, res).catch((e) => {
    const known = e instanceof Refuse || e instanceof Invalid || e instanceof db.DbError;
    const status = e.status ?? (known ? 400 : e instanceof SyntaxError || e instanceof URIError ? 400 : 500);
    if (!known && status === 500) console.error(req.method, req.url.split("?")[0], e.stack); // never the request body
    const message = known ? e.message : "Something went wrong. Please try again.";
    if (res.headersSent) return res.end();
    if (req.method === "POST") return json(res, status, { error: message });
    send(res, page({ title: "Sorry", body: html`<section class="card narrow"><h2>${message}</h2><p><a href="/admin">Back to the dashboard</a></p></section>` }), status);
  });
}).listen(PORT, "127.0.0.1", () => console.log(`Dashboard on 127.0.0.1:${PORT}`));
