// The two sports: positions, skills, card maths, XP and the words that differ.
// Football pages use plain links (#tournament); padel pages start with "padel-" (#padel-tournament).
import { TOURNAMENTS } from "./config.js";

const FOOT_W = {
  ST: { sho: .35, pac: .2, dri: .2, phy: .15, pas: .1, def: 0 },
  LW: { pac: .3, dri: .3, sho: .2, pas: .15, phy: .05, def: 0 },
  RW: { pac: .3, dri: .3, sho: .2, pas: .15, phy: .05, def: 0 },
  CM: { pas: .35, dri: .25, sho: .1, def: .15, phy: .15, pac: 0 },
  CB: { def: .45, phy: .3, pac: .15, pas: .1, sho: 0, dri: 0 },
  GK: { dri: .3, pac: .3, sho: .2, phy: .15, pas: .05, def: 0 }
};

export const SPORTS = {
  football: {
    name: "Football", logo: "logo.svg", logoWide: "logo-wide.svg", themeColor: "#052a1e",
    positions: ["GK", "CB", "CM", "LW", "RW", "ST"],
    posNames: { GK: "Goalkeeper", CB: "Defender", CM: "Midfielder", LW: "Left wing", RW: "Right wing", ST: "Striker" },
    lineup: ["GK", "CB", "CM", "LW", "ST"], start: "ST", mid: "CM", hasNumber: true, limb: "Strong foot",
    examples: [["CM", 68], ["ST", 78], ["GK", 58]],
    keys: ["pac", "sho", "pas", "dri", "def", "phy"],
    labels: {
      en: { all: { pac: "PAC", sho: "SHO", pas: "PAS", dri: "DRI", def: "DEF", phy: "PHY" }, GK: { pac: "DIV", sho: "HAN", pas: "KIC", dri: "REF", def: "SPD", phy: "POS" } },
      ar: { all: { pac: "سرعة", sho: "تسديد", pas: "تمرير", dri: "مراوغة", def: "دفاع", phy: "قوة" }, GK: { pac: "ارتماء", sho: "إمساك", pas: "ركل", dri: "رد فعل", def: "سرعة", phy: "تمركز" } }
    },
    long: {
      all: { pac: "Pace", sho: "Shooting", pas: "Passing", dri: "Dribbling", def: "Defending", phy: "Physical" },
      GK: { pac: "Diving", sho: "Handling", pas: "Kicking", dri: "Reflexes", def: "Speed", phy: "Positioning" }
    },
    weights: FOOT_W,
    score: "goals", xp: { tournaments: 100, wins: 40, goals: 25, titles: 200 },
    tx: {
      teamSize: "5 players per team",
      lead: "32 teams. Five players each. {prize} for the champions.",
      build: "The captain adds 5 players with names, photos and skills.",
      scoreName: "Goals", topScore: "Top scorers", eachScore: "Each goal you score",
      grow: "Players linked to an account show their level. Their cards grow with every tournament, win and goal.",
      rules: "{teams} teams of {players} players. Each team pays {fee} to join. First place wins {first}, second place wins {second}, and third place gets the {third} entry fee back.",
      listed: "A team appears on the tournament page once all {players} players are added and the organizer has checked the InstaPay payment. When {teams} teams are confirmed, the tournament is full. Once a team is confirmed, its lineup is locked; ask the organizer for changes.",
      countTitle: "Make your goals count",
      count: "Your card has a player code. Give it to your team captain. When they add you with that code, your goals and wins in this tournament go onto your card.",
      captain: "You are the captain. Add your {n} players, then pay the entry fee.",
      tip: "Tip: if a player has an account, type their player code and press Use code. Then their goals and wins go onto their own card.",
      done: "Your team is confirmed. See you on the pitch! The lineup is locked now; ask the organizer if you need a change.",
      saveAll: "Save your team with all {n} players.", addAll: "Please add all {n} players first.",
      match: "Type each player's goals. The score is the total. The winning team's linked players get a win on their card."
    }
  },
  padel: {
    name: "Padel", logo: "logo-padel.svg", logoWide: "logo-wide-padel.svg", themeColor: "#081f42",
    positions: ["LS", "RS", "AL"],
    posNames: { LS: "Left side", RS: "Right side", AL: "Both sides" },
    lineup: ["LS", "RS"], start: "LS", mid: "AL", hasNumber: false, limb: "Strong hand",
    examples: [["RS", 68], ["LS", 78], ["AL", 58]],
    keys: ["ser", "vol", "sma", "lob", "wal", "spd"],
    labels: {
      en: { all: { ser: "SER", vol: "VOL", sma: "SMA", lob: "LOB", wal: "WAL", spd: "SPD" } },
      ar: { all: { ser: "إرسال", vol: "فوليه", sma: "سماش", lob: "لوب", wal: "حائط", spd: "سرعة" } }
    },
    long: { all: { ser: "Serve", vol: "Volley", sma: "Smash", lob: "Lob", wal: "Wall play", spd: "Speed" } },
    weights: {
      LS: { sma: .35, vol: .25, spd: .15, ser: .1, wal: .1, lob: .05 },
      RS: { lob: .25, wal: .25, vol: .2, ser: .15, spd: .15, sma: 0 },
      AL: { vol: .25, wal: .2, sma: .2, lob: .15, spd: .1, ser: .1 }
    },
    score: "sets", xp: { tournaments: 100, wins: 40, sets: 25, titles: 200 },
    tx: {
      teamSize: "2 players per team",
      lead: "32 teams. Two players each. {prize} for the champions.",
      build: "The captain adds a partner with a name, photo and skills.",
      scoreName: "Sets won", topScore: "Most sets won", eachScore: "Each set you win",
      grow: "Players linked to an account show their level. Their cards grow with every tournament, win and set.",
      rules: "{teams} teams of two players. Each team pays {fee} to join. First place wins {first}, second place wins {second}, and third place gets the {third} entry fee back.",
      listed: "A team appears on the tournament page once both players are added and the organizer has checked the InstaPay payment. When {teams} teams are confirmed, the tournament is full. Once a team is confirmed, its lineup is locked; ask the organizer for changes.",
      countTitle: "Make your wins count",
      count: "Your card has a player code. Give it to your team captain. When they add you with that code, your sets and wins in this tournament go onto your card.",
      captain: "You are the captain. Add your partner, then pay the entry fee.",
      tip: "Tip: if your partner has an account, type their player code and press Use code. Then their sets and wins go onto their own card.",
      done: "Your team is confirmed. See you on the court! The lineup is locked now; ask the organizer if you need a change.",
      saveAll: "Save your team with both players.", addAll: "Please add both players first.",
      match: "Type the games for each set and leave unused sets empty. The winning team's linked players get a win on their card, and every set won counts too."
    }
  }
};

const KEY = "la3eeba-sport";
export let sport = "football";
export let D = SPORTS.football;        // the current sport
export let T = TOURNAMENTS.football;   // the current tournament
export const savedSport = () => { try { return localStorage.getItem(KEY) === "padel" ? "padel" : "football"; } catch { return sport; } };
export function useSport(id) {
  sport = id === "padel" ? "padel" : "football";
  D = SPORTS[sport]; T = TOURNAMENTS[sport];
  document.documentElement.dataset.sport = sport;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", D.themeColor);
  try { localStorage.setItem(KEY, sport); } catch { /* storage blocked */ }
}
// Link to a page of the current sport, or of the one you name.
export const L = (page, id = sport) => "#" + (id === "padel" ? "padel-" : "") + page;

// ---------- drawings ----------
export const BALL = `<svg class="ball" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#d9f250"/><path d="M7 8q13 12 0 24M33 8q-13 12 0 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>`;
export const FOOTBALL = `<svg class="ball" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#fff"/><path d="M20 13l6.7 4.9-2.6 7.9h-8.2l-2.6-7.9zM20 2v6M36 14l-6 2M30 34l-4-5M10 34l4-5M4 14l6 2" fill="#0b1a14" stroke="#0b1a14" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
const holes = [[0, -34], [-17, -26], [17, -26], [-9, -17], [9, -17], [-25, -10], [25, -10], [0, -7], [-17, 0], [17, 0], [-8, 10], [8, 10], [-24, 12], [24, 12], [0, 24], [-15, 22], [15, 22]];
const racket = (c, d) => `<path d="M-40-8C-40-40-22-56 0-56S40-40 40-8C40 22 20 36 10 52H-10C-20 36-40 22-40-8Z" fill="${c}" stroke="#fff" stroke-width="4"/>${holes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${d}"/>`).join("")}<rect x="-8" y="50" width="16" height="46" rx="5" fill="#0a1c38" stroke="#fff" stroke-width="2.5"/><path d="M-8 62l16 6M-8 74l16 6M-8 86l16 6" stroke="#5b7bb0" stroke-width="2"/>`;
export const ART = {
  football: `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="220" fill="#0c6a47"/>${[0, 2, 4, 6].map((i) => `<rect x="${i * 57}" width="57" height="220" fill="#0a5d3e"/>`).join("")}
    <g fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="4"><rect x="16" y="16" width="368" height="188"/><path d="M200 16v188M16 62h52v96H16M384 62h-52v96h52"/><circle cx="200" cy="110" r="42"/></g>
    <ellipse cx="206" cy="148" rx="36" ry="8" fill="#000" opacity=".3"/><svg x="158" y="66" width="84" height="84" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#fff" stroke="#0b1a14"/><path d="M20 13l6.7 4.9-2.6 7.9h-8.2l-2.6-7.9zM20 2v6M36 14l-6 2M30 34l-4-5M10 34l4-5M4 14l6 2" fill="#0b1a14" stroke="#0b1a14" stroke-width="2" stroke-linejoin="round"/></svg></svg>`,
  padel: `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="220" fill="#0a2850"/><rect x="16" y="16" width="368" height="188" fill="#1f6fe0"/>
    <g fill="none" stroke="#fff" stroke-width="4"><path d="M84 16v188M316 16v188M84 110h232"/></g><g stroke="#bfe3ff" stroke-width="7" stroke-linecap="square"><path d="M16 16h84M16 16v188h84M300 16h84v188h-84" fill="none"/></g>
    <path d="M200 10v200" stroke="#0a1c38" stroke-width="7"/><path d="M200 10v200" stroke="#fff" stroke-width="2" stroke-dasharray="3 4"/>
    <g transform="translate(150 104) rotate(-24) scale(1.05)">${racket("#e63946", "#8f1822")}</g><svg x="232" y="58" width="62" height="62" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#d9f250"/><path d="M7 8q13 12 0 24M33 8q-13 12 0 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg></svg>`
};
export const ICON = {
  football: FOOTBALL,
  padel: `<svg class="ball" viewBox="-60 -62 120 162" aria-hidden="true">${racket("#1f6fe0", "#0a2850")}</svg>`
};
