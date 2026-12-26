# Reckon Path — mobile client

Reckon Path is a turn-based logic game for iOS and Android: the player finds hidden targets on a grid by bearing (shortest-path distance). This repository is the Expo / React Native client and its pure TypeScript game engine. The Go backend and the admin panel are separate and out of scope.

Always communicate with the developer in Russian — questions, plans, reports. Code identifiers, commit messages, and test names are in English.

## Work only from the requirements — never invent

* Requirements live in `docs/` — start at `docs/README.md` (spec index, design index, decisions, source priority).
* Anything the spec, design, or decisions do not state is a question for the developer, not an assumption. Before coding a feature, run the `clarify-task` skill and wait for explicit confirmation.
* The spec calls the product «PELENGE» — the former working title; the product name is Reckon Path.

## Project rules

Mandatory rules live in `.claude/rules/` (index: `.claude/rules/README.md`). General rules load every session; layer rules (engine, data, state, forms, UI, animations, i18n, tests) load when their files are touched — read them explicitly when planning. Project skills: `.claude/skills/README.md`. Review agent: `.claude/agents/code-reviewer.md`.

In Codex, read the project rules, the applicable project `SKILL.md` files, and the reviewer checklist directly. `.claude/settings.json` configures Claude Code. Use the explicit checks below in Codex. Keep the shared project instructions in this file and the existing `.claude/` sources.

## Expo has changed — do not trust your training data

The project runs Expo SDK 57. Expo ships breaking changes every SDK release. Before writing code that touches an Expo, EAS, or React Native API:

1. Confirm the `expo` major version in `package.json`.
2. Read the versioned docs: `https://docs.expo.dev/versions/v57.0.0/`.
3. For anything else, use `https://docs.expo.dev/llms.txt` and follow its links; never answer from memory.

## Commands

The package manager is npm (`package-lock.json`). Node is pinned in `.nvmrc` (22.23.0). The agent's shell may start on another default Node, so prefix every Node/npm/npx command with `source ~/.nvm/nvm.sh && nvm use >/dev/null && …`.

```bash
npx expo install <package>  # ALWAYS instead of npm install <package> — resolves SDK-compatible versions
npx expo start              # dev server
npm run lint                # ESLint over the whole project (expo lint .)
npm run typecheck           # tsc --noEmit
npm test                    # Jest: projects "app" (jest-expo) and "engine" (node)
npm run format              # Prettier write; format:check to verify
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint, typecheck, format check, and tests before declaring any task done. The Claude commit hook enforces them; husky + lint-staged format staged files on human commits.

## Navigation and native code

* Expo Router; routes live in `src/app/` (thin route files only). The rest of the code follows Feature-Sliced Design — see `.claude/rules/06-rule-architecture-fsd.md`. Import `Link`, `router`, `useLocalSearchParams` from `expo-router`. Docs: https://docs.expo.dev/router/introduction.md
* `ios/` and `android/` are generated (Continuous Native Generation) — never create or edit them; configure native behaviour in app config and config plugins.
* **Expo Go cannot run this app** (Unistyles has native code). Run a local development build (`docs/decisions/0004-ui-foundation.md` #1):
  * iOS: `LANG=en_US.UTF-8 APP_VARIANT=development npx expo run:ios --device "<simulator name>"` (CocoaPods needs UTF-8).
  * Android: `JAVA_HOME="$(/usr/libexec/java_home -v 17)" ANDROID_HOME="$HOME/Library/Android/sdk" APP_VARIANT=development npx expo run:android`. React Native needs **JDK 17**: the system Java 8 is too old, and Android Studio's bundled JDK 25 breaks the CMake step («A restricted method in java.lang.System has been called»).
  * Rebuild after adding a library with native code or changing app config / config plugins.
  * Day to day, with the dev build already installed: `npm start` (= `APP_VARIANT=development expo start --dev-client`), then `i` / `a`; live reload works as usual. `npm run ios` / `npm run android` (= `APP_VARIANT=development expo run:*`) build and install the dev build — needed once and after native changes.
  * App identifiers (decision 0078): `com.reckonpath.app`, with `.dev` for `APP_VARIANT=development` and `.preview` for `APP_VARIANT=preview`. Each variant has its own link scheme (decision 0120 #3): `reckonpath`, `reckonpath.dev`, `reckonpath.preview`. Switching the variant over existing `ios/` / `android/` needs `APP_VARIANT=<variant> npx expo prebuild --clean` first. Expo Go fails with «NitroModules could not be found».
  * Agents verify screens on a **Debug** build. Release builds launch: the iOS preview Release on the simulator and the Android preview release APK started without a crash on 23.12.2026 (`docs/release/audit.md` REL-18). Build a Release variant in a separate copy of the project with a clean prebuild (decision 0114), so the dev `ios/` / `android/` stay untouched.
  * Android builds need NDK 27.1.12297006 installed in the Android SDK. A clean local Release build runs out of Metaspace with the default Gradle memory: pass `"-Dorg.gradle.jvmargs=-Xmx3g -XX:MaxMetaspaceSize=1g"` to `./gradlew`.
* The app entry is `index.ts` (not `expo-router/entry`): it configures Unistyles before any route loads.

## Running against the local backend

The backend (`../reckon-path-backend`, read-only for agents) runs locally at `http://127.0.0.1:8080` (decision 0048 #4).

* Copy `.env.example` to `.env.local` (git-ignored): `EXPO_PUBLIC_API_URL=http://127.0.0.1:8080/api`. Restart `npm start` after changing it.
* Hybrid REST routing (decision 0048 #1): a dev build sends the routes listed in `src/shared/api/backend-routes.ts` to the backend and sends other REST requests to the mocks. An empty URL selects the REST mocks and disables the server arena in development. Release REST requests go to the backend. The arena WebSocket uses the configured backend separately (decision 0060 #8). See `docs/backend-handoff/client-integration-audit.md` for the route inventory and asset paths.
* iOS simulator: `127.0.0.1` is the Mac. Android emulator: run `adb reverse tcp:8080 tcp:8080` once per emulator start, so `127.0.0.1` reaches the Mac.
* A route joins `BACKEND_ROUTES` only together with the client changes for that endpoint (the task that adopts it).

## Building with EAS

EAS builds, signs, submits, and ships OTA updates (`eas build`, `eas submit`, `eas update`). Run it as `npx eas-cli@latest <command>`. Profiles and channels are defined in spec Part 8 §12.1. OTA updates: `docs/release/ota-updates.md`; publish only when the developer asks. Docs: https://docs.expo.dev/eas/index.md
