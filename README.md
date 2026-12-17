# Simon Allmer — the app

One folder, three platforms: the web app (Firebase Hosting), Android and iOS (Capacitor wraps the same `public/` folder).

```
simon-allmer-app/
  public/                  ← everything that ships
    index.html             the app: splash, News, Worlds, Store, Profile
    app/                   the app's own css, js, fonts, images
    brands/<world>/        each World's kit for its home card: thumb.webp (from Thumbnails/), logo, fonts
    worlds/<world>/        the full World itself — a copy, made by sync-worlds.sh (not edited here)
  Thumbnails/              the original square thumbnails; the app uses resized copies in public/brands/<id>/thumb.webp
  design/fonts/futory/     Hiragino weights for design work (Apple system font — never shipped)
  resources/               icon.png + splash.png for the native apps
  sync-worlds.sh           copies the full builds in from Antigravity/Simon Allmer App
  firebase.json            Firebase project simon-allmer: hosting, accounts, Firestore
  firestore.rules          who may write names and saves
  capacitor.config.json    app id com.simonallmer.app
```

## How it works

- **Worlds stay where they are.** Keep building each game or journal in its own Antigravity folder. `./sync-worlds.sh` copies only what a World needs to run (never the Demo, archives, marketing, design files or git). Run it whenever a World changes. Casino Camino: run its own `python3 build.py` first.
- **Nothing in a World is rewritten.** The app opens a World full-screen, as it is. Each World's own SA logo / *Back to SA* link returns to the app, and links between Worlds open inside the app (Casino Camino → Chronicle, for example). Subscribe and about pages still open outside. The rules for that are in `app/js/app.js` (`SITE_PATHS`).
- **One account.** A person has a **name** (written freely, as on Instagram: "Madonna", "Justin Bieber", changeable anytime) and a unique **@username** (fixed). Everything runs on the Firebase project `simon-allmer`: hosting, accounts (email + password) and Firestore for reserved names. The web config is in `public/app/js/firebase-config.js`; the name rules are in `firestore.rules`. Casino Camino still has its own test project (`casino-camino`); once its `account.js` points at `simon-allmer` too, a name is one name everywhere and signing in to the app also signs you in to Casino Camino.
- **The Oracle** (tab between Store and Profile) answers "what are you in the mood for?" by matching the words against each World's `tags` in `public/app/js/worlds.js`, then opens that World. What isn't in the app yet is answered with "… will come soon to the Simon Allmer App". To teach it new words, add them to `tags`; other things it should know about go in `ORACLE_EXTRA`.
- **Saves.** The Worlds already save on the device, and inside the app they all share one place. Syncing saves, stats and the watchlist to the account is the next step (it needs a Firestore rule for `users/{uid}/saves`).

## Every day

```bash
./sync-worlds.sh                  # or: ./sync-worlds.sh futory
npx -y serve public -l 5050       # open http://localhost:5050
```

## Firebase — first time (project simon-allmer)

1. Console → **Add app → Web** (`</>`), nickname "Simon Allmer". Copy the config it shows into `public/app/js/firebase-config.js`.
   (Terminal alternative: `firebase apps:create web "Simon Allmer" --project simon-allmer`, then `firebase apps:sdkconfig web --project simon-allmer`.)
2. Console → **Authentication → Get started → Email/Password → Enable**.
3. Console → **Firestore Database → Create database**, location `eur3 (Europe)`, production mode.
4. In this folder:
```bash
firebase deploy --only firestore:rules   # the name rules
npm run deploy                           # sync the worlds + deploy hosting → https://simon-allmer.web.app
```

## Android and iOS — first time

```bash
npm install
npx cap add android
npx cap add ios                   # needs Xcode on the Mac
npm run icons                     # app icons + splash from resources/
npm run android                   # opens Android Studio  → Build → Generate Signed Bundle (.aab) for Google Play
npm run ios                       # opens Xcode           → Product → Archive for the App Store
```

## Add a new World (Elements, Society Review, Simon Allmer World…)

1. Add a `sync` line for it in `sync-worlds.sh`.
2. Add it to `WORLDS` in `public/app/js/worlds.js` (and take it out of `SOON`).
3. Put its square thumbnail in `public/brands/<id>/thumb.webp` and set `thumb: true` (or draw a card for it in `DRAWN` in `app.js` and `.w-<id>` in `sa.css`).
4. If its site address differs, add it to `SITE_PATHS` in `app.js`.

## Notes

- **Futory type.** Hiragino is Apple's system font, licensed with macOS — it can't be shipped as a web font. On iPhone, iPad and Mac the Futory card uses the real Hiragino (thick for the title, W3 for subtitles); elsewhere Noto Sans JP stands in. The logo itself is an image, so it is exact everywhere.
- **Size.** Futory is 95 MB of the 107 MB, mostly card PNGs and the 16 MB rules PDF. Converting them to WebP and leaving the PDF online would shrink it a lot before the store upload.
- **Offline.** Casino Camino loads Three.js from a CDN, so it needs a connection the first time; everything else works offline in the native apps.
- **Store.** For now it links to simonallmer.com; physical products can be sold from the app directly later.
