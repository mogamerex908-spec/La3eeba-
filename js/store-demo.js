// PREVIEW MODE store: keeps everything in this browser only.
// Used when FIREBASE_CONFIG in config.js is empty.
import { samplePlayers } from "./sample.js";

const KEY = "la3eeba-preview-v1";
let mem = null;
let listeners = [];

function load() {
  if (mem) return mem;
  try { mem = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { mem = null; }
  if (!mem) mem = seed();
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

function seed() {
  const db = { accounts: {}, profiles: {}, teams: {}, privates: {}, matches: [], results: null, session: null };
  const teams = [
    ["Sheikh Zayed Strikers", "#e63946"], ["Pyramids FC 5", "#f2c14e"], ["Nile Wolves", "#3a86ff"],
    ["October Kings", "#8338ec"], ["Beverly Hills Ballers", "#2ec4b6"]
  ];
  let p = 0;
  teams.forEach(([name, color], ti) => {
    const captain = "sample" + ti;
    const players = [];
    for (let i = 0; i < 5; i++) {
      const s = samplePlayers[p++ % samplePlayers.length];
      const id = "sp" + ti + "x" + i;
      db.profiles[id] = {
        uid: id, code: ("S" + ti + i + "PRV").slice(0, 6), fullName: s.name, cardName: s.name.split(" ").pop(),
        position: s.pos, nationality: "Egypt", foot: s.foot, number: s.num, attrs: s.attrs, photo: "",
        stats: s.stats, sample: true, createdAt: Date.now() - 86400000 * (10 - ti)
      };
      players.push({ uid: id, code: db.profiles[id].code, name: s.name, position: s.pos, number: s.num, attrs: s.attrs, photo: "" });
    }
    db.teams[captain] = {
      id: captain, name, color, captainUid: captain, captainName: players[0].name, players,
      status: ti < 4 ? "confirmed" : "pending", paymentRef: "PREVIEW-" + (1000 + ti), sample: true,
      createdAt: Date.now() - 86400000 * (10 - ti), confirmedAt: ti < 4 ? Date.now() - 86400000 * (5 - ti) : null
    };
  });
  return db;
}

function notify() { const u = currentUser(); listeners.forEach((cb) => cb(u)); }
function currentUser() { const d = load(); return d.session ? { uid: d.session, email: d.accounts[d.session]?.email || "" } : null; }

export const store = {
  mode: "preview",
  async init() { load(); },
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

  async getProfile(id) { return clone(load().profiles[id] || null); },
  async saveProfile(id, data) {
    const d = load(); const old = d.profiles[id];
    d.profiles[id] = { ...data, uid: id, stats: old?.stats || { tournaments: 0, goals: 0, wins: 0, titles: 0 }, createdAt: old?.createdAt || Date.now() };
    save();
  },
  async listProfiles() { return clone(Object.values(load().profiles)); },
  async findProfileByCode(code) { return clone(Object.values(load().profiles).find((p) => p.code === code.trim().toUpperCase()) || null); },

  async listTeams() { return clone(Object.values(load().teams)); },
  async getTeam(id) { return clone(load().teams[id] || null); },
  async saveTeam(id, data) {
    const d = load(); const old = d.teams[id] || {};
    if (old.status === "confirmed") throw new Error("This team is confirmed and locked. Ask the organizer to make changes.");
    if (data.status === "confirmed") throw new Error("Only the organizer can confirm a team.");
    d.teams[id] = { ...old, ...data, id, captainUid: id, createdAt: old.createdAt || Date.now() }; save();
  },
  async deleteTeam(id) { const d = load(); delete d.teams[id]; delete d.privates[id]; save(); },
  async savePrivate(id, data) { const d = load(); d.privates[id] = { ...(d.privates[id] || {}), ...data }; save(); },
  async getPrivate(id) { return clone(load().privates[id] || null); },

  // ---- organizer (admin) actions ----
  async setTeamStatus(id, status) {
    const d = load(); const t = d.teams[id]; if (!t) return;
    t.status = status; t.confirmedAt = status === "confirmed" ? Date.now() : null; save();
  },
  async addStats(id, inc) {
    const d = load(); const p = d.profiles[id]; if (!p) return;
    for (const k of Object.keys(inc)) p.stats[k] = (p.stats[k] || 0) + inc[k];
    save();
  },
  async addMatch(m) { const d = load(); d.matches.push({ ...m, id: uid(), at: Date.now() }); save(); },
  async listMatches() { return clone(load().matches); },
  async getResults() { return clone(load().results); },
  async saveResults(r) { load().results = { ...r, at: Date.now() }; save(); },
  async resetPreview() { mem = seed(); save(); notify(); }
};
