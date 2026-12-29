// Server commands, run as the dashboard's own user:
//   node cli.mjs owner-link     a one-time link for the owner to set or reset their login (30 minutes)
//   node cli.mjs apply-content  put the last published content back after a code update
import { applyContent, defaults, published } from "./publish.mjs";
import { invite, log, ownerName } from "./store.mjs";

const cmd = process.argv[2];
if (cmd === "owner-link") {
  const token = invite({ role: "owner", name: ownerName() });
  log("server", "Created an owner login link");
  console.log(`\nOpen this link within 30 minutes to set your dashboard login:\n\n${process.env.ADMIN_ORIGIN ?? "https://blueberryschool.in"}/admin/setup#${token}\n`);
} else if (cmd === "apply-content") {
  const p = published();
  if (p) { applyContent(Object.fromEntries(Object.entries(defaults).map(([k, v]) => [k, { ...v, ...p[k] }]))); console.log("Published content applied"); }
  else console.log("Nothing published from the dashboard yet; using the content in the code");
} else { console.error("usage: node cli.mjs owner-link | apply-content"); process.exit(1); }
