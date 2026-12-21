# Gym App — Product Requirements Document

|              |                                 |
| ------------ | ------------------------------- |
| **Status**   | Draft v0.2                      |
| **Date**     | 2026-12-20                      |
| **Owner**    | Pablo (sole user and developer) |
| **App name** | TBD (working name: `gym-app`)   |

---

## 1. Overview

A personal, offline-first workout tracker. It covers the core loop of a strength-training log: build reusable workout templates, run a workout from a template while logging weight and reps, get a rest timer between sets, and keep a history of everything done per exercise.

It starts as a personal tool, built first for the owner's own phone. The repository is planned to become **public and open source**, so anyone can install a free gym app from it. It deliberately does less than commercial apps, and its UI, naming and branding are its own.

### 1.1 Goals

1. Create and keep **any number of workout templates**.
2. **Run a workout** from a template (or from scratch), logging weight × reps per set, in as few taps as possible.
3. **Rest timer** that starts automatically when a set is completed and **buzzes the phone** when it ends, even when the phone is locked or another app (e.g. music) is in front.
4. **History** of every workout and of every exercise across workouts.
5. **Zero cost**: no paid licenses, developer accounts, servers or cloud services.
6. Easy to install and update on the owner's **Android** phone, and able to run on an **iPhone** later.
7. **Open source later**: anyone can download a ready-made APK from GitHub Releases, or fork the repository and build their own, for free.

### 1.2 Non-goals (v1)

- User accounts, login, multi-user
- Cloud sync, multi-device, any backend
- Social / sharing features
- Cardio / distance / timed exercises
- Plate calculator, body measurements, programs / coaching / AI suggestions
- Publishing to Google Play or the App Store

### 1.3 Constraints

| Constraint              | Consequence                                                                                                                              |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| $0 budget               | No Apple Developer Program, no Play Console, no paid hosting or backend.                                                                 |
| Phone-only data         | All data lives on the device. Backup is manual export to a file.                                                                         |
| Offline                 | The app must work fully with no connection (gyms often have poor signal).                                                                |
| Android first           | Android is the primary target, with native features (notifications, vibration).                                                          |
| iPhone later            | The architecture must not lock out iPhone. A degraded-but-usable path must exist.                                                        |
| Lightweight dev machine | No Android Studio and no emulator. Development needs only Node.js, a browser and the real phone.                                         |
| Public repo later       | No secrets in the repo, ever: the signing keystore and passwords live in GitHub Secrets. Licensed for reuse. Seed data must be original. |

---

## 2. Usage scenario

> Pablo opens the app at the gym, taps the "Push A" template and starts the workout. For the first exercise he sees what he lifted last time next to each set. He enters 80 kg × 8, taps ✓, and a 2:00 rest timer starts. He locks the phone and opens Spotify. When the rest ends, the phone vibrates and shows a notification. He does the next set. When the workout ends he taps _Finish_. The app saves it to history and, because he added a set, asks whether to update the template.

---

## 3. Functional requirements

Priority: **M** = Must (v1), **S** = Should (v1 if cheap), **C** = Could (later).

### 3.1 Exercise library

| ID   | Requirement                                                                                                                                                                                                                          | Pri |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --- |
| EX-1 | The app ships with a seeded list of ~50 common exercises.                                                                                                                                                                            | M   |
| EX-2 | Each exercise has: **name**, **body part** (chest, back, shoulders, biceps, triceps, legs, glutes, core, full body, other), **equipment** (barbell, dumbbell, machine, cable, bodyweight, kettlebell, other), and **tracking type**. | M   |
| EX-3 | Tracking types: **Weight & reps** (weight × reps), and **Bodyweight** (reps, plus optional added weight for weighted dips/pull-ups).                                                                                                 | M   |
| EX-4 | The user can create, rename and edit custom exercises.                                                                                                                                                                               | M   |
| EX-5 | Exercises used in any workout cannot be hard-deleted. They are **archived** (hidden from pickers, history kept). Unused exercises can be deleted.                                                                                    | M   |
| EX-6 | The exercise list is searchable by name and filterable by body part.                                                                                                                                                                 | M   |
| EX-7 | Tapping an exercise opens its **history** (see 3.4).                                                                                                                                                                                 | M   |
| EX-8 | Optional per-exercise notes (e.g. "seat on 4").                                                                                                                                                                                      | C   |

### 3.2 Templates

| ID   | Requirement                                                                                                                                                                 | Pri |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- |
| TP-1 | Create a template with a name and an ordered list of exercises.                                                                                                             | M   |
| TP-2 | For each exercise in a template: number of sets, optional target reps and weight per set, a **warm-up** flag per set, and a **rest time** (defaults to the global default). | M   |
| TP-3 | Reorder exercises within a template.                                                                                                                                        | M   |
| TP-4 | Edit, rename, duplicate and delete templates. There is no limit on the number of templates.                                                                                 | M   |
| TP-5 | The template list shows each template's name, its exercises (short form) and when it was last performed.                                                                    | S   |
| TP-6 | Deleting a template does not affect workout history.                                                                                                                        | M   |
| TP-7 | Organise templates in folders.                                                                                                                                              | C   |

### 3.3 Active workout

| ID    | Requirement                                                                                                                                                                                                                            | Pri |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- |
| WO-1  | Start a workout from a template, or start an **empty workout**.                                                                                                                                                                        | M   |
| WO-2  | Only one workout can be active at a time. If one is active, the app shows a persistent "resume workout" bar.                                                                                                                           | M   |
| WO-3  | **The active workout is saved continuously.** Killing the app, rebooting or a crash must not lose logged sets.                                                                                                                         | M   |
| WO-4  | Each set row shows: set number (or "W" for warm-up), a **previous** value, a weight input, a reps input and a ✓ complete button.                                                                                                       | M   |
| WO-5  | **Previous** = the same set index of the same exercise from the most recent finished workout that contained it, e.g. "80 × 8".                                                                                                         | M   |
| WO-6  | Inputs are pre-filled from the template targets if set, otherwise they show the previous values as placeholders. Tapping ✓ on an empty row accepts the placeholder values.                                                             | S   |
| WO-7  | During a workout the user can add or remove sets, mark or unmark a set as warm-up, add exercises, remove exercises and reorder exercises. These changes do not touch the template.                                                     | M   |
| WO-8  | Tapping ✓ marks the set done and **starts the rest timer** with that exercise's rest time (see 3.5). Un-ticking a set is allowed.                                                                                                      | M   |
| WO-9  | The workout header shows its name and the elapsed time.                                                                                                                                                                                | M   |
| WO-10 | **Finish**: if some sets are not completed, ask whether to discard them or go back. Save the workout to history.                                                                                                                       | M   |
| WO-11 | After finishing, if the workout's structure or values differ from its template, ask: **"Update template?"** If yes, the template gets the workout's exercises, set counts, warm-up flags and the completed weight/reps as new targets. | M   |
| WO-12 | **Cancel workout**: discard it with a confirmation. Nothing is saved.                                                                                                                                                                  | M   |
| WO-13 | A free-text note per workout.                                                                                                                                                                                                          | S   |
| WO-14 | Finish summary: duration, total volume, number of sets and any new bests.                                                                                                                                                              | S   |
| WO-15 | **Drop sets**: a set can be a warm-up (W), working set (1, 2…) or drop set (D). No rest timer before a drop set; drop sets add volume but never set records.                                                                           | S   |
| WO-16 | **Supersets**: link an exercise with the next one (templates and workouts). Linked exercises are done back to back: rest starts only after the last exercise of the superset. Moving an exercise takes it out of its superset.         | S   |

### 3.4 History

| ID   | Requirement                                                                                                                                                                                                                       | Pri |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- |
| HI-1 | A list of finished workouts, newest first, showing name, date, duration, total volume and the exercises done.                                                                                                                     | M   |
| HI-2 | A workout detail page with all exercises and sets.                                                                                                                                                                                | M   |
| HI-3 | Delete a past workout, with confirmation.                                                                                                                                                                                         | M   |
| HI-4 | Edit a past workout (fix weight or reps typos, add or remove sets).                                                                                                                                                               | S   |
| HI-5 | Per-exercise history: every session in which the exercise was performed, with its sets and date.                                                                                                                                  | M   |
| HI-6 | Per-exercise records: heaviest weight, best estimated 1RM (Epley: `w × (1 + reps/30)`), and most reps at a given weight. **Warm-up sets are excluded.**                                                                           | S   |
| HI-7 | "Start workout again" from a past workout (use it as an ad-hoc template).                                                                                                                                                         | C   |
| HI-8 | Per-exercise progress chart, one point per workout: est. 1RM (default), heaviest set or volume; most reps or added weight for bodyweight exercises. Last 3 months, year or all time; tap a point for its sets. Warm-ups excluded. | S   |

**Warm-up rule:** warm-up sets are stored and shown in history (marked "W"), but they **do not count** toward volume, records or estimated 1RM. They are also skipped when computing "previous" for working sets: warm-ups match warm-ups and working sets match working sets, each by their own index.

### 3.5 Rest timer

| ID    | Requirement                                                                                                                                            | Pri |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --- |
| RT-1  | Completing a set starts a countdown using the exercise's rest time. If a timer is already running, it is replaced.                                     | M   |
| RT-2  | The timer is visible on the workout screen (a banner or bottom bar), with **−15 s**, **+15 s** and **Skip** controls.                                  | M   |
| RT-3  | The timer is **timestamp-based** (`endsAt`), not tick-based. It stays correct after the app is backgrounded, locked or killed.                         | M   |
| RT-4  | When the timer ends **with the app in the foreground**, the phone vibrates and plays a short sound, and the UI shows "Rest over".                      | M   |
| RT-5  | When the timer ends **with the app in the background or the screen locked**, a **local notification** fires with vibration (Android).                  | M   |
| RT-6  | Adjusting or skipping the timer reschedules or cancels the pending notification.                                                                       | M   |
| RT-7  | Rest time can be changed per exercise during a workout (applies to the rest of that workout and, through WO-11, can update the template).              | S   |
| RT-8  | A setting to turn the sound and the vibration on or off.                                                                                               | S   |
| RT-9  | The timer must not stop music that is playing in another app (the sound should mix or duck, not interrupt).                                            | S   |
| RT-10 | With sound on, the rest alert plays as media (Android): it is heard in vibration mode and through headphones over music, and follows the media volume. | S   |

### 3.6 Settings and data

| ID   | Requirement                                                                                                                           | Pri |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------- | --- |
| ST-1 | Weight unit: **kg / lb** switch. Switching changes how all weights are shown. The stored data does not change (see 4.2).              | M   |
| ST-2 | Default rest time (default 2:00).                                                                                                     | M   |
| ST-3 | **Export backup**: the full database as one JSON file, saved or shared through the Android share sheet.                               | M   |
| ST-4 | **Import backup**: restore from a JSON file. Validate it, show a summary, then **replace** all data after confirmation.               | M   |
| ST-5 | Show "last backup: N days ago", and nudge for a backup after 14 days.                                                                 | S   |
| ST-6 | Weight step (default 2.5 kg / 5 lb): −/+ buttons above the keyboard while a weight is focused; odd weights snap to the next multiple. | S   |
| ST-7 | Theme: dark by default, with a light option.                                                                                          | C   |

---

## 4. Data model

All data lives on the device in IndexedDB (through Dexie). IDs are client-generated UUIDs. All timestamps are epoch milliseconds.

### 4.1 Entities

```ts
type TrackingType = 'weight_reps' | 'bodyweight';

type Exercise = {
  id: string;
  name: string;
  bodyPart: BodyPart;
  equipment: Equipment;
  trackingType: TrackingType;
  isCustom: boolean;
  archived: boolean;
  createdAt: number;
};

type Template = {
  id: string;
  name: string;
  exercises: TemplateExercise[]; // ordered
  createdAt: number;
  updatedAt: number;
};

type TemplateExercise = {
  exerciseId: string;
  restSeconds: number;
  sets: TemplateSet[]; // ordered
  supersetWithNext?: true; // consecutive linked exercises form a superset
};

type TemplateSet = {
  kind: 'warmup' | 'working' | 'drop'; // schema v3; was isWarmup
  targetWeightKg?: number; // for bodyweight: added weight
  targetReps?: number;
};

type Workout = {
  id: string;
  templateId?: string; // null for empty workouts
  name: string; // snapshot of the template name
  status: 'active' | 'finished';
  startedAt: number;
  finishedAt?: number;
  note?: string;
  exercises: WorkoutExercise[]; // ordered
};

type WorkoutExercise = {
  exerciseId: string;
  restSeconds: number;
  sets: WorkoutSet[];
  supersetWithNext?: true;
};

type WorkoutSet = {
  kind: 'warmup' | 'working' | 'drop';
  weightKg?: number; // for bodyweight: added weight (may be empty)
  reps?: number;
  completed: boolean;
  completedAt?: number;
};

type Settings = {
  // single row
  unit: 'kg' | 'lb';
  defaultRestSeconds: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  lastBackupAt?: number;
};

type RestTimer = {
  // single row, persisted; absent when no rest is running
  endsAt: number;
  durationSeconds: number; // for the progress bar, follows ±15 s
  label: string; // exercise name, shown in the notification
};
```

`Settings` and `RestTimer` live in a small key-value table (`kv`, added in schema version 2), one row each.

### 4.2 Decisions

- **Weights are always stored in kg** at full precision and converted for display (1 lb = 0.45359237 kg). Display rounds to 0.1 (or to 0.25 for lb input). Entering "45 lb" stores 20.41165665 kg, which shows as "45 lb" again with no drift.
- **Workouts embed their exercises and sets** (a document style, not normalised tables). Workouts are always read and written as a whole, and the data volume is tiny: about 5 years × 200 workouts ≈ 1,000 documents.
- **Per-exercise history** is answered by a Dexie multi-entry index on `Workout.exerciseIds` (a derived array kept in sync on save).
- **Schema versioning** through Dexie `version(n).upgrade()` from day one. The backup JSON includes a `schemaVersion`.

---

## 5. Screens and navigation

Bottom tab bar:

1. **Workout**: a "Start empty workout" button and the template list (with a create button). Tapping a template shows a preview and a _Start_ button.
2. **History**: the list of finished workouts, leading to workout detail.
3. **Exercises**: a searchable library, leading to exercise detail and history.
4. **Settings**

Full-screen flows:

- **Template editor**: name, exercises (add through the exercise picker), sets, rest time and reorder.
- **Active workout**: header (name, elapsed time, Finish), exercise cards with set rows, "Add exercise", rest timer bar, Cancel.
- **Exercise picker**: search, filter, multi-select, "create new".

A **resume bar** sits above the tab bar whenever a workout is active.

### UX principles

- One-handed use and large tap targets (at least 48 px), because hands are sweaty or chalky.
- A numeric keyboard for weight and reps.
- Dark theme by default.
- No confirmation dialogs except for destructive actions.
- Every screen works offline instantly, with no spinners.

---

## 6. Technical architecture

### 6.1 Stack

| Layer            | Choice                                                                                               | Why                                                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| UI               | **React + TypeScript + Vite**                                                                        | Web-first, so one codebase runs as an Android app _and_ as an iPhone web app. Fast dev loop in a desktop browser.         |
| Native shell     | **Capacitor**                                                                                        | Wraps the web app into a real Android APK with access to native notifications and vibration. Free, and no account needed. |
| Storage          | **Dexie.js** (IndexedDB) + `useLiveQuery`                                                            | Works identically in the Android WebView and in the browser or PWA. Reactive queries.                                     |
| Routing          | React Router                                                                                         | Standard.                                                                                                                 |
| Styling          | Tailwind CSS                                                                                         | Fast to build mobile UI.                                                                                                  |
| Native features  | `@capacitor/local-notifications`, `@capacitor/haptics`, `@capacitor/filesystem` + `@capacitor/share` | Rest-timer alerts while backgrounded, vibration, backup export.                                                           |
| Web/iPhone build | `vite-plugin-pwa`                                                                                    | Service worker, offline support and "Add to Home Screen".                                                                 |
| Tests            | Vitest + `fake-indexeddb`                                                                            | Unit-test the logic: unit conversion, "previous" lookup, records, template diff, backup round-trip.                       |

A **platform adapter** (`src/platform/`) hides native-vs-web differences: `notify`, `vibrate`, `scheduleRestAlert`, `cancelRestAlert`, `exportFile`. On Android it uses Capacitor plugins. On the web it uses the Web APIs or does nothing.

### 6.2 Why not Expo / React Native

Expo would also work well on Android. The reason not to use it is the future iPhone path: with a $0 budget, Capacitor gives a **free iPhone option (PWA) from the same code**, while Expo's web output is a second-class target. Capacitor still lets us build a native iOS app later if that ever makes sense.

### 6.3 Rest timer: implementation notes

1. When a set is completed, set `endsAt = now + rest` and persist it.
2. The in-app countdown is derived from `endsAt - Date.now()`.
3. On Android, schedule a local notification at `endsAt` on a dedicated **"Rest timer" channel** with high importance, vibration and sound. Cancel or reschedule it on skip or adjust.
4. Exact timing: declare `USE_EXACT_ALARM` / `SCHEDULE_EXACT_ALARM` in the manifest. Because the app is sideloaded rather than on the Play Store, the Play policy restrictions on exact alarms don't apply. Without it, Android may delay the alarm in Doze (unlikely within 1–5 minutes, but possible).
5. When the timer ends in the foreground, cancel the scheduled notification, then vibrate (Haptics) and play a sound in-app.
6. On launch or resume, reconcile the state: if `endsAt` is in the past, clear the timer.

---

## 7. Development workflow

No Android Studio and no emulator. The local machine needs only **Node.js**, git and a browser.

| What is being tested                                  | Where                                | How                                                    |
| ----------------------------------------------------- | ------------------------------------ | ------------------------------------------------------ |
| UI, logic, data (~95% of work)                        | Desktop Chrome, DevTools device mode | `npm run dev` (Vite, hot reload)                       |
| Feel on a real phone                                  | Phone's Chrome, over Wi-Fi           | Vite dev server with `--host`. See the WSL note below. |
| Native features (notifications while locked, haptics) | Real phone, installed APK            | APK built by GitHub Actions (see 8.1)                  |
| Logic                                                 | Terminal                             | `npm test` (Vitest)                                    |

**Why the dev server isn't enough on its own.** `localhost` serves the _web_ version of the app, which is fine for development, but:

- It only runs while the PC is on and the phone is on the same Wi-Fi, so it isn't usable at the gym.
- A phone opening `http://192.168.x.x:5173` is **not a secure context**. Service workers, offline mode, PWA install and notifications are all disabled there.
- It is a browser tab, not an installed app, so there are no native notifications while the phone is locked.

An APK (or a PWA on HTTPS hosting) is what actually lives on the phone.

**WSL2 networking note.** For the phone to reach a dev server running inside WSL2, either enable mirrored networking (`networkingMode=mirrored` in `%UserProfile%\.wslconfig`, then `wsl --shutdown`) or add a Windows port-proxy rule. Windows Firewall may also need to allow the port.

**Optional local APK builds.** If waiting for CI becomes annoying, install a JDK and the Android SDK command-line tools (~2–3 GB, no IDE, CPU used only during builds) and run Gradle locally. This is not required.

---

## 8. Deployment

### 8.1 Android (primary): $0, built by GitHub Actions

GitHub Actions is used only as a **free build machine**: it runs Gradle so the dev PC doesn't need Java or the Android SDK. It adds no app functionality, and the app never talks to GitHub at runtime.

1. On push of a version tag (e.g. `v0.3.0`), a workflow runs: `npm ci` → `npm test` → `vite build` → `npx cap sync android` → `./gradlew assembleRelease`, signing with the keystore from **GitHub Secrets**.
2. The signed APK is attached to a **GitHub Release**.
3. On the phone: open the release page, download the APK and install it (allow "install unknown apps" once). Later updates install over the old version and keep the data.
4. The same workflow without signing (or with a debug key) runs on every push or PR as a build check.

Minutes: unlimited for public repositories, and 2,000/month free for private ones (one build ≈ 5 min).

> ⚠️ **Keystore rules**
>
> - Generated once, locally. **Never committed.** `*.jks` / `*.keystore` go in `.gitignore`.
> - Stored as base64 in GitHub Secrets together with its passwords. Secrets are not exposed to workflows from forks.
> - **Backed up somewhere safe outside GitHub** (e.g. a password manager). Updates must be signed with the same key. If the key is lost, the app must be uninstalled before a new build can be installed, and **uninstalling wipes all data** (unless a backup was exported).

Updating: bump `versionCode` / `versionName` (derived from the tag), push the tag, and install the new APK from the release.

**For other people (once public):** they download the APK from Releases. It is signed with the project key, so they get updates the same way. Anyone can also fork the repository, add their own keystore secrets and get their own builds.

### 8.2 iPhone (future): $0, with trade-offs

Two free options, to be decided when needed:

|                                   | **PWA (same build, static hosting)**                                                                                                               | **Native through free sideloading (SideStore / AltStore)**                                                                       |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Cost                              | Free hosting on **GitHub Pages**, deployed by the same Actions workflow                                                                            | Free Apple ID                                                                                                                    |
| Install                           | Open URL, then "Add to Home Screen"                                                                                                                | Sideload the IPA; it must be **re-signed every 7 days** (the tools can automate this), and there is a limit of 3 sideloaded apps |
| Vibration                         | **None.** iOS Safari does not support the Vibration API.                                                                                           | Yes                                                                                                                              |
| Alert when locked or backgrounded | Not reliable without a push server. Options: Web Push through a free-tier worker (adds a backend), or a sound-only alert while the app is visible. | Yes (local notifications)                                                                                                        |
| Building                          | Already done                                                                                                                                       | Needs a Mac/Xcode or a cloud macOS runner to build the IPA, which is the hard part on $0                                         |

Mitigations already built into v1 that help the PWA path: the timestamp-based timer (always correct when you look at it), an in-app sound and visual alert, and the platform adapter.

---

## 9. Non-functional requirements

| ID   | Requirement                                                                                |
| ---- | ------------------------------------------------------------------------------------------ |
| NF-1 | Works fully offline. No network calls at runtime.                                          |
| NF-2 | Cold start to usable in under 2 s on a mid-range Android phone.                            |
| NF-3 | No logged set is ever lost because the app was killed (WO-3).                              |
| NF-4 | Data survives app updates. The backup JSON can fully restore the app on a fresh install.   |
| NF-5 | No analytics, tracking or third-party calls.                                               |
| NF-6 | No secrets or personal data in the repository. It must be safe to make public at any time. |

---

## 10. Milestones

| #      | Milestone                        | Done when                                                                                                                                                                                                                |
| ------ | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **M0** | **Skeleton and deploy pipeline** | Vite + React + TS + Capacitor app runs in the desktop browser. A GitHub Actions workflow builds a **signed APK** and attaches it to a Release. It is installed and opens **on the phone**. _(De-risk deployment first.)_ |
| M1     | Data layer and exercise library  | Dexie schema, seed exercises, list/search/create/archive.                                                                                                                                                                |
| M2     | Templates                        | Create/edit/reorder/duplicate/delete templates with sets, warm-ups and rest.                                                                                                                                             |
| M3     | Active workout                   | Start, log sets, previous values, add/remove, finish/cancel, update-template prompt, crash-safe.                                                                                                                         |
| M4     | Rest timer                       | In-app timer, plus native notification and vibration while locked. Tested in a real gym session.                                                                                                                         |
| M5     | History                          | Workout list/detail/delete, per-exercise history, records.                                                                                                                                                               |
| M6     | Settings and backup              | kg/lb, default rest, export/import JSON.                                                                                                                                                                                 |
| M7     | Polish                           | Real-world use for 1–2 weeks, then fix friction.                                                                                                                                                                         |

---

## 11. Backlog (post-v1)

- Template folders
- Plate calculator
- Exercise notes
- iPhone build (see 8.2), including a PWA on GitHub Pages
- Automatic backup to a user-chosen folder
- Public release: README with install guide and screenshots, CONTRIBUTING, issue templates

---

## 12. Risks and open questions

| Risk / question                                                               | Mitigation / status                                                                                        |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Losing the signing keystore makes updates impossible without wiping data      | Back up the keystore outside GitHub. Export backups regularly (ST-5 nudge).                                |
| Keystore or passwords leak into the public repo                               | `.gitignore` rules from day one. Secrets only in GitHub Secrets. Check before making the repo public.      |
| License for the public release                                                | Open. Suggested: **MIT** (simple and permissive). Alternative: GPL-3.0, if forks must stay open source.    |
| Android battery savers on some vendors (Xiaomi, Samsung…) delay notifications | Exact-alarm permission. Document "disable battery optimisation for this app" if needed.                    |
| WebView IndexedDB data is lost on uninstall or "clear data"                   | Export/import backup (ST-3/4).                                                                             |
| Timer sound interrupting music                                                | Use a short notification sound through the notification channel instead of an audio session. Verify in M4. |
| App name                                                                      | Open.                                                                                                      |
