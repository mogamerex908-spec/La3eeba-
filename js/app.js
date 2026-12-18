// La3eeba Tournaments – pages and actions.
import { getStore } from "./store.js";
import { TOURNAMENT as T, INSTAPAY_LINK, INSTAPAY_ADDRESS, ADMIN_EMAILS } from "./config.js";
import { esc, EXAMPLE_FACE, cardHTML, cardData, POSITIONS, KEYS, MIN, MAX, BUDGET, teamRating, XP, longName, posName } from "./cards.js";
import { t, getLang, setLang, applyDoc, money } from "./i18n.js";

{
const app = document.getElementById("app");
const nav = document.getElementById("nav");
let S = null, me = null, myProfile = null, tok = 0;

const color = (c) => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : "#f2c14e");
const initials = (n) => esc(String(n || "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase());
const safeImg = (src) => (typeof src === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src) ? src : "");
const isAdmin = () => !!me && (S.mode === "preview" || ADMIN_EMAILS.map((e) => e.toLowerCase()).includes((me.email || "").toLowerCase()));
const newCode = () => Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 31)]).join("");
const defaultAttrs = () => Object.fromEntries(KEYS.map((k) => [k, 55]));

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
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) { nav.classList.remove("open"); document.getElementById("menuBtn").setAttribute("aria-expanded", "false"); } });
  document.getElementById("langBtn").addEventListener("click", () => {
    setLang(getLang() === "ar" ? "en" : "ar");
    previewBar(); route(false);
  });
  try { S = await getStore(); }
  catch (e) { app.innerHTML = `<div class="wrap section"><h2>${t("The site could not start")}</h2><p class="mute">${esc(e.message)}</p></div>`; return; }
  previewBar();
  S.onAuth(async (u) => {
    me = u;
    myProfile = u ? await S.getProfile(u.uid) : null;
    route();
  });
  addEventListener("hashchange", () => route());
}

function previewBar() {
  if (!S || S.mode !== "preview") return;
  const bar = document.getElementById("previewBar");
  bar.hidden = false;
  bar.innerHTML = `${t("Preview mode: sample teams, and anything you add is saved only in this browser.")} <button id="resetPrev">${t("Reset preview")}</button>`;
  bar.querySelector("#resetPrev").addEventListener("click", async () => { await S.resetPreview(); toast(t("Preview data reset")); location.hash = "#home"; route(); });
}

function renderNav() {
  const h = location.hash || "#home";
  const links = [["#tournament", "Tournament"], ["#players", "Players"], ["#rules", "How it works"]];
  if (me) {
    links.push(["#team", "My team"], ["#me", myProfile ? "My card" : "Make my card"]);
    if (isAdmin()) links.push(["#admin", "Admin"]);
    links.push(["#logout", "Log out"]);
  } else links.push(["#login", "Log in"], ["#signup", "Sign up", "cta"]);
  nav.innerHTML = links.map(([href, s, c]) => `<a href="${href}" class="${c || ""} ${h === href ? "on" : ""}">${t(s)}</a>`).join("");
}

async function route(scroll = true) {
  const my = ++tok;
  const put = (html) => { if (my === tok) { app.innerHTML = html; labelTables(app); fileInputs(app); return true; } return false; };
  const h = (location.hash.slice(1) || "home");
  renderNav();
  if (scroll) window.scrollTo(0, 0);
  try {
    if (h === "logout") { window.history.replaceState(null, "", "#home"); await S.logOut(); return route(); }
    if (h === "home") return await home(put);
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
    put(`<div class="wrap section"><h2>${t("Page not found")}</h2><p><a href="#home">${t("Go to the home page")}</a></p></div>`);
  } catch (e) {
    console.error(e);
    put(`<div class="wrap section"><h2>${t("Something went wrong")}</h2><p class="mute">${esc(t(e.message))}</p><p><a href="#home">${t("Go to the home page")}</a></p></div>`);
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
  return `<a class="tile" href="#team-${esc(x.id)}" style="--tc:${color(x.color)}">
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
const when = () => `${t(T.dateText)} · ${t(T.venueText)}`;

// ---------- home ----------
async function home(put) {
  const { teams, profiles, pm } = await loadAll();
  const conf = confirmedOf(teams);
  let top = profiles.map((p) => cardData(p)).sort((a, b) => b.ovr - a.ovr).slice(0, 3);
  if (top.length < 3) top = [["CM", 68], ["ST", 78], ["GK", 58]].map(([pos, v]) => cardData({ cardName: t("Your name"), position: pos, attrs: Object.fromEntries(KEYS.map((k) => [k, v])), stats: {} }));
  const order = [top[1], top[0], top[2]].filter(Boolean);
  const myTeamExists = me && teams.some((x) => x.id === me.uid);
  const cta = !me
    ? `<a class="btn" href="#signup">${t("Create your player card")}</a><a class="btn ghost" href="#tournament">${t("See the teams")}</a>`
    : myTeamExists ? `<a class="btn" href="#team">${t("Open my team")}</a><a class="btn ghost" href="#tournament">${t("See the teams")}</a>`
      : `<a class="btn" href="#team">${t("Register your team")}</a><a class="btn ghost" href="#me">${t(myProfile ? "My card" : "Make my card")}</a>`;
  put(`
  <section class="hero"><div class="wrap hero-in">
    <div>
      <img src="logo.svg" alt="" class="hero-logo">
      <h1>${t("La3eeba Tournaments")}</h1>
      <p class="lead">${t("32 teams. Five players each. {prize} for the champions.", { prize: money(T.prizes.first) })}</p>
      ${countBlock(conf.length)}
      <p class="mute small">${t("Spots left: {n}", { n: T.maxTeams - conf.length })} · ${when()}</p>
      <div class="row">${cta}</div>
    </div>
    <div class="hero-cards"><div class="hc">${order.map((p) => cardHTML(p, { link: p.uid ? "#player-" + p.uid : "" })).join("")}</div></div>
  </div></section>

  <section class="section"><div class="wrap">
    <h2>${t("Prize money")}</h2>
    <p class="mute">${t("Entry is {fee} per team, paid with InstaPay.", { fee: money(T.entryFee) })}</p>
    <div class="prizes">
      <div class="prize p1"><span>${t("1st place")}</span><b>${money(T.prizes.first)}</b></div>
      <div class="prize p2"><span>${t("2nd place")}</span><b>${money(T.prizes.second)}</b></div>
      <div class="prize p3"><span>${t("3rd place")}</span><b>${t("Entry back")}</b><span>${money(T.prizes.third)}</span></div>
    </div>
  </div></section>

  <section class="section pt0"><div class="wrap">
    <h2>${t("How to join")}</h2>
    <ol class="steps">
      <li><b>${t("Sign up")}</b>${t("Make an account with your email.")}</li>
      <li><b>${t("Make your card")}</b>${t("Add your photo, position and skills. Your card levels up as you play.")}</li>
      <li><b>${t("Build your team")}</b>${t("The captain adds 5 players with names, photos and skills.")}</li>
      <li><b>${t("Pay {fee}", { fee: money(T.entryFee) })}</b>${t("Pay with InstaPay and send the reference number.")}</li>
      <li><b>${t("Get confirmed")}</b>${t("The organizer checks the payment and your team goes on the tournament page.")}</li>
    </ol>
  </div></section>

  ${conf.length ? `<section class="section pt0"><div class="wrap">
    <div class="row between"><h2>${t("Confirmed teams")}</h2><a href="#tournament">${t("See all")}</a></div>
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
    <p class="small mute">${when()} · ${t("Entry {fee} per team", { fee: money(T.entryFee) })}</p>
    <div class="row"><a class="btn" href="#team">${t("Register your team")}</a></div>
  </div></section>
  <section class="section"><div class="wrap">
    ${results ? `<h2>${t("Final standings")}</h2><div class="podium mb">
      <div class="prize p1"><span>${t("Champions")}</span><b>${esc(results.first?.name || "")}</b></div>
      <div class="prize p2"><span>${t("2nd place")}</span><b>${esc(results.second?.name || "")}</b></div>
      <div class="prize p3"><span>${t("3rd place")}</span><b>${esc(results.third?.name || "")}</b></div></div>` : ""}
    <h2>${t("Confirmed teams")}</h2>
    ${conf.length ? `<p class="mute small">${t("Sorted by team rating. Tap a team to see its lineup.")}</p><div class="teams">${sorted.map(teamTile).join("")}</div>` : `<div class="panel"><p>${t("No team is confirmed yet. Be the first.")}</p></div>`}
    ${ms.length ? `<h2 class="mt">${t("Results")}</h2><div class="panel">${ms.map((m) => `<div class="result"><span>${esc(m.a?.name)}</span><b dir="ltr">${+m.a?.score || 0} – ${+m.b?.score || 0}</b><span class="end">${esc(m.b?.name)}</span></div>${m.stage ? `<div class="small mute stage">${esc(m.stage)}</div>` : ""}`).join("")}</div>` : ""}
  </div></section>`);
}

// ---------- team page ----------
async function teamPage(put, id) {
  const { teams, pm } = await loadAll();
  const raw = teams.find((x) => x.id === id);
  if (!raw) return put(`<div class="wrap section"><h2>${t("Team not found")}</h2><p><a href="#tournament">${t("Back to the tournament")}</a></p></div>`);
  const tm = teamInfo(raw, pm);
  const rowOf = (p) => (p.position === "GK" ? 2 : ["ST", "LW", "RW"].includes(p.position) ? 0 : 1);
  const rows = [[], [], []]; tm.list.forEach((p) => rows[rowOf(p)].push(p));
  const card = (p) => cardHTML(p, { link: p.linked ? "#player-" + p.uid : "" });
  put(`<section class="section"><div class="wrap">
    <div class="team-head" style="--tc:${color(tm.color)}">
      <div class="crest">${initials(tm.name)}</div>
      <div class="team-title"><h1 class="m0">${esc(tm.name)}</h1><div class="row small"><span class="mute">${t("Captain")}: ${esc(tm.captainName || "")}</span>${statusBadge(tm.status)}</div></div>
      <div class="big-rate"><b>${tm.rating || "–"}</b><span class="small mute">${t("Team rating")}</span></div>
    </div>
    <div class="pitch">${rows.filter((r) => r.length).map((r) => `<div class="prow">${r.map(card).join("")}</div>`).join("")}</div>
    <h2 class="mt">${t("Lineup")}</h2>
    <div class="scroll"><table class="stack"><thead><tr><th>${t("Player")}</th><th>${t("Position")}</th><th>${t("No.")}</th><th>${t("Rating")}</th><th>${t("Goals")}</th><th>${t("Level")}</th></tr></thead><tbody>
    ${tm.list.map((p) => `<tr><td>${p.linked ? `<a href="#player-${esc(p.uid)}">${esc(p.fullName || p.name)}</a>` : esc(p.name)}</td><td>${posName(p.position)}</td><td>${esc(p.number || "")}</td><td>${p.ovr}</td><td>${p.linked ? p.stats.goals || 0 : "–"}</td><td>${p.linked ? p.prog.level : "–"}</td></tr>`).join("")}
    </tbody></table></div>
    <p class="small mute">${t("Players linked to an account show their level. Their cards grow with every tournament, win and goal.")}</p>
    <p><a href="#tournament">${t("Back to all teams")}</a></p>
  </div></section>`);
}

// ---------- player page ----------
async function playerPage(put, id) {
  const [p, teams] = await Promise.all([S.getProfile(id), S.listTeams()]);
  if (!p) return put(`<div class="wrap section"><h2>${t("Player not found")}</h2><p><a href="#players">${t("See all players")}</a></p></div>`);
  const c = cardData(p); const st = p.stats || {};
  const team = teams.find((x) => (x.players || []).some((s) => s.uid === id));
  const pr = c.prog;
  const nat = !p.nationality || p.nationality === "Egypt" ? t("Egypt") : esc(p.nationality);
  put(`<section class="section"><div class="wrap me-grid">
    <div class="card-col">${cardHTML(p)}</div>
    <div>
      <h1>${esc(p.fullName || p.cardName)}</h1>
      <p class="mute">${posName(p.position)} · ${nat} · ${t("Strong foot")}: ${t(p.foot || "Right")}${team ? ` · <a href="#team-${esc(team.id)}">${esc(team.name)}</a>` : ""}</p>
      ${statRow(st)}
      <p><strong>${t("Level {n}", { n: pr.level })}</strong> · <span dir="ltr">${pr.xp} XP</span> · ${t("{xp} XP to level {n}", { xp: pr.next - pr.xp, n: pr.level + 1 })}</p>
      <p class="small mute">${t("Each level adds +1 to every skill.")} <a href="#rules">${t("How levels work")}</a></p>
    </div>
  </div></section>`);
}
function statRow(st) {
  return `<div class="statrow">
    <div><b>${st.tournaments || 0}</b><span>${t("Tournaments")}</span></div>
    <div><b>${st.wins || 0}</b><span>${t("Matches won")}</span></div>
    <div><b>${st.goals || 0}</b><span>${t("Goals")}</span></div>
    <div><b>${st.titles || 0}</b><span>${t("Titles")}</span></div>
  </div>`;
}

// ---------- players ----------
async function players(put) {
  const profiles = (await S.listProfiles()).map(cardData).sort((a, b) => b.ovr - a.ovr);
  const scorers = [...profiles].filter((p) => (p.stats?.goals || 0) > 0).sort((a, b) => b.stats.goals - a.stats.goals).slice(0, 10);
  put(`<section class="section"><div class="wrap">
    <h1>${t("Players")}</h1>
    <p class="mute">${t("Every player with an account, best rating first.")}</p>
    ${scorers.length ? `<h2>${t("Top scorers")}</h2><div class="scroll mb"><table><thead><tr><th>#</th><th>${t("Player")}</th><th>${t("Goals")}</th><th>${t("Level")}</th></tr></thead><tbody>${scorers.map((p, i) => `<tr><td>${i + 1}</td><td><a href="#player-${esc(p.uid)}">${esc(p.fullName || p.cardName)}</a></td><td>${p.stats.goals}</td><td>${p.prog.level}</td></tr>`).join("")}</tbody></table></div>` : ""}
    <div class="cards-grid">${profiles.map((p) => cardHTML(p, { link: "#player-" + p.uid })).join("") || `<p>${t("No players yet.")}</p>`}</div>
  </div></section>`);
}

// ---------- rules ----------
function rules(put) {
  put(`<section class="section"><div class="wrap read">
    <h1>${t("How it works")}</h1>
    <h2>${t("The tournament")}</h2>
    <p>${t("{teams} teams of {players} players. Each team pays {fee} to join. First place wins {first}, second place wins {second}, and third place gets the {third} entry fee back.", { teams: T.maxTeams, players: T.playersPerTeam, fee: money(T.entryFee), first: money(T.prizes.first), second: money(T.prizes.second), third: money(T.prizes.third) })}</p>
    <p>${t("A team appears on the tournament page once all {players} players are added and the organizer has checked the InstaPay payment. When {teams} teams are confirmed, the tournament is full. Once a team is confirmed, its lineup is locked; ask the organizer for changes.", { players: T.playersPerTeam, teams: T.maxTeams })}</p>
    <h2>${t("Your player card")}</h2>
    <p>${t("You choose your starting skills. Each skill is from {min} to {max}, and all six together can be up to {budget} points. Your rating comes from the skills that matter most for your position.", { min: MIN, max: MAX, budget: BUDGET })}</p>
    <div class="scroll"><table><thead><tr><th>${t("You get")}</th><th>XP</th></tr></thead><tbody>
      <tr><td>${t("Each tournament you play")}</td><td dir="ltr">+${XP.tournaments}</td></tr>
      <tr><td>${t("Each match you win")}</td><td dir="ltr">+${XP.wins}</td></tr>
      <tr><td>${t("Each goal you score")}</td><td dir="ltr">+${XP.goals}</td></tr>
      <tr><td>${t("Winning a tournament")}</td><td dir="ltr">+${XP.titles}</td></tr>
    </tbody></table></div>
    <p>${t("Every 150 XP is a new level, and each level adds +1 to all six skills (up to 99).")}</p>
    <h2>${t("Card colours")}</h2>
    <div class="cards-grid tiers">${[[56, "Bronze"], [68, "Silver"], [78, "Gold"], [88, "Pharaoh"]].map(([v, n]) => cardHTML({ name: t(n), position: "CM", attrs: Object.fromEntries(KEYS.map((k) => [k, v])), stats: null }, { small: true })).join("")}</div>
    <p class="mute small">${t("Bronze is under 65, Silver is 65 to 74, Gold is 75 to 84, and Pharaoh is 85 or more.")}</p>
    <h2>${t("Make your goals count")}</h2>
    <p>${t("Your card has a player code. Give it to your team captain. When they add you with that code, your goals and wins in this tournament go onto your card.")}</p>
  </div></section>`);
}

// ---------- sign up / log in ----------
function signup(put) {
  if (me) { location.hash = myProfile ? "#team" : "#me"; return; }
  put(`<section class="section"><div class="wrap narrow">
    <div class="panel"><h1>${t("Sign up")}</h1><p class="mute">${t("Make your account, then build your player card.")}</p>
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
    try { await S.signUp(em, p1); location.hash = "#me"; toast(t("Welcome! Now build your player card.")); }
    catch (x) { err.textContent = t(x.message); if (b) b.disabled = false; }
  });
}
function login(put) {
  if (me) { location.hash = "#me"; return; }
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
    try { await S.logIn(document.getElementById("li-email").value, document.getElementById("li-pass").value); location.hash = "#home"; }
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
const photoHelp = (long) => `<div class="photo-help"><div class="ex">${EXAMPLE_FACE}</div><p><b>${t("Example photo.")}</b> ${t(long ? "Face and shoulders, looking at the camera, in good light, with a plain wall behind you. It is cut to a square." : "Face and shoulders, looking at the camera, plain wall behind.")}</p></div>`;

// sliders with a points budget
const leftText = (attrs) => t("Points left: {n}", { n: BUDGET - KEYS.reduce((s, k) => s + (+attrs[k] || MIN), 0) });
function attrsHTML(prefix, attrs, pos) {
  return `<div class="budget" id="${prefix}-left">${leftText(attrs)}</div><p class="small mute m0">${t("All six skills share {n} points. Lower one skill to raise another.", { n: BUDGET })}</p>
  <div class="attrs">${KEYS.map((k) => `<label><span>${longName(pos, k)}<b id="${prefix}-v-${k}">${attrs[k]}</b></span><input type="range" id="${prefix}-${k}" data-k="${k}" min="${MIN}" max="${MAX}" value="${attrs[k]}"></label>`).join("")}</div>`;
}
function bindAttrs(prefix, attrs, onChange) {
  for (const k of KEYS) {
    const el = document.getElementById(`${prefix}-${k}`);
    if (!el) continue;
    el.addEventListener("input", () => {
      let v = +el.value;
      const others = KEYS.filter((x) => x !== k).reduce((s, x) => s + (+attrs[x] || MIN), 0);
      if (others + v > BUDGET) { v = Math.max(MIN, BUDGET - others); el.value = v; }
      attrs[k] = v;
      document.getElementById(`${prefix}-v-${k}`).textContent = v;
      document.getElementById(`${prefix}-left`).textContent = leftText(attrs);
      onChange();
    });
  }
}
const posOptions = (sel) => POSITIONS.map((x) => `<option value="${x}" ${x === sel ? "selected" : ""}>${posName(x)} (${x})</option>`).join("");

// ---------- my card ----------
async function myCard(put) {
  if (!me) return needLogin(put, "You need an account to make your player card.");
  myProfile = await S.getProfile(me.uid);
  const p = myProfile || { fullName: "", cardName: "", position: "ST", number: 10, nationality: "Egypt", foot: "Right", attrs: defaultAttrs(), photo: "", code: "" };
  const d = { ...p, attrs: { ...defaultAttrs(), ...p.attrs } };
  const st = p.stats || { tournaments: 0, goals: 0, wins: 0, titles: 0 };
  const natShown = !d.nationality || d.nationality === "Egypt" ? t("Egypt") : d.nationality;
  const ok = put(`<section class="section"><div class="wrap">
    <h1>${t(myProfile ? "My player card" : "Make your player card")}</h1>
    <div class="me-grid">
      <div class="card-col"><div id="prev"></div>${p.code ? `<p class="small code-line">${t("Player code")}: <strong dir="ltr">${esc(p.code)}</strong><br><span class="mute">${t("Give this to your captain.")}</span></p>` : ""}</div>
      <div class="panel">
        ${myProfile ? statRow(st) : ""}
        <form id="f" novalidate>
          <div class="grid2">
            <label>${t("Full name")}<input id="mc-full" maxlength="40" value="${esc(d.fullName)}" autocomplete="name" required></label>
            <label>${t("Name on card")}<input id="mc-card" maxlength="14" value="${esc(d.cardName)}" placeholder="${t("Short name")}"></label>
            <label>${t("Position")}<select id="mc-pos">${posOptions(d.position)}</select></label>
            <label>${t("Shirt number")}<input id="mc-num" type="number" inputmode="numeric" min="1" max="99" value="${esc(d.number)}"></label>
            <label>${t("Country")}<input id="mc-nat" maxlength="20" value="${esc(natShown)}"></label>
            <label>${t("Strong foot")}<select id="mc-foot">${["Right", "Left", "Both"].map((x) => `<option value="${x}" ${x === d.foot ? "selected" : ""}>${t(x)}</option>`).join("")}</select></label>
          </div>
          <label>${t("Face photo")}<input id="mc-photo" type="file" accept="image/*"></label>
          ${photoHelp(true)}
          <h3>${t("Your skills")}</h3>
          <div id="mc-attrs">${attrsHTML("mc", d.attrs, d.position)}</div>
          <p class="err" id="err"></p>
          <div class="row"><button class="btn" type="submit">${t("Save my card")}</button>${myProfile ? `<a class="btn ghost" href="#player-${esc(me.uid)}">${t("View public card")}</a>` : ""}</div>
        </form>
      </div>
    </div></div></section>`);
  if (!ok) return;
  const $ = (id) => document.getElementById(id);
  const natValue = () => { const v = $("mc-nat").value.trim(); return !v || v === "مصر" || /^egypt$/i.test(v) ? "Egypt" : v; };
  const draw = () => {
    d.fullName = $("mc-full").value; d.cardName = $("mc-card").value; d.position = $("mc-pos").value;
    d.number = $("mc-num").value; d.nationality = natValue(); d.foot = $("mc-foot").value;
    $("prev").innerHTML = cardHTML({ ...d, cardName: d.cardName || d.fullName.split(" ")[0], stats: st });
  };
  const rebind = () => bindAttrs("mc", d.attrs, draw);
  draw(); rebind();
  ["mc-full", "mc-card", "mc-num", "mc-nat"].forEach((id) => $(id).addEventListener("input", draw));
  $("mc-foot").addEventListener("change", draw);
  $("mc-pos").addEventListener("change", () => { draw(); $("mc-attrs").innerHTML = attrsHTML("mc", d.attrs, d.position); rebind(); });
  $("mc-photo").addEventListener("change", async (e) => {
    try { d.photo = await readImage(e.target.files[0]); draw(); } catch (x) { $("err").textContent = t(x.message); }
  });
  $("f").addEventListener("submit", async (e) => {
    e.preventDefault(); draw();
    if (!d.fullName.trim()) return ($("err").textContent = t("Please type your full name."));
    const n = parseInt(d.number, 10);
    const data = {
      fullName: d.fullName.trim(), cardName: (d.cardName || d.fullName.split(" ")[0]).trim(), position: d.position,
      number: n >= 1 && n <= 99 ? n : "", nationality: d.nationality, foot: d.foot, attrs: d.attrs,
      photo: d.photo || "", code: p.code || newCode()
    };
    try {
      await S.saveProfile(me.uid, data);
      const first = !myProfile;
      myProfile = await S.getProfile(me.uid);
      toast(t(first ? "Your card is ready!" : "Card saved"));
      if (first) location.hash = "#team"; else route();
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
      <p>${t("Your team is confirmed. See you on the pitch! The lineup is locked now; ask the organizer if you need a change.")}</p>
      <a class="btn" href="#team-${esc(me.uid)}">${t("See our team page")}</a></div></div></section>`);
  }
  const team = existing ? JSON.parse(JSON.stringify(existing)) : {
    name: "", color: "#e63946", status: "draft",
    players: Array.from({ length: T.playersPerTeam }, (_, i) => (i === 0 && myProfile)
      ? { uid: me.uid, code: myProfile.code, name: myProfile.fullName, position: myProfile.position, number: myProfile.number, attrs: myProfile.attrs, photo: "" }
      : { name: "", position: ["GK", "CB", "CM", "LW", "ST"][i], number: "", attrs: defaultAttrs(), photo: "" })
  };
  while (team.players.length < T.playersPerTeam) team.players.push({ name: "", position: "CM", number: "", attrs: defaultAttrs(), photo: "" });
  const full = conf >= T.maxTeams;
  const pending = existing?.status === "pending";

  const ok = put(`<section class="section"><div class="wrap">
    <h1>${t("My team")}</h1>
    ${existing ? `<p>${statusBadge(existing.status)}</p>` : `<p class="mute">${t("You are the captain. Add your {n} players, then pay the entry fee.", { n: T.playersPerTeam })}</p>`}
    ${full ? `<div class="panel warn"><strong>${t("The tournament is full.")}</strong> ${t("All {n} places are taken. You can still save your team.", { n: T.maxTeams })}</div>` : ""}
    <form id="tf" novalidate>
      <div class="panel grid2">
        <label>${t("Team name")}<input id="t-name" maxlength="24" value="${esc(team.name)}" required></label>
        <label>${t("Team colour")}<input id="t-color" type="color" value="${color(team.color)}"></label>
      </div>
      <h2 class="mt">${t("Lineup")}</h2>
      <p class="mute small">${t("Tip: if a player has an account, type their player code and press Use code. Then their goals and wins go onto their own card.")}</p>
      <div id="slots" class="slots-list"></div>
      <p class="err" id="terr"></p>
      <div class="row"><button class="btn gold" type="submit">${t("Save team")}</button>
      ${existing ? `<button class="btn ghost" type="button" id="del">${t("Delete team")}</button><span id="delAsk" class="row" hidden>${t("Delete this team for good?")} <button class="btn sm" type="button" id="delYes">${t("Yes, delete")}</button> <button class="btn ghost sm" type="button" id="delNo">${t("Keep it")}</button></span>` : ""}</div>
    </form>

    <div class="pay-box" id="pay">
      <h2>${t("Pay the entry fee")}</h2>
      <div class="fee">${money(T.entryFee)}</div>
      <p class="mute">${t("One payment per team, by InstaPay.")}</p>
      ${pending ? `<p><strong>${t("Thanks! We got your payment details.")}</strong> ${t("The organizer is checking them. Your team shows on the tournament page once confirmed.")}</p><p class="small mute">${t("InstaPay reference")}: <span dir="ltr">${esc(existing.paymentRef || "")}</span></p>` : ""}
      <ol class="pay-steps">
        <li>${t("Save your team with all {n} players.", { n: T.playersPerTeam })}</li>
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
    </div>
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
        <label>${t("Shirt number for this team")}<input id="s${i}-num" type="number" inputmode="numeric" min="1" max="99" value="${esc(s.number || "")}"></label>
        <div><button type="button" class="btn ghost sm" data-unlink="${i}">${t("Unlink and type details")}</button></div></div></div>`;
    }
    return `<div class="slot" data-i="${i}"><div id="s${i}-card">${card}</div><div class="slot-body">
      <h3>${pLabel(i)}</h3>
      <div class="row code-row"><input id="s${i}-code" maxlength="6" placeholder="${t("Player code")}" class="code-in" dir="ltr" autocapitalize="characters" autocomplete="off"><button type="button" class="btn ghost sm" data-code="${i}">${t("Use code")}</button></div>
      <div class="grid2">
        <label>${t("Name")}<input id="s${i}-name" maxlength="30" value="${esc(s.name)}"></label>
        <label>${t("Position")}<select id="s${i}-pos">${posOptions(s.position)}</select></label>
        <label>${t("Shirt number")}<input id="s${i}-num" type="number" inputmode="numeric" min="1" max="99" value="${esc(s.number || "")}"></label>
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
    $(`s${i}-pos`).addEventListener("change", (e) => { s.position = e.target.value; drawCard(i); $(`s${i}-attrs`).innerHTML = attrsHTML("s" + i, s.attrs, s.position); bindAttrs("s" + i, s.attrs, () => drawCard(i)); });
    $(`s${i}-photo`).addEventListener("change", async (e) => { try { s.photo = await readImage(e.target.files[0]); drawCard(i); } catch (x) { $("terr").textContent = t(x.message); } });
    bindAttrs("s" + i, s.attrs, () => drawCard(i));
  };
  const drawSlot = (i) => {
    const old = box.querySelector(`[data-i="${i}"]`);
    const tmp = document.createElement("div"); tmp.innerHTML = slotHTML(team.players[i], i);
    if (old) old.replaceWith(tmp.firstElementChild); else box.appendChild(tmp.firstElementChild);
    bindSlot(i);
  };
  team.players.forEach((_, i) => drawSlot(i));

  box.addEventListener("click", async (e) => {
    const u = e.target.closest("[data-unlink]");
    if (u) {
      const i = +u.dataset.unlink; const p = pm[team.players[i].uid] || {};
      team.players[i] = { name: p.fullName || "", position: p.position || "CM", number: team.players[i].number || p.number || "", attrs: { ...defaultAttrs(), ...p.attrs }, photo: p.photo || "" };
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
  const saveTeam = async (extra = {}) => {
    const list = collect();
    if (!team.name) throw new Error("Please give your team a name.");
    await S.saveTeam(me.uid, {
      name: team.name, color: color(team.color), players: list,
      captainName: myProfile?.fullName || list[0]?.name || "",
      status: pending ? "pending" : "draft", ...extra
    });
    return list;
  };

  $("tf").addEventListener("submit", async (e) => {
    e.preventDefault(); $("terr").textContent = "";
    try { const list = await saveTeam(); toast(t(complete(list) ? "Team saved. Now pay the entry fee below." : "Team saved. Add all players before paying.")); if (!existing) route(false); }
    catch (x) { $("terr").textContent = t(x.message); }
  });

  let receipt = "";
  $("p-shot").addEventListener("change", async (e) => { try { receipt = await readImage(e.target.files[0], { square: false, size: 900, quality: 0.7 }); } catch (x) { $("perr").textContent = t(x.message); } });
  $("pf").addEventListener("submit", async (e) => {
    e.preventDefault(); const perr = $("perr"); perr.textContent = "";
    const ref = $("p-ref").value.trim(), phone = $("p-phone").value.trim();
    const list = collect();
    if (!complete(list)) return (perr.textContent = t("Please add all {n} players first.", { n: T.playersPerTeam }));
    if (!ref) return (perr.textContent = t("Please type the reference number from your InstaPay receipt."));
    if (!/^[+0-9 ]{8,20}$/.test(phone)) return (perr.textContent = t("Please type a phone number the organizer can call."));
    try {
      await saveTeam({ status: "pending", paymentRef: ref, paidAt: Date.now() });
      await S.savePrivate(me.uid, receipt ? { phone, receipt } : { phone });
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
  const order = { pending: 0, draft: 1, confirmed: 2 };
  const list = teams.map((x) => teamInfo(x, pm)).sort((a, b) => order[a.status] - order[b.status] || (a.paidAt || 0) - (b.paidAt || 0));
  const conf = list.filter((x) => x.status === "confirmed");
  const opts = () => `<option value="">${t("Choose a team")}</option>` + conf.map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("");
  const ok = put(`<section class="section"><div class="wrap">
    <h1>${t("Admin")}</h1>
    <p class="mute">${t("Confirmed teams: {n} of {max}. Waiting for a payment check: {p}.", { n: conf.length, max: T.maxTeams, p: list.filter((x) => x.status === "pending").length })}</p>
    ${S.mode === "preview" ? `<p class="small mute">${t("In preview mode everyone can open this page. On the live site only the admin emails in config.js can.")}</p>` : ""}
    <h2>${t("Teams and payments")}</h2>
    <div class="scroll"><table class="stack" id="adminTable"><thead><tr><th>${t("Team")}</th><th>${t("Status")}</th><th>${t("InstaPay reference")}</th><th>${t("Phone")}</th><th>${t("Players")}</th><th>${t("Actions")}</th></tr></thead><tbody>
    ${list.map((x) => {
      const pv = privs[x.id] || {}; const shot = safeImg(pv.receipt);
      return `<tr><td><a href="#team-${esc(x.id)}">${esc(x.name)}</a><div class="small mute">${esc(x.captainName || "")}</div></td>
      <td>${statusBadge(x.status)}</td><td><span dir="ltr">${esc(x.paymentRef || "–")}</span>${shot ? `<details><summary class="small">${t("Receipt")}</summary><img src="${shot}" alt="${t("Receipt")}" class="receipt"></details>` : ""}</td>
      <td><span dir="ltr">${esc(pv.phone || "–")}</span></td><td><span dir="ltr">${(x.players || []).filter((s) => s.uid || s.name).length}/${T.playersPerTeam}</span></td>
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
      <p class="small mute">${t("Type each player's goals. The score is the total. The winning team's linked players get a win on their card.")}</p>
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
