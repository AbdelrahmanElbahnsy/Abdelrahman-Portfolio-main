import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // dist: build output. docs: archived audit screenshots/history dumps and
  // markdown guides — not application code (see docs/CLEANUP-STATUS.md).
  globalIgnores(['dist', 'docs']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    plugins: { react },
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      // Without jsx-uses-vars, core ESLint cannot see JSX usage and reports
      // false positives (e.g. `motion` from framer-motion, `Icon` props).
      'react/jsx-uses-vars': 'error',
      'react/jsx-uses-react': 'error',
      'no-unused-vars': ['error', {
        varsIgnorePattern: '^_',
        argsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_',
        ignoreRestSiblings: true,
      }],
      // react-hooks v7 compiler rules, adopted incrementally: they flag
      // working patterns across the admin managers (setState in subscribe
      // effects, components defined in render, Date.now() in render).
      // Kept as warnings so new violations stay visible without blocking
      // CI on a risky mass refactor. Tracked in docs/CLEANUP-STATUS.md.
      // rules-of-hooks and exhaustive-deps stay at their default severity.
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/static-components': 'warn',
      'react-hooks/purity': 'warn',
      'react-hooks/immutability': 'warn',
      // Context modules export a provider component plus its hook — the
      // standard pattern here. Splitting every context file only for
      // fast-refresh granularity is churn; keep visible as a warning.
      'react-refresh/only-export-components': 'warn',
    },
  },
  {
    // Serverless API, maintenance/verification scripts and root config
    // files run in Node, not the browser.
    files: ['api/**/*.js', 'scripts/**/*.{js,cjs,mjs}', '*.config.js'],
    languageOptions: {
      globals: globals.node,
    },
  },
])
