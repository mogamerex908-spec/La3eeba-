// PREVIEW MODE store: keeps everything in this browser only.
// Used when FIREBASE_CONFIG in config.js is empty.
import { samplePlayers, samplePadel } from "./sample.js";

const KEY = "la3eeba-preview-v1";
let mem = null;
let listeners = [];
let cur = "football"; // which sport the page is showing

function load() {
  if (mem) return mem;
  try { mem = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { mem = null; }
  if (!mem) mem = seed();
  upgrade(mem);
  return mem;
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* storage blocked: keep in memory */ }
}
const uid = () => "u" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const clone = (x) => JSON.parse(JSON.stringify(x));

async function hash(text) {
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch { return "x" + text.length; }
}

const FOOTBALL_TEAMS = [
  ["Sheikh Zayed Strikers", "#e63946"], ["Pyramids FC 5", "#f2c14e"], ["Nile Wolves", "#3a86ff"],
  ["October Kings", "#8338ec"], ["Beverly Hills Ballers", "#2ec4b6"]
];
const PADEL_TEAMS = [
  ["Zayed Smashers", "#d9f250"], ["Glass Wall Duo", "#4cc9f0"], ["Golden Point", "#f2c14e"], ["Lob City", "#ff7a59"], ["Net Ninjas", "#9b5de5"]
];
function seedSport(users, pre, names, pool, size) {
  const b = { profiles: {}, teams: {}, privates: {}, matches: [], results: null };
  let p = 0;
  names.forEach(([name, color], ti) => {
    const captain = (pre ? pre + "-" : "") + "sample" + ti;
    const players = [];
    for (let i = 0; i < size; i++) {
      const s = pool[p++ % pool.length];
      const id = pre + "sp" + ti + "x" + i;
      users[id] = { birthYear: 2007 + ((ti * 2 + i) % 6) };
      b.profiles[id] = {
        uid: id, code: ((pre ? "P" : "S") + ti + i + "PRV").slice(0, 6), fullName: s.name, cardName: s.name.split(" ").pop(),
        position: s.pos, nationality: "Egypt", foot: s.foot, number: s.num, attrs: s.attrs, photo: "", ageOk: true,
        stats: s.stats, sample: true, createdAt: Date.now() - 86400000 * (10 - ti)
      };
      players.push({ uid: id, code: b.profiles[id].code, name: s.name, position: s.pos, number: s.num, attrs: s.attrs, photo: "" });
    }
    b.teams[captain] = {
      id: captain, name, color, captainUid: captain, captainName: players[0].name, players,
      status: ti < 4 ? "confirmed" : "pending", paymentRef: "PREVIEW-" + ((pre ? 2000 : 1000) + ti), sample: true,
      createdAt: Date.now() - 86400000 * (10 - ti), confirmedAt: ti < 4 ? Date.now() - 86400000 * (5 - ti) : null
    };
  });
  return b;
}
function seed() {
  const users = {};
  return { accounts: {}, users, session: null, ...seedSport(users, "", FOOTBALL_TEAMS, samplePlayers, 5), padel: seedSport(users, "pd", PADEL_TEAMS, samplePadel, 2) };
}
// Data saved by an older version of the site gets the new parts added; nothing the person saved is lost.
function upgrade(d) {
  if (d.users && d.padel) return;
  d.users ||= {};
  Object.values(d.profiles).filter((p) => p.sample).forEach((p, i) => { p.ageOk = true; d.users[p.uid] ||= { birthYear: 2007 + (i % 6) }; });
  d.padel ||= seedSport(d.users, "pd", PADEL_TEAMS, samplePadel, 2);
  save();
}
const box = () => (cur === "padel" ? load().padel : load()); // the current sport's data
const zero = () => ({ tournaments: 0, wins: 0, titles: 0, [cur === "padel" ? "sets" : "goals"]: 0 });

function notify() { const u = currentUser(); listeners.forEach((cb) => cb(u)); }
function currentUser() { const d = load(); return d.session ? { uid: d.session, email: d.accounts[d.session]?.email || "" } : null; }

export const store = {
  mode: "preview",
  async init() { load(); },
  use(sport) { cur = sport; },
  // Private to the person and the organizer: birth year and chosen sport.
  async getUser(id) { return clone(load().users[id] || null); },
  async saveUser(id, data) { const d = load(); d.users[id] = { ...(d.users[id] || {}), ...data }; save(); },
  onAuth(cb) { listeners.push(cb); cb(currentUser()); },
  currentUser,
  async signUp(email, pw) {
    const d = load(); email = email.trim().toLowerCase();
    if (Object.values(d.accounts).some((a) => a.email === email)) throw new Error("This email already has an account. Try logging in.");
    const id = uid(); d.accounts[id] = { email, pw: await hash(pw) }; d.session = id; save(); notify(); return currentUser();
  },
  async logIn(email, pw) {
    const d = load(); email = email.trim().toLowerCase(); const h = await hash(pw);
    const id = Object.keys(d.accounts).find((k) => d.accounts[k].email === email && d.accounts[k].pw === h);
    if (!id) throw new Error("Wrong email or password.");
    d.session = id; save(); notify(); return currentUser();
  },
  async logOut() { load().session = null; save(); notify(); },
  async resetPassword() { throw new Error("Password reset works once the site is connected to Firebase."); },

  async getProfile(id) { return clone(box().profiles[id] || null); },
  async saveProfile(id, data) {
    const d = box(); const old = d.profiles[id];
    d.profiles[id] = { ...data, uid: id, stats: old?.stats || zero(), createdAt: old?.createdAt || Date.now() };
    save();
  },
  async listProfiles() { return clone(Object.values(box().profiles)); },
  async findProfileByCode(code) { return clone(Object.values(box().profiles).find((p) => p.code === code.trim().toUpperCase()) || null); },

  async listTeams() { return clone(Object.values(box().teams)); },
  async getTeam(id) { return clone(box().teams[id] || null); },
  async saveTeam(id, data) {
    const d = box(); const old = d.teams[id] || {};
    if (old.status === "confirmed") throw new Error("This team is confirmed and locked. Ask the organizer to make changes.");
    if (data.status === "confirmed") throw new Error("Only the organizer can confirm a team.");
    d.teams[id] = { ...old, ...data, id, captainUid: id, createdAt: old.createdAt || Date.now() }; save();
  },
  async deleteTeam(id) { const d = box(); delete d.teams[id]; delete d.privates[id]; save(); },
  async savePrivate(id, data) { const d = box(); d.privates[id] = { ...(d.privates[id] || {}), ...data }; save(); },
  async getPrivate(id) { return clone(box().privates[id] || null); },

  // ---- organizer (admin) actions ----
  async setTeamStatus(id, status) {
    const d = box(); const t = d.teams[id]; if (!t) return;
    t.status = status; t.confirmedAt = status === "confirmed" ? Date.now() : null; save();
  },
  async addStats(id, inc) {
    const d = box(); const p = d.profiles[id]; if (!p) return;
    for (const k of Object.keys(inc)) p.stats[k] = (p.stats[k] || 0) + inc[k];
    save();
  },
  async addMatch(m) { const d = box(); d.matches.push({ ...m, id: uid(), at: Date.now() }); save(); },
  async listMatches() { return clone(box().matches); },
  async getResults() { return clone(box().results); },
  async saveResults(r) { box().results = { ...r, at: Date.now() }; save(); },
  async resetPreview() { mem = seed(); save(); notify(); }
};
