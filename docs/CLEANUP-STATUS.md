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
  and deletion of the 4 largest archived audit screenshots (~2.0 MB;
  further file-by-file deletions were stopped to avoid approval-card
  spam — the rest is one `git rm` command, below).

## ESLint remainder (42 warnings, 0 errors)

`npm run lint` exits 0. The warnings are deliberate, documented in
`eslint.config.js`, and tracked here so they are not forgotten:

| Rule | Count | Why it stays a warning |
|---|---|---|
| `react-hooks/set-state-in-effect` | 26 | New react-hooks v7 compiler rule; flags the subscribe-then-setState pattern used across AdminOS/public sections. Refactoring 26 effects without visual regression testing is riskier than the warning. Migrate manager by manager. |
| `react-refresh/only-export-components` | 7 | Context modules export provider + hook (standard pattern). Splitting files only for HMR granularity is churn. |
| `react-hooks/static-components` | 4 | Modals/renderers defined inside managers (`ContactManager`, `AboutManager`, `HeroManager`). Extracting them is the right fix, done with visual checks per manager. |
| `react-hooks/immutability` | 3 | `ContactManager` form mutation, `SystemDiagnosticsModal`/`useTiltEffect` patterns. |
| `react-hooks/purity` | 2 | `Date.now()`/`new Date()` during `AnalyticsDashboard` render (date labels). |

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
- `public/assets/react.svg`, `public/assets/vite.svg`, `public/icons.svg`,
  `public/favicon.svg` — Vite template leftovers (~22 kB total); delete with
  the docs bulk below once confirmed unreferenced in Firestore.

## Archived docs bulk — remaining

`docs/` held 156 files / ~20 MB of generated audit screenshots and history
dumps. The 4 largest screenshots were deleted in Batch D:

```text
docs/screenshots/visual_audit/desktop_ar_light_full.png
docs/screenshots/visual_audit/tablet_ar_light_full.png
docs/screenshots/visual_audit/desktop_en_dark_full.png
docs/screenshots/visual_audit/spotcheck_desktop_1920_full.png
```

Kept: `ARCHITECTURE.md`, `FIRESTORE-DEPLOY.md`, `CLEANUP-STATUS.md`,
`CI-SETUP.md`, and
`docs/assets/*.png` (README showcase images).

The remaining **149 files (~17.4 MB)** — 116 screenshots, 30 history dumps,
2 audit results, 1 scratch file — are listed exactly below. They were not
deleted one-by-one because each deletion through the GitHub connector needs
its own approval card. To remove them all in one commit from a local clone:

```bash
git rm -r docs/screenshots docs/history docs/audits docs/scratch
git commit -m "chore: remove archived audit screenshots and history dumps"
git push
```

(They stay recoverable from `backup/pre-cleanup-2026-12-26` and git history.)

<details>
<summary>Exact remaining file list (149 files)</summary>

```text
docs/screenshots/visual_audit/tablet_en_dark_full.png
docs/screenshots/visual_audit/spotcheck_desktop_1920_hero.png
docs/screenshots/visual_audit/spotcheck_desktop_1280_full.png
docs/screenshots/screenshots/en_1920x1080.png
docs/screenshots/visual_audit/mobile_ar_light_full.png
docs/screenshots/screenshots/en_1440x900.png
docs/screenshots/screenshots/ar_1920x1080.png
docs/screenshots/scrolled_fixed.png
docs/audits/audit_results/report.json
docs/audits/test-results/.last-run.json
docs/history/azure.html
docs/history/azure_index.js
docs/history/branch.html
docs/history/certs_history.txt
docs/history/de671a9_App.jsx
docs/history/de671a9_Contact.jsx
docs/history/de671a9_Navbar.jsx
docs/history/de671a9_portfolioData.js
docs/history/deploy.html
docs/history/diff_analysis.txt
docs/history/git_history.txt
docs/history/headers_abdelrahman-portfolio-azure.vercel.app.txt
docs/history/headers_abdelrahman-portfolio-g0qvpgdze.vercel.app.txt
docs/history/headers_abdelrahman-portfolio-kenuubxbl.vercel.app.txt
docs/history/home_history.txt
docs/history/index_abdelrahman-portfolio-azure.vercel.app.html
docs/history/index_abdelrahman-portfolio-g0qvpgdze.vercel.app.html
docs/history/index_abdelrahman-portfolio-kenuubxbl.vercel.app.html
docs/history/language_history.txt
docs/history/logs.txt
docs/history/logs2.txt
docs/history/logs3.txt
docs/history/navbar_full_history.txt
docs/history/navbar_history2.txt
docs/history/navbar_history_zindex.txt
docs/history/original_Navbar.jsx
docs/history/original_Navbar_utf8.jsx
docs/history/skills_history.txt
docs/history/skills_history2.txt
docs/history/uppercase_results.json
docs/scratch/scratch/skills_desktop.png
docs/screenshots/screenshots/Mobile XS_320px_ar_dark.png
docs/screenshots/screenshots/Mobile XS_320px_ar_light.png
docs/screenshots/screenshots/Mobile XS_320px_en_dark.png
docs/screenshots/screenshots/Mobile XS_320px_en_light.png
docs/screenshots/screenshots/ar_1024x768.png
docs/screenshots/screenshots/ar_1280x800.png
docs/screenshots/screenshots/ar_1440x900.png
docs/screenshots/screenshots/ar_320x800.png
docs/screenshots/screenshots/ar_375x812.png
docs/screenshots/screenshots/ar_390x844.png
docs/screenshots/screenshots/ar_414x896.png
docs/screenshots/screenshots/ar_768x1024.png
docs/screenshots/screenshots/ar_820x1180.png
docs/screenshots/screenshots/en_1024x768.png
docs/screenshots/screenshots/en_1280x800.png
docs/screenshots/screenshots/en_320x800.png
docs/screenshots/screenshots/en_375x812.png
docs/screenshots/screenshots/en_390x844.png
docs/screenshots/screenshots/en_414x896.png
docs/screenshots/screenshots/en_768x1024.png
docs/screenshots/screenshots/en_820x1180.png
docs/screenshots/unscrolled_overlap.png
docs/screenshots/visual_audit/desktop_ar_light_about.png
docs/screenshots/visual_audit/desktop_ar_light_certifications.png
docs/screenshots/visual_audit/desktop_ar_light_contact.png
docs/screenshots/visual_audit/desktop_ar_light_footer.png
docs/screenshots/visual_audit/desktop_ar_light_hero.png
docs/screenshots/visual_audit/desktop_ar_light_journey.png
docs/screenshots/visual_audit/desktop_ar_light_projects.png
docs/screenshots/visual_audit/desktop_ar_light_skills.png
docs/screenshots/visual_audit/desktop_en_dark_about.png
docs/screenshots/visual_audit/desktop_en_dark_certifications.png
docs/screenshots/visual_audit/desktop_en_dark_contact.png
docs/screenshots/visual_audit/desktop_en_dark_footer.png
docs/screenshots/visual_audit/desktop_en_dark_hero.png
docs/screenshots/visual_audit/desktop_en_dark_journey.png
docs/screenshots/visual_audit/desktop_en_dark_projects.png
docs/screenshots/visual_audit/desktop_en_dark_skills.png
docs/screenshots/visual_audit/mobile_ar_light_about.png
docs/screenshots/visual_audit/mobile_ar_light_certifications.png
docs/screenshots/visual_audit/mobile_ar_light_contact.png
docs/screenshots/visual_audit/mobile_ar_light_footer.png
docs/screenshots/visual_audit/mobile_ar_light_hero.png
docs/screenshots/visual_audit/mobile_ar_light_journey.png
docs/screenshots/visual_audit/mobile_ar_light_projects.png
docs/screenshots/visual_audit/mobile_ar_light_skills.png
docs/screenshots/visual_audit/mobile_en_dark_about.png
docs/screenshots/visual_audit/mobile_en_dark_certifications.png
docs/screenshots/visual_audit/mobile_en_dark_contact.png
docs/screenshots/visual_audit/mobile_en_dark_footer.png
docs/screenshots/visual_audit/mobile_en_dark_full.png
docs/screenshots/visual_audit/mobile_en_dark_hero.png
docs/screenshots/visual_audit/mobile_en_dark_journey.png
docs/screenshots/visual_audit/mobile_en_dark_projects.png
docs/screenshots/visual_audit/mobile_en_dark_skills.png
docs/screenshots/visual_audit/modal_1024_open.png
docs/screenshots/visual_audit/modal_1024_scrolled.png
docs/screenshots/visual_audit/modal_1440_open.png
docs/screenshots/visual_audit/modal_1440_scrolled.png
docs/screenshots/visual_audit/modal_320_open.png
docs/screenshots/visual_audit/modal_320_scrolled.png
docs/screenshots/visual_audit/modal_375_open.png
docs/screenshots/visual_audit/modal_375_scrolled.png
docs/screenshots/visual_audit/modal_412_open.png
docs/screenshots/visual_audit/modal_412_scrolled.png
docs/screenshots/visual_audit/modal_430_open.png
docs/screenshots/visual_audit/modal_430_scrolled.png
docs/screenshots/visual_audit/modal_540_open.png
docs/screenshots/visual_audit/modal_540_scrolled.png
docs/screenshots/visual_audit/modal_768_open.png
docs/screenshots/visual_audit/modal_768_scrolled.png
docs/screenshots/visual_audit/nav_01_top_closed.png
docs/screenshots/visual_audit/nav_02_top_open.png
docs/screenshots/visual_audit/nav_03_mid_closed.png
docs/screenshots/visual_audit/nav_04_mid_open.png
docs/screenshots/visual_audit/nav_fix_1_closed.png
docs/screenshots/visual_audit/nav_fix_2_open.png
docs/screenshots/visual_audit/nav_fix_3_scroll.png
docs/screenshots/visual_audit/nav_fix_4_scroll_open.png
docs/screenshots/visual_audit/scroll_test_journey.png
docs/screenshots/visual_audit/spotcheck_desktop_1280_hero.png
docs/screenshots/visual_audit/spotcheck_phablet_540_full.png
docs/screenshots/visual_audit/spotcheck_phablet_540_hero.png
docs/screenshots/visual_audit/spotcheck_tablet_820_full.png
docs/screenshots/visual_audit/spotcheck_tablet_820_hero.png
docs/screenshots/visual_audit/tablet_ar_light_about.png
docs/screenshots/visual_audit/tablet_ar_light_certifications.png
docs/screenshots/visual_audit/tablet_ar_light_contact.png
docs/screenshots/visual_audit/tablet_ar_light_footer.png
docs/screenshots/visual_audit/tablet_ar_light_hero.png
docs/screenshots/visual_audit/tablet_ar_light_journey.png
docs/screenshots/visual_audit/tablet_ar_light_projects.png
docs/screenshots/visual_audit/tablet_ar_light_skills.png
docs/screenshots/visual_audit/tablet_en_dark_about.png
docs/screenshots/visual_audit/tablet_en_dark_certifications.png
docs/screenshots/visual_audit/tablet_en_dark_contact.png
docs/screenshots/visual_audit/tablet_en_dark_footer.png
docs/screenshots/visual_audit/tablet_en_dark_hero.png
docs/screenshots/visual_audit/tablet_en_dark_journey.png
docs/screenshots/visual_audit/tablet_en_dark_projects.png
docs/screenshots/visual_audit/tablet_en_dark_skills.png
docs/screenshots/visual_audit/verify_desktop_1440_anchor_journey.png
docs/screenshots/visual_audit/verify_mobile_320_overlap_journey.png
docs/screenshots/visual_audit/verify_mobile_375_ar_hero.png
docs/screenshots/visual_audit/verify_mobile_375_overlap_journey.png
docs/screenshots/visual_audit/verify_mobile_412_overlap_journey.png
docs/screenshots/visual_audit/verify_mobile_430_overlap_journey.png
docs/screenshots/visual_audit/verify_navbar_open.png
```

</details>

## Other known remainder

- `src/components/Dashboard/GenericListManager.jsx` is no longer imported
  anywhere (its last lazy import was removed in Batch D) but the file was
  kept; delete it with the docs bulk if schema-driven generic CRUD is not
  wanted back.
- `SocialsManager` / `NavbarManager` still need the manager split the other
  large managers got; shared `SectionHeader`/`InputField`/`DeleteDialog`
  extraction is listed in `ARCHITECTURE.md`.
- Firestore: deploy hardened rules, export data, migrate `journey.order`
  strings to numbers, review `admins`/Auth users — checklist in
  `FIRESTORE-DEPLOY.md`. **Pending Firebase Console sign-in.**
