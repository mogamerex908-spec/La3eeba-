// Player card maths and drawing.
import { t, getLang } from "./i18n.js";
import { D, sport, BALL } from "./sport.js";
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const labelsFor = (pos) => { const l = D.labels[getLang()] || D.labels.en; return l[pos] || l.all; };
// Translated names, ready to put in HTML.
export const longName = (pos, k) => t((D.long[pos] || D.long.all)[k]);
export const posName = (pos) => (D.posNames[pos] ? t(D.posNames[pos]) : esc(pos));

// Starting points: each skill 40–85, all six together up to 360.
export const MIN = 40, MAX = 85, BUDGET = 360;

export function progress(stats) {
  stats = stats || {};
  const xp = Object.keys(D.xp).reduce((s, k) => s + (stats[k] || 0) * D.xp[k], 0);
  const level = 1 + Math.floor(xp / 150);
  return { xp, level, boost: Math.min(level - 1, 30), next: (level) * 150, pct: Math.round(((xp % 150) / 150) * 100) };
}
export function skills(attrs = {}, stats) {
  const { boost } = progress(stats);
  const out = {}; for (const k of D.keys) out[k] = Math.min(99, Math.round((+attrs[k] || MIN) + boost));
  return out;
}
export function overall(pos, attrs, stats) {
  const s = skills(attrs, stats); const w = D.weights[pos] || D.weights[D.mid];
  return Math.min(99, Math.round(D.keys.reduce((t, k) => t + s[k] * (w[k] || 0), 0)));
}
export function tier(ovr) {
  if (ovr >= 85) return { id: "pharaoh", name: "Pharaoh" };
  if (ovr >= 75) return { id: "gold", name: "Gold" };
  if (ovr >= 65) return { id: "silver", name: "Silver" };
  return { id: "bronze", name: "Bronze" };
}
export function teamRating(players) {
  const list = players.filter(Boolean);
  if (!list.length) return 0;
  return Math.round(list.reduce((t, p) => t + p.ovr, 0) / list.length);
}
// A player shown on a card: from an account (with stats) or typed into a lineup (no stats).
export function cardData(p) {
  const stats = p.stats || null;
  const ovr = overall(p.position, p.attrs, stats);
  return { ...p, ovr, skills: skills(p.attrs, stats), prog: progress(stats || {}), tier: tier(ovr) };
}

// Drawn example face, shown until a real photo is added.
export const exampleFace = () => `<svg viewBox="0 0 100 100" class="face-ex" aria-hidden="true">
  <path d="M8 100c3-20 18-29 42-29s39 9 42 29z" fill="${sport === "padel" ? "#1f6fe0" : "#e63946"}"/>
  <path d="M38 71l12 11 12-11" fill="none" stroke="#fff" stroke-width="4"/>
  <path d="M41 58h18v15c-4 4-14 4-18 0z" fill="#b5784a"/>
  <ellipse cx="29" cy="42" rx="4" ry="6" fill="#c68a5a"/><ellipse cx="71" cy="42" rx="4" ry="6" fill="#c68a5a"/>
  <path d="M30 40c0-15 9-24 20-24s20 9 20 24c0 14-8 25-20 25s-20-11-20-25z" fill="#c68a5a"/>
  <path d="M29 38c-1-15 8-26 21-26s23 9 21 26c-2-7-6-11-10-12-6 3-17 3-24 0-4 2-7 6-8 12z" fill="#2a1a12"/>
  ${sport === "padel" ? `<path d="M29.5 32q20.5-7 41 0l.5 6.5q-21-7-42 0z" fill="#d9f250"/>` : ""}
  <circle cx="42" cy="42" r="2.3" fill="#2a1a12"/><circle cx="58" cy="42" r="2.3" fill="#2a1a12"/>
  <path d="M38 36q4-2 8 0M54 36q4-2 8 0" stroke="#2a1a12" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <path d="M50 44v7h-3" stroke="#9c6640" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M44 56q6 4 12 0" stroke="#7a3b2a" stroke-width="2" fill="none" stroke-linecap="round"/>
</svg>`;
const safePhoto = (src) => (typeof src === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src) ? src : "");

export function cardHTML(raw, opts = {}) {
  const p = cardData(raw);
  const lab = labelsFor(p.position);
  const photo = safePhoto(p.photo);
  const name = p.cardName || p.name || p.fullName || t("Player");
  const flag = p.nationality === "Egypt" || !p.nationality ? `<span class="flag eg" aria-label="${t("Egypt")}"><i></i><i></i><i></i></span>` : `<span class="nat">${esc(String(p.nationality).slice(0, 3).toUpperCase())}</span>`;
  const tag = opts.link ? "a" : "div";
  const href = opts.link ? ` href="${esc(opts.link)}"` : "";
  return `<${tag} class="pcard ${sport === "padel" ? "padel " : ""}t-${p.tier.id} ${opts.small ? "sm" : ""}" dir="ltr"${href} aria-label="${t("{name}, rating {n}", { name: esc(name), n: p.ovr })}">
  <div class="pc-top">
    <div class="pc-ovr"><b>${p.ovr}</b><span>${esc(p.position)}</span>${flag}${D.hasNumber && p.number ? `<span class="pc-num">#${esc(p.number)}</span>` : ""}</div>
    <div class="pc-face">${photo ? `<img src="${photo}" alt="">` : exampleFace()}</div>
  </div>
  <div class="pc-name" dir="auto">${esc(name)}</div>
  <div class="pc-stats">${D.keys.map((k) => `<div><b>${p.skills[k]}</b><span dir="auto">${lab[k]}</span></div>`).join("")}</div>
  <div class="pc-foot">${p.stats ? `<span>${t("Lv {n}", { n: p.prog.level })}</span><span class="pc-bar"><i style="width:${p.prog.pct}%"></i></span>` : `<span>${t(p.tier.name)}</span>`}${sport === "padel" ? BALL : ""}<span class="pc-brand">LA3EEBA</span></div>
</${tag}>`;
}
