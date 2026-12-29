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

export const users = () => Object.entries(load().users).map(([name, u]) => ({ name, role: u.role, since: u.since }));
export const user = (name) => { const s = load(); return Object.hasOwn(s.users, name) ? { name, role: s.users[name].role, v: s.users[name].v } : null; };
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
export function invite({ role, name = null }) {
  const token = randomBytes(32).toString("base64url");
  change((s) => {
    if (name || role === "owner") s.invites = s.invites.filter((i) => (name ? i.name !== name : i.role !== "owner"));
    s.invites.push({ hash: sha(token), role, name, exp: Date.now() + (role === "owner" ? 0.5 : 24) * HOUR });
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
    s.users[id] = { role: i.role, since: s.users[id]?.since ?? new Date().toISOString(), hash: h, v: randomBytes(6).toString("hex") };
    return { name: id, role: i.role };
  });
}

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
