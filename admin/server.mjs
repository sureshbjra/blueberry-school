// Dashboard for blueberryschool.in. nginx sends /admin here; nothing else can reach it.
import { randomBytes, timingSafeEqual } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import * as db from "./db.mjs";
import * as site from "./publish.mjs";
import * as roles from "./roles.mjs";
import * as social from "./social.mjs";
import { Invalid, sections, validate } from "./schema.mjs";
import * as store from "./store.mjs";
import { KINDS, due, vehicleInput } from "./vehicles.mjs";
import { authCard, editForm, html, icon, page, raw, when } from "./views.mjs";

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
  return byKey(id && store.sha(id));
}
function byKey(key) {
  const s = key && sessions.get(key);
  if (!s) return null;
  const u = store.user(s.name); // role is read fresh each time, so removing someone works at once
  if (!u || u.v !== s.v || s.exp < Date.now()) { sessions.delete(key); return null; }
  return { ...s, key, role: u.role, owner: u.role === "owner", can: (what) => roles.can(u.role, what), roleLabel: roles.label(u.role) };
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
// Database, people and approval actions ask for the person's password again.
async function confirmMe(req, s, body) {
  if (!store.user(s.name)?.password) throw new Refuse(403, "Changing people needs your dashboard password, and you sign in only with Google or Facebook. Ask the owner for a password link first.");
  await login(req, s.name, String(body.confirm ?? "")).catch((e) => { throw e.status === 403 ? new Refuse(403, "Your password isn't right.") : e; });
}
async function ownerOnly(req, s, body) {
  if (!s.owner) throw new Refuse(403, "Only the owner can do this.");
  await confirmMe(req, s, body);
}
// Each role opens only its own part of the dashboard.
function need(s, what) { if (!s.can(what)) throw new Refuse(403, "This part of the dashboard isn't open to your role."); }
const someone = (u) => (u.fullName ? html`<b>${u.fullName}</b> <small>${u.name}</small>` : html`<b>${u.name}</b>`);
const initial = (u) => ((u.fullName ?? u.name)[0] ?? "?").toUpperCase();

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

// ---- Google and Facebook sign-in
const callback = (p) => `${ORIGIN}/admin/${p}/callback`;
const stateCookie = (p, v, age) => `__Secure-bbs=${v}; Path=/admin/${p}; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
async function socialStart(p, req, res, url, s) {
  const mode = url.searchParams.get("for") === "link" ? "link" : "login";
  if (mode === "link" && !s) return go(res, "/admin/login");
  if (mode === "login" && s) return go(res, "/admin");
  if (blocked(ipOf(req), "social")) throw new Refuse(429, "Too many tries. Wait 15 minutes and try again.");
  const { state, url: to } = await social.start(p, { mode, sessionKey: s?.key, redirectUri: callback(p) });
  // Lax, because the provider sends the person back here from its own site.
  res.setHeader("Set-Cookie", stateCookie(p, state, 600));
  return go(res, to);
}
async function socialBack(p, req, res, url) {
  const label = social.providers[p].label;
  const state = url.searchParams.get("state") ?? "";
  const mine = /(?:^|;\s*)__Secure-bbs=([\w-]+)/.exec(req.headers.cookie ?? "")?.[1];
  res.setHeader("Set-Cookie", stateCookie(p, "", 0));
  const pend = social.take(p, state);
  if (!pend || mine !== state) throw new Refuse(400, "This sign-in took too long or was started in another browser. Please try again.");
  if (url.searchParams.has("error") || !url.searchParams.get("code")) throw new Refuse(400, `${label} sign-in was cancelled.`);
  const who = await social.finish(p, pend, url.searchParams.get("code"));
  const shown = who.email ?? `this ${label} account`;
  if (pend.mode === "link") {
    const s = byKey(pend.sessionKey); // the dashboard cookie isn't sent on the way back from the provider, so the sign-in remembers whose it was
    if (!s) throw new Refuse(401, `Your dashboard session ended. Sign in and connect ${label} again.`);
    const r = store.linkSocial(p, s.name, who);
    if (r.error) throw new Refuse(409, r.error);
    store.log(s.name, `Connected the ${label} account ${shown}`);
    return landing(res, "/admin/account", `${label} connected`);
  }
  const ip = ipOf(req);
  if (blocked(ip, "social")) throw new Refuse(429, "Too many tries. Wait 15 minutes and try again.");
  const u = store.socialUser(p, who.sub, who.email);
  if (!u) {
    failed(ip, "social");
    store.log(p, `Refused a ${label} sign-in from ${shown}`);
    throw new Refuse(403, who.email
      ? `The ${label} account ${who.email} can't open this dashboard. Ask the owner or headmaster to add that email address on the People page.`
      : `This ${label} account doesn't share an email address, so it can only be used after it is connected from My account.`);
  }
  signIn(res, u);
  store.log(u.name, `Signed in with ${label}`);
  return landing(res, "/admin", `Welcome, ${u.name}`);
}
// A page that moves on by itself. A redirect straight from the provider's site wouldn't carry the
// dashboard cookie (SameSite=Strict), so the next page is opened from here instead.
const landing = (res, to, title) => send(res, page({ title, refresh: to, body: authCard({ title, lead: "Opening your dashboard…", tick: true, body: html`<a class="button go wide" href="${to}"><span>Continue</span></a>` }) }));
const marks = {
  google: raw('<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.4 5.7c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C1 16.5 0 20.1 0 24s1 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>'),
  facebook: raw('<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#fff" d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07"/></svg>'),
};
const providerButton = (p, verb, extra = "") => html`<a class="button social ${p}${extra}" href="/admin/${p}/start${verb === "link" ? "?for=link" : ""}" data-go>${marks[p]}<span>${verb === "link" ? `Connect my ${social.providers[p].label} account` : p === "google" ? "Sign in with Google" : "Continue with Facebook"}</span></a>`;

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

// What each role sees, shown on the People page.
const SEES = {
  owner: "everything, including sign-in settings and the database",
  headmaster: "people (teachers, staff, drivers, parents), vehicles and activity",
  developer: "website pages and the database; publishing and database changes wait for the owner",
  teacher: "a welcome page for now; classes, attendance and homework come in the next steps",
  staff: "a welcome page for now; their part comes in the next steps",
  driver: "the vehicles given to them and their licence date",
  parent: "a welcome page for now; their child's details come in the parents' app",
};
const NEXT = {
  teacher: "Your classes, attendance and homework will appear here as each part is added.",
  staff: "Your part of the school work will appear here as it is added.",
  parent: "Your child's details will appear here as each part is added.",
};
const dueTag = (what, date) => (date ? html` <span class="tag ${due(date) === "past" ? "bad" : due(date) === "soon" ? "warn" : ""}">${what} ${due(date) === "past" ? "ended" : "until"} ${date}</span>` : "");
function vehicleLine(v, drivers) {
  const d = drivers.find((u) => u.name === v.driver);
  return html`<div class="row-main"><span class="ic c-${v.kind === "bus" ? "pink" : "purple"}">${icon("vehicles")}</span><div class="row-t"><p><b class="plate">${v.number}</b> <small>${KINDS[v.kind] ?? v.kind}${v.seats ? `, ${v.seats} seats` : ""}</small></p>
    <p class="chips"><span class="tag">${v.driver ? `Driver: ${d?.fullName ?? v.driver}` : "No driver yet"}</span>${dueTag("Insurance", v.insuranceUntil)}${dueTag("FC", v.fcUntil)}</p>${v.route ? html`<p class="meta">Route: ${v.route}</p>` : ""}${v.notes ? html`<p class="meta">${v.notes}</p>` : ""}</div></div>`;
}
async function schoolCard(s, d) {
  const all = store.users(), n = (r) => all.filter((u) => u.role === r).length;
  const count = (r, one, many = `${one}s`) => `${n(r)} ${n(r) === 1 ? one : many}`;
  const list = d.ok && d.vehicles ? await db.vehicles() : null;
  const due30 = list ? list.filter((v) => due(v.insuranceUntil) || due(v.fcUntil)).length : 0;
  const lic = all.filter((u) => u.role === "driver" && due(u.licenceUntil)).length;
  const stat = (to, ic, c, num, label, sub, warn) => html`<li><a class="stat c-${c}" href="/admin/${to}"><span class="ic">${icon(ic)}</span><span class="num" data-count="${num}">${num}</span><b>${label}</b><small class="${warn ? "warn" : ""}">${warn ? icon("alert") : ""}${sub}</small></a></li>`;
  return html`<section class="card"><h2>School</h2><ul class="stats">
    ${stat("people", "teach", "purple", n("teacher") + n("staff"), "Teachers and staff", `${count("teacher", "teacher")}, ${count("staff", "staff", "staff")}, ${count("headmaster", "headmaster")}`)}
    ${stat("people", "wheel", "green", n("driver"), n("driver") === 1 ? "Driver" : "Drivers", lic ? `${lic} licence${lic > 1 ? "s" : ""} ending soon or ended` : "Licences fine", lic)}
    ${list ? stat("vehicles", "vehicles", "pink", list.length, list.length === 1 ? "Vehicle" : "Vehicles", due30 ? `${due30} with insurance or FC ending soon or ended` : "Insurance and FC fine", due30) : html`<li><a class="stat c-pink" href="/admin/vehicles"><span class="ic">${icon("vehicles")}</span><b>Vehicles</b><small class="warn">${icon("alert")}Needs Create tables on the Database page</small></a></li>`}
    ${stat("people", "family", "sun", n("parent"), n("parent") === 1 ? "Parent" : "Parents", "Can sign in now")}</ul></section>`;
}
async function roleHome(s) {
  const me = store.user(s.name);
  if (s.can("people")) { const d = await db.status(); return ["Home", await schoolCard(s, d)]; }
  if (s.can("myvehicles")) {
    const d = await db.status(), list = d.ok && d.vehicles ? await db.vehicles(s.name) : [];
    return ["Home", html`${me.licenceUntil ? html`<section class="card"><h2>My driving licence</h2><p class="chips">${dueTag("Valid", me.licenceUntil)}</p></section>` : ""}
      <section class="card"><h2>My vehicles</h2>${list.length ? html`<ul class="rows">${list.map((v) => html`<li>${vehicleLine(v, [me])}</li>`)}</ul>` : html`<p class="empty">No vehicle is given to you yet. The office adds it.</p>`}</section>`];
  }
  return ["Home", html`<section class="card soon"><span class="ic c-purple">${icon("clock")}</span><div><h2>Coming next</h2><p>${NEXT[s.role] ?? ""}</p>${s.role === "parent" ? html`<p>The Blueberry Kids School parents' app will show your child's attendance, homework and notices as they are added.</p>` : ""}</div></section>`];
}

const pages = {
  async ""(s) {
    if (!s.can("website")) return roleHome(s);
    const d = await db.status();
    const saved = d.ready ? Object.fromEntries((await db.meta()).map((m) => [m.section, m])) : {};
    return ["Home", html`${requestCards(s)}
      ${d.ready ? statusCard() : html`<section class="card notice"><h2>Set up the database first</h2><p>${d.ok ? "The database is connected, but its tables haven't been created yet." : d.error}</p><p><a class="button" href="/admin/database">Open database setup</a></p></section>`}
      ${s.can("people") ? await schoolCard(s, d) : ""}
      <section class="card"><h2>Website pages</h2><ul class="tiles">${Object.entries(sections).map(([k, x]) => html`<li><a href="/admin/edit/${k}"><span class="ic">${icon("pen")}</span><span><b>${x.title}</b><small>${saved[k] ? html`<i class="dot on"></i>Changed ${when(saved[k].updated_at)} by ${saved[k].updated_by}` : html`<i class="dot"></i>Not changed yet`}</small></span></a></li>`)}</ul></section>`];
  },
  async edit(s, key) {
    need(s, "website");
    if (!Object.hasOwn(sections, key)) throw new Refuse(404, "Page not found.");
    const d = await db.status();
    const now = site.merged(d.ready ? await db.readAll() : {})[key];
    const old = d.ready ? await db.history(key) : [];
    return [sections[key].title, html`${d.ready ? "" : html`<p class="notice card">You can look, but saving needs the database. <a href="/admin/database">Open database setup</a></p>`}
      ${editForm(key, sections[key], now, d.ready)}
      ${old.length > 1 ? html`<section class="card"><h2>Earlier versions</h2><ul class="plain">${old.slice(1).map((h) => html`<li>${when(h.saved_at)} by ${h.saved_by} <button class="quiet small" data-post="/admin/api/restore/${key}/${h.id}" data-ask="Bring back this version? It replaces what is saved now.">Bring back</button></li>`)}</ul></section>` : ""}`];
  },
  async database(s) {
    need(s, "database");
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
      <section class="card"><h2>3. Create the tables</h2><p>${d.ready && d.settings && d.vehicles ? "Done. Running it again is safe and changes nothing." : d.ready ? "Run it once more to add the new tables for sign-in settings and vehicles. Your saved content stays as it is." : "Needed once before you can save changes."}</p><form data-form="/admin/api/db/tables">${box}<button>${verb("Create tables")}</button></form></section>
      <section class="card"><h2>Change the database password</h2><p>Sets a new random password and saves it on the server. Nobody sees it.</p><form data-form="/admin/api/db/password">${box}<button>${verb("Change password")}</button></form></section>`];
  },
  async signin(s) {
    need(s, "signin");
    if (!s.owner) throw new Refuse(403, "Only the owner can see this page.");
    const d = await db.status();
    const help = {
      google: html`<details class="card"><summary><h2>What to do in Google Cloud</h2></summary><ol>
        <li>Open console.cloud.google.com, choose or create a project, and set up the <b>OAuth consent screen</b> (Google Auth Platform).</li>
        <li>Under <b>Clients</b>, create an OAuth client of type <b>Web application</b>.</li>
        <li>Authorised JavaScript origin: <code>${ORIGIN}</code></li>
        <li>Authorised redirect URI: <code>${callback("google")}</code></li>
        <li>Copy the Client ID and client secret into the form above.</li></ol></details>`,
      facebook: html`<details class="card"><summary><h2>What to do in Meta for Developers</h2></summary><ol>
        <li>Open developers.facebook.com, go to <b>My Apps</b> and create an app with the use case <b>Authenticate and request data from users with Facebook Login</b>.</li>
        <li>In that use case, make sure the <b>email</b> permission is added next to public_profile.</li>
        <li>In <b>Facebook Login &gt; Settings</b>, turn on Client OAuth login, Web OAuth login and Enforce HTTPS, and add this Valid OAuth Redirect URI: <code>${callback("facebook")}</code></li>
        <li>In <b>App settings &gt; Basic</b>, add the app domain <code>${new URL(ORIGIN).hostname}</code>, a Privacy Policy URL and an app icon, then copy the App ID and App secret into the form above.</li>
        <li>Switch the app from <b>Development</b> to <b>Live</b>. Until then only people with a role on the app can sign in with Facebook.</li></ol></details>`,
    };
    if (!(d.ok && d.settings)) return ["Sign-in settings", html`<section class="card notice"><h2>The database isn't ready</h2><p>${!d.ok ? d.error : "Open Database and press Create tables once more. It adds the table for these settings and changes nothing else."}</p><p><a class="button" href="/admin/database">Open database setup</a></p></section>${help.google}${help.facebook}`];
    const cards = await Promise.all(social.names.map(async (p) => {
      const x = social.providers[p], g = await social.config(p);
      return html`<section class="card provider ${p}"><h2>${marks[p]} ${p === "google" ? "Sign in with Google" : "Continue with Facebook"}</h2>
        <p class="state ${g.enabled ? "good" : "bad"}">${g.enabled ? `On. People added by email, and people who connected ${x.label} in My account, can use it.` : "Off."}</p>
        ${g.secretLost ? html`<p class="notice card">The saved ${x.secretLabel.toLowerCase()} can't be read on this server any more. Enter it again.</p>` : ""}
        ${g.updatedAt ? html`<p><small>Last changed ${when(g.updatedAt)} by ${g.updatedBy}</small></p>` : ""}
        <form data-form="/admin/api/signin/${p}">
          <label class="field">${x.idLabel}<input name="clientId" value="${g.clientId}" required spellcheck="false" autocomplete="off" inputmode="${p === "facebook" ? "numeric" : "text"}" placeholder="${p === "google" ? "1234567890-abc123.apps.googleusercontent.com" : "123456789012345"}"></label>
          <label class="field">${x.secretLabel}<input type="password" name="secret" autocomplete="off" spellcheck="false"><small>${g.hasSecret ? "A secret is saved. Leave this empty to keep it. It is never shown again." : "It is stored encrypted and never shown again."}</small></label>
          <label class="check"><input type="checkbox" name="enabled"${g.enabled || !g.clientId ? raw(" checked") : ""}> Turn on ${x.label} sign-in</label>
          ${confirmBox}<button>Save</button></form>
        ${g.clientId ? html`<form class="remove" data-form="/admin/api/signin/${p}/remove" data-ask="Remove the ${x.label} keys and turn ${x.label} sign-in off?"><p>Remove the ${x.label} keys: turns ${x.label} sign-in off and deletes them from the database.</p>${confirmBox}<button class="quiet danger">Remove keys</button></form>` : ""}
        </section>${help[p]}`;
    }));
    return ["Sign-in settings", cards];
  },
  async people(s) {
    need(s, "people");
    const on = await social.anyEnabled(), any = Object.values(on).some(Boolean), mine = roles.manages(s.role);
    const tags = (u) => html`${u.phone ? html` <span class="tag">${u.phone}</span>` : ""}${u.role === "driver" && u.licenceUntil ? html` <span class="tag ${due(u.licenceUntil) ?? ""}">Licence until ${u.licenceUntil}</span>` : ""}${u.email ? html` <span class="tag">${u.email}</span>` : ""}${social.names.map((p) => (u[p] ? html` <span class="tag ${p}">${social.providers[p].label}: ${u[p]}</span>` : ""))}`;
    const roleSelect = (cur) => html`<label class="field">Role<select name="role">${mine.map((r) => html`<option value="${r}"${r === cur ? raw(" selected") : ""}>${roles.label(r)}</option>`)}</select></label>`;
    const detailFields = (u = {}) => html`<label class="field">Full name<input name="fullName" value="${u.fullName ?? ""}" maxlength="80" required autocomplete="off"></label>
      <label class="field">Phone <i>(optional)</i><input name="phone" value="${u.phone ?? ""}" inputmode="tel" maxlength="20" autocomplete="off" placeholder="+91 98765 43210"></label>
      ${!u.role || u.role === "driver" ? html`<label class="field">Driving licence valid until <i>(${u.role ? "optional" : "drivers only"})</i><input type="date" name="licenceUntil" value="${u.licenceUntil ?? ""}"></label>` : ""}`;
    const person = (u) => html`<li><div class="row-main"><span class="avatar r-${u.role}" aria-hidden="true">${initial(u)}</span><div class="row-t"><p>${someone(u)}</p>${tags(u).toString().trim() ? html`<p class="chips">${tags(u)}</p>` : ""}</div></div>${mine.includes(u.role) ? html`<details><summary>Change</summary>
        <form data-form="/admin/api/people/${u.name}/edit">${detailFields(u)}${roleSelect(u.role)}${confirmBox}<button>Save</button></form>
        <form data-form="/admin/api/people/${u.name}/remove" class="inline"><input type="password" name="confirm" placeholder="Your password" aria-label="Your dashboard password" autocomplete="current-password" required><button class="quiet small danger" data-ask="Remove ${u.fullName ?? u.name}? They can't sign in any more.">Remove</button><button class="quiet small" data-to="/admin/api/people/${u.name}/reset">New password link</button></form></details>` : ""}</li>`;
    const all = store.users();
    const groups = roles.ORDER.map((r) => [r, all.filter((u) => u.role === r)]).filter(([, list]) => list.length);
    return ["People", html`<section class="card"><h2>Who can sign in</h2>${groups.map(([r, list]) => html`<h3>${roles.label(r)} <span class="count">${list.length}</span></h3><ul class="rows">${list.map(person)}</ul>`)}</section>
      <section class="card"><h2>Add a person</h2><p>Give an email address and they sign in with the Google or Facebook account that uses it, with no password${any ? "" : html` (<b>Google and Facebook sign-in are off.</b> ${s.owner ? html`Turn one on in <a href="/admin/signin">Sign-in settings</a> first.` : "Ask the owner to turn one on."})`}. Leave it empty to get a one-time link where they choose their own username and password.</p>
        <form data-form="/admin/api/people">${roleSelect("teacher")}${detailFields()}<label class="field">Email address <i>(optional)</i><input type="email" name="email" autocomplete="off" spellcheck="false"></label>${confirmBox}<button>Add</button></form><p class="link" data-link hidden></p></section>
      <section class="card"><h2>What each role sees</h2><ul class="sees">${roles.ORDER.map((r) => html`<li><span class="avatar r-${r}" aria-hidden="true">${roles.label(r)[0]}</span><p><b>${roles.label(r)}</b>${SEES[r]}</p></li>`)}</ul></section>`];
  },
  async vehicles(s) {
    need(s, "vehicles");
    const d = await db.status();
    if (!(d.ok && d.vehicles)) return ["Vehicles", html`<section class="card notice"><h2>The database isn't ready</h2><p>${!d.ok ? d.error : s.can("database") ? "Open Database and press Create tables once more. It adds the vehicles table and changes nothing else." : "Ask the owner to press Create tables on the Database page once more. It adds the vehicles table."}</p>${s.can("database") ? html`<p><a class="button" href="/admin/database">Open database setup</a></p>` : ""}</section>`];
    const list = await db.vehicles(), drivers = store.users().filter((u) => u.role === "driver");
    const fields = (v = {}) => html`<div class="grid2"><label class="field">Registration number<input name="number" value="${v.number ?? ""}" required maxlength="15" autocapitalize="characters" placeholder="TN 74 AB 1234" autocomplete="off"></label>
      <label class="field">Kind<select name="kind">${Object.entries(KINDS).map(([k, l]) => html`<option value="${k}"${k === (v.kind ?? "van") ? raw(" selected") : ""}>${l}</option>`)}</select></label>
      <label class="field">Seats <i>(optional)</i><input type="number" name="seats" min="1" max="80" value="${v.seats ?? ""}"></label>
      <label class="field">Driver<select name="driver"><option value="">No driver yet</option>${drivers.map((u) => html`<option value="${u.name}"${u.name === v.driver ? raw(" selected") : ""}>${u.fullName ?? u.name}</option>`)}</select></label>
      <label class="field">Insurance valid until <i>(optional)</i><input type="date" name="insuranceUntil" value="${v.insuranceUntil ?? ""}"></label>
      <label class="field">FC valid until <i>(optional)</i><input type="date" name="fcUntil" value="${v.fcUntil ?? ""}"></label></div>
      <label class="field">Route <i>(optional)</i><input name="route" value="${v.route ?? ""}" maxlength="120" placeholder="Ammandivilai, Vellamadi, ..."></label>
      <label class="field">Notes <i>(optional)</i><textarea name="notes" maxlength="300" rows="2">${v.notes ?? ""}</textarea></label>`;
    return ["Vehicles", html`${drivers.length ? "" : html`<p class="card notice">No drivers yet. Add them on the <a href="/admin/people">People page</a> with the role Driver, then choose them here.</p>`}
      <section class="card"><h2>School vehicles <span class="count">${list.length}</span></h2>${list.length ? html`<ul class="rows">${list.map((v) => html`<li>${vehicleLine(v, drivers)}<details><summary>Change</summary>
          <form data-form="/admin/api/vehicles/${v.id}/save">${fields(v)}<button>Save</button></form>
          <button class="quiet small danger" data-post="/admin/api/vehicles/${v.id}/remove" data-ask="Remove ${v.number} from the list?">Remove vehicle</button></details></li>`)}</ul>` : html`<p class="empty">No vehicles yet. Add the first one below.</p>`}</section>
      <section class="card"><h2>Add a vehicle</h2><form data-form="/admin/api/vehicles">${fields()}<button>Add vehicle</button></form></section>`];
  },
  async activity(s) {
    need(s, "activity");
    const list = store.activity();
    return ["Activity", html`<section class="card">${list.length ? html`<ol class="timeline">${list.map((a) => html`<li><span class="avatar" aria-hidden="true">${(a.who[0] ?? "?").toUpperCase()}</span><p><b>${a.who}</b> ${a.what}<small>${when(a.at)}</small></p></li>`)}</ol>` : html`<p class="empty">Nothing has happened yet.</p>`}</section>`];
  },
  async account(s) {
    const me = store.user(s.name), on = await social.anyEnabled();
    const cards = social.names.map((p) => {
      const x = social.providers[p];
      if (me[p]) return html`<section class="card"><h2>${x.label} account</h2><p>Connected${me[p] === "connected" ? "" : html`: <b>${me[p]}</b>`}. You can use ${p === "google" ? "Sign in with Google" : "Continue with Facebook"}.</p><button class="quiet" data-post="/admin/api/social/${p}/unlink" data-ask="Disconnect this ${x.label} account?">Disconnect</button></section>`;
      return on[p] ? html`<section class="card"><h2>${x.label} account</h2><p>Connect your ${x.label} account to sign in with it instead of typing your password.</p>${providerButton(p, "link")}</section>` : "";
    });
    const pw = me.password
      ? html`<section class="card"><h2>Change my password</h2><form data-form="/admin/api/account"><label class="field">Current password<input type="password" name="confirm" autocomplete="current-password" required></label><label class="field">New password<input type="password" name="password" minlength="10" autocomplete="new-password" required><small>At least 10 characters.</small></label><button>Change password</button></form></section>`
      : html`<section class="card"><h2>Password</h2><p>You sign in with Google or Facebook and have no password. The owner can send you a password link if you need one.</p></section>`;
    return ["My account", html`${cards}${pw}`];
  },
};

// ---- actions
const api = {
  async save(req, s, body, key) {
    need(s, "website");
    if (!Object.hasOwn(sections, key)) throw new Refuse(404, "Not found.");
    const value = await validate(key, body, site.defaults, { photoSize: site.photoSize });
    await db.save(key, value, s.name);
    store.log(s.name, `Saved ${sections[key].title}`);
    return { message: "Saved. Publish when you're ready to show it on the website." };
  },
  async restore(req, s, body, key, id) {
    need(s, "website");
    if (!Object.hasOwn(sections, key) || !/^\d{1,15}$/.test(id ?? "")) throw new Refuse(404, "Not found.");
    const v = await db.version(key, id);
    if (!v) throw new Refuse(404, "That version is gone.");
    await db.save(key, await validate(key, v, site.defaults, { photoSize: site.photoSize }), s.name);
    store.log(s.name, `Brought back an earlier version of ${sections[key].title}`);
    return { reload: true };
  },
  async publish(req, s) {
    need(s, "website");
    if (!s.owner) { store.addRequest(s.name, "publish", {}); store.log(s.name, "Asked to publish the website"); return { message: "Sent to the owner for approval." }; }
    return startPublish(s.name);
  },
  async db(req, s, body, key) {
    need(s, "database");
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
  async signin(req, s, body, p, verb) {
    if (!social.names.includes(p)) throw new Refuse(404, "Not found.");
    await ownerOnly(req, s, body);
    const label = social.providers[p].label;
    if (verb === "remove") { await social.remove(p, s.name); store.log(s.name, `Removed the ${label} sign-in keys`); return { message: `${label} sign-in is off and its keys were deleted.`, reload: true }; }
    if (verb !== undefined) throw new Refuse(404, "Not found.");
    const on = body.enabled === "on";
    await social.save(p, { clientId: body.clientId, secret: body.secret, enabled: on }, s.name);
    store.log(s.name, `Saved the ${label} sign-in settings (${on ? "on" : "off"})`);
    return { message: on ? `Saved. ${label} sign-in is on.` : `Saved. ${label} sign-in is off.`, reload: true };
  },
  async social(req, s, body, p, verb) {
    if (!social.names.includes(p) || verb !== "unlink") throw new Refuse(404, "Not found.");
    const r = store.unlinkSocial(p, s.name);
    if (r.error) throw new Refuse(400, r.error);
    store.log(s.name, `Disconnected their ${social.providers[p].label} account`);
    return { message: `${social.providers[p].label} account disconnected.`, reload: true };
  },
  async people(req, s, body, name, verb) {
    need(s, "people");
    const mine = roles.manages(s.role);
    await confirmMe(req, s, body);
    if (name === undefined) {
      const role = String(body.role ?? "");
      if (!mine.includes(role)) throw new Refuse(400, "Choose a role from the list.");
      const details = roles.profile(body, role);
      if (details.error) throw new Refuse(400, details.error);
      const email = String(body.email ?? "").trim();
      if (email) {
        const r = store.addEmailUser(email, role, details);
        if (r.error) throw new Refuse(400, r.error);
        store.log(s.name, `Added ${details.fullName} (${roles.label(role)}) to sign in with Google or Facebook`);
        return { message: `Added ${details.fullName} as ${roles.label(role)}. They can now sign in with Google or Facebook.`, reload: true };
      }
      store.log(s.name, `Created an invitation for ${details.fullName} (${roles.label(role)})`);
      return { link: `${ORIGIN}/admin/setup#${store.invite({ role, details })}`, message: `Send this link to ${details.fullName}. It works once, for 24 hours.` };
    }
    const u = store.user(name);
    if (!u || !mine.includes(u.role)) throw new Refuse(404, "Not found.");
    const who = u.fullName ?? name;
    if (verb === "edit") {
      const role = String(body.role ?? u.role);
      if (!mine.includes(role)) throw new Refuse(400, "Choose a role from the list.");
      const details = roles.profile(body, role);
      if (details.error) throw new Refuse(400, details.error);
      store.updatePerson(name, details, role);
      if (u.role === "driver" && role !== "driver") await db.unassignDriver(name).catch(() => {});
      store.log(s.name, role === u.role ? `Changed ${details.fullName}'s details` : `Changed ${details.fullName} from ${roles.label(u.role)} to ${roles.label(role)}`);
      return { message: role === u.role ? "Saved." : `Saved. ${details.fullName} is now ${roles.label(role)} and was signed out.`, reload: true };
    }
    if (verb === "remove") {
      store.removeUser(name);
      if (u.role === "driver") await db.unassignDriver(name).catch(() => {});
      store.log(s.name, `Removed ${who}`);
      return { reload: true };
    }
    if (verb === "reset") { store.log(s.name, `Created a new password link for ${who}`); return { link: `${ORIGIN}/admin/setup#${store.invite({ role: u.role, name })}`, message: `Send this link to ${who}. It works once, for 24 hours.` }; }
    throw new Refuse(404, "Not found.");
  },
  async vehicles(req, s, body, id, verb) {
    need(s, "vehicles");
    const drivers = store.users().filter((u) => u.role === "driver").map((u) => u.name);
    if (id !== undefined && !/^\d{1,15}$/.test(id)) throw new Refuse(404, "Not found.");
    if (verb === "remove") {
      const number = await db.removeVehicle(id);
      if (!number) throw new Refuse(404, "That vehicle is already gone.");
      store.log(s.name, `Removed vehicle ${number}`);
      return { reload: true };
    }
    if (verb !== undefined && verb !== "save") throw new Refuse(404, "Not found.");
    const v = vehicleInput(body, drivers);
    if (v.error) throw new Refuse(400, v.error);
    if (id === undefined) { await db.addVehicle(v, s.name); store.log(s.name, `Added vehicle ${v.number}`); return { message: `${v.number} added.`, reload: true }; }
    if (!(await db.updateVehicle(id, v, s.name))) throw new Refuse(404, "That vehicle is already gone.");
    store.log(s.name, `Changed vehicle ${v.number}`);
    return { message: "Saved.", reload: true };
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
    if (social.names.includes(a) && b === "start") return socialStart(a, req, res, url, s);
    if (social.names.includes(a) && b === "callback") return socialBack(a, req, res, url);
    if (a === "login") {
      if (s) return go(res, "/admin");
      const on = await social.anyEnabled(), list = social.names.filter((p) => on[p]);
      return send(res, page({ title: "Sign in", body: authCard({
        title: "Welcome back", lead: "Sign in to the Blueberry Kids School dashboard.",
        body: html`${list.length ? html`<div class="socials">${list.map((p) => providerButton(p, "login"))}</div><p class="or"><span>or use your username</span></p>` : ""}
          <form class="login" data-form="/admin/api/login">
            <label class="float"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5Z"/></svg><input name="name" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder=" " required><span>Username</span></label>
            <label class="float"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 9V7a5 5 0 0 0-10 0v2H5v12h14V9h-2Zm-8-2a3 3 0 0 1 6 0v2H9V7Zm4 9.7V18h-2v-1.3a2 2 0 1 1 2 0Z"/></svg><input type="password" name="password" autocomplete="current-password" placeholder=" " required><span>Password</span><button type="button" class="reveal" data-reveal aria-label="Show password" aria-pressed="false"></button></label>
            <p class="caps" data-caps hidden>Caps Lock is on</p>
            <button class="go"><span>Sign in</span></button>
          </form>` }) }));
    }
    if (a === "setup") return send(res, page({ title: "Set your password", body: authCard({
      title: "Set up your login", lead: "Choose the username and password you'll use for the dashboard.",
      body: html`<form data-form="/admin/api/setup" data-setup><label class="field" data-newname>Choose a username<input name="name" autocomplete="username" autocapitalize="none" pattern="[a-z0-9][a-z0-9._\\-]{2,30}"><small>Small letters and numbers, at least 3.</small></label><label class="field">Choose a password<input type="password" name="password" minlength="10" autocomplete="new-password" required><small>At least 10 characters.</small></label><button class="go"><span>Save and sign in</span></button></form>` }) }));
    if (!s) return go(res, "/admin/login");
    if (a === "photo") {
      need(s, "website");
      const f = site.uploadFile(b ?? "");
      if (!f || !fs.existsSync(f)) throw new Refuse(404, "Not found.");
      res.writeHead(200, { "Content-Type": "image/webp", "Cache-Control": "private, max-age=86400" });
      return fs.createReadStream(f).pipe(res);
    }
    if (a === "api" && b === "job") need(s, "website");
    if (a === "api" && b === "job") return json(res, 200, { state: site.job.state, message: site.job.message });
    if (!Object.hasOwn(pages, a)) throw new Refuse(404, "Page not found.");
    const [title, body] = await pages[a](s, b);
    return send(res, page({ title, body, s, hi: store.user(s.name)?.fullName ?? s.name, at: a === "edit" ? `edit/${b}` : a, waiting: s.owner ? store.requests().length : 0 }));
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
    need(s, "website");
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
    const known = e instanceof Refuse || e instanceof Invalid || e instanceof db.DbError || e instanceof social.SocialError;
    const status = e.status ?? (known ? 400 : e instanceof SyntaxError || e instanceof URIError ? 400 : 500);
    if (!known && status === 500) console.error(req.method, req.url.split("?")[0], e.stack); // never the request body
    const message = known ? e.message : "Something went wrong. Please try again.";
    if (res.headersSent) return res.end();
    if (req.method === "POST") return json(res, status, { error: message });
    send(res, page({ title: "Sorry", body: authCard({ title: "Something stopped", lead: message, body: html`<a class="button wide" href="/admin">Back to the dashboard</a>`, sad: true }) }), status);
  });
}).listen(PORT, "127.0.0.1", () => console.log(`Dashboard on 127.0.0.1:${PORT}`));
