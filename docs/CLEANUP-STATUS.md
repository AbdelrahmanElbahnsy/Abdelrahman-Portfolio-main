# Cleanup status — 2026-12-26

Staged cleanup of the portfolio repo (backup branch:
`backup/pre-cleanup-2026-12-26`). Batches A–D are merged to `main`; this
file tracks what remains and why. Firestore-side items additionally need
the owner's Firebase Console sign-in — see
[`FIRESTORE-DEPLOY.md`](./FIRESTORE-DEPLOY.md).

## Done

- **Batch A — performance:** removed the catch-all vendor chunk (admin code
  no longer preloads for visitors), deduplicated Firestore listeners behind
  a shared subscription cache, fixed the `orderBy('order')` trap in every
  section (client-side sort), split the largest admin managers.
- **Batch B — dead code:** removed zero-reference components, the parallel
  `Premium*` / `Enterprise` UI systems (one survivor, see
  `ARCHITECTURE.md`), and stale scripts. Added `docs/ARCHITECTURE.md`.
- **Batch C — backend & Firestore:** hardened `api/admin/users.js`
  (role allowlist, input validation, privilege-escalation guards, orphan
  rollback, `no-store`), rewrote `firestore.rules` with per-collection
  `hasOnly` shape validation (legacy-tolerant), aligned
  `src/cms/schemas/index.js` with the rules, added `FIRESTORE-DEPLOY.md`.
  **Rules are repo-only until deployed from the Firebase Console.**
- **Batch D — quality:** ESLint 171 problems → **0 errors** (below),
  dependency audit (no removals — every runtime dep is used;
  `@tsparticles/engine` is a peer of `@tsparticles/react`), README rewrite,
  CI workflow prepared (`npm ci` + strict lint + build) — **not yet in the
  repo**: the GitHub App lacks the `workflows` permission (403 on
  `.github/workflows/` writes); one manual paste remains, see
  [`CI-SETUP.md`](./CI-SETUP.md),
  and deletion of the archived audit screenshots/history dumps
  (all 156 files / ~20 MB removed by 2026-12-26; see below).

## ESLint remainder (17 warnings, 0 errors)

`npm run lint` exits 0. Burned down from 42 on 2026-12-26 (batch E:
manager splits, shared `UI/FormFields`, editor init-from-props,
render-adjust resets, derived state, `iconRegistry.js` split). The
remaining warnings are deliberate and tracked here:

| Rule | Count | Why it stays a warning |
|---|---|---|
| `react-hooks/set-state-in-effect` | 11 | 6 are Firestore subscribe-then-sync guards (`AboutManager`, `HeroManager`, `ContactManager`, `AppearanceManager` draft, `SettingsManager` form, `AppearanceContext`) whose `!isDirty`/cache semantics need per-manager visual testing; 3 are fetch-on-mount/open with a synchronous loading flag (`UsersManager`, `SettingsManager` health, `SystemDiagnosticsModal`); 2 are the public `ProjectModal` visibility/image-preload animation. |
| `react-refresh/only-export-components` | 5 | Context modules export provider + hook (standard pattern). Splitting files only for HMR granularity is churn. |
| `react-hooks/immutability` | 1 | `useTiltEffect` mutates the DOM node/glare ref inside an effect — intended; compiler false positive for ref props. |

`static-components` and `purity` warnings are gone (Contact modals
extracted to `contact/ContactModals.jsx`, About/Hero previews are JSX
variables, Analytics date labels computed once on mount).

Config notes: `docs/` is lint-ignored (archived history/screenshots, not app
code); `api/`, `scripts/`, and root configs get Node globals;
`eslint-plugin-react` provides `jsx-uses-vars` (without it, core ESLint
false-positives on JSX usage like `motion`/`Icon`, which previously hid real
unused imports behind a `^[A-Z_]` ignore pattern).

## Dependencies

Audited 2026-12-26 — **nothing removed**, with grep evidence per package:
`date-fns` (OverviewDashboard), `react-hot-toast` (27 files),
`@emailjs/browser` (Contact section), `firebase-admin` (`api/` only),
`@tsparticles/engine` (peer dependency of `@tsparticles/react`, not imported
directly). One dev dependency added: `eslint-plugin-react` (above).

## Public assets kept on purpose

Zero references in code, but possibly referenced from Firestore content
(hero portrait / project image fields store paths), so **kept** until the
Firestore data review confirms otherwise:

- `public/assets/hero.png` (45 kB), `public/assets/kkk.jpeg` (133 kB) —
  plausible CMS image paths.
- Vite template leftovers (`react.svg`, `vite.svg`, `icons.svg`,
  `favicon.svg`) were deleted after Batch D (through `f1ffb56`).

## Archived docs bulk — done

`docs/` held 156 files / ~20 MB of generated audit screenshots and history
dumps under `docs/screenshots`, `docs/history`, `docs/audits`, and
`docs/scratch`. All of them were deleted by 2026-12-26 (largest first in
Batch D, then batched connector deletions; final head before this update
`fd1b105`). They stay recoverable from `backup/pre-cleanup-2026-12-26`
and git history.

Kept: `ARCHITECTURE.md`, `FIRESTORE-DEPLOY.md`, `CLEANUP-STATUS.md`,
`CI-SETUP.md`, and `docs/assets/*.png` (README showcase images).

## Other known remainder / pending approvals

These need either a local git push or one approval card per file through
the GitHub connector (snapshot push cannot delete or rename paths), so
they are collected here instead of drip-fed:

- **Dashboard folder rename** (`components/Dashboard` → `dashboard`, plus
  `Layout/`/`Modals/`/`UI/` normalization): one local commit —
  Not done via snapshot push because the old paths would remain as
  duplicates. Exact local sequence:
  `git mv src/components/Dashboard src/components/dashboard`, then
  `grep -rl "components/Dashboard" src | xargs sed -i 's|components/Dashboard|components/dashboard|g'`,
  `npm run lint && npm run build`, commit and push.
- ~~**`src/components/Dashboard/GenericListManager.jsx`**~~ — deleted
  2026-12-26 (`92c149a`) after verifying zero imports.
- ~~**Docs bulk**~~ — all 156 archived files deleted 2026-12-26.
- **CI workflow**: manual paste still pending — see `CI-SETUP.md`
  (GitHub App lacks the `workflows` permission).
- Firestore: hardened rules were deployed via Firebase Console and
  verified live 2026-12-26. Remaining optional: export data, migrate
  `journey.order` strings to numbers, review `admins`/Auth users —
  checklist in `FIRESTORE-DEPLOY.md`.
