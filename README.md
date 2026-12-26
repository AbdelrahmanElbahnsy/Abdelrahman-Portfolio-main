<div align="center">

# Abdelrahman El-bahnsy
### Cloud & DevOps Engineer

> A serverless portfolio platform featuring a custom Firestore-backed CMS (AdminOS), strict role-aware authorization, centralized media management, and a responsive bilingual (EN/AR) public experience.

[🌐 Live Portfolio](https://abdelrahman-el-bahnsy.vercel.app/) &nbsp;&middot;&nbsp; [⚙️ AdminOS](https://abdelrahman-el-bahnsy.vercel.app/admin/overview) &nbsp;&middot;&nbsp; [📦 Repository](https://github.com/AbdelrahmanElbahnsy/Abdelrahman-Portfolio-main)

<br />

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

</div>

<br />

## 👁️ Visual Showcase

### The Public Experience
A responsive interface serving dynamic content directly from Cloud Firestore, with static fallback content (`src/data/portfolioData.js`) when Firestore is empty or unreachable.

<div align="center">
  <img src="./docs/assets/media_1789315076403.png" alt="Public Portfolio View" width="100%" style="border-radius: 12px; border: 1px solid #333; box-shadow: 0 4px 20px rgba(0,0,0,0.5);">
</div>

### AdminOS (Content Management System)
A role-protected dashboard where authorized administrators and editors manage every section of the portfolio without code deployments. AdminOS is lazy-loaded, so admin code is not part of the visitor bundle.

<div align="center">
  <img src="./docs/assets/media_1789315102932.png" alt="AdminOS Dashboard View" width="100%" style="border-radius: 12px; border: 1px solid #333; box-shadow: 0 4px 20px rgba(0,0,0,0.5);">
</div>

---

## 🏗️ Architecture & Data Flow

AdminOS is the authorized writer; the public portfolio is the consumer. Both read/write through one shared data layer (`src/cms/`), so ordering, caching, and timestamp behavior stay consistent everywhere.

```mermaid
flowchart TD
    Visitor([Public Visitor]) --> Portfolio[Public Portfolio UI]
    Admin([Administrator]) --> AdminOS[AdminOS Dashboard]

    AdminOS -->|Content CRUD via cms hooks| Firestore[(Cloud Firestore)]
    AdminOS -->|Asset uploads| Cloudinary[Cloudinary CDN]
    AdminOS -->|Media metadata| Firestore
    Firestore -->|Live listeners, shared cache| Portfolio

    Portfolio -->|Contact form| EmailJS[EmailJS Service]

    AdminOS -->|User management| VercelAPI[Vercel Serverless API]
    VercelAPI -.->|Token + role verification| FirebaseAuth[Firebase Authentication]
    VercelAPI -.->|Admin SDK| Firestore
```

Key design points:

- **Shared Firestore layer** — `src/cms/services/crudService.js` owns all reads/writes: one refcounted listener per collection/document (no duplicate subscriptions), `createdAt`/`updatedAt` stamping, activity logging, and client-side sorting for `order` fields (Firestore `orderBy('order')` would silently hide documents missing the field).
- **Schemas mirror security rules** — `src/cms/schemas/index.js` documents every collection's fields; `firestore.rules` validates exactly those fields (plus legacy ones) with `hasOnly` shape checks.
- **Server-side user management** — creating users and changing roles goes through `api/admin/users.js` (Firebase Admin SDK), never directly from the client. The `admins` collection is client-write-denied in the rules.
- **Media** — uploads go to Cloudinary; only metadata/URLs are stored in Firestore's `media` collection. Firebase Storage is not used.

See [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) for the layer-by-layer map and known remaining duplication.

---

## 🛡️ Security Model

### Role-Based Access Control (RBAC)
Firebase Authentication handles identity; the Firestore `admins/{uid}` document carries the role.

| Role | Access |
|---|---|
| **Owner** | Full access, including user administration. Granted only via the `OWNER_EMAILS` server env allowlist — never assignable through the UI/API. |
| **Admin** | Content editing + user management (cannot create/grant Admin, cannot modify the Owner). |
| **Editor** | Content and media management. No user management. |
| **Viewer** | Read-only AdminOS access. |

### Firestore rules
`firestore.rules`: public read for portfolio content, editor-or-above writes, per-collection `hasOnly` field allowlists with type validation, shape-checked anonymous `visits` creates, and a default-deny catch-all.

> ⚠️ **Rules in this repo are not live until deployed.** Deploying needs Firebase Console access — exact steps, verification checklist, and pending data cleanup are in [`docs/FIRESTORE-DEPLOY.md`](./docs/FIRESTORE-DEPLOY.md).

### Serverless API
`api/admin/users.js` verifies the caller's Firebase ID token and Firestore role on every request, validates input (role allowlist, email/password/display-name constraints), blocks privilege escalation (admins granting Admin, self-disable/self-delete, Owner demotion/deletion), and returns `Cache-Control: no-store` with a strict CORS allowlist. Security headers (HSTS, `X-Frame-Options: DENY`, `nosniff`, Referrer/Permissions Policy) are set in `vercel.json`. CMS-provided links are sanitized with `src/utils/safeUrl.js` before rendering.

---

## 💻 Technology Stack

| Category | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, React Router 7 |
| **Styling** | Tailwind CSS 3, Lucide React, React Icons |
| **Animation** | GSAP (+ ScrollTrigger), Framer Motion, tsparticles, Lenis, Swiper |
| **Data & Auth** | Firebase Auth, Cloud Firestore |
| **Serverless backend** | Vercel Functions (`api/`), Firebase Admin SDK |
| **Integrations** | Cloudinary (media), EmailJS (contact form), Recharts (admin analytics) |
| **Tooling** | ESLint 9 (react-hooks + react-refresh), PostCSS, Playwright (audit scripts) |

---

## 📁 Repository Structure

```text
.
├── api/
│   └── admin/users.js        # Serverless user management (Admin SDK, RBAC)
├── docs/
│   ├── ARCHITECTURE.md       # Layer map + known duplication
│   ├── FIRESTORE-DEPLOY.md   # Rules deploy steps + pending data cleanup
│   ├── CLEANUP-STATUS.md     # Cleanup progress, lint remainder, docs bulk
│   └── assets/               # README showcase images
├── public/                   # Static assets served as-is (images, favicon)
├── scripts/                  # Manual audit / maintenance / verification scripts
├── src/
│   ├── main.jsx, App.jsx     # Entry, providers, routing
│   ├── pages/                # Home (public), Login, ForgotPassword, Admin shell
│   ├── routes/               # ProtectedRoute (role gate)
│   ├── components/
│   │   ├── sections/         # Public page sections (Hero, About, Projects, …)
│   │   ├── layout/           # Public Navbar / Footer
│   │   ├── ui/               # Public shared widgets
│   │   └── dashboard/        # AdminOS managers (+ feature subfolders)
│   ├── cms/                  # CMS engine: hooks, crudService, schemas, validators
│   ├── context/              # Appearance, visitor preferences, dashboard state
│   ├── i18n/                 # EN/AR language context
│   ├── hooks/, utils/        # Shared hooks and utilities
│   ├── services/             # firebase.js init, analytics (visits)
│   └── data/portfolioData.js # Static fallback content
├── firestore.rules           # Firestore security rules (deploy manually — see docs)
├── firebase.json             # Firebase CLI config (rules path)
├── vercel.json               # Rewrites + security headers
├── eslint.config.js          # Lint config (see docs/CLEANUP-STATUS.md for policy)
└── .env.example              # Required environment variable NAMES (no values)
```

---

## 🛠️ Local Development

### Requirements
- Node.js 20+ (CI workflow uses Node 22)
- A Firebase project (Auth + Firestore) for live data — the app builds and renders fallback content without one
- Cloudinary + EmailJS accounts for media uploads / contact form (optional for UI work)

### Install & run
```bash
git clone https://github.com/AbdelrahmanElbahnsy/Abdelrahman-Portfolio-main.git
cd Abdelrahman-Portfolio-main
npm ci
cp .env.example .env.local   # fill in your own values
npm run dev                  # http://localhost:5173
```

### Environment variables
Names only — see [`.env.example`](./.env.example) for the annotated list. Never commit real values.

| Variable | Where | Purpose |
|---|---|---|
| `VITE_FIREBASE_API_KEY` | client | Firebase web config |
| `VITE_FIREBASE_AUTH_DOMAIN` | client | Firebase web config |
| `VITE_FIREBASE_PROJECT_ID` | client | Firebase web config |
| `VITE_FIREBASE_STORAGE_BUCKET` | client | Firebase web config |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | client | Firebase web config |
| `VITE_FIREBASE_APP_ID` | client | Firebase web config |
| `VITE_FIREBASE_MEASUREMENT_ID` | scripts | Optional, verification scripts only |
| `VITE_CLOUDINARY_CLOUD_NAME` | client | AdminOS media uploads |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | client | AdminOS media uploads |
| `VITE_EMAILJS_SERVICE_ID` | client | Contact form |
| `VITE_EMAILJS_TEMPLATE_ID` | client | Contact form |
| `VITE_EMAILJS_PUBLIC_KEY` | client | Contact form |
| `FIREBASE_PROJECT_ID` | **server only** | Admin SDK service account |
| `FIREBASE_CLIENT_EMAIL` | **server only** | Admin SDK service account |
| `FIREBASE_PRIVATE_KEY` | **server only** | Admin SDK service account (secret) |
| `OWNER_EMAILS` | **server only** | Comma-separated owner allowlist for the admin API |

`VITE_*` values are public identifiers exposed to the browser. Server variables must never use the `VITE_` prefix and are set in Vercel project settings.

### Checks
```bash
npm run lint    # ESLint — 0 errors required (warnings tracked in docs/CLEANUP-STATUS.md)
npm run build   # production build to dist/
```

---

## 🚀 Deployment

- **Site + API:** Vercel, connected to this repo's `main` branch. Every push to `main` builds (`npm run build`) and deploys the SPA plus `api/` serverless functions. Set all environment variables above in Vercel → Project → Settings → Environment Variables (server secrets included). `vercel.json` handles SPA rewrites and security headers.
- **Firestore rules:** **not** deployed by Vercel or CI. Deploy manually from the Firebase Console or CLI — see [`docs/FIRESTORE-DEPLOY.md`](./docs/FIRESTORE-DEPLOY.md).
- **CI:** a GitHub Actions workflow (`npm ci` + strict lint + production build with placeholder `VITE_*` values, no secrets) is ready in [`docs/CI-SETUP.md`](./docs/CI-SETUP.md) — one manual paste into `.github/workflows/ci.yml` is still needed because the automation GitHub App lacks the `workflows` permission.

---

## 🧹 Cleanup Status (2026-12-26)

A staged cleanup (backup branch `backup/pre-cleanup-2026-12-26`) removed dead code and parallel UI systems, fixed the public bundle split and duplicate Firestore listeners, hardened the admin API and Firestore rules, and brought ESLint from 171 problems to **0 errors** (42 documented warnings). Details, remaining work, and the archived-docs inventory: [`docs/CLEANUP-STATUS.md`](./docs/CLEANUP-STATUS.md).

Still pending owner action: Firebase Console sign-in to export Firestore data, deploy the hardened rules, and run the data cleanup checklist in [`docs/FIRESTORE-DEPLOY.md`](./docs/FIRESTORE-DEPLOY.md).

---

<div align="center">

**Abdelrahman El-bahnsy**
*Cloud & DevOps Engineer*

[Portfolio](https://abdelrahman-el-bahnsy.vercel.app/) &nbsp;&middot;&nbsp; [GitHub](https://github.com/AbdelrahmanElbahnsy)

</div>
