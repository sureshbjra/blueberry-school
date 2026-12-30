// The database connection. Its URL, with the password, exists only in the .env file on the server.
// Nothing here ever returns, logs or shows the password.
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import pg from "pg";
import { STATE, writePrivate } from "./store.mjs";

export const ENV_FILE = path.join(STATE, ".env");
export class DbError extends Error {}

const lines = () => { try { return fs.readFileSync(ENV_FILE, "utf8").split("\n").filter(Boolean); } catch (e) { if (e.code === "ENOENT") return []; throw e; } };
const currentUrl = () => lines().find((l) => l.startsWith("DATABASE_URL="))?.slice(13) ?? null;
const envWith = (url) => [...lines().filter((l) => !l.startsWith("DATABASE_URL=")), `DATABASE_URL=${url}`, ""].join("\n");

export function shown(url = currentUrl()) {
  if (!url) return null;
  const u = new URL(url);
  return `${u.protocol}//${u.username}:********@${u.host}${u.pathname}`;
}

// Turn errors into plain words. The original text is dropped because it could carry connection details.
function explain(e) {
  if (e instanceof DbError) return e;
  const m = {
    "28P01": "The username or password is wrong.", "28000": "The server refused this user.", "3D000": "That database doesn't exist yet.",
    "42501": "This database user isn't allowed to do that.", "42P04": "A database with that name already exists.", "42P01": "The tables haven't been created yet.",
    ECONNREFUSED: "Nothing is answering at that address and port.", ENOTFOUND: "That server address can't be found.", ETIMEDOUT: "The database didn't answer in time.",
  }[e.code];
  return new DbError(m ?? `The database reported a problem${e.code ? ` (code ${e.code})` : ""}.`);
}
async function withClient(url, fn) {
  const c = new pg.Client({ connectionString: url, connectionTimeoutMillis: 5000, query_timeout: 15000 });
  c.on("error", () => {});
  try { await c.connect(); return await fn(c); }
  catch (e) { throw explain(e); }
  finally { c.end().catch(() => {}); }
}

let pool = null;
function getPool() {
  if (!pool) {
    const url = currentUrl();
    if (!url) throw new DbError("No database is connected yet.");
    pool = new pg.Pool({ connectionString: url, max: 4, connectionTimeoutMillis: 5000, query_timeout: 15000 });
    pool.on("error", () => {});
  }
  return pool;
}
function saveUrl(url) {
  writePrivate(".env", envWith(url));
  pool?.end().catch(() => {});
  pool = null;
}
async function query(sql, args) { try { return await getPool().query(sql, args); } catch (e) { throw explain(e); } }

export async function status() {
  try {
    const { rows: [r] } = await query("SELECT current_database() AS db, current_user AS usr, to_regclass('site_content') IS NOT NULL AND to_regclass('site_content_history') IS NOT NULL AS ready, to_regclass('app_settings') IS NOT NULL AS settings, to_regclass('vehicles') IS NOT NULL AS vehicles");
    return { ok: true, url: shown(), db: r.db, user: r.usr, ready: r.ready, settings: r.settings, vehicles: r.vehicles };
  } catch (e) { return { ok: false, url: shown(), error: e.message }; }
}

// Checks what was typed and returns the full URL to use.
export function buildUrl({ url, password }) {
  let u;
  try { u = new URL(String(url).trim()); } catch { throw new DbError("That isn't a connection URL. It should look like postgresql://user@127.0.0.1:5432/name"); }
  if (!/^postgres(ql)?:$/.test(u.protocol) || !u.hostname || !u.username || !/^\/[^/]+$/.test(u.pathname)) throw new DbError("The URL needs a user, a server and a database name, like postgresql://user@127.0.0.1:5432/name");
  const ssl = u.searchParams.get("sslmode");
  u.search = ssl && /^[a-z-]+$/.test(ssl) ? `?sslmode=${ssl}` : "";
  u.hash = "";
  if (/^\*+$/.test(decodeURIComponent(u.password))) u.password = "";
  if (password) u.password = encodeURIComponent(password);
  if (!u.password) {
    const cur = currentUrl() && new URL(currentUrl());
    if (!cur || cur.username !== u.username || cur.host !== u.host) throw new DbError("Enter the password for this database user.");
    u.password = cur.password;
  }
  return u.href;
}

const TABLES = `
CREATE TABLE IF NOT EXISTS site_content (
  section text PRIMARY KEY, value jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now(), updated_by text NOT NULL);
CREATE TABLE IF NOT EXISTS site_content_history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, section text NOT NULL, value jsonb NOT NULL,
  saved_at timestamptz NOT NULL DEFAULT now(), saved_by text NOT NULL);
CREATE INDEX IF NOT EXISTS site_content_history_section ON site_content_history (section, id DESC);
CREATE TABLE IF NOT EXISTS app_settings (
  key text PRIMARY KEY, value text NOT NULL, updated_at timestamptz NOT NULL DEFAULT now(), updated_by text NOT NULL);
CREATE TABLE IF NOT EXISTS vehicles (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, number text NOT NULL UNIQUE, kind text NOT NULL, seats integer,
  driver text, route text, insurance_until date, fc_until date, notes text,
  updated_at timestamptz NOT NULL DEFAULT now(), updated_by text NOT NULL);
CREATE INDEX IF NOT EXISTS vehicles_driver ON vehicles (driver);`;

// The protected actions. server.mjs only runs them for the owner, or after the owner approves.
export const actions = {
  connect: {
    label: "Set the database URL and password",
    prepare: (p) => ({ url: buildUrl(p) }),
    describe: (p) => shown(p.url),
    async run({ url }) { await withClient(url, (c) => c.query("SELECT 1")); saveUrl(url); return "Connected and saved."; },
  },
  create: {
    label: "Create a new database",
    prepare({ name }) {
      if (!/^blueberryschool(_[a-z0-9]{1,30})?$/.test(name ?? "")) throw new DbError("The name must be blueberryschool, or start with blueberryschool_ followed by small letters and numbers.");
      return { name };
    },
    describe: (p) => p.name,
    async run({ name }) {
      const url = currentUrl();
      if (!url) throw new DbError("Connect a database server first.");
      await withClient(url, async (c) => { // name passed the strict check above, so it is safe to put in the command
        await c.query(`CREATE DATABASE "${name}"`);
        await c.query(`REVOKE ALL ON DATABASE "${name}" FROM PUBLIC`);
      });
      const u = new URL(url);
      u.pathname = `/${name}`;
      saveUrl(u.href);
      return `Database ${name} was created and is now in use. Next, create its tables.`;
    },
  },
  tables: {
    label: "Create the tables",
    prepare: () => ({}),
    describe: () => "",
    async run() { await query(TABLES); return "The tables are ready."; },
  },
  password: {
    label: "Change the database password",
    prepare: () => ({}),
    describe: () => "to a new random one",
    async run() {
      const url = currentUrl();
      if (!url) throw new DbError("No database is connected yet.");
      const u = new URL(url);
      const next = randomBytes(32).toString("hex");
      u.password = next;
      await withClient(url, (c) => c.query(`ALTER ROLE CURRENT_USER PASSWORD '${next}'`));
      saveUrl(u.href);
      return "The password was changed and saved on the server.";
    },
  },
};

export async function readAll() { return Object.fromEntries((await query("SELECT section, value FROM site_content")).rows.map((r) => [r.section, r.value])); }
export async function meta() { return (await query("SELECT section, updated_at, updated_by FROM site_content")).rows; }
export async function save(section, value, by) {
  let c;
  try {
    c = await getPool().connect();
    await c.query("BEGIN");
    await c.query("INSERT INTO site_content (section, value, updated_by) VALUES ($1, $2, $3) ON CONFLICT (section) DO UPDATE SET value = $2, updated_by = $3, updated_at = now()", [section, JSON.stringify(value), by]);
    await c.query("INSERT INTO site_content_history (section, value, saved_by) VALUES ($1, $2, $3)", [section, JSON.stringify(value), by]);
    await c.query("COMMIT");
  } catch (e) { await c?.query("ROLLBACK").catch(() => {}); throw explain(e); }
  finally { c?.release(); }
}
export async function history(section) { return (await query("SELECT id, saved_at, saved_by FROM site_content_history WHERE section = $1 ORDER BY id DESC LIMIT 20", [section])).rows; }
export async function version(section, id) { return (await query("SELECT value FROM site_content_history WHERE section = $1 AND id = $2", [section, id])).rows[0]?.value ?? null; }

// Dashboard settings, such as the Google sign-in keys. A null value removes the setting.
export async function settings(keys) {
  return Object.fromEntries((await query("SELECT key, value, updated_at, updated_by FROM app_settings WHERE key = ANY($1)", [keys])).rows.map((r) => [r.key, r]));
}
export async function setSettings(values, by) {
  let c;
  try {
    c = await getPool().connect();
    await c.query("BEGIN");
    for (const [k, v] of Object.entries(values)) {
      if (v === null) await c.query("DELETE FROM app_settings WHERE key = $1", [k]);
      else await c.query("INSERT INTO app_settings (key, value, updated_by) VALUES ($1, $2, $3) ON CONFLICT (key) DO UPDATE SET value = $2, updated_by = $3, updated_at = now()", [k, v, by]);
    }
    await c.query("COMMIT");
  } catch (e) { await c?.query("ROLLBACK").catch(() => {}); throw explain(e); }
  finally { c?.release(); }
}

// School vehicles. Dates come back as YYYY-MM-DD text.
const VEHICLE = "id::text AS id, number, kind, seats, driver, route, notes, to_char(insurance_until, 'YYYY-MM-DD') AS \"insuranceUntil\", to_char(fc_until, 'YYYY-MM-DD') AS \"fcUntil\", updated_at, updated_by";
const vals = (v) => [v.number, v.kind, v.seats, v.driver, v.route, v.insuranceUntil, v.fcUntil, v.notes];
const taken = (e) => { if (e.code === "23505") return new DbError("A vehicle with that registration number is already listed."); return e; };
export async function vehicles(driver) {
  return (await query(`SELECT ${VEHICLE} FROM vehicles ${driver ? "WHERE driver = $1" : ""} ORDER BY number`, driver ? [driver] : [])).rows;
}
export async function addVehicle(v, by) {
  try { await getPool().query("INSERT INTO vehicles (number, kind, seats, driver, route, insurance_until, fc_until, notes, updated_by) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)", [...vals(v), by]); }
  catch (e) { throw explain(taken(e)); }
}
export async function updateVehicle(id, v, by) {
  try { return (await getPool().query("UPDATE vehicles SET number = $1, kind = $2, seats = $3, driver = $4, route = $5, insurance_until = $6, fc_until = $7, notes = $8, updated_by = $9, updated_at = now() WHERE id = $10", [...vals(v), by, id])).rowCount > 0; }
  catch (e) { throw explain(taken(e)); }
}
export async function removeVehicle(id) { return (await query("DELETE FROM vehicles WHERE id = $1 RETURNING number", [id])).rows[0]?.number ?? null; }
export async function unassignDriver(name) { await query("UPDATE vehicles SET driver = NULL WHERE driver = $1", [name]); }
