// Logins, invitations, approval requests and the activity log. These live in files outside the
// database, so the owner can still sign in and repair the database settings when it is down.
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";

export const STATE = process.env.STATE_DIR ?? path.resolve("state");
const file = (n) => path.join(STATE, n);
const scryptAsync = promisify(scrypt);
const COST = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const HOUR = 3600_000;

export function writePrivate(name, data) {
  const tmp = file(`${name}.${randomBytes(4).toString("hex")}.tmp`);
  fs.writeFileSync(tmp, data, { mode: 0o600 });
  fs.renameSync(tmp, file(name));
}
function load() {
  try { return JSON.parse(fs.readFileSync(file("accounts.json"), "utf8")); }
  catch (e) { if (e.code === "ENOENT") return { users: {}, invites: [], requests: [] }; throw e; }
}
function change(fn) {
  const s = load();
  const now = Date.now();
  s.invites = s.invites.filter((i) => i.exp > now);
  s.requests = s.requests.filter((r) => r.at + 24 * HOUR > now); // unanswered requests, and any password in them, are forgotten after a day
  const r = fn(s);
  writePrivate("accounts.json", JSON.stringify(s, null, 1));
  return r;
}
export const sha = (t) => createHash("sha256").update(t).digest("hex");

async function hash(password) {
  const salt = randomBytes(16);
  return `${salt.toString("base64")}:${(await scryptAsync(password, salt, 32, COST)).toString("base64")}`;
}
const DUMMY = `${Buffer.alloc(16).toString("base64")}:${Buffer.alloc(32).toString("base64")}`;
export async function checkPassword(name, password) {
  const u = Object.hasOwn(load().users, name) ? load().users[name] : null;
  const [salt, want] = (u?.hash ?? DUMMY).split(":").map((x) => Buffer.from(x, "base64")); // same work for unknown names
  const got = await scryptAsync(String(password).slice(0, 200), salt, 32, COST);
  return timingSafeEqual(got, want) && u ? { name, role: u.role } : null;
}
export const NAME = /^[a-z0-9][a-z0-9._-]{2,30}$/;
export const passwordProblem = (p) => (typeof p !== "string" || p.length < 10 ? "Use at least 10 characters." : p.length > 200 ? "That password is too long." : null);

const linked = (u, p) => (u[p]?.sub ? u[p].email ?? "connected" : null);
const view = (name, u) => ({ name, role: u.role, since: u.since, v: u.v, fullName: u.fullName ?? null, phone: u.phone ?? null, licenceUntil: u.licenceUntil ?? null, email: invited(u), google: linked(u, "google"), facebook: linked(u, "facebook"), password: Boolean(u.hash) });
export const users = () => Object.entries(load().users).map(([name, u]) => view(name, u));
export const user = (name) => { const s = load(); return Object.hasOwn(s.users, name) ? view(name, s.users[name]) : null; };
export async function setPassword(name, password) {
  const h = await hash(password);
  change((s) => { s.users[name].hash = h; s.users[name].v = randomBytes(6).toString("hex"); }); // a new v signs out old sessions
}
export const removeUser = (name) => change((s) => {
  if (s.users[name]?.role === "owner") return;
  delete s.users[name];
  s.requests = s.requests.filter((r) => r.by !== name);
  s.invites = s.invites.filter((i) => i.name !== name);
});

// One-time links: to create an account, or to choose a new password for an existing one.
// A new person's details (full name, phone) travel with their link and are saved when they accept it.
export function invite({ role, name = null, details = null }) {
  const token = randomBytes(32).toString("base64url");
  change((s) => {
    if (name || role === "owner") s.invites = s.invites.filter((i) => (name ? i.name !== name : i.role !== "owner"));
    s.invites.push({ hash: sha(token), role, name, details: name ? undefined : details ?? undefined, exp: Date.now() + (role === "owner" ? 0.5 : 24) * HOUR });
  });
  return token;
}
export const ownerName = () => users().find((u) => u.role === "owner")?.name ?? null;
export function findInvite(token) {
  const i = load().invites.find((x) => x.hash === sha(String(token)) && x.exp > Date.now());
  return i ? { role: i.role, name: i.name } : null;
}
export async function acceptInvite(token, name, password) {
  const h = await hash(password);
  return change((s) => {
    const k = s.invites.findIndex((x) => x.hash === sha(String(token)));
    if (k < 0) return { error: "This link has expired or was already used. Ask for a new one." };
    const i = s.invites[k];
    const id = i.name ?? name;
    if (!i.name && Object.hasOwn(s.users, id)) return { error: "That username is taken." };
    if (i.role === "owner" && !i.name && Object.values(s.users).some((u) => u.role === "owner")) return { error: "The owner account already exists." };
    s.invites.splice(k, 1);
    s.users[id] = { ...i.details, ...s.users[id], role: i.role, since: s.users[id]?.since ?? new Date().toISOString(), hash: h, v: randomBytes(6).toString("hex") }; // keeps a linked Google account
    return { name: id, role: i.role };
  });
}

// Google and Facebook accounts. A login can have one of each linked to it: either the person connects
// it from My account, or the owner adds them by email address and their first sign-in with an account
// whose confirmed email is that address links it. An account that isn't linked to a login can't get in.
export const PROVIDERS = ["google", "facebook"];
export const EMAIL = /^[^\s@]{1,64}@[a-z0-9.-]{1,190}\.[a-z]{2,}$/;
const norm = (e) => String(e ?? "").trim().toLowerCase();
// The address the owner added someone with. Logins added before Facebook existed kept it in google.email.
const invited = (u) => u.email ?? (u.google && !u.google.sub ? u.google.email : null);
const owns = (s, p, sub) => Object.entries(s.users).find(([, u]) => sub && u[p]?.sub === sub);
const usesEmail = (s, email) => Object.entries(s.users).find(([, u]) => invited(u) === email || PROVIDERS.some((p) => u[p]?.email === email));
export const socialUser = (p, sub, email) => change((s) => {
  email = norm(email);
  const found = owns(s, p, sub) ?? (email ? Object.entries(s.users).find(([, u]) => !u[p]?.sub && invited(u) === email) : null);
  if (!found) return null;
  const [name, u] = found;
  u.email = invited(u) ?? undefined;
  u[p] = { email: email || u[p]?.email || null, sub, since: u[p]?.sub ? u[p].since : new Date().toISOString() }; // keeps the email up to date
  return { name, role: u.role };
});
export const linkSocial = (p, name, { sub, email }) => change((s) => {
  const other = owns(s, p, sub);
  const label = p === "google" ? "Google" : "Facebook";
  if (other && other[0] !== name) return { error: `That ${label} account is already used by ${other[0]}.` };
  if (!Object.hasOwn(s.users, name)) return { error: "This login no longer exists." };
  s.users[name].email = invited(s.users[name]) ?? undefined;
  s.users[name][p] = { email: norm(email) || null, sub, since: new Date().toISOString() };
  return { ok: true };
});
export const unlinkSocial = (p, name) => change((s) => {
  const u = s.users[name];
  if (!u?.[p]) return { ok: true };
  if (!u.hash && !PROVIDERS.some((q) => q !== p && u[q]?.sub)) return { error: "This is the only way you sign in, so it can't be disconnected. Ask the owner for a password link first." };
  u.email = invited(u) ?? undefined;
  delete u[p];
  return { ok: true };
});
export const addEmailUser = (email, role = "developer", details = {}) => change((s) => {
  email = norm(email);
  if (!EMAIL.test(email)) return { error: "Enter a full email address, like name@gmail.com" };
  const other = usesEmail(s, email);
  if (other) return { error: `That email address is already used by ${other[0]}.` };
  const base = email.split("@")[0].replace(/[^a-z0-9._-]/g, "").replace(/^[._-]+/, "").slice(0, 24).padEnd(3, "0");
  let name = base;
  for (let n = 2; Object.hasOwn(s.users, name); n++) name = `${base}${n}`;
  s.users[name] = { ...details, role, since: new Date().toISOString(), hash: null, v: randomBytes(6).toString("hex"), email };
  return { name };
});
// Changes someone's details or role. A new role signs them out, so their next page shows only their new part.
export const updatePerson = (name, details, role) => change((s) => {
  const u = s.users[name];
  if (!u || u.role === "owner") return false;
  for (const k of ["fullName", "phone", "licenceUntil"]) { if (details[k]) u[k] = details[k]; else delete u[k]; }
  if (role && role !== u.role) { u.role = role; u.v = randomBytes(6).toString("hex"); }
  return true;
});

// Developers ask; the owner decides.
export const requests = () => load().requests.filter((r) => r.at + 24 * HOUR > Date.now());
export const addRequest = (by, action, params) => change((s) => {
  s.requests = s.requests.filter((r) => !(r.by === by && r.action === action));
  s.requests.push({ id: randomBytes(8).toString("hex"), by, action, params, at: Date.now() });
});
export const takeRequest = (id) => change((s) => {
  const k = s.requests.findIndex((r) => r.id === id);
  return k < 0 ? null : s.requests.splice(k, 1)[0];
});

export function log(who, what) {
  fs.appendFileSync(file("activity.jsonl"), JSON.stringify({ at: new Date().toISOString(), who, what }) + "\n", { mode: 0o600 });
}
export function activity(n = 100) {
  try { return fs.readFileSync(file("activity.jsonl"), "utf8").trim().split("\n").slice(-n).reverse().map((l) => JSON.parse(l)); } catch { return []; }
}
