// "Sign in with Google" and "Continue with Facebook" for the dashboard.
// The owner enters each provider's keys on the Sign-in settings page. They are kept in the database;
// each secret is encrypted with a key that exists only in the server's private state folder, and it
// is never sent back to the browser, written to a log or shown again.
// Only accounts that belong to a dashboard login can get in (see store.socialUser).
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import * as db from "./db.mjs";
import { STATE, writePrivate } from "./store.mjs";

export class SocialError extends Error { constructor(message, status = 400) { super(message); this.status = status; } }

const FB = "https://graph.facebook.com/v26.0";
export const providers = {
  google: {
    label: "Google", idLabel: "Client ID", secretLabel: "Client secret",
    keys: ["google_client_id", "google_client_secret", "google_enabled"],
    id: /^[0-9]{6,30}-[a-z0-9]{10,64}\.apps\.googleusercontent\.com$/,
    badId: "That doesn't look like a Google Client ID. It ends with .apps.googleusercontent.com",
    secret: /^[\x21-\x7e]{10,200}$/,
    badSecret: "That doesn't look like a Google client secret. Copy it again from Google Cloud.",
    authUrl: (q) => `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({ ...q, scope: "openid email profile", prompt: "select_account" })}`,
    async account(c, p, code, failed) {
      const r = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST", signal: AbortSignal.timeout(10_000),
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ code: String(code), client_id: c.clientId, client_secret: c.secret, redirect_uri: p.redirectUri, grant_type: "authorization_code", code_verifier: p.verifier }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.access_token) throw d.error === "invalid_client" ? new SocialError("Google didn't accept the Client ID or secret. The owner can check them on the Sign-in settings page.", 502) : failed;
      const u = await (await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${d.access_token}` }, signal: AbortSignal.timeout(10_000) })).json();
      if (typeof u.sub !== "string" || !u.sub) throw failed;
      if (u.email_verified !== true || typeof u.email !== "string") throw new SocialError("This Google account's email address isn't verified, so it can't be used to sign in.", 403);
      return { sub: u.sub, email: u.email };
    },
  },
  facebook: {
    label: "Facebook", idLabel: "App ID", secretLabel: "App secret",
    keys: ["facebook_app_id", "facebook_app_secret", "facebook_enabled"],
    id: /^[0-9]{8,20}$/,
    badId: "That doesn't look like a Facebook App ID. It is a long number, from App settings > Basic.",
    secret: /^[0-9a-f]{32}$/i,
    badSecret: "That doesn't look like a Facebook App secret. It has 32 letters and numbers; press Show next to it in App settings > Basic and copy it again.",
    authUrl: (q) => `https://www.facebook.com/v26.0/dialog/oauth?${new URLSearchParams({ ...q, scope: "public_profile,email" })}`,
    async account(c, p, code, failed) {
      const t = await fetch(`${FB}/oauth/access_token?${new URLSearchParams({ client_id: c.clientId, client_secret: c.secret, redirect_uri: p.redirectUri, code: String(code), code_verifier: p.verifier })}`, { signal: AbortSignal.timeout(10_000) });
      const d = await t.json().catch(() => ({}));
      if (!t.ok || !d.access_token) throw d.error?.code === 101 || (d.error?.code === 1 && /secret|client|application/i.test(d.error?.message ?? "")) ? new SocialError("Facebook didn't accept the App ID or secret. The owner can check them on the Sign-in settings page.", 502) : failed;
      // appsecret_proof ties the token to this app's secret, as Facebook recommends for server calls.
      const proof = createHmac("sha256", c.secret).update(d.access_token).digest("hex");
      const u = await (await fetch(`${FB}/me?${new URLSearchParams({ fields: "id,email", access_token: d.access_token, appsecret_proof: proof })}`, { signal: AbortSignal.timeout(10_000) })).json();
      if (typeof u.id !== "string" || !u.id) throw failed;
      // Facebook gives an email only when it is confirmed on the account. Without one, only a login
      // that has connected this Facebook account from My account can use it.
      return { sub: u.id, email: typeof u.email === "string" ? u.email : null };
    },
  },
};
export const names = Object.keys(providers);
const P = (p) => { if (!Object.hasOwn(providers, p)) throw new SocialError("Not found.", 404); return providers[p]; };

// ---- the secrets, encrypted at rest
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
export async function config(p, { withSecret = false } = {}) {
  const [ID, SECRET, ON] = P(p).keys;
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
export const enabled = (p) => config(p).then((c) => c.enabled, () => false);
export const anyEnabled = async () => Object.fromEntries(await Promise.all(names.map(async (p) => [p, await enabled(p)])));

export async function save(p, { clientId, secret, enabled: on }, by) {
  const x = P(p), [ID, SECRET, ON] = x.keys;
  clientId = String(clientId ?? "").trim();
  secret = String(secret ?? "").trim();
  if (!x.id.test(clientId)) throw new SocialError(x.badId);
  if (secret && !x.secret.test(secret)) throw new SocialError(x.badSecret);
  const now = await config(p);
  if (on && !secret && !now.hasSecret) throw new SocialError(`Enter the ${x.secretLabel.toLowerCase()} before turning ${x.label} sign-in on.`);
  await db.setSettings({ [ID]: clientId, ...(secret ? { [SECRET]: seal(secret) } : {}), [ON]: on ? "yes" : "no" }, by);
}
export const remove = (p, by) => db.setSettings(Object.fromEntries(P(p).keys.map((k) => [k, null])), by);

// ---- the sign-in itself (OAuth 2.0 authorization code with PKCE)
const pending = new Map(); // state -> what this sign-in is for; forgotten after 10 minutes
setInterval(() => { for (const [k, x] of pending) if (x.exp < Date.now()) pending.delete(k); }, 60_000).unref();

export async function start(p, { mode, sessionKey, redirectUri }) {
  const x = P(p), c = await config(p, { withSecret: true }).catch(() => null);
  if (!c?.enabled) throw new SocialError(`${x.label} sign-in isn't turned on. Sign in with your username and password.`, 409);
  if (pending.size > 1000) pending.clear();
  const state = randomBytes(24).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  pending.set(state, { provider: p, mode, sessionKey, verifier, redirectUri, exp: Date.now() + 600_000 });
  const url = x.authUrl({ client_id: c.clientId, redirect_uri: redirectUri, response_type: "code", state, code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256" });
  return { state, url };
}

export function take(p, state) {
  const x = typeof state === "string" && pending.get(state);
  if (!x || x.provider !== p) return null;
  pending.delete(state);
  return x.exp > Date.now() ? x : null;
}

// Swaps the one-time code for the person's account: its fixed id (sub) and confirmed email.
export async function finish(p, pend, code) {
  const x = P(p), c = await config(p, { withSecret: true });
  if (!c.enabled) throw new SocialError(`${x.label} sign-in isn't turned on.`, 409);
  const failed = new SocialError(`${x.label} didn't confirm the sign-in. Please try again.`, 502);
  try {
    const u = await x.account(c, pend, code, failed);
    return { sub: u.sub, email: u.email ? u.email.trim().toLowerCase() : null };
  } catch (e) { throw e instanceof SocialError ? e : failed; }
}
