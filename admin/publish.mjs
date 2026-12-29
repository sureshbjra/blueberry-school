// Puts the saved content on the public site: writes the content file, builds the pages, then copies
// them over. If anything fails, the live site stays exactly as it was.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { STATE, log, writePrivate } from "./store.mjs";

export const SOURCE = process.env.SITE_SOURCE ?? path.resolve("..");
const PUBLIC = process.env.SITE_PUBLIC ?? path.join(SOURCE, "..", "public");
const UPLOADS = path.join(STATE, "uploads");
fs.mkdirSync(UPLOADS, { recursive: true });
export const defaults = JSON.parse(fs.readFileSync(process.env.DEFAULT_CONTENT ?? path.join(SOURCE, "src/content/site-content.json"), "utf8"));
export const merged = (saved) => Object.fromEntries(Object.entries(defaults).map(([k, v]) => [k, { ...v, ...saved[k] }]));

const SIZES = [480, 800, 1200, 1600];
export async function addPhoto(buffer, id) {
  const base = sharp(buffer, { limitInputPixels: 60_000_000 }).rotate(); // turn upright; sharp drops location and camera details
  const { format } = await sharp(buffer).metadata();
  if (!["jpeg", "png", "webp"].includes(format)) throw new Error("format");
  for (const w of SIZES) await base.clone().resize({ width: w, withoutEnlargement: true }).webp({ quality: w < 1200 ? 72 : 76 }).toFile(path.join(UPLOADS, `${id}-${w}.webp`));
}
export const uploadFile = (name) => (/^[a-f0-9]{24}-(480|800|1200|1600)\.webp$/.test(name) ? path.join(UPLOADS, name) : null);
export async function photoSize(src) {
  const f = src.startsWith("/images/uploads/") ? path.join(UPLOADS, path.basename(src)) : path.join(SOURCE, "public", src);
  try { const { width, height } = await sharp(f).metadata(); return { w: width, h: height }; } catch { return null; }
}

// Writes published content into the source folder. Also used by the deploy script after a code update.
export function applyContent(content) {
  fs.writeFileSync(path.join(SOURCE, "src/content/site-content.json"), JSON.stringify(content, null, 2) + "\n");
  const dir = path.join(SOURCE, "public/images/uploads");
  fs.rmSync(dir, { recursive: true, force: true });
  const used = new Set([...content.home.slides, ...content.gallery.photos].map((p) => p.src).filter((s) => s.startsWith("/images/uploads/")));
  if (used.size) fs.mkdirSync(dir, { recursive: true });
  for (const s of used) for (const w of SIZES) { const n = path.basename(s).replace("-1600.webp", `-${w}.webp`); fs.copyFileSync(path.join(UPLOADS, n), path.join(dir, n)); }
}
export const published = () => { try { return JSON.parse(fs.readFileSync(path.join(STATE, "published.json"), "utf8")); } catch (e) { if (e.code === "ENOENT") return null; throw e; } };

const run = (cmd, args) => new Promise((ok, no) => {
  // Only what the build needs: no database settings are passed on.
  const p = spawn(cmd, args, { cwd: SOURCE, env: { PATH: process.env.PATH, HOME: STATE, NEXT_TELEMETRY_DISABLED: "1" }, stdio: ["ignore", "pipe", "pipe"], timeout: 300_000 });
  let out = "";
  for (const s of [p.stdout, p.stderr]) s.on("data", (d) => { out = (out + d).slice(-4000); });
  p.on("error", no);
  p.on("close", (code) => (code === 0 ? ok() : no(Object.assign(new Error(`${cmd} failed`), { out }))));
});

export const job = { state: "idle", message: "", at: null };
export function publish(content, by) {
  if (job.state === "working") return false;
  Object.assign(job, { state: "working", message: "Building the pages. This takes about a minute.", at: Date.now() });
  (async () => {
    applyContent(content);
    // The lock is shared with the deploy script, so the two never build at the same time.
    await run("flock", ["-w", "240", path.join(STATE, "build.lock"), "sh", "-c", 'npm run build && for p in . about programs facilities gallery admissions contact; do [ -s "out/$p/index.html" ] || exit 1; done && rsync -a --delete-after out/ "$0"/', PUBLIC]);
    writePrivate("published.json", JSON.stringify(content));
    Object.assign(job, { state: "done", message: "Published. The website now shows your changes.", at: Date.now() });
    log(by, "Published the website");
  })().catch((e) => {
    console.error("publish failed", e.message, e.out ?? "");
    Object.assign(job, { state: "failed", message: "Publishing didn't work. The website still shows the previous version.", at: Date.now() });
    log(by, "Publishing failed");
  });
  return true;
}
