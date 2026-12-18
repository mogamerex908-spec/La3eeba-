// LIVE store: Firebase Authentication + Cloud Firestore (works on the free Spark plan).
// Photos are made small in the browser and saved inside Firestore, so Firebase Storage is not needed.
import { FIREBASE_CONFIG } from "./config.js";

const V = "10.12.2";
const base = `https://www.gstatic.com/firebasejs/${V}/`;

let A, F, auth, db, user = null, cur = "football";
// Football keeps the plain collection names; padel has its own: padel_profiles, padel_teams, padel_matches.
const col = (name) => (cur === "padel" ? "padel_" + name : name);

export const store = {
  mode: "live",
  async init() {
    const app = await import(base + "firebase-app.js");
    A = await import(base + "firebase-auth.js");
    F = await import(base + "firebase-firestore.js");
    const fb = app.initializeApp(FIREBASE_CONFIG);
    auth = A.getAuth(fb);
    db = F.getFirestore(fb);
    await new Promise((res) => { const off = A.onAuthStateChanged(auth, (u) => { user = u; off(); res(); }); });
  },
  onAuth(cb) { A.onAuthStateChanged(auth, (u) => { user = u; cb(u ? { uid: u.uid, email: u.email || "" } : null); }); },
  currentUser() { return user ? { uid: user.uid, email: user.email || "" } : null; },
  // The admin's email must be verified. After clicking the email link, this picks it up without logging out.
  async checkVerified() {
    if (!auth.currentUser) return false;
    if (!auth.currentUser.emailVerified) { try { await auth.currentUser.reload(); } catch (e) {} }
    if (auth.currentUser.emailVerified) { try { await auth.currentUser.getIdToken(true); } catch (e) {} }
    user = auth.currentUser; return !!user.emailVerified;
  },
  async resendVerification() { if (auth.currentUser) await A.sendEmailVerification(auth.currentUser); },
  async signUp(email, pw) {
    try { const c = await A.createUserWithEmailAndPassword(auth, email.trim(), pw); A.sendEmailVerification(c.user).catch(() => {}); return { uid: c.user.uid, email: c.user.email }; }
    catch (e) { throw nice(e); }
  },
  async logIn(email, pw) { try { const c = await A.signInWithEmailAndPassword(auth, email.trim(), pw); return { uid: c.user.uid, email: c.user.email }; } catch (e) { throw nice(e); } },
  async logOut() { await A.signOut(auth); },
  async resetPassword(email) { try { await A.sendPasswordResetEmail(auth, email.trim()); } catch (e) { throw nice(e); } },

  use(sport) { cur = sport; },
  // Private to the person and the organizer: birth year and chosen sport.
  async getUser(id) { try { const s = await F.getDoc(F.doc(db, "users", id)); return s.exists() ? s.data() : null; } catch { return null; } },
  async saveUser(id, data) { await F.setDoc(F.doc(db, "users", id), data, { merge: true }); },

  async getProfile(id) { const s = await F.getDoc(F.doc(db, col("profiles"), id)); return s.exists() ? s.data() : null; },
  async saveProfile(id, data) {
    const ref = F.doc(db, col("profiles"), id);
    const s = await F.getDoc(ref);
    const clean = { ...data, uid: id };
    delete clean.stats; delete clean.createdAt;
    if (s.exists()) await F.updateDoc(ref, clean);
    else await F.setDoc(ref, { ...clean, stats: { tournaments: 0, wins: 0, titles: 0, [cur === "padel" ? "sets" : "goals"]: 0 }, createdAt: Date.now() });
  },
  async listProfiles() { const q = await F.getDocs(F.collection(db, col("profiles"))); return q.docs.map((d) => d.data()); },
  async findProfileByCode(code) {
    const q = await F.getDocs(F.query(F.collection(db, col("profiles")), F.where("code", "==", code.trim().toUpperCase()), F.limit(1)));
    return q.empty ? null : q.docs[0].data();
  },

  async listTeams() { const q = await F.getDocs(F.collection(db, col("teams"))); return q.docs.map((d) => d.data()); },
  async getTeam(id) { const s = await F.getDoc(F.doc(db, col("teams"), id)); return s.exists() ? s.data() : null; },
  async saveTeam(id, data) {
    const ref = F.doc(db, col("teams"), id); const s = await F.getDoc(ref);
    if (s.exists() && s.data().status === "confirmed") throw new Error("This team is confirmed and locked. Ask the organizer to make changes.");
    const clean = { ...data, id, captainUid: id }; delete clean.confirmedAt;
    if (!s.exists()) clean.createdAt = Date.now();
    await F.setDoc(ref, clean, { merge: true });
  },
  async deleteTeam(id) { await F.deleteDoc(F.doc(db, col("teams"), id, "private", "contact")).catch(() => {}); await F.deleteDoc(F.doc(db, col("teams"), id)); },
  async savePrivate(id, data) { await F.setDoc(F.doc(db, col("teams"), id, "private", "contact"), data, { merge: true }); },
  async getPrivate(id) { try { const s = await F.getDoc(F.doc(db, col("teams"), id, "private", "contact")); return s.exists() ? s.data() : null; } catch { return null; } },

  // ---- organizer (admin) actions; firestore.rules only allows these for admin emails ----
  async setTeamStatus(id, status) { await F.updateDoc(F.doc(db, col("teams"), id), { status, confirmedAt: status === "confirmed" ? Date.now() : null }); },
  async addStats(id, inc) {
    const up = {}; for (const k of Object.keys(inc)) up["stats." + k] = F.increment(inc[k]);
    await F.updateDoc(F.doc(db, col("profiles"), id), up);
  },
  async addMatch(m) { await F.addDoc(F.collection(db, col("matches")), { ...m, at: Date.now() }); },
  async listMatches() { const q = await F.getDocs(F.collection(db, col("matches"))); return q.docs.map((d) => ({ id: d.id, ...d.data() })); },
  async getResults() { const s = await F.getDoc(F.doc(db, "meta", cur === "padel" ? "padel_results" : "results")); return s.exists() ? s.data() : null; },
  async saveResults(r) { await F.setDoc(F.doc(db, "meta", cur === "padel" ? "padel_results" : "results"), { ...r, at: Date.now() }); }
};

function nice(e) {
  const map = {
    "auth/email-already-in-use": "This email already has an account. Try logging in.",
    "auth/invalid-email": "That email address doesn't look right.",
    "auth/weak-password": "Please use a password with at least 6 characters.",
    "auth/invalid-credential": "Wrong email or password.",
    "auth/wrong-password": "Wrong email or password.",
    "auth/user-not-found": "Wrong email or password.",
    "auth/too-many-requests": "Too many tries. Please wait a minute and try again."
  };
  return new Error(map[e.code] || e.message || "Something went wrong.");
}
