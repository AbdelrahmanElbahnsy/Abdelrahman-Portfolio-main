# Architecture

Vite + React SPA. Public portfolio at `/`, AdminOS CMS at `/admin`
(lazy-loaded, so admin code is not in the visitor bundle).
Data lives in Firestore; `api/` holds Vercel serverless functions
(admin user management, verified server-side).

## Layers (`src/`)

| Folder | Role |
| --- | --- |
| `main.jsx`, `App.jsx` | Entry, providers, routing, splash/gate. Global styles: `index.css` only. |
| `pages/` | Route screens: `Home` (public), `Login`, `ForgotPassword`, `Admin` (AdminOS shell + manager registry). |
| `components/sections/` | Public page sections (Hero, About, Skills, Projects, Journey, Certifications, Contact, Toolchain). Read Firestore via shared hooks; fall back to `data/portfolioData.js`. |
| `components/layout/` | Public Navbar/Footer. |
| `components/ui/` | Public shared widgets (ProjectCard/Modal, AirplaneSocial, AnimatedBackground, SplashScreen, PortfolioGate, …). |
| `components/Dashboard/` | AdminOS managers. Large managers are split into feature subfolders (below). |
| `cms/` | CMS engine: `hooks/` (`useFirestoreCrud`, `useFirestoreSingleDoc`, `useImageUpload`), `services/crudService.js` (shared listeners/cache), `schemas/`, `validators/`, `components/` (ConfirmDeleteDialog, ImageUploader, MediaPicker). |
| `context/`, `i18n/` | Appearance, visitor preferences, dashboard state, language (EN/AR). |
| `hooks/`, `utils/`, `services/` | Small shared hooks/utilities; `services/firebase.js` is the Firebase app init. |
| `data/portfolioData.js` | Static fallback content when Firestore is empty/unreachable. |

## Admin managers

List managers (Projects, Certifications, Socials, Navbar, Skills, Journey,
Media, GenericList) all use `cms/hooks/useFirestoreCrud`; single-document
managers (Hero, About, Contact, Settings, Account) use
`useFirestoreSingleDoc`. Do not hand-roll Firestore CRUD in a manager —
extend the hooks instead.

Split managers (main file = list/state/handlers; subfolder = editor,
views, shared bits, constants):

- `AccountCenter.jsx` → `account/` (OverviewSections, ProfileEditorModal, shared, constants)
- `UsersManager.jsx` → `users/` (UserModals, shared, constants)
- `ProjectsManager.jsx` → `projects/` (EditorDrawer, shared, projectUtils)
- `CertificationsManager.jsx` → `certifications/` (CertificationEditor, CertificationViews, shared)
- `SocialsManager.jsx` → `socials/` (SocialEditor, SocialCard, shared)
- `NavbarManager.jsx` → `navbar/` (NavbarEditor, NavbarCard)
- `ContactManager.jsx` → `contact/` (ContactModals: EditorModal, DeleteModal)

Editors initialize form state from props and are mounted only while open
(SocialEditor pattern) — do not reintroduce reset-on-open effects.

Convention for new splits: constants/helpers (non-components) go in
`constants.js`/`*Utils.js`, components in `shared.jsx` — mixing them trips
`react-refresh/only-export-components`.

## Admin UI system

There is one admin UI approach: manager-local Tailwind components, the
shared `components/Dashboard/UI/FormFields.jsx` (`SectionHeader`,
`InputField`, `PageSection` — two preserved visual variants:
`bordered`/`translucent` and `line`/`solid`), plus the three shared
`cms/components` above. The former parallel systems were
removed in the 2026-12-26 cleanup (Batch B) because they had zero usage:
all `Premium*` components and 8 of 9 `UI/Enterprise/*` components.
The sole survivor is `UI/Enterprise/State/EnterpriseEmptyState.jsx`,
used by `FeatureUnavailable.jsx`; relocate it next to its consumer (or
into `cms/components`) when that file is next touched.

## Known remaining duplication (next steps, in order)

1. `DeleteDialog` is still re-implemented per manager (Certifications,
   Socials, Journey, Skills, Media variants; Navbar uses the shared
   `cms/components/ConfirmDeleteDialog`). The variants differ in props and
   copy, so extraction needs a per-manager visual check.
2. Folder naming: `components/Dashboard` (capital, plus `Layout/`,
   `Modals/`, `UI/` inside it) vs lowercase siblings. Renaming is
   mechanical but the GitHub snapshot push cannot delete the old paths —
   it needs one local `git mv` commit (see CLEANUP-STATUS.md).
3. `data/portfolioData.js` fallback can drift from Firestore content;
   treat Firestore as source of truth.
