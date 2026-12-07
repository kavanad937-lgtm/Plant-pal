# 🌱 PlantPal — Firebase Authentication & Cloud Data Edition

This is the **existing PlantPal project upgraded** to real Email/Password registration, login, logout and password reset using Firebase Authentication. All plant and reminder information is stored in **Cloud Firestore per authenticated user**. Existing plant forms, dashboard, watering, fertilizing, pruning, custom reminders, care calendar and tips remain available.

## Required setup (about 10 steps)

1. Open https://console.firebase.google.com/ and **Create a Firebase project** (or choose your own project).
2. Project overview → **Add app → Web (</>)**. Register it as **PlantPal**. Firebase Hosting is optional.
3. Copy the **firebaseConfig** object shown in the console.
4. Open `js/firebase-config.js`; replace the example placeholder values with the exact config values. **Do not paste passwords or service account credentials here.** The web config is meant to be public; security is enforced by Firebase Auth and rules.
5. In Firebase Console go to **Build → Authentication → Get started → Sign-in method → Email/Password** and **Enable** it, then Save.
6. Go to **Build → Firestore Database → Create database**. Choose a region and create the database (select secure/production mode if offered).
7. Open **Firestore Database → Rules**, replace the editor contents with the rules in `firestore.rules`, and click **Publish**. Do not use `allow read, write: if true`.
8. In **Authentication → Settings → Authorized domains**, verify **localhost** is authorized. Add it if absent. If deploying to a website, add that website domain too. Do not add random domains.
9. Extract ZIP, open the `PlantPal_Firebase` folder in VS Code and **Open with Live Server** from `login.html` (typically `http://127.0.0.1:5500/login.html`). Use a local HTTP server, not file://.
10. Register with your own email and password. You are then signed in and can create plants. Log out and log back in to see your saved data from Firestore.

**Internet access required** to load Firebase's CDN and communicate with Firebase.

## How to demo
- Register account A, add a Rose, set watering + pruning, and mark a reminder Done.
- Log out and log in again: Rose still appears.
- Register account B with a different email: B starts with **zero plants** and cannot view A's plants.
- Use **Forgot password?** on login to request an email reset.
- Sign out: opening dashboard.html directly redirects to login.

## Project files
- `login.html`, `register.html`, `reset.html` — authentication screens
- `js/auth.js` — Firebase signup, login, password reset, profile name
- `js/firebase-config.js` — paste YOUR Firebase web app config
- `js/firebase.js` — CDN SDK setup
- `js/boot.js` — route protection; cloud load / write
- `firestore.rules` — user-specific database security rules
- `js/storage.js` — updated in-memory store backed by Cloud Firestore
- all original PlantPal pages and reminder scripts

## Firestore document structure
Each signed-in user has their own document:
```
users/{firebaseAuthUID}/private/plants
  items: [ {id, name, type, waterEvery, lastWatered, pruneEvery, lastPruned, ...}, ... ]
  updatedAt: ISO timestamp
```
Rules ensure a user can only access their own document. Data is not saved to the old `plantpal.plants.v1` LocalStorage key and older local-only plants are **not automatically migrated**. If you need old data, you must copy/re-create it deliberately.

## Important notes
- You must configure Firebase in your own Firebase account. We cannot create a Firebase project, users or production credentials for you.
- The project uses **Firebase JS CDN 13.4.0** for browser modules, and Live Server.
- Firestore writes are serialized. Changes are reflected in the UI immediately; a cloud write error is shown in a banner. Use a stable internet connection. Another device sees your latest saved data after refreshing the page.
- This straightforward college version stores all a user's plant records in one Firestore document; document-size limits and last-write-wins conflicts make it unsuitable for very large or collaborative datasets.
- Browser notifications still work only when the app is open and permission is granted. Firebase authentication does not automatically provide push notifications when the site is closed.
- Authentication errors are shown in the form. Firebase handles password hashing and authentication; **do not store passwords in Firestore or LocalStorage**.
