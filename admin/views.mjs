// HTML for the dashboard. html`` escapes every value unless it is already html.
class Html { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = (s) => new Html(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const put = (v) => (v instanceof Html ? v.s : Array.isArray(v) ? v.map(put).join("") : v === null || v === undefined || v === false ? "" : esc(v));
export const html = (t, ...v) => new Html(t.reduce((out, s, i) => out + put(v[i - 1]) + s));
export const when = (d) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

import { sections } from "./schema.mjs";

export function page({ title, body, s, at, waiting, refresh }) {
  if (!s) return authPage({ title, body, refresh });
  const link = (to, label, badge) => html`<a href="/admin${to ? `/${to}` : ""}"${at === to ? raw(' aria-current="page"') : ""}>${label}${badge ? html` <span class="badge">${badge}</span>` : ""}</a>`;
  return html`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>${title} · Blueberry dashboard</title><link rel="icon" href="/icon-192.png"><link rel="stylesheet" href="/admin/assets/app.css"><script src="/admin/assets/app.js" defer></script></head>
<body data-csrf="${s.csrf}"><header><a class="brand" href="/admin"><img src="/images/logo/blueberry-kids-64.webp" alt="" width="40" height="38"> Blueberry dashboard</a>
<div class="me"><a href="/admin/account">${s.name}</a> <span class="tag">${s.roleLabel}</span> <button class="quiet small" data-post="/admin/api/logout">Sign out</button></div></header>
<div class="layout"><nav aria-label="Dashboard">${link("", "Home", waiting)}${s.can("people") ? link("people", "People") : ""}${s.can("vehicles") ? link("vehicles", "Vehicles") : ""}${s.can("website") ? html`<hr>${Object.entries(sections).map(([k, x]) => link(`edit/${k}`, x.title))}` : ""}${s.can("database") || s.can("signin") || s.can("activity") ? raw("<hr>") : ""}${s.can("database") ? link("database", "Database") : ""}${s.can("signin") ? link("signin", "Sign-in settings") : ""}${s.can("activity") ? link("activity", "Activity") : ""}<a href="/" target="_blank" rel="noopener">View website ↗</a></nav>
<main><h1>${title}</h1>${body}</main></div><div id="toast" role="status" aria-live="polite"></div></body></html>`;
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
