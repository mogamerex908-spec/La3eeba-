# La3eeba Tournaments website

Made by M&O Developments.

## What is in this folder

- `index.html`, `css/`, `js/` – the website
- `logo.svg`, `logo.png` – the crest logo; `logo-wide.svg`, `logo-wide.png` – crest with the name beside it
- `logo-padel.svg`, `logo-wide-padel.svg` – the same logos with a padel ball
- `js/config.js` – **the only file you need to edit** (Firebase keys, admin email, InstaPay link, age limit, football and padel details)
- `js/sport.js` – positions, skills and words for each sport
- `firestore.rules` – database security rules
- `firebase.json` – settings for Firebase Hosting

## Two tournaments, one age limit

After signing up, each player chooses football (5 per team, 3,000 EGP) or padel (2 per team, 1,000 EGP).
They can switch at the top of the page and join both. Each sport has its own card, team, results and Admin page.
Padel links start with `#padel-`.

Players must be born from 2007 to 2012. To change this, edit `AGE` in `js/config.js` **and** the two
years in `rightAge()` in `firestore.rules`, then publish the rules again. Birth years are private:
only the player (or the captain who typed them) and the admin can see them.

## Preview mode

While the Firebase keys in `js/config.js` are empty, the site runs in preview mode:
sample teams are shown and anything you add is saved only in your own browser.

## Put it online (free Firebase Spark plan)

1. Go to https://console.firebase.google.com and create a project (for example `la3eeba`).
2. **Build > Authentication > Get started > Email/Password > Enable.**
3. **Build > Firestore Database > Create database** (production mode, any nearby location).
4. **Project settings (gear) > Your apps > Web (</>)**. Register the app and copy
   `apiKey`, `authDomain`, `projectId`, `appId` into `FIREBASE_CONFIG` in `js/config.js`.
5. The admin email (mogamerex908@gmail.com) is already set in `js/config.js` and
   `firestore.rules`. To add another admin, add it in both files.
6. On your computer, in this folder:
   ```
   npm install -g firebase-tools
   firebase login
   firebase use --add        (pick your project)
   firebase deploy
   ```
   This uploads the site and the database rules. Your site will be at
   `https://YOUR-PROJECT.web.app`.
7. Sign up on the live site with your admin email **first**, before you share the link,
   and click the "verify email" link Firebase sends you. Then the Admin page works.

## InstaPay

The InstaPay link and address (matelda10@instapay) are already set in `js/config.js`.
To change them, edit `INSTAPAY_LINK` and `INSTAPAY_ADDRESS` and run `firebase deploy` again.

## Arabic

The عربي / English button in the top bar switches the whole site. The choice is saved in the
visitor's browser. All the Arabic text is in `js/i18n.js`.

How payment works: the captain pays with InstaPay, then types the InstaPay reference number
(and their phone number, and optionally a receipt screenshot) on the My team page. The team
shows as "Payment being checked". You open Admin, check the money arrived in your InstaPay,
and press **Confirm**. Only then does the team appear on the tournament page and count
toward the limit (32 teams in football, 16 in padel).

## How cards level up

XP: +100 per tournament, +40 per match won, +25 per goal (or per set won in padel), +200 for winning a tournament.
Every 150 XP is a new level, and each level adds +1 to all six skills (max 99).
In Admin, **Record a match** adds goals (or sets) and wins, and **Final standings** adds the tournament
and the title. Only players linked by their player code get the XP.
