// What can be edited in the dashboard, and the rules each value must follow.
// The server draws the forms from this and checks every save against it.
const text = (label, max = 120, o = {}) => ({ type: "text", label, max, ...o });
const area = (label, max = 600, o = {}) => ({ type: "area", label, max, ...o });
const list = (label, item, o = {}) => ({ type: "list", label, item, min: 1, max: 12, ...o });
const rows = (label, fields, o = {}) => ({ type: "rows", label, fields, min: 1, max: 12, ...o });
const photo = (label = "Photo") => ({ type: "photo", label });
const choice = (label, options) => ({ type: "choice", label, options });

const facilityIcons = { School: "School building", Trees: "Trees", ShieldCheck: "Shield", BusFront: "Bus", HeartPulse: "Heart", Palette: "Paint palette", BookOpen: "Book", Sun: "Sun" };
const cardIcons = { Palette: "Paint palette (pink)", BookOpen: "Book (purple)", Music: "Music (yellow)", Trees: "Trees (green)", PartyPopper: "Party (blue)" };
const phone = { pattern: /^\+?[0-9][0-9 ]{8,17}$/, hint: "With country code, e.g. +91 98765 43210" };
const seo = (label) => ({ type: "group", label, fields: { title: text("Title", 90), description: area("Description", 260) } });

export const sections = {
  school: {
    title: "School details",
    help: "Used on every page: the top bar, header, footer, contact page and WhatsApp buttons.",
    fields: {
      phone: text("Phone number", 20, phone),
      whatsapp: text("WhatsApp number", 20, phone),
      email: text("Email", 100, { pattern: /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i }),
      address: area("School address", 250, { optional: true, hint: "Shown on the contact page and in the footer. If empty, visitors see “address to be added”." }),
      hours: text("Office hours", 120, { optional: true, hint: "e.g. Mon – Sat, 9:00 AM – 1:00 PM" }),
      year: text("Admission year", 9, { pattern: /^20\d\d-20\d\d$/, hint: "e.g. 2027-2028. Changes everywhere on the site at once." }),
    },
  },
  home: {
    title: "Home page",
    fields: {
      slides: rows("Photo slider", { src: photo(), caption: text("Caption", 60), alt: text("Describe the photo (for blind visitors and Google)", 160) }, { max: 8 }),
      stats: rows("Numbers", { value: { type: "number", label: "Number", min: 0, max: 100000 }, suffix: text("Sign after it", 3, { optional: true }), label: text("Label", 40) }, { fixed: true }),
      features: list("Small highlights under the main photo", text("", 45), { fixed: true }),
      reasons: list("Why choose Blueberry", text("", 90)),
    },
  },
  about: {
    title: "About page",
    fields: {
      intro: list("Welcome text", area("", 700), { max: 6 }),
      pillars: rows("Learn, Play, Grow", { title: text("Title", 30), text: area("Text", 220) }, { fixed: true }),
      mission: area("Our Mission", 500),
      vision: area("Our Vision", 500),
      values: rows("Values", { title: text("Title", 30), text: area("Text", 160) }, { fixed: true }),
    },
  },
  programs: {
    title: "Programs",
    fields: {
      items: rows("Classes", { name: text("Name", 30), age: text("Age", 20), intro: area("Introduction", 400), focus: list("What your child learns", text("", 90)) }, { fixed: true, keep: ["id"] }),
      day: rows("A day at Blueberry", { time: text("Title", 30), text: text("Text", 90) }),
    },
  },
  facilities: {
    title: "Facilities",
    fields: {
      items: rows("Facilities", { icon: choice("Picture", facilityIcons), title: text("Title", 45), text: area("Text", 260) }, { max: 16 }),
      safety: list("Safety comes first", area("", 600), { max: 5 }),
    },
  },
  admissions: {
    title: "Admissions",
    fields: {
      steps: rows("4 easy steps", { title: text("Title", 25), text: area("Text", 160) }, { fixed: true }),
      documents: list("Documents to bring", text("", 100)),
      faqs: rows("Parents ask", { q: text("Question", 120), a: area("Answer", 700) }, { max: 20 }),
    },
  },
  gallery: {
    title: "Gallery",
    help: "Only add photos of children when their parents have agreed.",
    fields: {
      photos: rows("Photos", { src: photo(), alt: text("Describe the photo", 160), tag: text("Group (used as a filter button)", 25) }, { max: 60, size: true }),
      cards: rows("Colourful cards", { icon: choice("Picture", cardIcons), title: text("Title", 25), text: text("Text", 60), tag: text("Group", 25) }, { min: 0 }),
    },
  },
  seo: {
    title: "Google & sharing",
    help: "Not shown on the pages. Google and WhatsApp previews use it. {year}, {phone} and {email} are filled in for you.",
    fields: Object.fromEntries(Object.entries({ home: "Home", about: "About", programs: "Programs", facilities: "Facilities", gallery: "Gallery", admissions: "Admissions", contact: "Contact" }).map(([k, l]) => [k, seo(l)])),
  },
};

export class Invalid extends Error {}

const PHOTO = /^\/images\/(school\/[a-z0-9-]{1,60}|uploads\/[a-f0-9]{24})-1600\.webp$/;

async function check(def, value, where, ctx, old) {
  const name = where || "This field";
  if (def.type === "text" || def.type === "area") {
    if (typeof value !== "string") throw new Invalid(`${name} is missing.`);
    // Control characters have no place in page text; line breaks become spaces.
    const v = value.normalize("NFC").replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").trim();
    if (!v && !def.optional) throw new Invalid(`${name} can't be empty.`);
    if (v.length > def.max) throw new Invalid(`${name} is too long (${v.length} of ${def.max} characters).`);
    if (v && def.pattern && !def.pattern.test(v)) throw new Invalid(`${name} doesn't look right. ${def.hint ?? ""}`.trim());
    return v;
  }
  if (def.type === "number") {
    const n = Number(value);
    if (value === "" || !Number.isInteger(n) || n < def.min || n > def.max) throw new Invalid(`${name} must be a whole number from ${def.min} to ${def.max}.`);
    return n;
  }
  if (def.type === "choice") {
    if (typeof value !== "string" || !Object.hasOwn(def.options, value)) throw new Invalid(`Choose an option for ${name}.`);
    return value;
  }
  if (def.type === "photo") {
    if (typeof value !== "string" || !PHOTO.test(value) || !(await ctx.photoSize(value))) throw new Invalid(`Choose a photo for ${name}.`);
    return value;
  }
  if (def.type === "group") return checkFields(def.fields, value, `${name}: `, ctx, old);
  // list and rows
  if (!Array.isArray(value)) throw new Invalid(`${name} is missing.`);
  if (def.fixed ? value.length !== old.length : value.length < def.min || value.length > def.max)
    throw new Invalid(def.fixed ? `${name} must have ${old.length} entries.` : `${name} needs ${def.min} to ${def.max} entries.`);
  const out = [];
  for (const [i, v] of value.entries()) {
    const at = `${name} ${i + 1}`;
    if (def.type === "list") { out.push(await check(def.item, v, at, ctx)); continue; }
    const row = await checkFields(def.fields, v, `${at}: `, ctx, old?.[i]);
    for (const k of def.keep ?? []) row[k] = old[i][k];
    if (def.size) Object.assign(row, await ctx.photoSize(row.src));
    out.push(row);
  }
  return out;
}

async function checkFields(fields, value, prefix, ctx, old) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Invalid("The form was incomplete. Reload the page and try again.");
  const out = {};
  for (const [k, def] of Object.entries(fields)) out[k] = await check(def, value[k], prefix + def.label, ctx, old?.[k]);
  return out;
}

// Returns a clean copy with only known fields, or throws Invalid with a message for the person.
export const validate = (section, value, defaults, ctx) => checkFields(sections[section].fields, value, "", ctx, defaults[section]);
