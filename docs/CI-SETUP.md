# CI setup — one manual step (GitHub App permission)

The CI workflow is ready but **not yet in the repo**: the GitHub App used
for automated pushes does not have the `workflows` permission, so GitHub
rejects any write to `.github/workflows/` with
`403 Resource not accessible by integration` (verified 2026-12-26 via both
snapshot push and create-file). Adding it takes one minute in the web UI:

1. Open the repo on GitHub → **Add file → Create new file**.
2. Name it exactly `.github/workflows/ci.yml` (typing the slashes creates
   the folders).
3. Paste the full content below and commit to `main`.
4. Check the **Actions** tab — the first run should pass lint (0 errors;
   warnings are reported, not failing) and the production build.

Alternatively, grant the Muse GitHub App the **Workflows** repository
permission in the app installation settings, and the file can be pushed
automatically next time.

The workflow runs `npm ci`, strict lint, and a production build with
placeholder `VITE_*` values on every push/PR to `main`. No secrets needed.

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  lint-and-build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - name: Install dependencies
        run: npm ci

      # Strict: lint must stay at 0 errors. Warnings (react-hooks compiler
      # rules adopted incrementally) are reported but do not fail the build;
      # see docs/CLEANUP-STATUS.md.
      - name: Lint
        run: npm run lint

      # Placeholder client config only — the build needs no real values and
      # no secrets. Server-side variables are never used at build time.
      - name: Build
        run: npm run build
        env:
          VITE_FIREBASE_API_KEY: ci-placeholder
          VITE_FIREBASE_AUTH_DOMAIN: ci-placeholder.firebaseapp.com
          VITE_FIREBASE_PROJECT_ID: ci-placeholder
          VITE_FIREBASE_STORAGE_BUCKET: ci-placeholder.appspot.com
          VITE_FIREBASE_MESSAGING_SENDER_ID: "000000000000"
          VITE_FIREBASE_APP_ID: ci-placeholder
          VITE_CLOUDINARY_CLOUD_NAME: ci-placeholder
          VITE_CLOUDINARY_UPLOAD_PRESET: ci-placeholder
          VITE_EMAILJS_SERVICE_ID: ci-placeholder
          VITE_EMAILJS_TEMPLATE_ID: ci-placeholder
          VITE_EMAILJS_PUBLIC_KEY: ci-placeholder
```
