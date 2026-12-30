// "Sign in with Google" for the dashboard.
// The owner enters the Google Client ID and secret on the Sign-in settings page. Both are kept in the
// database; the secret is encrypted with a key that exists only in the server's private state folder,
// and it is never sent back to the browser, written to a log or shown again.
// Only Google accounts that belong to a dashboard login can get in (see store.googleUser).
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import * as db from "./db.mjs";
import { STATE, writePrivate } from "./store.mjs";

export class GoogleError extends Error { constructor(message, status = 400) { super(message); this.status = status; } }

const ID = "google_client_id", SECRET = "google_client_secret", ON = "google_enabled";
export const CLIENT_ID = /^[0-9]{6,30}-[a-z0-9]{10,64}\.apps\.googleusercontent\.com$/;

// ---- the secret, encrypted at rest
function key() {
  const f = path.join(STATE, "secret.key");
  try { return Buffer.from(fs.readFileSync(f, "utf8").trim(), "base64"); }
  catch (e) { if (e.code !== "ENOENT") throw e; }
  writePrivate("secret.key", randomBytes(32).toString("base64"));
  return Buffer.from(fs.readFileSync(f, "utf8").trim(), "base64");
}
function seal(text) {
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", key(), iv);
  const out = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return ["v1", iv, c.getAuthTag(), out].map((x) => (typeof x === "string" ? x : x.toString("base64"))).join(":");
}
function open(sealed) {
  const [v, iv, tag, out] = String(sealed).split(":");
  if (v !== "v1") return null;
  try {
    const d = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64"));
    d.setAuthTag(Buffer.from(tag, "base64"));
    return Buffer.concat([d.update(Buffer.from(out, "base64")), d.final()]).toString("utf8");
  } catch { return null; } // the key file was replaced: the secret has to be entered again
}

// ---- settings
export async function config({ withSecret = false } = {}) {
  const s = await db.settings([ID, SECRET, ON]);
  const secret = s[SECRET] ? open(s[SECRET].value) : null;
  const last = [s[ID], s[SECRET], s[ON]].filter(Boolean).sort((a, b) => b.updated_at - a.updated_at)[0];
  return {
    clientId: s[ID]?.value ?? "",
    hasSecret: Boolean(secret),
    secretLost: Boolean(s[SECRET]) && !secret,
    enabled: s[ON]?.value === "yes" && Boolean(s[ID]) && Boolean(secret),
    updatedAt: last?.updated_at ?? null,
    updatedBy: last?.updated_by ?? null,
    ...(withSecret ? { secret } : {}),
  };
}
export const enabled = () => config().then((c) => c.enabled, () => false);

export async function save({ clientId, secret, enabled: on }, by) {
  clientId = String(clientId ?? "").trim();
  secret = String(secret ?? "").trim();
  if (!CLIENT_ID.test(clientId)) throw new GoogleError("That doesn't look like a Google Client ID. It ends with .apps.googleusercontent.com");
  if (secret && !/^[\x21-\x7e]{10,200}$/.test(secret)) throw new GoogleError("That doesn't look like a Google client secret. Copy it again from Google Cloud.");
  const now = await config();
  if (on && !secret && !now.hasSecret) throw new GoogleError("Enter the client secret before turning Google sign-in on.");
  await db.setSettings({ [ID]: clientId, ...(secret ? { [SECRET]: seal(secret) } : {}), [ON]: on ? "yes" : "no" }, by);
}
export const remove = (by) => db.setSettings({ [ID]: null, [SECRET]: null, [ON]: null }, by);

// ---- the sign-in itself (OAuth 2.0 authorization code with PKCE)
const pending = new Map(); // state -> what this sign-in is for; forgotten after 10 minutes
setInterval(() => { for (const [k, p] of pending) if (p.exp < Date.now()) pending.delete(k); }, 60_000).unref();

export async function start({ mode, sessionKey, redirectUri }) {
  const c = await config({ withSecret: true }).catch(() => null);
  if (!c?.enabled) throw new GoogleError("Google sign-in isn't turned on. Sign in with your username and password.", 409);
  if (pending.size > 1000) pending.clear();
  const state = randomBytes(24).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  pending.set(state, { mode, sessionKey, verifier, redirectUri, exp: Date.now() + 600_000 });
  const q = new URLSearchParams({
    client_id: c.clientId, redirect_uri: redirectUri, response_type: "code", scope: "openid email profile",
    state, code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256", prompt: "select_account",
  });
  return { state, url: `https://accounts.google.com/o/oauth2/v2/auth?${q}` };
}

export function take(state) {
  const p = typeof state === "string" && pending.get(state);
  if (!p) return null;
  pending.delete(state);
  return p.exp > Date.now() ? p : null;
}

// Swaps the one-time code for the person's Google account: its fixed id (sub) and verified email.
export async function finish(p, code) {
  const c = await config({ withSecret: true });
  if (!c.enabled) throw new GoogleError("Google sign-in isn't turned on.", 409);
  const failed = new GoogleError("Google didn't confirm the sign-in. Please try again.", 502);
  let token;
  try {
    const r = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", signal: AbortSignal.timeout(10_000),
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ code: String(code), client_id: c.clientId, client_secret: c.secret, redirect_uri: p.redirectUri, grant_type: "authorization_code", code_verifier: p.verifier }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.access_token) {
      if (d.error === "invalid_client") throw new GoogleError("Google didn't accept the Client ID or secret. The owner can check them on the Sign-in settings page.", 502);
      throw failed;
    }
    token = d.access_token;
  } catch (e) { throw e instanceof GoogleError ? e : failed; }
  try {
    const r = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(10_000) });
    const u = await r.json();
    if (!r.ok || typeof u.sub !== "string" || !u.sub) throw failed;
    if (u.email_verified !== true || typeof u.email !== "string") throw new GoogleError("This Google account's email address isn't verified, so it can't be used to sign in.", 403);
    return { sub: u.sub, email: u.email.trim().toLowerCase() };
  } catch (e) { throw e instanceof GoogleError ? e : failed; }
}
