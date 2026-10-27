# Gather on your Firebase account

This source is configured for Firebase project **golangi**. The Firebase web config in `src/firebase-config.json` is public client configuration, not an administrator credential. No service-account key is needed.

## One-time console setup

1. Open https://console.firebase.google.com/project/golangi/overview using the Google account that owns the project.
2. Keep the project on the no-cost **Spark** plan. This app uses regular Firebase Hosting, Firebase Authentication and Cloud Firestore. It does not use App Hosting, Functions or Cloud Storage.
3. Under Authentication -> Sign-in method, enable **Email/Password**. Under Settings -> Password policy, choose a minimum length of 8 or more characters. The app provides name, email, password, confirmation, verification, reset and logout screens.
4. Create the **(default)** Firestore database in Standard edition and Production mode if it does not already exist. Choose the region carefully; it cannot simply be changed later. Initial deny rules are replaced only by the included tested `firestore.rules` at deployment.
5. Under Authentication -> Settings -> Authorized domains, make sure `golangi.web.app` and `golangi.firebaseapp.com` are present. Add `localhost`/`127.0.0.1` only if you intentionally want to test live Firebase from a local preview.

## Publish

From the cloned repository directory, enter:

```sh
npx firebase login --reauth
npm run deploy
```

Complete browser authentication with the account that owns `golangi`. Never paste login tokens or Google passwords into chat. `npm run deploy` builds the app and deploys its rules, index configuration and Hosting files explicitly to `golangi`.

For a downloaded source archive on another computer: extract it, `cd` into the extracted folder, run `npm ci`, then `npx firebase login` and `npm run deploy`.

Default Hosting URL: https://golangi.web.app . Firebase's deployment output confirms the URL for each release. Deploying replaces the existing content of the project's default Hosting site, so inspect any existing site before the first deployment.

## User experience

- Hosts create an account with their own name, email and password; no ChatGPT or Google account is required for app users.
- Verify the email from Firebase, return to Gather and choose **I've verified my email**.
- New accounts start with zero planners, invitations, guests and meals. No sample records are seeded.
- Create a planner, add guests/families and manually share **each family's unique link** through WhatsApp. The host still taps Send inside WhatsApp. No bulk sending or WhatsApp Business API is used.
- Guests do not sign in or install the app. They choose attendance, family count, vegetarian/non-vegetarian counts, arrival time and optional message. They can revise their response through the same link before the deadline.
- Hosts receive live Firestore updates. Phone numbers live in owner-private contacts; public invitation documents contain only that family's RSVP data. Treat private RSVP links as bearer access to that family's response.
- Uploaded images up to 1 MB are resized/compressed in the browser to fit below Firestore's document limit. Image fields are excluded from indexes. No Storage bucket is created or used.
- Install on Android with Chrome's Install app menu; on iPhone use Safari -> Share -> Add to Home Screen. Internet is required for saving and submitting responses.

## Testing

```sh
npm run build
npm run test:rules
```

Rules tests use the **demo-gather-rules** emulator project only, never the live `golangi` database. Java 21 is required for the local Firestore emulator. If your home cache is not writable, set `FIREBASE_EMULATORS_PATH` to an ordinary writable local directory before running tests.

For full local Auth/Firestore preview, first run:

```sh
npx firebase emulators:start --project demo-gather-rules --only auth,firestore
```

In a second Terminal:

```sh
VITE_FIREBASE_PROJECT_ID=demo-gather-rules VITE_FIREBASE_AUTH_DOMAIN=demo-gather-rules.firebaseapp.com VITE_FIREBASE_API_KEY=demo-key VITE_FIREBASE_APP_ID=demo-app VITE_USE_EMULATORS=true npm run dev
```

Only this explicit local mode uses emulators. Production builds reject emulator project configuration.

## Existing version and records

The previous OpenAI Sites publication is preserved. This migration does not silently copy its D1 database or change its existing links. Records and accounts from that version require a separate, explicit data migration if needed; old links continue pointing at the old host. New Firebase invitations use the Firebase Hosting origin automatically.

## Automatic updates from GitHub

For the original `Luckykumawat/Gather` repository, pushes to `main` are configured to build, test and deploy to `golangi` through `.github/workflows/firebase-deploy.yml`. Check the repository's Actions tab for completion. A manual run is available for `main` too.

The workflow authenticates using a dedicated Google Cloud Workload Identity Federation provider and service account, restricted to the repository's numeric ID/owner ID and main branch. It does not need a stored service-account key or a Firebase login token. The configured identity is specific to this repository/project; another Firebase project must configure its own provider, service-account permissions and workflow identifiers.

The automated release includes Hosting, Firestore rules and indexes. It does not change Email/Password provider settings or import user data. No forced index deletion is enabled. Manual deployment remains available as described above.
