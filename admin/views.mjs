// HTML for the dashboard. html`` escapes every value unless it is already html.
class Html { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = (s) => new Html(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const put = (v) => (v instanceof Html ? v.s : Array.isArray(v) ? v.map(put).join("") : v === null || v === undefined || v === false ? "" : esc(v));
export const html = (t, ...v) => new Html(t.reduce((out, s, i) => out + put(v[i - 1]) + s));
export const when = (d) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

import { sections } from "./schema.mjs";

// Small line icons for the menu (24x24, stroked with currentColor).
const ICON = {
  home: "M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10",
  people: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10c0-3.3 3.1-6 7-6s7 2.7 7 6M16 3.5a4 4 0 0 1 0 7.5M18 15c2.4.7 4 2.9 4 6",
  vehicles: "M3 16V7a2 2 0 0 1 2-2h11l4 5v6M3 16h18M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM3 10h17",
  page: "M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7",
  database: "M12 8c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3Zm-8-3v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  signin: "M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3",
  activity: "M3 12h4l3-8 4 16 3-8h4",
  site: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  account: "M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm-8 9c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5",
  teach: "M2 9l10-5 10 5-10 5zM6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M22 9v6",
  wheel: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12 3v6M4.5 16.5 9.5 13.5M19.5 16.5l-5-3",
  family: "M7 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm10 2a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM2 21v-4a5 5 0 0 1 10 0v4M13 21v-3a4 4 0 0 1 8 0v3",
  pen: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  check: "M5 12.5l4.5 4.5L19 7",
  alert: "M12 3 2 20h20zM12 10v4M12 17.5v.5",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM12 1.5v2M12 20.5v2M3.5 12h-2M22.5 12h-2M5.3 5.3 4 4M20 20l-1.3-1.3M18.7 5.3 20 4M4 20l1.3-1.3",
};
export const icon = (k) => raw(`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`);

// A line under each page title, so every page says what it is for.
const SUB = {
  people: "Everyone who can sign in, grouped by role.",
  vehicles: "School vans and buses, their drivers and paper dates.",
  database: "Where the dashboard keeps the school's data.",
  signin: "Keys for Sign in with Google and Continue with Facebook.",
  activity: "Who did what in the dashboard, newest first.",
  account: "Your sign-in and password.",
};
const IST = (o) => new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", ...o });
function hero(s, hi) {
  const h = Number(IST({ hour: "numeric", hour12: false }));
  const greet = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  return html`<header class="hero"><div class="hero-t"><p class="hero-k">${icon("sun")}<span>${IST({ weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span></p>
<h1>${greet}, ${hi}</h1><p>You're signed in as ${s.roleLabel}.${s.can("people") ? " Here is the school at a glance." : ""}</p></div>
<svg class="hero-art" viewBox="0 0 160 120" aria-hidden="true"><circle class="b1" cx="118" cy="38" r="26"/><circle class="b2" cx="62" cy="78" r="34"/><circle class="b3" cx="132" cy="94" r="14"/><path class="b4" d="M24 30l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2Z"/></svg></header>`;
}

export function page({ title, body, s, at, waiting, refresh, hi }) {
  if (!s) return authPage({ title, body, refresh });
  const head = at === "" ? hero(s, hi ?? s.name) : html`<header class="page-h"><h1>${title}</h1>${SUB[at] ? html`<p>${SUB[at]}</p>` : at.startsWith("edit/") ? html`<p>Change this part of the website, press Save, then Publish from Home.</p>` : ""}</header>`;
  const link = (to, label, ic, badge) => html`<a href="/admin${to ? `/${to}` : ""}"${at === to ? raw(' aria-current="page"') : ""}>${icon(ic)}<span>${label}</span>${badge ? html` <span class="badge">${badge}</span>` : ""}</a>`;
  const group = (label, items) => (items.filter(Boolean).length ? html`<p class="nav-h">${label}</p>${items}` : "");
  const menu = html`${group("School", [link("", "Home", "home", waiting), s.can("people") && link("people", "People", "people"), s.can("vehicles") && link("vehicles", "Vehicles", "vehicles")])}
    ${s.can("website") ? group("Website", Object.entries(sections).map(([k, x]) => link(`edit/${k}`, x.title, "page"))) : ""}
    ${group("Settings", [s.can("database") && link("database", "Database", "database"), s.can("signin") && link("signin", "Sign-in settings", "signin"), s.can("activity") && link("activity", "Activity", "activity"), link("account", "My account", "account")])}
    <a href="/" target="_blank" rel="noopener" class="out">${icon("site")}<span>View website</span></a>`;
  return html`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex"><meta name="theme-color" content="#26443a">
<title>${title} · Blueberry dashboard</title><link rel="icon" href="/icon-192.png"><link rel="stylesheet" href="/admin/assets/app.css"><script src="/admin/assets/app.js" defer></script></head>
<body class="dash" data-csrf="${s.csrf}"><header class="top"><button type="button" class="menu-btn" data-menu aria-controls="side" aria-expanded="false" aria-label="Open menu"><span></span><span></span><span></span></button>
<a class="brand" href="/admin"><img src="/images/logo/blueberry-kids-64.webp" alt="" width="36" height="34"><span>Blueberry <b>dashboard</b></span></a>
<div class="me"><a href="/admin/account" class="who"><span class="avatar" aria-hidden="true">${(s.name[0] ?? "?").toUpperCase()}</span><span class="who-t"><b>${s.name}</b><small>${s.roleLabel}</small></span></a><button class="quiet small out-btn" data-post="/admin/api/logout">Sign out</button></div></header>
<div class="layout"><nav id="side" class="side" aria-label="Dashboard"><div class="side-top"><b>Menu</b><button type="button" class="close" data-menu aria-label="Close menu">×</button></div>${menu}</nav><div class="scrim" data-menu hidden></div>
<main class="enter" id="main">${head}${body}</main></div><div class="bar" aria-hidden="true"></div><div class="loader" aria-hidden="true"><div class="loader-card"><span class="berries"><i></i><i></i><i></i></span><b>Loading…</b></div></div><div id="toast" role="status" aria-live="polite"></div></body></html>`;
}

// Sign-in, first-time setup and error pages: a chalkboard drawn in SVG, so this page looks unlike the photo-led website.
const D = (cls, d) => `<path class="d ${cls}" pathLength="1" d="${d}"/>`;
const BOARD = raw(`<svg class="doodles" viewBox="0 0 600 420" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
<g class="sun">${D("c1 y", "M95 86a26 26 0 1 1-.1 0Z")}${D("c2 y", "M95 42v-14M95 144v14M51 86H37M139 86h14M64 55l-10-10M126 117l10 10M126 55l10-10M64 117l-10 10")}</g>
<g class="abc">${D("c3", "M190 132l22-62 22 62M198 110h28")}${D("c4", "M252 70v62M252 70c34 0 34 29 0 30c38 0 38 32 0 32")}${D("c5 p", "M338 80c-20-15-46-3-46 22c0 27 28 38 46 22")}</g>
${D("c6 b", "M186 152c40-9 80 9 120 0s80-9 118 0")}
<g class="nums">${D("c7", "M444 78l12-8v62")}${D("c8 g", "M476 84c4-16 32-16 31 3c-1 16-29 28-31 45h34")}${D("c9", "M528 74c20-12 42 8 20 26c28 4 24 38-20 32")}</g>
<g class="sum">${D("c10", "M424 176c2-8 16-8 15 1c-1 8-14 13-15 21h17")}${D("c10", "M452 186h20M462 176v20")}${D("c17", "M484 172c10-6 21 4 10 13c14 2 12 19-10 16")}${D("c17", "M512 181h22M512 192h22")}${D("c18 p", "M566 172h-16l-2 12c10-6 22 0 20 10c-2 10-16 12-22 6")}</g>
<g class="star">${D("c11 y", "M80 196l12 25 27 4-20 19 5 27-24-13-24 13 5-27-20-19 27-4Z")}</g>
<g class="apple">${D("c12 p", "M220 214c-16-14-46-6-46 22c0 30 22 46 46 34c24 12 46-4 46-34c0-28-30-36-46-22Z")}${D("c13 g", "M220 214c0-12 6-20 14-24M222 204c10-12 24-10 28-4c-10 8-22 8-28 4Z")}</g>
<g class="house">${D("c14", "M312 262v-50l42-34 42 34v50ZM340 262v-28h28v28M300 220l54-46 54 46")}${D("c15 b", "M354 176v-30M354 146l22 7-22 7")}</g>
<g class="plane"><path class="pl" d="M0 0l40 14-40 14 9-14Z"/><path class="pl-f" d="M9 14h31"/></g>
${D("c16 b trail", "M40 330c60-40 120 30 180-6s110-40 170 0 120 10 160-22")}
</svg>`);
function authPage({ title, body, refresh }) {
  return html`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#fbf5e6">
${refresh ? html`<meta http-equiv="refresh" content="1;url=${refresh}">` : ""}<title>${title} · Blueberry dashboard</title><link rel="icon" href="/icon-192.png"><link rel="stylesheet" href="/admin/assets/app.css"><script src="/admin/assets/app.js" defer></script></head>
<body class="auth"><div class="sky" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => raw(`<i class="toy t${i + 1}"></i>`))}</div>
<div class="auth-wrap"><aside class="auth-art"><div class="board">${BOARD}
<div class="art-text"><span class="chip"><i></i>Staff dashboard</span><p class="big">Blueberry Kids School</p><p>Ammandivilai</p></div></div>
<div class="ledge" aria-hidden="true"><i class="chalk k1"></i><i class="chalk k2"></i><i class="chalk k3"></i><i class="duster"></i></div></aside>
<main class="auth-main">${body}</main></div><div id="toast" role="status" aria-live="polite"></div></body></html>`;
}
export const authCard = ({ title, lead, body, sad, tick }) => html`<section class="auth-card${sad ? " sad" : ""}">
${tick ? raw('<span class="tick" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></span>') : html`<a class="auth-logo" href="/" aria-label="Blueberry Kids School website"><img src="/images/logo/blueberry-kids-128.webp" alt="" width="84" height="80"></a>`}
<h1>${title}</h1>${lead ? html`<p class="lead">${lead}</p>` : ""}<div class="auth-body">${body}</div>
<p class="back"><a href="/">← Back to the website</a> <span aria-hidden="true">·</span> <a href="/privacy-policy/">Privacy</a></p></section>`;

const preview = (src) => (src.startsWith("/images/uploads/") ? src.replace("/images/uploads/", "/admin/photo/") : src).replace("-1600.webp", "-480.webp");
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";

function field(key, def, value) {
  const k = html` data-k="${key}"`;
  const hint = def.hint ? html`<small>${def.hint}</small>` : "";
  const label = def.label ? html`<span>${def.label}${def.optional ? html` <i>(optional)</i>` : ""}</span>` : "";
  const aria = def.label ? "" : raw(' aria-label="Text"');
  switch (def.type) {
    case "text": return html`<label class="field">${label}<input${k} value="${value ?? ""}" maxlength="${def.max}"${aria}${def.optional ? "" : raw(" required")}>${hint}</label>`;
    case "area": return html`<label class="field">${label}<textarea${k} maxlength="${def.max}" rows="${def.max > 300 ? 4 : 2}"${aria}${def.optional ? "" : raw(" required")}>${value ?? ""}</textarea>${hint}</label>`;
    case "number": return html`<label class="field">${label}<input${k} type="number" min="${def.min}" max="${def.max}" value="${value ?? ""}" required>${hint}</label>`;
    case "choice": return html`<label class="field">${label}<select${k}>${Object.entries(def.options).map(([v, l]) => html`<option value="${v}"${v === value ? raw(" selected") : ""}>${l}</option>`)}</select></label>`;
    case "photo": return html`<div class="field photo" data-type="photo"${k} data-v="${value ?? ""}"><img src="${value ? preview(value) : BLANK}" alt="" width="160" height="100"><label class="button quiet">${value ? "Change photo" : "Choose photo"}<input type="file" accept="image/jpeg,image/png,image/webp"></label></div>`;
    case "group": return html`<fieldset data-type="group"${k}><legend>${def.label}</legend>${Object.entries(def.fields).map(([n, d]) => field(n, d, value?.[n]))}</fieldset>`;
    default: {
      const row = (v) => html`<div class="item" data-row>${def.type === "list" ? field("", def.item, v) : Object.entries(def.fields).map(([n, d]) => field(n, d, v?.[n]))}${def.fixed ? "" : raw('<div class="tools"><button type="button" class="quiet small" data-move="-1" aria-label="Move up">↑</button><button type="button" class="quiet small" data-move="1" aria-label="Move down">↓</button><button type="button" class="quiet small danger" data-remove>Remove</button></div>')}</div>`;
      return html`<fieldset data-type="${def.type}"${k} data-min="${def.min}" data-max="${def.max}"><legend>${def.label}</legend><div class="items">${(value ?? [""]).map(row)}</div>${def.fixed ? "" : html`<template>${row(undefined)}</template><button type="button" class="quiet" data-add>Add one</button>`}</fieldset>`;
    }
  }
}
export const editForm = (key, def, value, canSave) => html`<form class="card edit" data-edit="/admin/api/save/${key}">${def.help ? html`<p>${def.help}</p>` : ""}${Object.entries(def.fields).map(([n, d]) => field(n, d, value[n]))}<div class="savebar"><button${canSave ? "" : raw(" disabled")}>Save</button><span data-dirty hidden>Not saved yet</span></div></form>`;
