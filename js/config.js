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

// Counting visits (PostHog, free). This key is public and can only send, not read.
// Leave POSTHOG_KEY empty to turn counting off. It runs only on the live site.
export const POSTHOG_KEY = "phc_wrRXzHT8vbwSmbAAD9YSGxnhFL56GXg7mYyu7GAj5up5";
export const POSTHOG_HOST = "https://eu.i.posthog.com";
// The site's address, used in the WhatsApp invites.
export const SITE_URL = "https://mogamerex908-spec.github.io/La3eeba-/";

// 4) Age limit, by birth year (both tournaments).
//    Oldest players are born in "from", youngest in "to".
export const AGE = { from: 2007, to: 2012 };

// 5) The two tournaments.
export const TOURNAMENTS = {
  football: {
    id: "season-1",
    name: "La3eeba Cup – Season 1",
    maxTeams: 32,
    playersPerTeam: 5,
    entryFee: 3000,          // EGP per team
    prizes: { first: 30000, second: 15000, third: 3000 }, // 10x, 5x and 1x the entry fee
    dateText: "Wednesday 23 December 2026",
    venueText: "Sheikh Zayed City"
  },
  padel: {
    id: "padel-season-1",
    name: "La3eeba Padel Cup – Season 1",
    maxTeams: 16,
    playersPerTeam: 2,
    entryFee: 1000,          // EGP per team
    prizes: { first: 5000, second: 2500, third: 1000 }, // 5x, 2.5x and 1x the entry fee
    dateText: "Coming soon",
    payOpen: false,          // change to true when the date is set, to take payments again
    venueText: "Sheikh Zayed City"
  }
};
