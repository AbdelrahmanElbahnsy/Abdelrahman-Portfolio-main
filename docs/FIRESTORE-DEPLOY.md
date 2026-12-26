# Firestore rules — deploy guide

> **Status: NOT deployed.** The hardened rules in [`firestore.rules`](../firestore.rules)
> (cleanup Batch C, 2026-12-26) exist in this repo only. Nothing changes on
> the live Firebase project until you deploy them with one of the two methods
> below — that needs your Firebase Console sign-in, which is still pending.
> The same applies to the Firestore data cleanup listed at the bottom.

## What changed in the rules

- Every CMS collection now validates the **complete document shape** with
  `keys().hasOnly([...])`, on top of the existing RBAC (owner/admin/editor/
  viewer from the `admins` collection) and per-field type checks. An editor
  account can no longer stash arbitrary extra fields in content documents.
- The allowlists were built from `src/cms/schemas/index.js` **plus** every
  field the AdminOS managers actually write, the `createdAt`/`updatedAt`
  timestamps `crudService` stamps on each write, the
  `settings/appearance` fields (`language`, `primaryColor`,
  `backgroundColor`, `surfaceColor`, `textColor` — previously unvalidated),
  and legacy fields the public site still reads (Arabic `*Ar` variants,
  project link aliases like `githubUrl`/`demo`, journey `phase`/`id`).
  They are marked `legacy` in the rules file.
- `order` is validated as a **number** in every collection except
  `journey`, whose stored values are zero-padded strings (`"01"`, `"02"`).
  Journey accepts `number|string` so existing documents stay editable;
  tighten it to `number` only after the data migration below.
- `admins` remains client-write-denied (only the serverless API with the
  Admin SDK writes it), `visits`/`activityLog` keep their shape checks, and
  the default-deny catch-all is unchanged.

## Before deploying — checklist

1. **Export a backup of Firestore data** (Console → Firestore → ⋮ →
   Export, or `gcloud firestore export`). Rules changes cannot delete data,
   but the data cleanup below can, so back up first either way.
2. **Compare with the currently deployed rules**: Console → Firestore
   Database → Rules tab. If the deployed rules differ from the previous
   version of this file, someone changed them in the console — reconcile
   before overwriting.
3. Skim the `legacy` entries in `firestore.rules`. If a stored document
   carries a field that is in **none** of the allowlists, AdminOS updates to
   that document will be denied after deploy (reads keep working). The
   fix is either adding the field to the allowlist or deleting it from the
   document in the console.

## Deploy — option A: Firebase Console (no install)

1. Open [Firebase Console](https://console.firebase.google.com/) and pick
   the portfolio project.
2. **Firestore Database → Rules** tab.
3. Select all existing text, delete it, and paste the full contents of
   `firestore.rules` from this repo.
4. Click **Publish**. Propagation takes up to a minute.
5. Verify (below).

## Deploy — option B: Firebase CLI

```bash
npm install -g firebase-tools   # once
firebase login                  # your Google account
firebase use <your-project-id>  # the project in VITE_FIREBASE_PROJECT_ID
firebase deploy --only firestore:rules
```

`firebase.json` already points at `firestore.rules`, so no extra config is
needed.

## Verify after deploying

1. Open the live site — all public sections should still load (public read
   is unchanged).
2. Sign in to AdminOS and save one item in **each** manager you use (Hero,
   About, Projects, Skills, Journey, Certifications, Socials, Navbar,
   Contact, Settings, Appearance, Media upload). Every save should succeed;
   a `PERMISSION_DENIED` means that document carries a field outside the
   allowlist — check the document in the console, then either clean the
   field or extend the allowlist in `firestore.rules` and redeploy.
3. Confirm a signed-out write is still denied (the public site only reads;
   the `visits` counter is the single anonymous create, shape-checked).

## Indexes and Storage

- **No composite indexes are needed.** Every query in the code is either a
  single-field `orderBy` (`createdAt`, `updatedAt`, `timestamp` — covered by
  Firestore's automatic single-field indexes) or unordered with client-side
  sorting (`order` fields, see `crudService.sortByOrderField`). There is
  deliberately **no** `firestore.indexes.json`: deploying an empty one could
  prompt deletion of indexes that exist in the console.
- **No `storage.rules`**: the app never uses Firebase Storage (media uploads
  go to Cloudinary; only the resulting URLs are stored in the `media`
  collection). If Storage is ever enabled, add rules then — do not leave the
  default test-mode rules in place.

## Data cleanup still pending (needs Console access)

These need your Firebase Console sign-in and were **not** done in the repo
cleanup:

- [ ] Export/backup Firestore data (cleanup Phase 0 remainder).
- [ ] Check every document for fields outside the new allowlists; delete or
      document them, then the `legacy` entries can eventually be removed.
- [ ] Migrate `journey.order` from `"01"`-style strings to numbers, switch
      `JourneyManager` to write numbers, then tighten the journey rule to
      number-only (matching every other collection).
- [ ] Add missing numeric `order` values to any documents that lack one
      (they sort last on the public site until then).
- [ ] Remove the copied `id` field from journey documents if present
      (the editor no longer writes it; the rules still tolerate it).
- [ ] Review `admins` documents and Firebase Auth users; confirm every
      `owner`/`admin` is expected. Owner status in the API comes from the
      `OWNER_EMAILS` Vercel env var — keep that list minimal, and make sure
      those mailboxes are verified in Firebase Auth.
- [ ] Delete orphaned collections/documents if any turn up.
