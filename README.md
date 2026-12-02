# FitTrack — Gym Management PWA

**Version 0.1.0 | development MVP | Windows setup and deployment guide**

FitTrack is a mobile-first React application backed by Firebase Authentication and Firestore. It has a real server API (not browser-local mock data). It is designed for one gym, LKR and Asia/Colombo. Source is supplied for evaluation; it is not yet a production-certified release.

## 1. Choose a deployment approach

| Approach | Backend | Billing | Intended use |
| --- | --- | --- | --- |
| Local emulators | Local Node API + Firebase emulators | No cloud account or payment required | First-time development and testing |
| Vercel Hobby | Vercel Node API + Firebase Spark Auth and Firestore | Free within plan quotas | Personal, non-commercial demo only |
| GitHub Pages | Static frontend + deployed Vercel or Firebase API | Pages can be free for a public repo; backend plan separate | Personal demo only; never publish private data |
| Firebase Hosting + Functions | Firebase HTTPS and scheduled Functions + Firestore | Blaze billing account required | Actual gym, subject to charges and production validation |

Vercel Hobby is restricted to personal non-commercial use. GitHub Pages is not for commercial SaaS or online businesses. Do not run the live paying-member business on either free demo hosting plan. GitHub Free **private repositories** are suitable for storing source, not necessarily hosting Pages for free. Firebase Spark includes limited Firestore and Auth usage, but Cloud Functions deployment requires Blaze. Resend needs a verified sender domain for general recipient delivery; buying a domain can cost money. Free services have quotas and can stop serving requests when exhausted. There is no guaranteed zero-cost production deployment of the specified Firebase Functions architecture.

References: https://vercel.com/docs/plans/hobby ; https://vercel.com/docs/cron-jobs/usage-and-pricing ; https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits ; https://firebase.google.com/docs/projects/billing/firebase-pricing-plans ; https://firebase.google.com/docs/functions/faq-and-troubleshooting ; https://resend.com/docs/dashboard/domains/introduction

## 2. Check dependencies FIRST (Windows PowerShell)

Open Windows PowerShell or VS Code Terminal. Run each command individually:

```powershell
node --version
npm.cmd --version
git --version
code --version
java -version
firebase.cmd --version
winget --version
```

Required: Node.js 22 (22.12 or newer in the 22.x line), npm (bundled with Node), and Git for uploading code. VS Code is recommended. Java 21 and Firebase CLI are necessary for the local emulator route; Java is not needed when working exclusively with cloud Firebase. A missing command means the corresponding program is not installed or not on PATH. `firebase` is optional until emulator or rule deployment setup. No Flutter, Android Studio, Android SDK, Dart, Python or native mobile compiler is needed.

Install only missing software. If `winget` works:

```powershell
winget install --exact --id OpenJS.NodeJS.22
winget install --exact --id Git.Git
winget install --exact --id Microsoft.VisualStudioCode
winget install --exact --id EclipseAdoptium.Temurin.21.JDK
```

Alternatively use the official installers at https://nodejs.org/en/download , https://git-scm.com/download/win , https://code.visualstudio.com/Download and https://adoptium.net/ . Select Node 22 and Java 21. Use the default PATH installation options. Fully close and reopen VS Code/PowerShell after installing. Then repeat the checks.

Install Firebase CLI if missing:

```powershell
npm.cmd install -g firebase-tools
firebase.cmd --version
```

The `.cmd` suffix avoids the common PowerShell error that `.ps1` scripts are disabled. Do not disable machine-wide execution policy just to use npm. If an installed command is not recognized, run `where.exe node`, `where.exe npm`, `where.exe git`, `where.exe java`, or `where.exe firebase` and check PATH. An alternative to global Firebase CLI is `npx.cmd firebase-tools --version`.

## 3. Extract and install the project

Extract `FitTrack_Source.zip` into a folder, for example `C:\Projects`. Open the extracted `FitTrack` directory in VS Code (the one containing `package.json`). In the terminal:

```powershell
cd C:\Projects\FitTrack
Get-ChildItem
npm.cmd install
npm.cmd test
npm.cmd run build
```

`npm install` generates `package-lock.json` and downloads project packages. Commit the lockfile after installation. Do not use `npm audit fix --force` automatically; review any alerts. The ZIP intentionally excludes dependencies and credentials. A successful build creates `dist`. If the build fails, resolve its error before deployment; this supplied package could not be built in its generation environment due to blocked npm access.

## 4. Run locally with no cloud account (recommended first)

Create `.env.local` in the project root with exactly this content:

```dotenv
VITE_USE_EMULATORS=true
VITE_FIREBASE_API_KEY=demo-key
VITE_FIREBASE_AUTH_DOMAIN=demo-fittrack.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=demo-fittrack
VITE_FIREBASE_APP_ID=demo-app
VITE_API_URL=/api/gym
FIREBASE_PROJECT_ID=demo-fittrack
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
```

Do not use a real Firebase project ID or service-account key in emulator mode. The server deliberately refuses mixed emulator settings.

In VS Code open three terminals with the `+` button, each at the same project root. Keep them running:

**Terminal 1 — database/auth emulators:**
```powershell
npm.cmd run emulators
```
First launch downloads the emulator binaries. Wait for Firebase to say the emulators are ready. UI: http://127.0.0.1:4000. Auth: 9099. Firestore: 8080. This uses demo-fittrack without a Firebase login.

**Terminal 2 — server:**
```powershell
npm.cmd run dev:api
```
Expected: API listening on `127.0.0.1:8787`.

**Terminal 3 — React application:**
```powershell
npm.cmd run dev
```
Open http://localhost:5173 in Chrome. (Use the actual URL printed; keep port 5173 if using the default CORS settings.) The Vite proxy forwards `/api/gym` to the local API. To stop a process use Ctrl+C in its terminal.

### Create the first administrator

Open a fourth terminal, then run:

```powershell
npm.cmd run provision -- admin@example.test
```

This provisions the user and admin role with a random non-disclosed initial password. On the login page click **Forgot password**, enter `admin@example.test`, then open the reset link printed in the Auth emulator terminal/UI (emulator does not send real email). Choose a password, sign in, request a verification link, open it from the emulator output, and click **I have verified my email**. The Firebase-hosted/default reset and verification action handles the link; the app itself does not implement a custom reset form.

Alternatively, for development-only sample data, use a **fresh** emulator database and run:

```powershell
npm.cmd run seed
```

The seed creates 10 monthly and 5 daily fictitious members, sample attendance and one payment. It prints a randomly generated admin and member login/password for that emulator session. Never run seed in a real Firebase project. The seed does not send email or create delivery logs. Emulator data is normally temporary unless exported/imported explicitly. To persist local data after Ctrl+C, use `firebase.cmd emulators:start --only auth,firestore --project demo-fittrack --import=./emulator-data --export-on-exit=./emulator-data` after creating/exporting the initial folder; add it to gitignore (already excluded). Do not commit emulator exports.

## 5. Walk through the MVP

1. Sign in as admin. Open Members > Add member. Choose a daily member and fee, e.g. LKR 500. Choose a second monthly member and fee, e.g. LKR 5,000.
2. Members set their password using Forgot password and verify their email. Use separate browser profiles or an incognito window to maintain both admin and member sessions.
3. Admin: Attendance > Display QR. A signed-in member scans it under Scan. QR codes are generated by the backend, hashed at rest and expire in 60 seconds by default. A duplicate same-day scan must not create another record or daily charge. A manual token input exists for testing (the QR still requires a valid token). To test with a single computer, use two browser windows and a physical phone camera against the deployed HTTPS version, or create manual attendance as admin.
4. For a daily member, the recorded attendance creates a pending obligation for that date. Attendance does not mark it paid. In Payments select the obligation; record a full or partial payment and check the balance. Reverse a payment with a reason rather than deleting it.
5. Monthly obligations are generated through a forward horizon on snapshot requests and on weekly billing/report jobs; a 31st anchor is retained through shorter months. Existing obligation amounts are retained after a fee edit.
6. Reports shows next-week obligations, overdue balances, attendance and payment collections; CSV downloads are included. Use Gym settings to change the gym name, contact, fees, QR expiry and overdue policy.
7. Use a member login to confirm the user cannot open admin routes or view other members' records. All API access is separately enforced by the server.

### Mobile and PWA testing

In desktop Chrome press F12 then Ctrl+Shift+M to toggle device mode. Test widths 320, 390, 768 and desktop. For a production-mode PWA preview, keep the API running and execute `npm.cmd run build` and `npm.cmd run preview` (Vite proxy is inherited in preview; if the API is inaccessible, use port 5173 for dev or add preview origin in ALLOWED_ORIGINS and set VITE_API_URL to the local API URL before rebuilding). PWA service worker is generated during build, not enabled in Vite dev mode. Physical camera scanning requires HTTPS or localhost. An ordinary LAN HTTP address is not a secure context; test deployed HTTPS on the phone. Chrome Android: menu > Install app/Add to Home screen. iPhone: Safari > Share > Add to Home Screen. The app includes an installation help/prompt button and update prompt. Only static shell assets are cached; private API responses are not cached by the service worker. Operations require an online backend.

## 6. Create a real Firebase Spark project (for personal demo hosting)

1. Visit https://console.firebase.google.com/ and create a separate project (e.g. `fittrack-demo` with your actual unique ID). You can leave Google Analytics off. Select Spark; do not upgrade for the Vercel demo.
2. Build > Authentication > Get started > Sign-in method > Email/Password > Enable. Do not enable anonymous authentication. Email/password signup is available at the provider level, but users without a server-provisioned role cannot access this app. This can still consume Auth quota; review before production.
3. Build > Firestore Database > Create database > Standard edition / Native mode > Production mode. Choose a region near users if available; location cannot simply be changed afterward. Deploy the included deny-all rules (the Admin SDK alone accesses Firestore).
4. Project settings > General > Your apps > Web (`</>`) > Register app. Copy `apiKey`, `authDomain`, `projectId`, `appId` from the displayed configuration. These are public client settings, not Admin credentials.
5. Authentication > Settings > Authorized domains: add `localhost` for local development if required, and later the deployed Vercel domain and any GitHub Pages hostname. Do not add the scheme or path.
6. Project settings > Service accounts > Generate new private key. Store the downloaded JSON **outside the project and outside Git**, e.g. `C:\secure\fittrack-service-account.json`. Treat as a password. Use a dedicated service account with narrowly scoped permissions for a hardened production deployment. The generated Admin key is powerful; rotate/revoke it if leaked.

Deploy database rules/index config using Firebase CLI:

```powershell
firebase.cmd login
firebase.cmd projects:list
firebase.cmd deploy --only firestore:rules,firestore:indexes --project YOUR_ACTUAL_PROJECT_ID
```

This does not deploy Functions or enable billing. The rules deny direct client reads/writes, so this is suitable for this app's server-only data architecture. There are no composite indexes needed for the current equality-only queries; single-field indexes are automatic. Do not deploy these rules over an unrelated existing database.

Replace `.env.local` (do not append to the emulator file) with the following, substituting real Firebase web config:

```dotenv
VITE_USE_EMULATORS=false
VITE_FIREBASE_API_KEY=YOUR_WEB_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT_ID.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_APP_ID=YOUR_WEB_APP_ID
VITE_API_URL=/api/gym
FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
GOOGLE_APPLICATION_CREDENTIALS=C:/secure/fittrack-service-account.json
```

Stop old emulator and API/frontend processes, then start `npm.cmd run dev:api` and `npm.cmd run dev` again. Provision the real administrator after confirming you are using the intended project:

```powershell
npm.cmd run provision -- you@example.com
```

Use your actual email and the same reset/verification workflow as before. This time Firebase sends real verification/reset emails. If the email is not delivered, check spam and the Firebase Authentication settings. Do not create demonstration records in a live gym's real database.

## 7. Push source to GitHub Free (private repository recommended)

Create a personal GitHub account, then New repository > name `fittrack` > Private > create empty repository (no initial README). Keep private for Vercel. In VS Code:

```powershell
git init
git add .
git status --short
git diff --cached --name-only
```

Review that `.env.local`, any service-account JSON and emulator exports are NOT listed. If secrets are staged, remove them from the index and rotate any already pushed secret. Do not continue until the staged file list is safe. If Git asks for identity:

```powershell
git config --global user.name "Your Name"
git config --global user.email "YOUR_GITHUB_EMAIL"
git commit -m "Initial FitTrack MVP"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/fittrack.git
git push -u origin main
```

Use GitHub's browser authentication/Git Credential Manager when prompted. If `origin` already exists, run `git remote -v` before changing anything. GitHub is only your repository until you set up hosting.

## 8. Deploy to Vercel Hobby (personal non-commercial demo only)

1. Visit https://vercel.com/ and sign in with GitHub. Choose Hobby for a personal demo. Add New > Project > import your **personal-account** `fittrack` repo.
2. Framework preset: Vite. Root directory: project root. Build command: `npm run build`. Output directory: `dist`. Node version: 22.x. `vercel.json` includes the serverless API and weekly Cron job configuration.
3. Add these environment variables in Project Settings > Environment Variables for **Production** (avoid exposing production credentials to Preview branches). Use the actual values, without `YOUR_` placeholders:

| Variable | Value / purpose |
| --- | --- |
| VITE_USE_EMULATORS | false |
| VITE_FIREBASE_API_KEY | Firebase Web apiKey |
| VITE_FIREBASE_AUTH_DOMAIN | Firebase Web authDomain |
| VITE_FIREBASE_PROJECT_ID | Firebase project ID |
| VITE_FIREBASE_APP_ID | Firebase Web appId |
| VITE_API_URL | /api/gym |
| FIREBASE_PROJECT_ID | Same project ID (server only) |
| FIREBASE_SERVICE_ACCOUNT | Entire service-account JSON (server only, sensitive) |
| ALLOWED_ORIGINS | Your assigned https://...vercel.app origin, if needed; comma-separated additional origins |
| CRON_SECRET | Random secret, at least 32 characters (server only) |
| RESEND_API_KEY | Optional until email sending is configured (server only) |
| EMAIL_FROM | Optional verified sender, e.g. FitTrack <notifications@yourdomain.com> |

For the service-account JSON, copy the **whole JSON** as a single value, including private key escapes. From a secure local PowerShell terminal, you can copy without printing the key:

```powershell
Get-Content 'C:\secure\fittrack-service-account.json' -Raw | Set-Clipboard
```

Paste only into Vercel's `FIREBASE_SERVICE_ACCOUNT` secret field, then clear your clipboard (`Set-Clipboard -Value ''`). Do not paste it into chat, GitHub, a VITE_ variable or frontend code. Generate a cron secret with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

4. Deploy. After the build succeeds, Vercel assigns an HTTPS URL. Add that hostname to Firebase Auth Authorized domains. If needed update ALLOWED_ORIGINS and redeploy. Sign in using the real provisioned admin. The deployment does not automatically seed or create accounts.
5. Verify **Schedules / Cron Jobs**. The provided weekly expression `30 12 * * 0` targets Sunday 12:30 UTC (18:00 Colombo). Hobby permits infrequent cron jobs but does not guarantee the minute; execution is approximate. Set CRON_SECRET before using cron. Cron only runs on the production deployment, not every preview. To prevent scheduling while testing, disable the job in Vercel or remove the crons entry before deployment.
6. To update: edit files locally, run `npm.cmd test` and `npm.cmd run build`, commit and push. Vercel will rebuild on pushes if connected.

Do not deploy an emulator configuration or add a real Admin key to an untrusted repository/deployment. If the app is for commercial operations, choose a permitted plan instead.

## 9. Alternative: GitHub Pages free static frontend (personal demo only)

GitHub Pages cannot run a Node backend, Firebase Admin SDK, or scheduled emails. You must **first** deploy the Vercel demo API (section 8) or Firebase backend (section 11). You can still use the Vercel frontend directly; there is no benefit to Pages unless you specifically need it.

For a personal demo, use a separate public GitHub repo containing only source and no secrets (free GitHub Pages usually requires a public repo). Confirm no private gym data or key was ever committed. In the repository:

1. Settings > Pages > Build and deployment > Source: GitHub Actions.
2. Settings > Secrets and variables > Actions > Variables: create `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` with public Firebase configuration. Set `VITE_API_URL` to your full HTTPS server URL, e.g. `https://YOUR_PROJECT.vercel.app/api/gym`.
3. In Vercel, add `https://YOUR_USERNAME.github.io` to ALLOWED_ORIGINS (no repository path) and redeploy the backend. Add `YOUR_USERNAME.github.io` to Firebase Auth Authorized domains. If using Firebase Functions direct API, set ALLOWED_ORIGINS for that function and use its deployed HTTPS URL.
4. Actions > Publish personal demo to GitHub Pages > Run workflow. `.github/workflows/pages.yml` builds and publishes `dist` only. Once complete, Settings > Pages displays the live URL. The frontend uses hash routes and relative asset paths for repository Pages URLs.

Never store `FIREBASE_SERVICE_ACCOUNT`, `RESEND_API_KEY`, or `CRON_SECRET` as Pages build variables. The browser does not need them. The workflow is manually triggered to avoid publishing by accident. GitHub Pages cannot supply the same custom security headers as the Vercel/Firebase hosting configs, another reason to restrict it to demonstration use.

## 10. Configure automated email (optional until core workflows work)

1. Create a Resend account at https://resend.com/ . Add a sender domain you own and configure the DNS records shown in Resend. Verify the domain. Before verification, Resend's test sender is normally restricted to your account address.
2. Generate an API key with sending access. Put it in server-only `RESEND_API_KEY` and set `EMAIL_FROM` to a verified sender. In Vercel update Production environment variables and redeploy; locally add these values to `.env.local` only if you deliberately want to send real emails.
3. In FitTrack Gym settings set the administrator report email and contact details. Create fictitious or authorized test members. Ensure their monthly due dates fall in next week's Monday–Sunday window. Use the manual reminder on a member detail page first; review Notifications and the Resend dashboard.
4. The weekly job first generates monthly bills, identifies next-week unpaid monthly items, sends each active member only their own table, then sends a consolidated administrator report with overdue items in a separate table. It runs without a browser. Logs record `submitted`, `failed`, or `sending`; `submitted` means Resend accepted the request, not confirmed delivery.
5. To explicitly trigger a scheduled report for testing, use a disposable project with only authorized test recipients. In PowerShell, with the cron secret held in the current session environment variable, run:

```powershell
Invoke-RestMethod -Uri 'https://YOUR_PROJECT.vercel.app/api/gym' -Headers @{Authorization="Bearer $env:CRON_SECRET"} -Method Get
```

This actually sends emails if configured. Never run against a real member dataset just to test. Set the variable securely without committing it. The job reports next Monday–Sunday based on the invocation date. Retry failed submissions on the same Sunday/within the idempotency window; after the window or on another day, review logs and use controlled manual reminders rather than blindly resending. Failed jobs are not automatically retried in this MVP. The scheduler and Resend both have limits; weekly batches can time out on large membership lists. Free email quotas and domain requirements must be checked against current provider pricing.

## 11. Firebase Functions + Hosting (billing-enabled option, not strictly free)

Only after approving billing, a separate Firebase project, and live-send behavior:

```powershell
npm.cmd install
npm.cmd --prefix functions install
npm.cmd run test
npm.cmd run build
firebase.cmd functions:secrets:set RESEND_API_KEY --project YOUR_ACTUAL_PROJECT_ID
```

Use a production `.env.local` for the frontend config with VITE_API_URL=/api/gym and VITE_USE_EMULATORS=false. Create `functions/.env` with `EMAIL_FROM=FitTrack <notifications@yourdomain.com>` (and `ALLOWED_ORIGINS` if a separate frontend is used). The Firebase secret is server-bound; do not include its value in `.env` or source. Use the Firebase default server credentials on deployed Functions, not a private service-account JSON. The service account must have Auth and Firestore permissions and secret access; configure IAM as needed. Enable Blaze deliberately, create budget alerts and understand they are not hard spending caps. Then:

```powershell
firebase.cmd deploy --only firestore:rules,firestore:indexes,functions,hosting --project YOUR_ACTUAL_PROJECT_ID
```

The `gym` HTTPS function and `weeklyPayments` scheduled function deploy to `asia-south1`; the latter schedules Sunday 18:00 Asia/Colombo. Hosting rewrites `/api/gym` to `gym`, serves the static build and HTTPS. Use the actual URL shown by the Firebase CLI. Verify authorization domain and function logs. Firebase Scheduler starts running after deploy; do not deploy its email function until real sending is authorized. Use either Vercel Cron or Firebase Scheduler per database, not both. For Firebase frontend on a different host, use the function's exact deployed URL and allow that origin. Cloud Functions run on Blaze with possible costs for runtime, scheduler, storage and network usage.

## 12. Source layout

```text
FitTrack/
  src/                     React + TypeScript UI
    main.tsx                Login state, role routes, shell, install/update controls
    firebase.ts             Firebase Auth and authenticated API client
    auth-page.tsx           Login, reset request, verification
    admin.tsx               Dashboard, members, attendance, payments, reports, settings
    member.tsx              Member dashboard/history/profile
    qr.tsx                  Dynamic QR display, camera scanner
    ui.tsx / types.ts       UI components, CSV, money/date helpers and contracts
    style.css               Tailwind and responsive visual system
  functions/
    index.js                Firebase Functions adapter and schedule
    lib/domain.js           Dates, validation, balance and eligibility functions
    lib/db.js               Firebase Admin initialization
    lib/core.js             Authorization, transactions, billing, reports, email
    lib/http.js             HTTP transport, origin checks, protected cron
  api/gym.js                Vercel serverless adapter to same backend
  scripts/                  Local API, admin provisioning, development-only seed
  tests/                    Unit tests and opt-in emulator integration test
  public/icons/             PWA icons (192/512/maskable/Apple)
  .github/workflows/        Optional GitHub Pages build/deploy workflow
  vite.config.ts            Vite PWA manifest and Workbox service worker generation
  firestore.rules          Deny all browser-direct Firestore access
  firestore.indexes.json   No composite indexes needed for current queries
  firebase.json            Firebase deployment and emulator configuration
  vercel.json              Vercel build, functions, cron and security headers
  .env.example             Environment variable reference
```

## 13. Data design and access model

| Collection | Identity / relationship | Access |
| --- | --- | --- |
| users | Firebase Auth UID, role and account status | Server; role assignment only by provisioning/admin operations |
| gyms | `main`, single gym configuration | Server; admin edits |
| members | Firebase Auth UID; reference via atomic counter; billing cursor | Admin writes; member can edit own phone only |
| counters | `main`, reference sequence | Server transaction |
| attendance | `${uid}_${YYYY-MM-DD}`; deterministic unique day | Server transaction; own or admin reads |
| paymentObligations | `${uid}_${daily/monthly}_${date}` | Server transaction, balances in integer minor units |
| payments | Client-generated UUID idempotency key; obligation/member links | Admin record/reverse only |
| qrSessions | SHA-256 hash of opaque token; expiration timestamp | Server only |
| notificationLogs | SHA-256 hash of notification idempotency key | Server / admin view |
| auditLogs | Generated IDs; actor, action, target, reason, timestamp | Server writes; no viewer in this release |
| rateLimits | Per-user/action minute bucket | Server only |

Authorization: the API checks Firebase ID token (including revocation), email verification, server-side role, gym and active state. Members' snapshots query only their own records. All direct client Firestore operations are denied. Sensitive writes are performed by the Admin SDK; transaction-based attendance/obligation creation and payment recording/reversal protect against concurrent duplicates. Private records are not persisted by the service worker. QR screenshots may still be shared before expiry; rotating QR is not a physical presence proof. Rate limits are basic authenticated per-action limits and do not replace production abuse protection. Service-account access bypasses Firestore rules by design.

## 14. Testing and release status

Run unit checks with `npm.cmd test`. Run opt-in integration tests with a fresh local emulator and API running (`npm.cmd run test:integration`). The integration test uses randomized emulator-only identities and attempts real operations; it refuses to run when the demo emulator environment is absent. It covers token/role authorization, duplicate check-ins, partial payment, payment idempotency, overpayment rejection, reversal, QR expiry, own-member isolation and account deactivation. It has not been executed against running emulators in the generation environment.

Actual results in source-generation environment: Node 22.16.0 and npm 10.9.2; 10/10 domain unit tests passed, all Node JS/MJS syntax checks passed; 9 TS/TSX files syntax-transpiled without errors (not a semantic typecheck); emulator integration skipped (emulators not configured); package installation and frontend typechecking/build blocked by npm DNS/network error `EAI_AGAIN`; no live deployment, email delivery, physical camera, Playwright, Lighthouse, responsive device or security penetration testing was performed. These are release blockers, not successful results. Run build, integration tests and a complete device/security review before putting real members or finances into this system.

### Known implementation decisions and limitations

- This is a substantial development MVP, not all 34 sections of the supplied requirements completed. React/TypeScript/Vite/Tailwind/Lucide/Recharts/Router/ZXing are included. Backend uses modular JavaScript ESM rather than TypeScript. Reusable native UI components/forms replace shadcn/ui, TanStack Query, React Hook Form and Zod. Node test runner replaces Vitest. React Testing Library and Playwright suites are not included. No lockfile could be produced without registry access.
- Firebase Auth + Firestore remain the datastore and identity system. Vercel is an alternate API adapter and scheduler so personal demos can avoid Blaze. All browser database access is denied; server-only API is an intentional design change. Hash routes replace path routes for Pages compatibility.
- Single gym, fixed LKR/Asia-Colombo; defaults and member fees editable. No separate membership-plan collection/UI, effective-date pricing, membership-type switching, profile image upload, detailed suspension/reactivation billing policy or automatic fee changes to already generated periods. Reactivation can backfill elapsed periods; review manually before production. Monthly generation horizon is 14 days on snapshot and next-week end on scheduled job. Snapshot can read all gym records; no scalable pagination or precomputed dashboard aggregation. Firestore quota and latency must be monitored.
- Attendance correction currently voids an entry with a reason, not arbitrary editing or re-check-in after void. Daily advance payment is supported; completely unpaid unused advances are cancelled when processed, partially paid unused advances need manual review/reversal. No refunds or online payments. Financial reversals retain original rows. No date-specific receipt PDFs.
- Reports include core tables, CSV, attendance/collection charts and quick actions, but not all specified chart variants, calendar view, detailed activity timeline, or dedicated access-denied/not-found/reset screens. Some forms use browser confirmation/prompt dialogs. No polling of live data; use refresh or after successful operations.
- Email submission logs, bounded retry claims and provider idempotency are implemented. No delivery webhook, automatic retry queue or batch worker. No guarantee of exactly-once external email under all network failures; provider keys have a retention window. Cron timing on Hobby is approximate. Email service must be configured and validated. No scheduled run log collection. Sending to real recipients and live deployment were not authorized or performed.
- No Firebase App Check, independent security audit, exhaustive CSP/browser compatibility test, load test, backup/restore UI, or production data retention/cleanup policy yet. QR tokens and audit logs grow; configure secure retention, backups and monitoring before real use. Recheck email status, billing rules and concurrency under emulator tests before using payment data. Build and dependency security audit remain pending.

## 15. Troubleshooting

| Symptom | Action |
| --- | --- |
| `node` / `npm` not recognized | Install Node 22 and reopen terminal; `where.exe node` |
| `npm.ps1 cannot be loaded` | Use `npm.cmd` and `npx.cmd` |
| Java missing or too old | Install Java 21; reopen terminal and check `java -version` |
| `firebase` not recognized | Install Firebase CLI, reopen terminal; use `firebase.cmd` |
| `EAI_AGAIN` or registry fetch failure | Check internet/DNS/proxy; rerun npm install after restoring access |
| Workspace cannot open / API unreachable | Run local API + emulators, check `.env.local`, verify port and origin |
| Firebase auth invalid API key | Copy actual web config; confirm emulator flag matches intended environment |
| Account not provisioned | Run provisioning for admin or create member from admin; confirm project |
| Email not verified | Send verification link, open it, then press verified button |
| Origin not allowed | Add exact frontend origin to ALLOWED_ORIGINS and restart/redeploy |
| Camera not available | Use HTTPS/localhost, allow camera permissions, close other camera apps |
| Install prompt missing | Run production build or deployed HTTPS; use browser menu instructions |
| Email provider fails | Check verified sender domain/API key, provider quota and notification logs |
| Vercel cron unauthorized | Set CRON_SECRET in Production environment and redeploy |

For a first-time setup, complete sections 2–5 before creating any cloud project. This separates dependency and application issues from deployment configuration issues.
