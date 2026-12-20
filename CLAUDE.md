# get-stronger

Offline-first workout tracker (templates, workout logging, rest timer, history). React web app wrapped with Capacitor for Android. No backend.
Scope and decisions live in `docs/PRD.md`. Keep it in sync when a decision changes.

## Commands

```bash
npm run dev      # dev server (--host variant: npm run dev:host)
npm run check    # typecheck + lint + tests: run before considering a change done
npm run build
npm run format
npm run android:sync   # build web + copy into android/
npm run android:apk    # local signed APK (needs JDK 21, Android SDK, .env signing vars)
```

CI (`.github/workflows/ci.yml`) checks every push. Tagging `vX.Y.Z` publishes a signed APK as a GitHub Release.

## Structure

```
src/
  app/        shell: router, layout, tab bar
  features/   one folder per feature (pages/, components/, hooks/, index.ts as public API)
  domain/     pure TS logic and types: no React, DB or platform APIs
  db/         Dexie schema, migrations, repositories
  platform/   native/web adapters (notifications, haptics, files)
  ui/         shared presentational components
  lib/        small generic helpers
```

ESLint enforces the boundaries: Dexie only in `db/`, Capacitor only in `platform/`, `domain/` stays pure, and features import each other only via `index.ts`.

## Practices

- Strict TypeScript, no `any`. Named exports. Small, single-purpose files and components.
- Keep logic out of components: put it in hooks or `domain/`, and unit-test it (Vitest, `*.test.ts` next to the code).
- Weights are stored in kg, timestamps as epoch ms. Schema changes go through a new Dexie version with a migration.
- Tailwind for styling, with theme tokens in `src/index.css`. Mobile-first, large tap targets.
- Ask before adding dependencies.
- Commit messages follow Conventional Commits.

## Security

- Secrets only in `.env` (gitignored) or CI secrets. `VITE_*` variables are bundled into the app, so they are public.
- Never commit keystores or credentials. The repo is meant to become public.
