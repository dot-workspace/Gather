# Gather — Wedding Guest & RSVP Planner

Gather helps wedding hosts collect family RSVPs and turn them into useful attendance and catering counts. Hosts create invitations, add guests, manually share a private link with each family through WhatsApp, and see responses update in their dashboard.

**Live app:** [golangi.web.app](https://golangi.web.app)

**Repository:** [Luckykumawat/Gather](https://github.com/Luckykumawat/Gather)

Built with **React, TypeScript, Vite, Firebase Authentication, Cloud Firestore, and Firebase Hosting**. Gather is an installable mobile web app (PWA) for Android, iPhone, and desktop browsers.

## Project summary

> An installable wedding planning app with email/password accounts, private family invitation links, guest RSVPs, live attendance dashboards, and vegetarian/non-vegetarian catering totals. Built with React, TypeScript, and Firebase, with manual WhatsApp sharing and database-enforced access controls.

This description can be used in a portfolio or project list. The repository contains the editable application source, Firebase configuration, access rules, and emulator tests.

## Why Gather exists

Wedding invitations are often sent to families, but caterers need a count of people and meals. A list of 100 invitations does not tell a host whether to prepare for 100 people or several hundred.

Gather keeps **invitations/families** separate from **confirmed people** and records meal preferences within each family. For example, one family invitation can confirm four people: two vegetarian and two non-vegetarian meals.

An RSVP is an attendance estimate, not a guarantee that every confirmed person will attend.

## Features

### Host accounts

- Sign up with name, email, password, and password confirmation.
- Verify the email address before accessing a host workspace.
- Log in, log out, resend verification, and request a password reset.
- Display the account's name and email in the workspace.
- Start with zero planners, guests, responses, and meals; no sample records are seeded.
- Keep each host's planners and phone contacts separate from other accounts.

Guests do not need an account, an app installation, or a password to respond to their invitation.

### Invitation and planner management

- Create and revisit multiple wedding planners.
- View upcoming and past celebrations.
- Add an optional invitation title, message, image, event date, time, venue/address, map location, and RSVP deadline.
- Preview the invitation while editing.
- Save incomplete invitation details and edit before the event ends.
- Add guests or family names manually, with optional phone numbers.
- Use the phone contact picker when supported by the device and browser.
- Generate a random, private RSVP link for each guest/family.

### RSVPs and catering

- Accept or decline an invitation.
- If attending, provide the number of people, vegetarian meal count, expected arrival time, and an optional message.
- Calculate the remaining non-vegetarian meals from the total people minus vegetarian meals.
- If declining, leave an optional message for the host.
- Reopen the same private link to update the response before the RSVP deadline.
- Show live confirmed-person totals, invitation counts, pending replies, declines, meal totals, and arrival-time summaries.
- Filter and search the guest list, and export it as CSV.

### Mobile experience

- Responsive layouts for mobile and desktop browsers.
- Home-screen installation with app icons and standalone display.
- In-app installation prompt where the browser supports one, with installation instructions otherwise.
- Safe-area support for mobile displays.
- A generic offline page; an internet connection is required to sign in, load records, save planners, and submit RSVPs.

## The RSVP and WhatsApp flow

```text
Host signs up / logs in
          |
          v
Creates an invitation and adds guest families
          |
          v
Gather generates one private link per family
          |
          v
Host opens WhatsApp and manually sends that family's link
          |
          v
Guest opens the link without signing in
          |
          +-- Not attending --> Optional message --> Submit
          |
          +-- Attending --> People count --> Meal counts
                            --> Arrival time --> Optional message --> Submit
          |
          v
Host dashboard and catering counts update through Firestore
```

**One link belongs to one guest or family.** Do not send one family's link to multiple families: anyone holding that link can view and change that family's RSVP. Gather does not use a shared event-wide response link.

Sharing remains manual. The current implementation opens a WhatsApp chat with a prepared message and RSVP link using `wa.me`; the host chooses/opens the chat and taps Send in WhatsApp. It does not send messages in the background, confirm delivery, read WhatsApp replies, or use the WhatsApp Business API. Phone numbers should include their country code. If no number is entered, the host can select a recipient in WhatsApp or copy the private link and share it manually.

## Preview

Screenshots from the working app, using synthetic wedding data in local Firebase emulators. No real guest records are shown. New live accounts still start with zero data.

Click a preview to view the full-size screenshot.

<table>
  <tr>
    <td align="center"><strong>Wedding dashboard</strong><br /><br /><a href="docs/images/gather-dashboard.png"><img src="docs/images/gather-dashboard.png" alt="Wedding dashboard with confirmed people, invitation totals and RSVP status" height="240" /></a></td>
    <td align="center"><strong>Guest list &amp; catering</strong><br /><br /><a href="docs/images/gather-guests-catering.png"><img src="docs/images/gather-guests-catering.png" alt="Guest list with attending and pending families, vegetarian meals and arrival times" height="240" /></a></td>
  </tr>
  <tr>
    <td align="center"><strong>Invitation editor</strong><br /><br /><a href="docs/images/gather-invitation-editor.png"><img src="docs/images/gather-invitation-editor.png" alt="Invitation editor with date, venue, RSVP deadline and live invitation preview" height="240" /></a></td>
    <td align="center"><strong>Family RSVP</strong><br /><br /><a href="docs/images/gather-rsvp.png"><img src="docs/images/gather-rsvp.png" alt="Private family RSVP form with attendance, people count, meal preferences and arrival time" height="240" /></a></td>
  </tr>
</table>

<details>
<summary>Preview email signup</summary>

<img src="docs/images/gather-signup.png" alt="Gather signup screen with name, email, password and confirmation fields" width="440" />

</details>

## Technology and architecture

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Interface | React 19 + TypeScript | Host dashboard, invitation editor, guest RSVP forms |
| Build tool | Vite 8 | Development server and static production build |
| Icons | Lucide React | Interface icons |
| Accounts | Firebase Authentication | Email/password credentials, profile name, verification, password resets |
| Database | Cloud Firestore | Host records, private contacts, public invitation details, and RSVP responses |
| Hosting | Firebase Hosting | HTTPS delivery of the built frontend |
| Installation | Web app manifest + service worker | Home-screen app and generic offline fallback |
| Testing | Firebase Emulator Suite + rules-unit-testing + Node test runner | Access control and RSVP validation checks |

The browser uses the Firebase SDK directly. Access control is enforced by `firestore.rules`, not merely by hiding interface buttons. This version has no application server, Cloud Functions, Firebase App Hosting, or Cloud Storage dependency.

### Firestore data model

| Collection | Data | Access |
| --- | --- | --- |
| `planners/{plannerId}` | Invitation fields, owner ID, event end and RSVP deadline timestamps | Verified owning host only |
| `events/{plannerId}` | Guest-visible copy of invitation fields; no guest list, phone contacts, or host email | Individual document readable by ID; collection listing denied |
| `invitations/{token}` | One family's name, planner ID, owner ID, response, counts, arrival, and message | Read by private token; owner-filtered listing for verified hosts; restricted RSVP updates |
| `contacts/{token}` | Family phone number, planner ID, owner ID | Verified owning host only |

The host's name is stored in the Firebase Authentication profile. Passwords are managed by Firebase Authentication and are not written to Firestore.

Planner edits update the private planner and its guest-visible event document together. Adding contacts does not overwrite invitation edits. Host dashboards subscribe to owner-filtered Firestore snapshots so RSVP changes appear without polling every guest repeatedly.

## Run the project locally

### Requirements

- Node.js **22.12 or newer** within a version supported by Vite, and npm. Node 22.12 was used for the initial build checks.
- Git to clone and save changes.
- A Firebase project for live services, or the local Firebase emulators.
- **Java 21** for the Firestore emulator tests.
- Permission to deploy to the Firebase project when publishing.

```sh
git clone https://github.com/Luckykumawat/Gather.git
cd Gather
npm ci
npm run dev
```

The development URL is normally **http://127.0.0.1:5180/**.

**Default local development connects to the configured Firebase project.** Use the emulator instructions below when testing accounts or RSVPs without touching live data. A local origin used with live Firebase may need to be added to Authentication's authorized domains.

### Firebase web configuration

This repository is configured for Firebase project **`golangi`**. Its public Web app configuration is in:

```text
src/firebase-config.json
```

Firebase web configuration identifies the project; it is not a service-account credential or deployment authorization. Database protection depends on Authentication and the deployed rules. Never commit service-account private keys, login tokens, account passwords, or real user exports.

Optional local overrides are listed in `.env.example`. Copy it to `.env.local` only if overrides are needed:

| Variable | Purpose |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase Web app API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Authentication domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_APP_ID` | Firebase Web app ID |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Reserved configuration field; Cloud Messaging is not used by this implementation |
| `VITE_USE_EMULATORS` | Explicit local emulator mode when `true`; keep off for deployment |

All `VITE_` values are client configuration and can appear in the built website. Do not put secrets in them. `.env.local` is ignored by Git. Analytics is not initialized even if a `measurementId` exists in the supplied configuration.

## Firebase console setup

For a new project, configure these services before publishing:

1. **Authentication:** Enable Email/Password. Configure the verification/reset email templates if desired. Set a password policy compatible with the UI's minimum of eight characters; Firebase enforces its configured policy.
2. **Authorized domains:** Confirm the intended Firebase Hosting domains are listed under Authentication settings. Add development origins only when intentionally testing against live services.
3. **Firestore:** Create the **`(default)`** database in **Standard edition** and **Production mode**. Choose the region near the intended users; the location cannot simply be changed after creation.
4. **Hosting:** Use regular Firebase Hosting to serve `dist/` as a single-page app. This repository includes the routing and header configuration.
5. **Access rules and indexes:** Deploy the included `firestore.rules` and `firestore.indexes.json` along with the website. Keep default-deny rules until the app's rules are deployed.

For another Firebase project, update `src/firebase-config.json`, `.firebaserc`, and the explicit project ID in the `deploy` script in `package.json`. Update the domains in your console too. The build checks that app configuration and `.firebaserc` identify the same project and rejects emulator configurations for production.

## Build and deploy

```sh
npm run build
npx firebase login
npm run deploy
```

Use `npx firebase login --reauth` if an existing CLI session has expired. Sign in with a Google account that has deployment permission for the project. App users themselves only need an email/password Gather account.

The current `deploy` script builds the project and runs:

```sh
firebase deploy --project golangi --only firestore,hosting
```

This publishes the built website, Firestore rules, and index configuration. It targets the project's default Hosting site and replaces that site's deployed content. Firebase's final deployment output is authoritative for the live URL and success status.

### Automatic deployment from GitHub

Pushes to **`main`** in **`Luckykumawat/Gather`** run [Deploy Gather to Firebase](.github/workflows/firebase-deploy.yml). After successful checks, the workflow publishes Hosting files, Firestore rules and indexes to **`golangi`**. A failed check stops that release before deployment.

The workflow:

1. Checks out the pushed commit and installs the lockfile dependencies with `npm ci`.
2. Runs the production configuration guard, TypeScript checks and Vite build.
3. Runs the Firestore rules tests against `demo-gather-rules`, never the production database.
4. Obtains a short-lived Google Cloud credential through GitHub OIDC / Workload Identity Federation.
5. Deploys to Firebase with `--non-interactive` and without `--force`.

See status and logs in [GitHub Actions](https://github.com/Luckykumawat/Gather/actions/workflows/firebase-deploy.yml). You can also select **Run workflow → main** there to redeploy the current main branch. Production deployments are serialized to avoid simultaneous publishes.

Authentication is restricted to this repository's numeric ID and owner ID, `refs/heads/main`, and push/manual workflow events. The dedicated service account is `gather-github-deploy@golangi.iam.gserviceaccount.com`. Its project roles cover Hosting, Firebase rules, Firestore indexes, service-status metadata and API-key metadata needed by the Firebase CLI. It does not receive project Owner or Editor access. No service-account JSON key, Firebase login token, or deployment secret is stored in this repository or GitHub Secrets.

The workflow is bound to this project's identity provider; cloning/forking it does not grant deployment access. A new owner/project must create its own trust configuration before enabling deployments. Temporary credential files are ignored by Git and cleaned up by the authentication action. The project owner can revoke automation by removing the workload-identity service-account binding.

Manual `npm run deploy` remains available. Authentication-provider settings, account records and database contents are not recreated on each deployment. Firestore rule and index definitions **are** released from this repository, so review those changes before pushing to main. Changes that require interactive index deletion approval will stop the workflow instead of being forced.

Automatic deployment remains subject to the Firebase and GitHub Actions allowances for the account; it does not enable a paid Firebase plan. See [Automatic deployment operations](docs/automatic-deployment.md) for the configured roles, troubleshooting and how to revoke access.

Firebase Hosting stores the built website. Deleting the local source folder or switching off the development computer does not stop the already deployed app. Keep this repository to make future changes; user records and accounts are stored in Firebase, not backed up by GitHub.

## Test safely with emulators

The test project ID is **`demo-gather-rules`**, separate from `golangi`.

### Database rules tests

```sh
npm run test:rules
```

If the default emulator download cache is not writable, use a writable local cache on macOS/Linux:

```sh
FIREBASE_EMULATORS_PATH="$PWD/.emulator-cache" npm run test:rules
```

The 10 rules tests cover:

- Owner-filtered planner access and an empty workspace for another account.
- Rejection of anonymous/unverified access to private host and phone records.
- Guest access by private invitation ID, with public collection listing denied.
- Attendance updates with mixed meals, and decline messages.
- Rejection of ownership, guest-identity, and phone-field tampering.
- Validation of guest counts, meals, arrival times, and message length.
- Deadline enforcement at the database layer.
- Atomic creation of a planner and its public event details.
- Authorized guest/contact creation.
- Guest-visible invitation edits and protection against other hosts' edits.

The production build and these tests passed during initial Firebase migration. Local browser testing also verified signup, email verification, zero-data onboarding, planner creation, unauthenticated guest RSVPs, logout, and returning-host login. These are verification results, not a claim that every browser/device combination has been tested.

### Full local account and RSVP preview

Start emulators in one terminal:

```sh
npx firebase emulators:start --project demo-gather-rules --only auth,firestore
```

In a second terminal, run the frontend with explicit emulator settings (macOS/Linux shell):

```sh
VITE_FIREBASE_PROJECT_ID=demo-gather-rules \
VITE_FIREBASE_AUTH_DOMAIN=demo-gather-rules.firebaseapp.com \
VITE_FIREBASE_API_KEY=demo-key \
VITE_FIREBASE_APP_ID=demo-app \
VITE_USE_EMULATORS=true npm run dev
```

Ports: **5180** for Vite, **9099** for Auth, **8080** for Firestore. The authentication emulator prints local verification links instead of sending real emails. Do not upload emulator/test data to the live project.

### Available commands

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the dependency versions in the lockfile |
| `npm run dev` | Start the local development server |
| `npm run build` | Check production Firebase configuration, type-check, and build to `dist/` |
| `npm run build:check` | Type-check and build without the production configuration guard; not a substitute for release checks |
| `npm run preview` | Preview a production build locally |
| `npm run test:rules` | Run database rules tests against the Firestore emulator |
| `npm run deploy` | Build and publish to the configured `golangi` project |

## Install on a phone

**Android:** Open the HTTPS app in Chrome, then choose **Install app** in Gather or the browser's **Install app / Add to Home screen** option.

**iPhone:** Open the app in Safari, choose **Share → Add to Home Screen**, leave **Open as Web App** enabled if shown, and tap **Add**.

Installation availability depends on the browser/device. This is a PWA, not an Android APK or an iOS App Store package. The guest RSVP works in a browser without installing anything.

## Security and data handling

- Host database operations require a signed-in, email-verified owner. Every collection is covered by explicit rules and a default-deny fallback.
- Family RSVP links are random UUIDs and act as bearer access: anyone with a family's link can read and revise that response within the deadline. Share each link only with its intended family.
- Guest-facing invitation records do not include phone numbers or a full guest list. The event document includes an owner ID, but no host email or contact list.
- Guest updates may change only validated RSVP fields, not ownership, planner identity, guest name, or private contacts.
- Firestore's client cache is in memory. Firebase Authentication manages its own sign-in persistence separately.
- The service worker caches only public icons and a generic offline page. It does not store host workspaces or RSVP responses for offline use.
- Firebase Hosting sends a `no-referrer` policy so private invitation URLs are not forwarded as referrers when navigating to external pages.
- Logs, emulator downloads/state, dependencies, `.env.local`, and built output are excluded from Git. `.firebaserc` and the public web configuration are intentionally included.
- User data is in Firebase. Source control is not a database backup; plan record export/backup separately if needed.

## Free-plan design and practical limits

The implementation is designed for Firebase Spark allowances using regular Hosting, Authentication, and Firestore. It does not require Cloud Functions, App Hosting, Cloud Storage, a paid WhatsApp integration, or automatic messaging services.

- Free usage is subject to Firebase's quotas and terms; this is not a promise of unlimited free hosting, database operations, or authentication emails. See [Firebase pricing](https://firebase.google.com/pricing) before scaling.
- Invitation images up to **1 MB** are resized/compressed in the browser to a smaller JPEG stored inside the event documents. Firestore image fields are excluded from indexes. Images that still exceed the supported size must be reduced further.
- Add up to **200 guest/family entries per batch**. This is a batch limit, not a claim about the maximum total number of guests.
- One RSVP supports **1–100 attending people**. Vegetarian meals must be between zero and the attending count; the rest are treated as non-vegetarian meals.
- Phone contact selection is browser-dependent; manual entry is always available. The app does not fetch WhatsApp profile photos; it displays initials.
- No delivery/read receipts or automatic WhatsApp reminders are implemented.
- No check-in, payment collection, seating chart, multi-organizer collaboration, or app-store distribution is included in this version.
- There is no self-service planner/guest deletion or account-deletion screen in the current UI.
- Changing an invitation updates its linked page. Previously sent WhatsApp messages do not automatically change; the host must communicate important changes manually.

## Repository structure

```text
Gather/
├── .github/workflows/
│   └── firebase-deploy.yml     # Checked deployment from main using short-lived Google auth
├── src/
│   ├── App.tsx                 # Planner, invitation, guest list and RSVP interface
│   ├── auth-screen.tsx         # Email signup/login/verification/reset screens
│   ├── firebase-config.json    # Public Firebase web app identifiers
│   ├── firebase.ts             # Auth/Firestore initialization and emulator wiring
│   ├── data.ts                 # Firestore operations, live subscriptions, image processing
│   ├── install-app.tsx         # Installation prompt and platform instructions
│   ├── main.tsx                # React entry point
│   └── styles.css              # Responsive styling
├── public/
│   ├── icons/                 # App and home-screen icons
│   ├── manifest.webmanifest   # PWA metadata
│   ├── sw.js                  # Public-only offline cache
│   └── offline.html           # Offline fallback page
├── tests/rules.test.mjs       # Firestore security and validation tests
├── scripts/check-config.mjs  # Production project/configuration guard
├── docs/images/              # README screenshots
├── firestore.rules          # Database authorization and validation
├── firestore.indexes.json   # Index configuration and image exclusions
├── firebase.json            # Hosting, headers and local emulator settings
├── .firebaserc              # Default Firebase project
├── .env.example             # Optional local configuration template
├── package.json             # Scripts and dependency declarations
├── package-lock.json        # Reproducible dependency versions
├── SETUP.md                 # Deployment walkthrough
└── README.md
```

## Troubleshooting

| Problem | What to check |
| --- | --- |
| Signup reports configuration/provider errors | Enable Email/Password for the correct Firebase project and confirm the Web app config |
| Host remains on verification screen | Open the verification email, then return and choose **I've verified my email**; use resend if necessary |
| “Missing or insufficient permissions” | Confirm email verification, the `(default)` database, and deployment of the included Firestore rules |
| CLI cannot access the project | Run `npx firebase login --reauth` with an account that has permission for `golangi` |
| Build reports mismatched projects | Align the config/environment overrides, `.firebaserc`, and deployment script |
| Local origin rejected by Auth | Authorize that development domain intentionally, or use emulators |
| Private link not found | Check the complete URL and Hosting origin; old-host links are not automatically migrated |
| Installation prompt unavailable | Follow the platform-specific home-screen instructions in a supported browser |
| Image rejected | Select a smaller image; the original upload limit is 1 MB and the compressed document must fit Firestore |

## Previous prototype and data migration

The earlier OpenAI Sites prototype used platform-managed sign-in and Cloudflare D1. This repository is the independent Firebase version. Existing accounts, planners, and invitation links from the earlier host do not automatically transfer to Firebase. Any required historical data migration should be explicit, and old links continue pointing at their original host.

## Project ownership and licensing

The Firebase project and GitHub repository are controlled by their respective account owners. Firebase service data is separate from this source repository.

No license has been selected for this repository yet. Do not assume permission to redistribute the source beyond the owner's authorization. Third-party dependencies retain their own licenses.
