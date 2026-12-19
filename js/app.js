// La3eeba Tournaments – pages and actions.
import { getStore } from "./store.js";
import { TOURNAMENTS, AGE, INSTAPAY_LINK, INSTAPAY_ADDRESS, ADMIN_EMAILS, SITE_URL } from "./config.js";
import { track, trackPage } from "./track.js";
import { SPORTS, sport, D, T, L, useSport, savedSport, ART, ICON } from "./sport.js";
import { esc, exampleFace, cardHTML, cardData, MIN, MAX, BUDGET, teamRating, longName, posName } from "./cards.js";
import { t, getLang, setLang, applyDoc, money } from "./i18n.js";

{
const app = document.getElementById("app");
const nav = document.getElementById("nav");
let S = null, me = null, myUser = null, myProfile = null, tok = 0;
let ready = Promise.resolve();  // resolves once the signed-in person's details are loaded
let typed = {};                 // what is typed in the open form, kept if the page reloads for an update
const hot = self.claude?.hot;

const color = (c) => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : "#f2c14e");
// ---------- WhatsApp: the person picks who to send it to, nothing is sent by the site ----------
const WA = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.6 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.200-.5.1-1.500-.700-2.500-1.400-3.400-3.100-.3-.4.300-.4.700-1.300.1-.2 0-.3 0-.500l-.8-1.800c-.2-.500-.4-.400-.6-.400h-.5c-.2 0-.500.1-.7.300-.900.900-1 2-.6 3.100.900 2.300 2.500 4.100 4.700 5.200 1.600.7 2.300.8 3.100.6.500-.1 1.500-.6 1.700-1.200.2-.6.200-1.100.2-1.200-.1-.1-.3-.2-.5-.3Z"/></svg>`;
const site = (page, code) => `${SITE_URL}?utm_source=whatsapp&utm_medium=${code ? "code" : "invite"}${page}`;
const inviteText = () => sport === "padel"
  ? t("Be my partner in the La3eeba padel cup in Sheikh Zayed! The date is coming soon. Make your free card here, then send me your player code: {url}", { url: site("#padel-home") })
  : t("Join my team for the La3eeba football cup in Sheikh Zayed, {date}! 5 players, {prize} for the champions. Make your free card here, then send me your player code: {url}", { date: t(T.dateText), prize: money(T.prizes.first), url: site("#home") });
const codeText = (code) => t("My La3eeba player code is {code}. Add me to your team here: {url}", { code, url: site(L("team"), true) });
const waBtn = (text, label, from, cls = "") => `<a class="btn wa ${cls}" data-wa="${from}" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text)}">${WA}<span>${t(label)}</span></a>`;
const initials = (n) => esc(String(n || "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase());
const safeImg = (src) => (typeof src === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src) ? src : "");
const isAdmin = () => !!me && (S.mode === "preview" || ADMIN_EMAILS.map((e) => e.toLowerCase()).includes((me.email || "").toLowerCase()));
const newCode = () => Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 31)]).join("");
const defaultAttrs = () => Object.fromEntries(D.keys.map((k) => [k, 55]));

// ---------- age limit ----------
const ages = () => t("Born {from} to {to}", AGE);
// Returns a message when a birth year is not allowed, or "" when it is fine.
function yearError(v) {
  const y = /^\d{4}$/.test(String(v).trim()) ? +v : 0;
  if (!y) return t("Please type the birth year with 4 numbers, for example {y}.", { y: AGE.to - 2 });
  if (y < AGE.from) return t("The age limit is {from}. Players must be born in {from} or later.", AGE);
  if (y > AGE.to) return t("The youngest players must be born in {to} or earlier.", AGE);
  return "";
}
const yearInput = (id, v) => `<label>${t("Birth year")}<input id="${id}" type="number" inputmode="numeric" min="${AGE.from}" max="${AGE.to}" placeholder="${AGE.from}–${AGE.to}" value="${esc(v || "")}"></label>`;

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg; el.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 3200);
}
// On phones, tables with class "stack" show each row as a small list; this copies the column names onto the cells.
function labelTables(root) {
  root.querySelectorAll("table.stack").forEach((tb) => {
    const heads = [...tb.querySelectorAll("thead th")].map((th) => th.textContent);
    tb.querySelectorAll("tbody tr").forEach((tr) => [...tr.children].forEach((td, i) => { if (heads[i] && !td.hasAttribute("colspan")) td.setAttribute("data-l", heads[i]); }));
  });
}

// File pickers: hide the browser's own button (it can't be translated) and show our own.
function fileInputs(root) {
  root.querySelectorAll('input[type="file"]:not([data-fx])').forEach((inp) => {
    inp.setAttribute("data-fx", "1"); inp.classList.add("file-real");
    const box = document.createElement("span"); box.className = "file-pick";
    box.innerHTML = `<span class="btn ghost sm file-btn">${t("Choose a photo")}</span><span class="file-name">${t("No photo chosen")}</span>`;
    inp.after(box);
    inp.addEventListener("change", () => { const f = inp.files && inp.files[0]; box.querySelector(".file-name").textContent = f ? f.name : t("No photo chosen"); });
  });
}

boot();

async function boot() {
  applyDoc();
  document.getElementById("year").textContent = new Date().getFullYear();
  document.getElementById("menuBtn").addEventListener("click", (e) => {
    const open = nav.classList.toggle("open"); e.currentTarget.setAttribute("aria-expanded", open);
  });
  app.addEventListener("click", (e) => { const a = e.target.closest("[data-wa]"); if (a) track("whatsapp_opened", { from: a.dataset.wa, sport, lang: getLang() }); });
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) { nav.classList.remove("open"); document.getElementById("menuBtn").setAttribute("aria-expanded", "false"); } });
  document.getElementById("langBtn").addEventListener("click", () => {
    setLang(getLang() === "ar" ? "en" : "ar");
    previewBar(); route(false);
  });
  try { S = await getStore(); }
  catch (e) { app.innerHTML = `<div class="wrap section"><h2>${t("The site could not start")}</h2><p class="mute">${esc(e.message)}</p></div>`; return; }
  previewBar();
  if (!location.hash) window.history.replaceState(null, "", L("home", savedSport()));
  S.onAuth((u) => {
    me = u; myUser = null; myProfile = null;
    ready = (async () => {
      if (!u) return;
      myUser = (await S.getUser(u.uid)) || {};
      // Accounts made before padel was added already have a football card.
      if (!myUser.sport) { S.use("football"); if (await S.getProfile(u.uid)) myUser.sport = "football"; S.use(sport); }
    })().catch((e) => { console.error(e); myUser ||= {}; });
    route();
  });
  addEventListener("hashchange", () => route());
  // If the page reloads because of an update, put back what was typed.
  app.addEventListener("input", (e) => {
    const el = e.target; if (!el.id || /password|file/.test(el.type)) return;
    typed[el.id] = el.value;
    hot?.snapshot(() => ({ hash: location.hash, typed }));
  });
  hot?.ready?.(async (d) => {
    if (!d?.typed || d.hash !== location.hash) return;
    await new Promise((r) => setTimeout(r, 400));
    const put = (id) => { const el = document.getElementById(id); if (!el || el.value === d.typed[id]) return; el.value = d.typed[id]; for (const x of ["input", "change"]) el.dispatchEvent(new Event(x, { bubbles: true })); };
    const ids = Object.keys(d.typed), isRange = (id) => document.getElementById(id)?.type === "range";
    ids.filter((id) => !isRange(id)).forEach(put);
    ids.filter(isRange).forEach(put); ids.filter(isRange).forEach(put);
  });
}

function previewBar() {
  if (!S || S.mode !== "preview") return;
  const bar = document.getElementById("previewBar");
  bar.hidden = false;
  bar.innerHTML = `${t("Preview mode: sample teams, and anything you add is saved only in this browser.")} <button id="resetPrev">${t("Reset preview")}</button>`;
  bar.querySelector("#resetPrev").addEventListener("click", async () => { await S.resetPreview(); toast(t("Preview data reset")); location.hash = L("home"); route(); });
}

function renderNav() {
  const h = location.hash || L("home");
  const links = [[L("tournament"), "Tournament"], [L("players"), "Players"], [L("rules"), "How it works"]];
  if (me) {
    links.push([L("team"), "My team"], [L("me"), myProfile ? "My card" : "Make my card"]);
    if (isAdmin()) links.push([L("admin"), "Admin"]);
    links.push(["#logout", "Log out"]);
  } else links.push(["#login", "Log in"], ["#signup", "Sign up", "cta"]);
  nav.innerHTML = links.map(([href, s, c]) => `<a href="${href}" class="${c || ""} ${h === href ? "on" : ""}">${t(s)}</a>`).join("");
  // Football | Padel: opens the same page for the other sport.
  const page = h.slice(1).replace(/^padel-/, "");
  const same = /^(tournament|players|rules|team|me|admin)$/.test(page) ? page : page.startsWith("team-") ? "tournament" : page.startsWith("player-") ? "players" : "home";
  const bar = document.getElementById("sports");
  bar.setAttribute("aria-label", t("Choose a sport"));
  bar.innerHTML = Object.keys(SPORTS).map((id) => `<a href="${L(same, id)}" class="${id === sport ? "on" : ""}"${id === sport ? ' aria-current="true"' : ""}>${ICON[id]}<span>${t(SPORTS[id].name)}</span></a>`).join("");
  document.querySelectorAll("[data-page]").forEach((a) => a.setAttribute("href", L(a.dataset.page)));
  document.getElementById("brandLogo").src = D.logo; document.getElementById("footLogo").src = D.logoWide;
}

async function route(scroll = true) {
  const my = ++tok;
  const put = (html) => { if (my === tok) { app.innerHTML = html; labelTables(app); fileInputs(app); return true; } return false; };
  const raw = location.hash.slice(1) || "home";
  const h = raw.replace(/^padel-/, "");
  // These pages belong to no sport, so they keep the one that is open.
  const want = /^(signup|login|logout|choose)$/.test(raw) ? (document.documentElement.dataset.sport || savedSport()) : raw !== h || raw === "padel" ? "padel" : "football";
  useSport(want); S.use(want);
  if (scroll) { window.scrollTo(0, 0); typed = {}; }
  renderNav(); trackPage(raw, sport, getLang());
  try {
    await ready;
    if (my !== tok) return;
    myProfile = me ? await S.getProfile(me.uid) : null;
    if (my !== tok) return;
    renderNav();
    // A new account picks a sport before anything else.
    if (h === "choose" || (me && !myUser?.sport && /^(home|padel|me|team)$/.test(h))) return choose(put);
    if (h === "logout") { window.history.replaceState(null, "", L("home")); await S.logOut(); return route(); }
    if (h === "home" || h === "padel") return await home(put);
    if (h === "tournament") return await tournament(put);
    if (h === "players") return await players(put);
    if (h === "rules") return rules(put);
    if (h === "signup") return signup(put);
    if (h === "login") return login(put);
    if (h === "me") return await myCard(put);
    if (h === "team") return await myTeam(put);
    if (h === "admin") return await admin(put);
    if (h.startsWith("team-")) return await teamPage(put, h.slice(5));
    if (h.startsWith("player-")) return await playerPage(put, h.slice(7));
    put(`<div class="wrap section"><h2>${t("Page not found")}</h2><p><a href="${L("home")}">${t("Go to the home page")}</a></p></div>`);
  } catch (e) {
    console.error(e);
    put(`<div class="wrap section"><h2>${t("Something went wrong")}</h2><p class="mute">${esc(t(e.message))}</p><p><a href="${L("home")}">${t("Go to the home page")}</a></p></div>`);
  }
}

// ---------- shared data helpers ----------
async function loadAll() {
  const [teams, profiles] = await Promise.all([S.listTeams(), S.listProfiles()]);
  const pm = Object.fromEntries(profiles.map((p) => [p.uid, p]));
  return { teams, profiles, pm };
}
function resolvePlayer(slot, pm) {
  if (slot.uid && pm[slot.uid]) {
    const p = pm[slot.uid];
    return cardData({ ...p, number: slot.number || p.number, linked: true });
  }
  return cardData({ ...slot, stats: null });
}
function teamInfo(team, pm) {
  const list = (team.players || []).map((s) => resolvePlayer(s, pm));
  return { ...team, list, rating: teamRating(list) };
}
const confirmedOf = (teams) => teams.filter((x) => x.status === "confirmed").sort((a, b) => (a.confirmedAt || 0) - (b.confirmedAt || 0));

function slotsBar(n) {
  return `<div class="slots" aria-hidden="true">${Array.from({ length: T.maxTeams }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</div>`;
}
function countBlock(n) {
  return `<div class="count"><span dir="ltr">${n} / ${T.maxTeams}</span> <small>${t("teams confirmed")}</small></div>${slotsBar(n)}`;
}
function teamTile(x) {
  return `<a class="tile" href="${L("team-")}${esc(x.id)}" style="--tc:${color(x.color)}">
    <span class="rate">${x.rating || "–"}</span>
    <h3>${esc(x.name)}</h3>
    <div class="small mute">${t("Captain")}: ${esc(x.captainName || "")}</div>
    <div class="faces">${x.list.map((p) => `<span>${safeImg(p.photo) ? `<img src="${safeImg(p.photo)}" alt="">` : initials(p.name || p.cardName || p.fullName)}</span>`).join("")}</div>
  </a>`;
}
function statusBadge(s) {
  if (s === "confirmed") return `<span class="badge ok">${t("Confirmed")}</span>`;
  if (s === "pending") return `<span class="badge wait">${t("Payment being checked")}</span>`;
  return `<span class="badge draft">${t("Not submitted")}</span>`;
}
function needLogin(put, what) {
  put(`<div class="wrap section"><div class="panel narrow"><h2>${t("Log in first")}</h2><p>${t(what)}</p><div class="row"><a class="btn" href="#signup">${t("Sign up")}</a><a class="btn ghost" href="#login">${t("Log in")}</a></div></div></div>`);
}
const payOpen = () => T.payOpen !== false;
const facts = () => `<ul class="facts"><li><span>${t("Where")}</span><b>${t(T.venueText)}</b></li><li><span>${t("Ages")}</span><b>${ages()}</b></li><li><span>${t("When")}</span><b>${t(T.dateText)}</b></li></ul>`;

// ---------- the two tournaments ----------
// As links for visitors, or as buttons on the page where a new account picks a sport.
function sportTiles(pick) {
  return `<div class="picks">${Object.keys(SPORTS).map((id) => {
    const x = TOURNAMENTS[id], d = SPORTS[id];
    return `<article class="pick pick-${id}"><div class="pick-art">${ART[id]}</div><div class="pick-in">
      <h3>${t(d.name)}</h3>
      <p>${t(d.tx.teamSize)} · ${t("{n} teams", { n: x.maxTeams })}</p>
      <dl><div><dt>${t("Entry per team")}</dt><dd>${money(x.entryFee)}</dd></div><div><dt>${t("1st place")}</dt><dd>${money(x.prizes.first)}</dd></div><div><dt>${t("2nd place")}</dt><dd>${money(x.prizes.second)}</dd></div><div><dt>${t("3rd place")}</dt><dd>${t("Entry back")}</dd></div></dl>
      ${pick ? `<button class="btn" type="button" data-pick="${id}">${t(id === "padel" ? "Choose padel" : "Choose football")}</button>` : `<a class="btn" href="${L("tournament", id)}">${t(id === "padel" ? "See the padel tournament" : "See the football tournament")}</a>`}
    </div></article>`;
  }).join("")}</div>`;
}
function choose(put) {
  if (!me) return needLogin(put, "You need an account to choose a tournament.");
  const ok = put(`<section class="section"><div class="wrap">
    <h1>${t("Choose your tournament")}</h1>
    <p class="mute">${t("Both are in {place}, for players born {from} to {to}. You can join both: each sport has its own card and team, and you can switch at the top of the page.", { place: t(T.venueText), ...AGE })}</p>
    ${sportTiles(true)}
    <p class="err" id="err"></p>
  </div></section>`);
  if (!ok) return;
  app.querySelector(".picks").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-pick]"); if (!b) return;
    const id = b.dataset.pick;
    try {
      await S.saveUser(me.uid, { sport: id }); myUser = { ...myUser, sport: id }; track("sport_chosen", { sport: id });
      S.use(id); const has = await S.getProfile(me.uid);
      location.hash = L(has ? "team" : "me", id);
    } catch (x) { document.getElementById("err").textContent = t(x.message); }
  });
}

// ---------- home ----------
async function home(put) {
  const { teams, profiles, pm } = await loadAll();
  const conf = confirmedOf(teams);
  let top = profiles.map((p) => cardData(p)).sort((a, b) => b.ovr - a.ovr).slice(0, 3);
  if (top.length < 3) top = D.examples.map(([pos, v]) => cardData({ cardName: t("Your name"), position: pos, attrs: Object.fromEntries(D.keys.map((k) => [k, v])), stats: {} }));
  const order = [top[1], top[0], top[2]].filter(Boolean);
  const myTeamExists = me && teams.some((x) => x.id === me.uid);
  const cta = !me
    ? `<a class="btn" href="#signup">${t("Create your player card")}</a><a class="btn ghost" href="${L("tournament")}">${t("See the teams")}</a>`
    : myTeamExists ? `<a class="btn" href="${L("team")}">${t("Open my team")}</a><a class="btn ghost" href="${L("tournament")}">${t("See the teams")}</a>`
      : `<a class="btn" href="${L("team")}">${t("Register your team")}</a><a class="btn ghost" href="${L("me")}">${t(myProfile ? "My card" : "Make my card")}</a>`;
  put(`
  <section class="hero"><div class="wrap hero-in">
    <div>
      <img src="${D.logo}" alt="" class="hero-logo">
      <h1>${t(sport === "padel" ? "La3eeba Padel" : "La3eeba Tournaments")}</h1>
      <p class="lead">${t(D.tx.lead, { prize: money(T.prizes.first) })}</p>
      ${countBlock(conf.length)}
      <p class="mute small">${t("Spots left: {n}", { n: T.maxTeams - conf.length })}</p>
      ${facts()}
      <div class="row">${cta}</div>
    </div>
    <div class="hero-cards"><div class="hc">${order.map((p) => cardHTML(p, { link: p.uid ? L("player-") + p.uid : "" })).join("")}</div></div>
  </div></section>

  ${me ? "" : `<section class="section pb0"><div class="wrap"><h2>${t("Two tournaments in Sheikh Zayed")}</h2>${sportTiles(false)}</div></section>`}

  <section class="section"><div class="wrap">
    <h2>${t(sport === "padel" ? "Padel prize money" : "Football prize money")}</h2>
    <p class="mute">${payOpen() ? t("Entry is {fee} per team, paid with InstaPay.", { fee: money(T.entryFee) }) : t("Entry will be {fee} per team. Payments open when the date is announced.", { fee: money(T.entryFee) })}</p>
    <div class="prizes">
      <div class="prize p1"><span>${t("1st place")}</span><b>${money(T.prizes.first)}</b></div>
      <div class="prize p2"><span>${t("2nd place")}</span><b>${money(T.prizes.second)}</b></div>
      <div class="prize p3"><span>${t("3rd place")}</span><b>${t("Entry back")}</b><span>${money(T.prizes.third)}</span></div>
    </div>
  </div></section>

  <section class="section pt0"><div class="wrap">
    <h2>${t("How to join")}</h2>
    <ol class="steps">
      <li><b>${t("Sign up")}</b>${t("Make an account with your email, then choose football or padel.")}</li>
      <li><b>${t("Make your card")}</b>${t("Add your photo, position and skills. Your card levels up as you play.")}</li>
      <li><b>${t("Build your team")}</b>${t(D.tx.build)}</li>
      <li><b>${t("Pay {fee}", { fee: money(T.entryFee) })}</b>${t(payOpen() ? "Pay with InstaPay and send the reference number." : "Not open yet. Payments open when the date is announced.")}</li>
      <li><b>${t("Get confirmed")}</b>${t("The organizer checks the payment and your team goes on the tournament page.")}</li>
    </ol>
    <div class="row mt">${waBtn(inviteText(), sport === "padel" ? "Invite my partner" : "Invite my team", "home")}</div>
  </div></section>

  ${conf.length ? `<section class="section pt0"><div class="wrap">
    <div class="row between"><h2>${t("Confirmed teams")}</h2><a href="${L("tournament")}">${t("See all")}</a></div>
    <div class="teams">${conf.slice(-6).reverse().map((x) => teamTile(teamInfo(x, pm))).join("")}</div>
  </div></section>` : ""}`);
}

// ---------- tournament ----------
async function tournament(put) {
  const [{ teams, pm }, matches, results] = await Promise.all([loadAll(), S.listMatches(), S.getResults()]);
  const conf = confirmedOf(teams).map((x) => teamInfo(x, pm));
  const pending = teams.filter((x) => x.status === "pending").length;
  const sorted = [...conf].sort((a, b) => b.rating - a.rating);
  const ms = [...matches].sort((a, b) => (b.at || 0) - (a.at || 0));
  put(`
  <section class="hero"><div class="wrap hero-pad">
    <h1>${t(T.name)}</h1>
    ${countBlock(conf.length)}
    <p class="mute">${conf.length >= T.maxTeams ? t("The tournament is full.") : t("Spots left: {n}", { n: T.maxTeams - conf.length }) + "."}${pending ? " " + t("Teams waiting for the payment check: {n}.", { n: pending }) : ""}</p>
    ${facts()}
    <p class="small mute">${t("Entry {fee} per team", { fee: money(T.entryFee) })} · ${t(D.tx.teamSize)}</p>
    <div class="row"><a class="btn" href="${L("team")}">${t("Register your team")}</a></div>
  </div></section>
  <section class="section"><div class="wrap">
    ${results ? `<h2>${t("Final standings")}</h2><div class="podium mb">
      <div class="prize p1"><span>${t("Champions")}</span><b>${esc(results.first?.name || "")}</b></div>
      <div class="prize p2"><span>${t("2nd place")}</span><b>${esc(results.second?.name || "")}</b></div>
      <div class="prize p3"><span>${t("3rd place")}</span><b>${esc(results.third?.name || "")}</b></div></div>` : ""}
    <h2>${t("Confirmed teams")}</h2>
    ${conf.length ? `<p class="mute small">${t("Sorted by team rating. Tap a team to see its lineup.")}</p><div class="teams">${sorted.map(teamTile).join("")}</div>` : `<div class="panel"><p>${t("No team is confirmed yet. Be the first.")}</p></div>`}
    ${ms.length ? `<h2 class="mt">${t("Results")}</h2><div class="panel">${ms.map((m) => `<div class="result"><span>${esc(m.a?.name)}</span><b dir="ltr">${+m.a?.score || 0} – ${+m.b?.score || 0}</b><span class="end">${esc(m.b?.name)}</span></div>${m.stage || m.detail ? `<div class="small mute stage">${[m.stage && esc(m.stage), m.detail && `<span dir="ltr">${esc(m.detail)}</span>`].filter(Boolean).join(" · ")}</div>` : ""}`).join("")}</div>` : ""}
  </div></section>`);
}

// ---------- team page ----------
async function teamPage(put, id) {
  const { teams, pm } = await loadAll();
  const raw = teams.find((x) => x.id === id);
  if (!raw) return put(`<div class="wrap section"><h2>${t("Team not found")}</h2><p><a href="${L("tournament")}">${t("Back to the tournament")}</a></p></div>`);
  const tm = teamInfo(raw, pm);
  const rowOf = (p) => (p.position === "GK" ? 2 : ["ST", "LW", "RW"].includes(p.position) ? 0 : 1);
  const rows = [[], [], []]; tm.list.forEach((p) => rows[sport === "padel" ? 0 : rowOf(p)].push(p));
  if (sport === "padel") rows[0].sort((a, b) => ["LS", "AL", "RS"].indexOf(a.position) - ["LS", "AL", "RS"].indexOf(b.position));
  const card = (p) => cardHTML(p, { link: p.linked ? L("player-") + p.uid : "" });
  put(`<section class="section"><div class="wrap">
    <div class="team-head" style="--tc:${color(tm.color)}">
      <div class="crest">${initials(tm.name)}</div>
      <div class="team-title"><h1 class="m0">${esc(tm.name)}</h1><div class="row small"><span class="mute">${t("Captain")}: ${esc(tm.captainName || "")}</span>${statusBadge(tm.status)}</div></div>
      <div class="big-rate"><b>${tm.rating || "–"}</b><span class="small mute">${t("Team rating")}</span></div>
    </div>
    <div class="pitch ${sport === "padel" ? "court" : ""}">${rows.filter((r) => r.length).map((r) => `<div class="prow">${r.map(card).join("")}</div>`).join("")}</div>
    <h2 class="mt">${t("Lineup")}</h2>
    <div class="scroll"><table class="stack"><thead><tr><th>${t("Player")}</th><th>${t("Position")}</th>${D.hasNumber ? `<th>${t("No.")}</th>` : ""}<th>${t("Rating")}</th><th>${t(D.tx.scoreName)}</th><th>${t("Level")}</th></tr></thead><tbody>
    ${tm.list.map((p) => `<tr><td>${p.linked ? `<a href="${L("player-")}${esc(p.uid)}">${esc(p.fullName || p.name)}</a>` : esc(p.name)}</td><td>${posName(p.position)}</td>${D.hasNumber ? `<td>${esc(p.number || "")}</td>` : ""}<td>${p.ovr}</td><td>${p.linked ? p.stats[D.score] || 0 : "–"}</td><td>${p.linked ? p.prog.level : "–"}</td></tr>`).join("")}
    </tbody></table></div>
    <p class="small mute">${t(D.tx.grow)}</p>
    <p><a href="${L("tournament")}">${t("Back to all teams")}</a></p>
  </div></section>`);
}

// ---------- player page ----------
async function playerPage(put, id) {
  const [p, teams] = await Promise.all([S.getProfile(id), S.listTeams()]);
  if (!p) return put(`<div class="wrap section"><h2>${t("Player not found")}</h2><p><a href="${L("players")}">${t("See all players")}</a></p></div>`);
  const c = cardData(p); const st = p.stats || {};
  const team = teams.find((x) => (x.players || []).some((s) => s.uid === id));
  const pr = c.prog;
  const nat = !p.nationality || p.nationality === "Egypt" ? t("Egypt") : esc(p.nationality);
  put(`<section class="section"><div class="wrap me-grid">
    <div class="card-col">${cardHTML(p)}</div>
    <div>
      <h1>${esc(p.fullName || p.cardName)}</h1>
      <p class="mute">${posName(p.position)} · ${nat} · ${t(D.limb)}: ${t(p.foot || "Right")}${team ? ` · <a href="${L("team-")}${esc(team.id)}">${esc(team.name)}</a>` : ""}</p>
      ${statRow(st)}
      <p><strong>${t("Level {n}", { n: pr.level })}</strong> · <span dir="ltr">${pr.xp} XP</span> · ${t("{xp} XP to level {n}", { xp: pr.next - pr.xp, n: pr.level + 1 })}</p>
      <p class="small mute">${t("Each level adds +1 to every skill.")} <a href="${L("rules")}">${t("How levels work")}</a></p>
    </div>
  </div></section>`);
}
function statRow(st) {
  return `<div class="statrow">
    <div><b>${st.tournaments || 0}</b><span>${t("Tournaments")}</span></div>
    <div><b>${st.wins || 0}</b><span>${t("Matches won")}</span></div>
    <div><b>${st[D.score] || 0}</b><span>${t(D.tx.scoreName)}</span></div>
    <div><b>${st.titles || 0}</b><span>${t("Titles")}</span></div>
  </div>`;
}

// ---------- players ----------
async function players(put) {
  const profiles = (await S.listProfiles()).map(cardData).sort((a, b) => b.ovr - a.ovr);
  const scorers = [...profiles].filter((p) => (p.stats?.[D.score] || 0) > 0).sort((a, b) => b.stats[D.score] - a.stats[D.score]).slice(0, 10);
  put(`<section class="section"><div class="wrap">
    <h1>${t(sport === "padel" ? "Padel players" : "Football players")}</h1>
    <p class="mute">${t("Every player with a card, best rating first.")}</p>
    ${scorers.length ? `<h2>${t(D.tx.topScore)}</h2><div class="scroll mb"><table><thead><tr><th>#</th><th>${t("Player")}</th><th>${t(D.tx.scoreName)}</th><th>${t("Level")}</th></tr></thead><tbody>${scorers.map((p, i) => `<tr><td>${i + 1}</td><td><a href="${L("player-")}${esc(p.uid)}">${esc(p.fullName || p.cardName)}</a></td><td>${p.stats[D.score]}</td><td>${p.prog.level}</td></tr>`).join("")}</tbody></table></div>` : ""}
    <div class="cards-grid">${profiles.map((p) => cardHTML(p, { link: L("player-") + p.uid })).join("") || `<p>${t("No players yet.")}</p>`}</div>
  </div></section>`);
}

// ---------- rules ----------
function rules(put) {
  put(`<section class="section"><div class="wrap read">
    <h1>${t("How it works")}</h1>
    <h2>${t(T.name)}</h2>
    ${facts()}
    <p>${t(D.tx.rules, { teams: T.maxTeams, players: T.playersPerTeam, fee: money(T.entryFee), first: money(T.prizes.first), second: money(T.prizes.second), third: money(T.prizes.third) })}</p>
    <p>${t(D.tx.listed, { players: T.playersPerTeam, teams: T.maxTeams })}</p>
    <h2>${t("Age limit")}</h2>
    <p>${t("Every player must be born from {from} to {to}. {from} is the age limit, and the youngest players are born in {to}. We ask for the birth year when you make your card, and only you and the organizer can see it.", AGE)}</p>
    <h2>${t("Your player card")}</h2>
    <p>${t("You choose your starting skills. Each skill is from {min} to {max}, and all six together can be up to {budget} points. Your rating comes from the skills that matter most for your position.", { min: MIN, max: MAX, budget: BUDGET })}</p>
    <div class="scroll"><table><thead><tr><th>${t("You get")}</th><th>XP</th></tr></thead><tbody>
      <tr><td>${t("Each tournament you play")}</td><td dir="ltr">+${D.xp.tournaments}</td></tr>
      <tr><td>${t("Each match you win")}</td><td dir="ltr">+${D.xp.wins}</td></tr>
      <tr><td>${t(D.tx.eachScore)}</td><td dir="ltr">+${D.xp[D.score]}</td></tr>
      <tr><td>${t("Winning a tournament")}</td><td dir="ltr">+${D.xp.titles}</td></tr>
    </tbody></table></div>
    <p>${t("Every 150 XP is a new level, and each level adds +1 to all six skills (up to 99).")}</p>
    <h2>${t("Card colours")}</h2>
    <div class="cards-grid tiers">${[[56, "Bronze"], [68, "Silver"], [78, "Gold"], [88, "Pharaoh"]].map(([v, n]) => cardHTML({ name: t(n), position: D.mid, attrs: Object.fromEntries(D.keys.map((k) => [k, v])), stats: null }, { small: true })).join("")}</div>
    <p class="mute small">${t("Bronze is under 65, Silver is 65 to 74, Gold is 75 to 84, and Pharaoh is 85 or more.")}</p>
    <h2>${t(D.tx.countTitle)}</h2>
    <p>${t(D.tx.count)}</p>
    <h2>${t("Your privacy")}</h2>
    <p>${t("We count visits and sign-up steps to make the site better. We do this without cookies, and without your name, email, phone number or photo.")}</p>
  </div></section>`);
}

// ---------- sign up / log in ----------
function signup(put) {
  if (me) { location.hash = !myUser?.sport ? "#choose" : L(myProfile ? "team" : "me", myUser.sport); return; }
  put(`<section class="section"><div class="wrap narrow">
    <div class="panel"><h1>${t("Sign up")}</h1><p class="mute">${t("Make your account, then choose football or padel and build your player card.")}</p><p class="age-note">${t("Players must be born from {from} to {to}.", AGE)}</p>
    <form id="f" novalidate>
      <label>${t("Email")}<input id="su-email" type="email" autocomplete="email" inputmode="email" dir="ltr" required></label>
      <label>${t("Password")}<input id="su-pass" type="password" autocomplete="new-password" minlength="6" dir="ltr" required></label>
      <label>${t("Password again")}<input id="su-pass2" type="password" autocomplete="new-password" dir="ltr" required></label>
      <p class="err" id="err"></p>
      <button class="btn" type="submit">${t("Create account")}</button>
      <p class="small mute">${t("Already have an account?")} <a href="#login">${t("Log in")}</a></p>
    </form></div></div></section>`);
  document.getElementById("f").addEventListener("submit", async (e) => {
    e.preventDefault();
    const em = document.getElementById("su-email").value, p1 = document.getElementById("su-pass").value, p2 = document.getElementById("su-pass2").value;
    const err = document.getElementById("err");
    if (!/^\S+@\S+\.\S+$/.test(em)) return (err.textContent = t("Please type a real email address."));
    if (p1.length < 6) return (err.textContent = t("Please use a password with at least 6 characters."));
    if (p1 !== p2) return (err.textContent = t("The two passwords are not the same."));
    const b = e.submitter; if (b) b.disabled = true;
    try { await S.signUp(em, p1); track("account_created", { lang: getLang() }); location.hash = "#choose"; toast(t("Welcome! Now choose your tournament.")); }
    catch (x) { track("signup_failed", { already_has_account: /already has an account/.test(x.message) }); err.textContent = t(x.message); if (b) b.disabled = false; }
  });
}
function login(put) {
  if (me) { location.hash = !myUser?.sport ? "#choose" : L("home", myUser.sport); return; }
  put(`<section class="section"><div class="wrap narrow">
    <div class="panel"><h1>${t("Log in")}</h1>
    <form id="f" novalidate>
      <label>${t("Email")}<input id="li-email" type="email" autocomplete="email" inputmode="email" dir="ltr" required></label>
      <label>${t("Password")}<input id="li-pass" type="password" autocomplete="current-password" dir="ltr" required></label>
      <p class="err" id="err"></p>
      <button class="btn" type="submit">${t("Log in")}</button>
      <div class="row small"><button type="button" class="btn ghost sm" id="forgot">${t("Forgot password?")}</button><span class="mute">${t("New here?")} <a href="#signup">${t("Sign up")}</a></span></div>
    </form></div></div></section>`);
  const err = document.getElementById("err");
  document.getElementById("f").addEventListener("submit", async (e) => {
    e.preventDefault();
    try { const u = await S.logIn(document.getElementById("li-email").value, document.getElementById("li-pass").value);
      // Wait until this person's details (and chosen sport) are loaded.
      for (let i = 0; i < 50 && me?.uid !== u?.uid; i++) await new Promise((r) => setTimeout(r, 100));
      await ready; location.hash = myUser?.sport ? L("home", myUser.sport) : "#choose"; }
    catch (x) { err.textContent = t(x.message); }
  });
  document.getElementById("forgot").addEventListener("click", async () => {
    const em = document.getElementById("li-email").value;
    if (!em) return (err.textContent = t("Type your email first, then press Forgot password."));
    try { await S.resetPassword(em); toast(t("We sent you an email to reset your password.")); } catch (x) { err.textContent = t(x.message); }
  });
}

// ---------- photo helper ----------
function readImage(file, { square = true, size = 320, quality = 0.82 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) return reject(new Error("Please choose a photo file."));
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => {
      let sx = 0, sy = 0, sw = img.width, sh = img.height, w, h;
      if (square) { const m = Math.min(sw, sh); sx = (sw - m) / 2; sy = Math.max(0, (sh - m) / 2 - sh * 0.08); sw = sh = m; w = h = size; }
      else { const r = Math.min(1, size / Math.max(sw, sh)); w = Math.round(sw * r); h = Math.round(sh * r); }
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
      URL.revokeObjectURL(url); resolve(c.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That photo could not be opened. Try a JPG or PNG.")); };
    img.src = url;
  });
}
const photoHelp = (long) => `<div class="photo-help"><div class="ex">${exampleFace()}</div><p><b>${t("Example photo.")}</b> ${t(long ? "Face and shoulders, looking at the camera, in good light, with a plain wall behind you. It is cut to a square." : "Face and shoulders, looking at the camera, plain wall behind.")}</p></div>`;

// sliders with a points budget
const leftText = (attrs) => t("Points left: {n}", { n: BUDGET - D.keys.reduce((s, k) => s + (+attrs[k] || MIN), 0) });
function attrsHTML(prefix, attrs, pos) {
  return `<div class="budget" id="${prefix}-left">${leftText(attrs)}</div><p class="small mute m0">${t("All six skills share {n} points. Lower one skill to raise another.", { n: BUDGET })}</p>
  <div class="attrs">${D.keys.map((k) => `<label><span>${longName(pos, k)}<b id="${prefix}-v-${k}">${attrs[k]}</b></span><input type="range" id="${prefix}-${k}" data-k="${k}" min="${MIN}" max="${MAX}" value="${attrs[k]}"></label>`).join("")}</div>`;
}
function bindAttrs(prefix, attrs, onChange) {
  for (const k of D.keys) {
    const el = document.getElementById(`${prefix}-${k}`);
    if (!el) continue;
    el.addEventListener("input", () => {
      let v = +el.value;
      const others = D.keys.filter((x) => x !== k).reduce((s, x) => s + (+attrs[x] || MIN), 0);
      if (others + v > BUDGET) { v = Math.max(MIN, BUDGET - others); el.value = v; }
      attrs[k] = v;
      document.getElementById(`${prefix}-v-${k}`).textContent = v;
      document.getElementById(`${prefix}-left`).textContent = leftText(attrs);
      onChange();
    });
  }
}
const posOptions = (sel) => D.positions.map((x) => `<option value="${x}" ${x === sel ? "selected" : ""}>${posName(x)} (${x})</option>`).join("");

// ---------- my card ----------
async function myCard(put) {
  if (!me) return needLogin(put, "You need an account to make your player card.");
  myProfile = await S.getProfile(me.uid);
  const p = myProfile || { fullName: "", cardName: "", position: D.start, number: D.hasNumber ? 10 : "", nationality: "Egypt", foot: "Right", attrs: defaultAttrs(), photo: "", code: "" };
  const year = myUser?.birthYear || "";
  const d = { ...p, attrs: { ...defaultAttrs(), ...p.attrs } };
  const st = p.stats || {};
  const natShown = !d.nationality || d.nationality === "Egypt" ? t("Egypt") : d.nationality;
  const ok = put(`<section class="section"><div class="wrap">
    <h1>${t(sport === "padel" ? (myProfile ? "My padel card" : "Make your padel card") : (myProfile ? "My football card" : "Make your football card"))}</h1>
    <div class="me-grid">
      <div class="card-col"><div id="prev"></div>${p.code ? `<p class="small code-line">${t("Player code")}: <strong dir="ltr">${esc(p.code)}</strong><br><span class="mute">${t("Give this to your captain.")}</span></p>${waBtn(codeText(p.code), "Send my code", "card", "sm")}` : ""}</div>
      <div class="panel">
        ${myProfile ? statRow(st) : ""}
        <form id="f" novalidate>
          <div class="grid2">
            <label>${t("Full name")}<input id="mc-full" maxlength="40" value="${esc(d.fullName)}" autocomplete="name" required></label>
            <label>${t("Name on card")}<input id="mc-card" maxlength="14" value="${esc(d.cardName)}" placeholder="${t("Short name")}"></label>
            <label>${t("Position")}<select id="mc-pos">${posOptions(d.position)}</select></label>
            ${yearInput("mc-year", year)}
            ${D.hasNumber ? `<label>${t("Shirt number")}<input id="mc-num" type="number" inputmode="numeric" min="1" max="99" value="${esc(d.number)}"></label>` : ""}
            <label>${t("Country")}<input id="mc-nat" maxlength="20" value="${esc(natShown)}"></label>
            <label>${t(D.limb)}<select id="mc-foot">${["Right", "Left", "Both"].map((x) => `<option value="${x}" ${x === d.foot ? "selected" : ""}>${t(x)}</option>`).join("")}</select></label>
          </div>
          <p class="small mute m0">${t("Players must be born from {from} to {to}.", AGE)} ${t("Only you and the organizer can see your birth year.")}</p>
          <label>${t("Face photo")}<input id="mc-photo" type="file" accept="image/*"></label>
          ${photoHelp(true)}
          <h3>${t("Your skills")}</h3>
          <div id="mc-attrs">${attrsHTML("mc", d.attrs, d.position)}</div>
          <p class="err" id="err"></p>
          <div class="row"><button class="btn" type="submit">${t("Save my card")}</button>${myProfile ? `<a class="btn ghost" href="${L("player-")}${esc(me.uid)}">${t("View public card")}</a>` : ""}</div>
        </form>
      </div>
    </div></div></section>`);
  if (!ok) return;
  const $ = (id) => document.getElementById(id);
  const natValue = () => { const v = $("mc-nat").value.trim(); return !v || v === "مصر" || /^egypt$/i.test(v) ? "Egypt" : v; };
  const draw = () => {
    d.fullName = $("mc-full").value; d.cardName = $("mc-card").value; d.position = $("mc-pos").value;
    d.number = $("mc-num")?.value || ""; d.nationality = natValue(); d.foot = $("mc-foot").value;
    $("prev").innerHTML = cardHTML({ ...d, cardName: d.cardName || d.fullName.split(" ")[0], stats: st });
  };
  const rebind = () => bindAttrs("mc", d.attrs, draw);
  draw(); rebind();
  ["mc-full", "mc-card", "mc-num", "mc-nat"].forEach((id) => $(id)?.addEventListener("input", draw));
  $("mc-foot").addEventListener("change", draw);
  $("mc-pos").addEventListener("change", () => { draw(); $("mc-attrs").innerHTML = attrsHTML("mc", d.attrs, d.position); rebind(); });
  $("mc-photo").addEventListener("change", async (e) => {
    try { d.photo = await readImage(e.target.files[0]); draw(); } catch (x) { $("err").textContent = t(x.message); }
  });
  $("f").addEventListener("submit", async (e) => {
    e.preventDefault(); draw();
    if (!d.fullName.trim()) return ($("err").textContent = t("Please type your full name."));
    const by = $("mc-year").value, bad = yearError(by);
    if (bad) { $("err").textContent = bad; $("mc-year").focus(); return; }
    const n = parseInt(d.number, 10);
    const data = {
      fullName: d.fullName.trim(), cardName: (d.cardName || d.fullName.split(" ")[0]).trim(), position: d.position,
      number: n >= 1 && n <= 99 ? n : "", nationality: d.nationality, foot: d.foot, attrs: d.attrs,
      photo: d.photo || "", code: p.code || newCode(), ageOk: true
    };
    try {
      await S.saveUser(me.uid, { birthYear: +by }); myUser = { ...myUser, birthYear: +by };
      await S.saveProfile(me.uid, data);
      const first = !myProfile; track(first ? "card_created" : "card_updated", { sport, has_photo: !!d.photo, lang: getLang() });
      myProfile = await S.getProfile(me.uid);
      toast(t(first ? "Your card is ready!" : "Card saved"));
      if (first) location.hash = L("team"); else route();
    } catch (x) { $("err").textContent = t(x.message); }
  });
}

// ---------- my team (builder + payment) ----------
async function myTeam(put) {
  if (!me) return needLogin(put, "You need an account to register a team.");
  const [{ teams, pm }, priv] = await Promise.all([loadAll(), S.getPrivate(me.uid)]);
  const existing = teams.find((x) => x.id === me.uid);
  const conf = confirmedOf(teams).length;
  if (existing && existing.status === "confirmed") {
    return put(`<section class="section"><div class="wrap read"><div class="panel">
      <h1>${esc(existing.name)}</h1><p>${statusBadge("confirmed")}</p>
      <p>${t(D.tx.done)}</p>
      <a class="btn" href="${L("team-")}${esc(me.uid)}">${t("See our team page")}</a></div></div></section>`);
  }
  const team = existing ? JSON.parse(JSON.stringify(existing)) : {
    name: "", color: "#e63946", status: "draft",
    players: Array.from({ length: T.playersPerTeam }, (_, i) => (i === 0 && myProfile)
      ? { uid: me.uid, code: myProfile.code, name: myProfile.fullName, position: myProfile.position, number: myProfile.number, attrs: myProfile.attrs, photo: "" }
      : { name: "", position: D.lineup[i], number: "", attrs: defaultAttrs(), photo: "" })
  };
  while (team.players.length < T.playersPerTeam) team.players.push({ name: "", position: D.mid, number: "", attrs: defaultAttrs(), photo: "" });
  // Birth years of players typed in by hand are kept privately with the phone number, not on the public team.
  team.players.forEach((s, i) => { s.year = s.uid ? "" : priv?.years?.[i] || ""; });
  const full = conf >= T.maxTeams;
  const pending = existing?.status === "pending";

  const ok = put(`<section class="section"><div class="wrap">
    <h1>${t(sport === "padel" ? "My padel team" : "My football team")}</h1>
    ${existing ? `<p>${statusBadge(existing.status)}</p>` : `<p class="mute">${t(payOpen() ? D.tx.captain : "You are the captain. Add your partner and save your team. Payments open when the date is announced.", { n: T.playersPerTeam })}</p>`}
    ${full ? `<div class="panel warn"><strong>${t("The tournament is full.")}</strong> ${t("All {n} places are taken. You can still save your team.", { n: T.maxTeams })}</div>` : ""}
    <form id="tf" novalidate>
      <div class="panel grid2">
        <label>${t("Team name")}<input id="t-name" maxlength="24" value="${esc(team.name)}" required></label>
        <label>${t("Team colour")}<input id="t-color" type="color" value="${color(team.color)}"></label>
      </div>
      <h2 class="mt">${t("Lineup")}</h2>
      <p class="mute small">${t(D.tx.tip)}</p>
      <div class="panel invite"><p>${t(sport === "padel" ? "Invite your partner on WhatsApp. They make a card and send you their code." : "Invite your players on WhatsApp. They make their cards and send you their codes.")}</p>${waBtn(inviteText(), sport === "padel" ? "Invite my partner" : "Invite my team", "team")}</div>
      <p class="age-note">${t("Players must be born from {from} to {to}.", AGE)} ${t("Only you and the organizer can see the birth years.")}</p>
      <div id="slots" class="slots-list"></div>
      <p class="err" id="terr"></p>
      <div class="row"><button class="btn gold" type="submit">${t("Save team")}</button>
      ${existing ? `<button class="btn ghost" type="button" id="del">${t("Delete team")}</button><span id="delAsk" class="row" hidden>${t("Delete this team for good?")} <button class="btn sm" type="button" id="delYes">${t("Yes, delete")}</button> <button class="btn ghost sm" type="button" id="delNo">${t("Keep it")}</button></span>` : ""}</div>
    </form>

    ${!payOpen() && !pending ? `<div class="pay-box" id="pay"><h2>${t("Payments are not open yet")}</h2><p>${t("The date is coming soon. Save your team now, and pay here when the date is announced. Please do not send any money yet.")}</p></div>` : `<div class="pay-box" id="pay">
      <h2>${t("Pay the entry fee")}</h2>
      <div class="fee">${money(T.entryFee)}</div>
      <p class="mute">${t("One payment per team, by InstaPay.")}</p>
      ${pending ? `<p><strong>${t("Thanks! We got your payment details.")}</strong> ${t("The organizer is checking them. Your team shows on the tournament page once confirmed.")}</p><p class="small mute">${t("InstaPay reference")}: <span dir="ltr">${esc(existing.paymentRef || "")}</span></p>` : ""}
      <ol class="pay-steps">
        <li>${t(D.tx.saveAll, { n: T.playersPerTeam })}</li>
        <li>${INSTAPAY_LINK
          ? `<a class="btn" href="${esc(INSTAPAY_LINK)}" target="_blank" rel="noopener">${t("Pay {fee} with InstaPay", { fee: money(T.entryFee) })}</a>${INSTAPAY_ADDRESS ? `<div class="ipa small">${t("Or send it in the InstaPay app to")} <strong dir="ltr">${esc(INSTAPAY_ADDRESS)}</strong> <button type="button" class="btn ghost sm" id="copyIpa">${t("Copy")}</button></div>` : ""}`
          : `<span class="btn" aria-disabled="true" style="opacity:.5">${t("Pay with InstaPay")}</span> <span class="small mute">${t("The InstaPay link will be added soon.")}</span>`}</li>
        <li>${t("Send us the reference number from your InstaPay receipt.")}</li>
      </ol>
      <form id="pf" novalidate>
        <div class="grid2">
          <label>${t("InstaPay reference number")}<input id="p-ref" maxlength="40" dir="ltr" value="${esc(existing?.paymentRef || "")}"></label>
          <label>${t("Your phone number (only the organizer sees it)")}<input id="p-phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" maxlength="20" value="${esc(priv?.phone || "")}"></label>
        </div>
        <label>${t("Receipt screenshot (optional, only the organizer sees it)")}<input id="p-shot" type="file" accept="image/*"></label>
        <p class="err" id="perr"></p>
        <button class="btn" type="submit" ${full ? "disabled" : ""}>${t(pending ? "Update payment details" : "Send payment details")}</button>
      </form>
    </div>`}
  </div></section>`);
  if (!ok) return;
  const $ = (id) => document.getElementById(id);
  const box = $("slots");
  const pLabel = (i) => t("Player {n}", { n: i + 1 }) + (i === 0 ? " · " + t("Captain") : "");

  const cp = $("copyIpa");
  if (cp) cp.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(INSTAPAY_ADDRESS); toast(t("Copied")); }
    catch { toast(INSTAPAY_ADDRESS); }
  });

  const slotHTML = (s, i) => {
    const linked = s.uid && pm[s.uid];
    const card = cardHTML(linked ? { ...pm[s.uid], number: s.number || pm[s.uid].number } : { ...s, name: s.name || t("Player {n}", { n: i + 1 }), stats: null });
    if (linked) {
      return `<div class="slot" data-i="${i}">${card}<div class="slot-body">
        <h3>${pLabel(i)}</h3>
        <p>${t("Linked to the account of {name}. Their card levels up with this team.", { name: `<strong>${esc(pm[s.uid].fullName)}</strong>` })}</p>
        ${pm[s.uid].ageOk ? "" : `<p class="err">${t("{name} needs to add a birth year to their card first.", { name: esc(pm[s.uid].fullName) })}</p>`}
        ${D.hasNumber ? `<label>${t("Shirt number for this team")}<input id="s${i}-num" type="number" inputmode="numeric" min="1" max="99" value="${esc(s.number || "")}"></label>` : ""}
        <div><button type="button" class="btn ghost sm" data-unlink="${i}">${t("Unlink and type details")}</button></div></div></div>`;
    }
    return `<div class="slot" data-i="${i}"><div id="s${i}-card">${card}</div><div class="slot-body">
      <h3>${pLabel(i)}</h3>
      <div class="row code-row"><input id="s${i}-code" maxlength="6" placeholder="${t("Player code")}" class="code-in" dir="ltr" autocapitalize="characters" autocomplete="off"><button type="button" class="btn ghost sm" data-code="${i}">${t("Use code")}</button></div>
      <div class="grid2">
        <label>${t("Name")}<input id="s${i}-name" maxlength="30" value="${esc(s.name)}"></label>
        <label>${t("Position")}<select id="s${i}-pos">${posOptions(s.position)}</select></label>
        ${yearInput(`s${i}-year`, s.year)}
        ${D.hasNumber ? `<label>${t("Shirt number")}<input id="s${i}-num" type="number" inputmode="numeric" min="1" max="99" value="${esc(s.number || "")}"></label>` : ""}
        <label>${t("Face photo")}<input id="s${i}-photo" type="file" accept="image/*"></label>
      </div>
      ${photoHelp(false)}
      <div id="s${i}-attrs">${attrsHTML("s" + i, s.attrs, s.position)}</div>
    </div></div>`;
  };
  const drawCard = (i) => {
    const s = team.players[i]; const el = $(`s${i}-card`); if (!el) return;
    el.innerHTML = cardHTML({ ...s, name: s.name || t("Player {n}", { n: i + 1 }), stats: null });
  };
  const bindSlot = (i) => {
    const s = team.players[i];
    const num = $(`s${i}-num`); if (num) num.addEventListener("input", () => { s.number = num.value; drawCard(i); });
    if (s.uid && pm[s.uid]) return;
    $(`s${i}-name`).addEventListener("input", (e) => { s.name = e.target.value; drawCard(i); });
    $(`s${i}-year`).addEventListener("input", (e) => { s.year = e.target.value; });
    $(`s${i}-pos`).addEventListener("change", (e) => { s.position = e.target.value; drawCard(i); $(`s${i}-attrs`).innerHTML = attrsHTML("s" + i, s.attrs, s.position); bindAttrs("s" + i, s.attrs, () => drawCard(i)); });
    $(`s${i}-photo`).addEventListener("change", async (e) => { try { s.photo = await readImage(e.target.files[0]); drawCard(i); } catch (x) { $("terr").textContent = t(x.message); } });
    bindAttrs("s" + i, s.attrs, () => drawCard(i));
  };
  const drawSlot = (i) => {
    const old = box.querySelector(`[data-i="${i}"]`);
    const tmp = document.createElement("div"); tmp.innerHTML = slotHTML(team.players[i], i);
    if (old) old.replaceWith(tmp.firstElementChild); else box.appendChild(tmp.firstElementChild);
    fileInputs(box);
    bindSlot(i);
  };
  team.players.forEach((_, i) => drawSlot(i));

  box.addEventListener("click", async (e) => {
    const u = e.target.closest("[data-unlink]");
    if (u) {
      const i = +u.dataset.unlink; const p = pm[team.players[i].uid] || {};
      team.players[i] = { name: p.fullName || "", position: p.position || D.mid, number: team.players[i].number || p.number || "", attrs: { ...defaultAttrs(), ...p.attrs }, photo: p.photo || "" };
      return drawSlot(i);
    }
    const c = e.target.closest("[data-code]");
    if (c) {
      const i = +c.dataset.code; const code = $(`s${i}-code`).value.trim().toUpperCase();
      if (code.length !== 6) return ($("terr").textContent = t("A player code has 6 letters and numbers."));
      const p = await S.findProfileByCode(code);
      if (!p) return ($("terr").textContent = t("No player has the code {code}.", { code }));
      if (team.players.some((s, j) => j !== i && s.uid === p.uid)) return ($("terr").textContent = t("{name} is already in your lineup.", { name: p.fullName }));
      const other = teams.find((x) => x.id !== me.uid && (x.players || []).some((s) => s.uid === p.uid));
      if (other) return ($("terr").textContent = t("{name} is already in another team ({team}).", { name: p.fullName, team: other.name }));
      if (!p.ageOk) return ($("terr").textContent = t("{name} needs to add a birth year to their card first.", { name: p.fullName }));
      pm[p.uid] = p; $("terr").textContent = "";
      team.players[i] = { uid: p.uid, code: p.code, name: p.fullName, position: p.position, number: team.players[i].number || p.number || "", attrs: p.attrs, photo: "" };
      drawSlot(i); toast(t("{name} added", { name: p.fullName }));
    }
  });

  const collect = () => {
    team.name = $("t-name").value.trim(); team.color = $("t-color").value;
    return team.players.map((s) => {
      if (s.uid && pm[s.uid]) { const p = pm[s.uid]; return { uid: s.uid, code: p.code, name: p.fullName, position: p.position, number: s.number || "", attrs: p.attrs, photo: "" }; }
      return { name: (s.name || "").trim(), position: s.position, number: s.number || "", attrs: s.attrs, photo: s.photo || "" };
    });
  };
  const complete = (list) => list.every((s) => s.uid || s.name);
  // Checks every birth year. "all" also asks for the ones that are still empty.
  const checkAges = (all) => {
    team.players.forEach((s, i) => {
      const linked = s.uid && pm[s.uid];
      const bad = linked ? (all && !linked.ageOk ? t("{name} needs to add a birth year to their card first.", { name: linked.fullName }) : "") : (s.year || all ? yearError(s.year || "") : "");
      if (bad) throw new Error(t("Player {n}", { n: i + 1 }) + ": " + bad);
    });
  };
  const saveTeam = async (extra = {}) => {
    const list = collect();
    if (!team.name) throw new Error("Please give your team a name.");
    checkAges(extra.status === "pending" || pending);
    await S.saveTeam(me.uid, {
      name: team.name, color: color(team.color), players: list,
      captainName: myProfile?.fullName || list[0]?.name || "",
      status: pending ? "pending" : "draft", ...extra
    });
    await S.savePrivate(me.uid, { years: team.players.map((s) => (s.uid || !s.year ? "" : +s.year)) });
    return list;
  };

  $("tf").addEventListener("submit", async (e) => {
    e.preventDefault(); $("terr").textContent = "";
    try { const list = await saveTeam(); track("team_saved", { sport, first: !existing, complete: complete(list), players: list.filter((x) => x.name || x.uid).length }); toast(t(complete(list) ? !payOpen() ? "Team saved." : "Team saved. Now pay the entry fee below." : "Team saved. Add all players before paying.")); if (!existing) route(false); }
    catch (x) { $("terr").textContent = t(x.message); }
  });

  let receipt = "";
  if ($("pf")) $("p-shot").addEventListener("change", async (e) => { try { receipt = await readImage(e.target.files[0], { square: false, size: 900, quality: 0.7 }); } catch (x) { $("perr").textContent = t(x.message); } });
  if ($("pf")) $("pf").addEventListener("submit", async (e) => {
    e.preventDefault(); const perr = $("perr"); perr.textContent = "";
    const ref = $("p-ref").value.trim(), phone = $("p-phone").value.trim();
    const list = collect();
    if (!complete(list)) return (perr.textContent = t(D.tx.addAll, { n: T.playersPerTeam }));
    if (!ref) return (perr.textContent = t("Please type the reference number from your InstaPay receipt."));
    if (!/^[+0-9 ]{8,20}$/.test(phone)) return (perr.textContent = t("Please type a phone number the organizer can call."));
    try {
      await saveTeam({ status: "pending", paymentRef: ref, paidAt: Date.now() });
      await S.savePrivate(me.uid, receipt ? { phone, receipt } : { phone });
      track("payment_sent", { sport });
      toast(t("Payment details sent. The organizer will check them."));
      route();
    } catch (x) { perr.textContent = t(x.message); }
  });

  if (existing) {
    $("del").addEventListener("click", () => { $("delAsk").hidden = false; $("del").hidden = true; });
    $("delNo").addEventListener("click", () => { $("delAsk").hidden = true; $("del").hidden = false; });
    $("delYes").addEventListener("click", async () => { try { await S.deleteTeam(me.uid); toast(t("Team deleted")); route(); } catch (x) { $("terr").textContent = t(x.message); } });
  }
}

// ---------- admin ----------
async function admin(put) {
  if (!me) return needLogin(put, "You need an account to open the admin page.");
  if (!isAdmin()) return put(`<div class="wrap section"><h2>${t("Admins only")}</h2><p class="mute">${t("This page is for the organizer.")}</p></div>`);
  if (S.mode === "live" && !(await S.checkVerified())) {
    const ok0 = put(`<div class="wrap section narrow"><h2>${t("Verify your email first")}</h2><p class="mute">${t("We sent a verification link to {email}. Open it, then come back and press Check again.", { email: `<span dir="ltr">${esc(me.email)}</span>` })}</p><div class="row"><button class="btn" id="vCheck">${t("Check again")}</button><button class="btn ghost" id="vSend">${t("Send the link again")}</button></div></div>`);
    if (ok0) {
      document.getElementById("vCheck").addEventListener("click", () => route(false));
      document.getElementById("vSend").addEventListener("click", async () => { try { await S.resendVerification(); toast(t("Link sent. Check your inbox and spam folder.")); } catch (x) { toast(t("Please wait a minute, then try again.")); } });
    }
    return;
  }
  const [{ teams, pm }, , results] = await Promise.all([loadAll(), S.listMatches(), S.getResults()]);
  const privs = Object.fromEntries(await Promise.all(teams.map(async (x) => [x.id, await S.getPrivate(x.id)])));
  const linkedIds = [...new Set(teams.flatMap((x) => (x.players || []).map((s) => s.uid).filter(Boolean)))];
  const born = Object.fromEntries(await Promise.all(linkedIds.map(async (id) => [id, (await S.getUser(id))?.birthYear])));
  const yearOf = (x, s, i) => (s.uid ? born[s.uid] : privs[x.id]?.years?.[i]) || "";
  const order = { pending: 0, draft: 1, confirmed: 2 };
  const list = teams.map((x) => teamInfo(x, pm)).sort((a, b) => order[a.status] - order[b.status] || (a.paidAt || 0) - (b.paidAt || 0));
  const conf = list.filter((x) => x.status === "confirmed");
  const opts = () => `<option value="">${t("Choose a team")}</option>` + conf.map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("");
  const ok = put(`<section class="section"><div class="wrap">
    <h1>${t(sport === "padel" ? "Padel admin" : "Football admin")}</h1>
    <p class="mute">${t("Confirmed teams: {n} of {max}. Waiting for a payment check: {p}.", { n: conf.length, max: T.maxTeams, p: list.filter((x) => x.status === "pending").length })}</p>
    ${S.mode === "preview" ? `<p class="small mute">${t("In preview mode everyone can open this page. On the live site only the admin emails in config.js can.")}</p>` : ""}
    <h2>${t("Teams and payments")}</h2>
    <div class="scroll"><table class="stack" id="adminTable"><thead><tr><th>${t("Team")}</th><th>${t("Status")}</th><th>${t("InstaPay reference")}</th><th>${t("Phone")}</th><th>${t("Players")}</th><th>${t("Actions")}</th></tr></thead><tbody>
    ${list.map((x) => {
      const pv = privs[x.id] || {}; const shot = safeImg(pv.receipt);
      return `<tr><td><a href="${L("team-")}${esc(x.id)}">${esc(x.name)}</a><div class="small mute">${esc(x.captainName || "")}</div></td>
      <td>${statusBadge(x.status)}</td><td><span dir="ltr">${esc(x.paymentRef || "–")}</span>${shot ? `<details><summary class="small">${t("Receipt")}</summary><img src="${shot}" alt="${t("Receipt")}" class="receipt"></details>` : ""}</td>
      <td><span dir="ltr">${esc(pv.phone || "–")}</span></td><td><span dir="ltr">${(x.players || []).filter((s) => s.uid || s.name).length}/${T.playersPerTeam}</span><details><summary class="small">${t("Birth years")}</summary><ul class="years">${(x.players || []).map((s, i) => { const y = yearOf(x, s, i); return `<li class="${y && !yearError(y) ? "" : "bad"}">${esc(s.name || t("Player {n}", { n: i + 1 }))}: <b>${esc(y || t("missing"))}</b></li>`; }).join("")}</ul></details></td>
      <td><div class="row">${x.status !== "confirmed" ? `<button class="btn sm" data-act="confirm" data-id="${esc(x.id)}" ${conf.length >= T.maxTeams ? "disabled" : ""}>${t("Confirm")}</button>` : `<button class="btn ghost sm" data-act="unconfirm" data-id="${esc(x.id)}">${t("Unlock")}</button>`}
      <button class="btn ghost sm" data-act="del" data-id="${esc(x.id)}">${t("Delete")}</button></div></td></tr>`;
    }).join("") || `<tr><td colspan="6">${t("No teams yet.")}</td></tr>`}
    </tbody></table></div>
    <p class="err" id="aerr"></p>

    <h2 class="mt">${t("Record a match")}</h2>
    <div class="panel"><form id="mf" novalidate>
      <div class="grid2">
        <label>${t("Round")}<input id="m-stage" maxlength="30" placeholder="${t("Group stage, Quarter final, Final…")}"></label>
        <label>${t("Team A")}<select id="m-a">${opts()}</select></label>
        <label>${t("Team B")}<select id="m-b">${opts()}</select></label>
      </div>
      <div id="m-goals" class="grid2"></div>
      <p class="small mute">${t(D.tx.match)}</p>
      <p class="err" id="merr"></p>
      <button class="btn" type="submit">${t("Save match")}</button>
    </form></div>

    <h2 class="mt">${t("Final standings")}</h2>
    ${results ? `<div class="panel"><p>${t("Saved: 1st {a}, 2nd {b}, 3rd {c}.", { a: esc(results.first?.name), b: esc(results.second?.name), c: esc(results.third?.name) })}</p></div>` : `
    <div class="panel"><form id="rf" novalidate>
      <div class="grid2">
        <label>${t("1st place")} (${money(T.prizes.first)})<select id="r1">${opts()}</select></label>
        <label>${t("2nd place")} (${money(T.prizes.second)})<select id="r2">${opts()}</select></label>
        <label>${t("3rd place")} (${t("Entry back")})<select id="r3">${opts()}</select></label>
      </div>
      <p class="small mute">${t("Saving adds one tournament to every linked player in a confirmed team, and a title to the champions. You can only do this once.")}</p>
      <p class="err" id="rerr"></p>
      <button class="btn gold" type="submit">${t("Save final standings")}</button>
    </form></div>`}
  </div></section>`);
  if (!ok) return;
  const $ = (id) => document.getElementById(id);
  const byId = Object.fromEntries(list.map((x) => [x.id, x]));

  $("adminTable").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const id = b.dataset.id, act = b.dataset.act;
    try {
      if (act === "confirm") { await S.setTeamStatus(id, "confirmed"); toast(t("{name} confirmed", { name: byId[id].name })); }
      if (act === "unconfirm") { await S.setTeamStatus(id, "pending"); toast(t("Team unlocked")); }
      if (act === "del") {
        if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = t("Press again to delete"); return; }
        await S.deleteTeam(id); toast(t("Team deleted"));
      }
      route(false);
    } catch (x) { $("aerr").textContent = t(x.message); }
  });

  const goalsBox = $("m-goals");
  const drawGoals = () => {
    if (D.score === "sets") {
      const A = byId[$("m-a").value], B = byId[$("m-b").value];
      goalsBox.className = "";
      goalsBox.innerHTML = !A || !B ? "" : `<div class="sets"><span></span>${[1, 2, 3].map((n) => `<span class="small">${t("Set {n}", { n })}</span>`).join("")}${[["a", A], ["b", B]].map(([k, x]) => `<b>${esc(x.name)}</b>${[1, 2, 3].map((n) => `<input type="number" inputmode="numeric" min="0" max="7" id="set-${k}-${n}" aria-label="${esc(x.name)}, ${t("Set {n}", { n })}">`).join("")}`).join("")}</div>`;
      return;
    }
    goalsBox.innerHTML = ["a", "b"].map((side) => {
      const x = byId[$("m-" + side).value]; if (!x) return "";
      return `<div><h3>${esc(x.name)}</h3>${x.players.map((s, j) => `<label class="small">${esc(s.name || t("Player {n}", { n: j + 1 }))}<input type="number" inputmode="numeric" min="0" max="30" value="0" id="g-${side}-${j}"></label>`).join("")}</div>`;
    }).join("");
  };
  $("m-a").addEventListener("change", drawGoals); $("m-b").addEventListener("change", drawGoals);
  $("mf").addEventListener("submit", async (e) => {
    e.preventDefault(); const err = $("merr"); err.textContent = "";
    const A = byId[$("m-a").value], B = byId[$("m-b").value];
    if (!A || !B || A.id === B.id) return (err.textContent = t("Choose two different teams."));
    if (D.score === "sets") {
      const sets = [1, 2, 3].map((n) => [$(`set-a-${n}`).value, $(`set-b-${n}`).value]).filter(([a, b]) => a !== "" || b !== "");
      if (!sets.length || sets.some(([a, b]) => a === "" || b === "" || +a === +b || +a < 0 || +b < 0)) return (err.textContent = t("Type the games for both teams in each set. A set can't be a draw."));
      const wa = sets.filter(([a, b]) => +a > +b).length, wb = sets.length - wa;
      if (wa === wb) return (err.textContent = t("One team must win more sets than the other."));
      try {
        await S.addMatch({ stage: $("m-stage").value.trim(), a: { id: A.id, name: A.name, score: wa }, b: { id: B.id, name: B.name, score: wb }, detail: sets.map(([a, b]) => `${+a}–${+b}`).join(", ") });
        for (const [x, won, win] of [[A, wa, wa > wb], [B, wb, wb > wa]]) for (const s of x.players) {
          if (s.uid && (won || win)) await S.addStats(s.uid, { ...(won ? { sets: won } : {}), ...(win ? { wins: 1 } : {}) });
        }
        toast(t("Saved: {a} {sa} – {sb} {b}", { a: A.name, sa: wa, sb: wb, b: B.name })); route(false);
      } catch (x) { err.textContent = t(x.message); }
      return;
    }
    const side = (x, k) => x.players.map((s, j) => ({ name: s.name, uid: s.uid || "", goals: Math.max(0, parseInt($(`g-${k}-${j}`)?.value || "0", 10) || 0) }));
    const ga = side(A, "a"), gb = side(B, "b");
    const sa = ga.reduce((s, x) => s + x.goals, 0), sb = gb.reduce((s, x) => s + x.goals, 0);
    try {
      await S.addMatch({ stage: $("m-stage").value.trim(), a: { id: A.id, name: A.name, score: sa }, b: { id: B.id, name: B.name, score: sb },
        scorers: [...ga.map((x) => ({ ...x, team: A.id })), ...gb.map((x) => ({ ...x, team: B.id }))].filter((x) => x.goals) });
      for (const x of [...ga, ...gb]) if (x.uid && x.goals) await S.addStats(x.uid, { goals: x.goals });
      const win = sa > sb ? ga : sb > sa ? gb : [];
      for (const x of win) if (x.uid) await S.addStats(x.uid, { wins: 1 });
      toast(t("Saved: {a} {sa} – {sb} {b}", { a: A.name, sa, sb, b: B.name })); route(false);
    } catch (x) { err.textContent = t(x.message); }
  });

  if (!results) $("rf").addEventListener("submit", async (e) => {
    e.preventDefault(); const err = $("rerr");
    const ids = ["r1", "r2", "r3"].map((k) => $(k).value);
    if (ids.some((x) => !x) || new Set(ids).size !== 3) return (err.textContent = t("Choose three different teams."));
    try {
      for (const x of conf) for (const s of x.players) if (s.uid) await S.addStats(s.uid, { tournaments: 1, ...(x.id === ids[0] ? { titles: 1 } : {}) });
      const pick = (id) => ({ id, name: byId[id].name });
      await S.saveResults({ first: pick(ids[0]), second: pick(ids[1]), third: pick(ids[2]) });
      toast(t("Final standings saved")); route(false);
    } catch (x) { err.textContent = t(x.message); }
  });
}
}
