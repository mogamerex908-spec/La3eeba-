// Made-up players used only in PREVIEW MODE so the pages are not empty.
const FIRST = ["Youssef", "Karim", "Omar", "Ziad", "Ali", "Hamza", "Seif", "Mazen", "Adam", "Malek", "Yassin", "Marwan", "Khaled", "Tamer", "Hassan",
  "Nour", "Amr", "Mostafa", "Ibrahim", "Fares", "Belal", "Eyad", "Hazem", "Sherif", "Kareem"];
const LAST = ["Adel", "Hassan", "Fathy", "Mostafa", "Sherif", "Tarek", "Nabil", "Ayman", "Wael", "Samir", "Ashraf", "Ezzat", "Gamal", "Lotfy", "Ragab",
  "Salah", "Fawzy", "Helmy", "Kamal", "Mahmoud", "Naguib", "Rashad", "Sobhy", "Yehia", "Zaki"];
const POS = ["GK", "CB", "CM", "LW", "ST"];
const SHAPE = {
  GK: [62, 56, 52, 68, 50, 62], CB: [60, 44, 56, 52, 72, 72], CM: [62, 58, 70, 66, 56, 58], LW: [76, 62, 58, 72, 38, 52], ST: [70, 74, 56, 66, 36, 62]
};
let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
export const samplePlayers = FIRST.map((f, i) => {
  const pos = POS[i % 5]; const sh = SHAPE[pos].map((v) => Math.max(40, Math.min(85, Math.round(v + (rnd() - .5) * 10))));
  const t = Math.floor(rnd() * 4), w = Math.floor(rnd() * 3 * (t + 1)), g = pos === "GK" ? 0 : Math.floor(rnd() * (pos === "ST" ? 5 : 2) * (t + 1));
  return {
    name: `${f} ${LAST[(i * 7) % LAST.length]}`, pos: pos === "LW" && i % 2 ? "RW" : pos, foot: i % 4 ? "Right" : "Left", num: [1, 4, 8, 11, 9][i % 5],
    attrs: { pac: sh[0], sho: sh[1], pas: sh[2], dri: sh[3], def: sh[4], phy: sh[5] },
    stats: { tournaments: t, goals: g, wins: w, titles: i === 4 ? 1 : 0 }
  };
});

// Made-up padel players for PREVIEW MODE.
const PADEL = [["Laila Fahmy", "LS"], ["Hana Saber", "RS"], ["Taha Galal", "LS"], ["Omar Wahba", "RS"], ["Salma Refaat", "AL"],
  ["Farida Amin", "RS"], ["Zein Hamdy", "LS"], ["Yahia Sabry", "AL"], ["Nadine Aziz", "LS"], ["Murad Shawky", "RS"]];
const PSHAPE = { LS: [60, 68, 76, 46, 50, 60], RS: [60, 62, 44, 70, 72, 52], AL: [58, 64, 58, 60, 62, 58] };
export const samplePadel = PADEL.map(([name, pos], i) => {
  const a = PSHAPE[pos].map((v) => Math.max(40, Math.min(85, Math.round(v + (rnd() - .5) * 10))));
  const n = Math.floor(rnd() * 4), w = Math.floor(rnd() * 3 * (n + 1));
  return {
    name, pos, foot: i % 5 ? "Right" : "Left", num: "",
    attrs: { ser: a[0], vol: a[1], sma: a[2], lob: a[3], wal: a[4], spd: a[5] },
    stats: { tournaments: n, sets: w * 2 + (n ? 1 : 0), wins: w, titles: i < 2 ? 1 : 0 }
  };
});
