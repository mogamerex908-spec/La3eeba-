// ============================================================
//  La3eeba Tournaments – settings you can change
// ============================================================

// 1) Firebase keys. Leave empty to run the site in PREVIEW MODE
//    (data is only saved in this browser). Paste the keys from
//    Firebase console > Project settings > Your apps > Web app.
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDTdXP_mTDMnYVDFEyqGGByVYnIzHbUcWM",
  authDomain: "la3eeba-dfbc5.firebaseapp.com",
  projectId: "la3eeba-dfbc5",
  storageBucket: "la3eeba-dfbc5.firebasestorage.app",
  messagingSenderId: "606410504697",
  appId: "1:606410504697:web:d02096386475eb76862528"
};

// 2) Admin emails. People who sign up with these emails see the
//    Admin page (confirm payments, record goals and wins).
//    Put the same emails in firestore.rules.
export const ADMIN_EMAILS = [
  "mogamerex908@gmail.com"
];

// 3) InstaPay link. Paste the link here when you have it.
export const INSTAPAY_LINK = "https://ipn.eg/S/matelda10/instapay/3QfAgj";
export const INSTAPAY_ADDRESS = "matelda10@instapay";

// 4) The tournament.
export const TOURNAMENT = {
  id: "season-1",
  name: "La3eeba Cup – Season 1",
  maxTeams: 32,
  playersPerTeam: 5,
  entryFee: 3000,          // EGP per team
  prizes: { first: 30000, second: 15000, third: 3000 }, // third gets the entry fee back
  dateText: "Date to be announced",
  venueText: "Venue to be announced"
};
