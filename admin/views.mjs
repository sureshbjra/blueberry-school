// HTML for the dashboard. html`` escapes every value unless it is already html.
class Html { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = (s) => new Html(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const put = (v) => (v instanceof Html ? v.s : Array.isArray(v) ? v.map(put).join("") : v === null || v === undefined || v === false ? "" : esc(v));
export const html = (t, ...v) => new Html(t.reduce((out, s, i) => out + put(v[i - 1]) + s));
export const when = (d) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

import { sections } from "./schema.mjs";

export function page({ title, body, s, at, waiting }) {
  const link = (to, label, badge) => html`<a href="/admin${to ? `/${to}` : ""}"${at === to ? raw(' aria-current="page"') : ""}>${label}${badge ? html` <span class="badge">${badge}</span>` : ""}</a>`;
  return html`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>${title} · Blueberry dashboard</title><link rel="icon" href="/icon-192.png"><link rel="stylesheet" href="/admin/assets/app.css"><script src="/admin/assets/app.js" defer></script></head>
<body${s ? html` data-csrf="${s.csrf}"` : ""}><header><a class="brand" href="/admin"><img src="/images/logo/blueberry-kids-64.webp" alt="" width="40" height="38"> Blueberry dashboard</a>
${s ? html`<div class="me"><a href="/admin/account">${s.name}</a> <button class="quiet small" data-post="/admin/api/logout">Sign out</button></div>` : ""}</header>
<div class="${s ? "layout" : "single"}">${s ? html`<nav aria-label="Dashboard">${link("", "Home", waiting)}${Object.entries(sections).map(([k, x]) => link(`edit/${k}`, x.title))}<hr>${link("database", "Database")}${s.owner ? html`${link("people", "People")}${link("signin", "Sign-in settings")}` : ""}${link("activity", "Activity")}<a href="/" target="_blank" rel="noopener">View website ↗</a></nav>` : ""}
<main>${s ? html`<h1>${title}</h1>` : ""}${body}</main></div><div id="toast" role="status" aria-live="polite"></div></body></html>`;
}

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
