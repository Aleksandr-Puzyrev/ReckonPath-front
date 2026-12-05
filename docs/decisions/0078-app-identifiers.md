# 0078. App identifiers

Date: 2026-12-01. Asked by: push setup. Answered by: developer. Supersedes 0004 #12.

| # | Question | Decision | Spec reference |
| --- | --- | --- | --- |
| 1 | Production identifier | `com.reckonpath.app` for both `ios.bundleIdentifier` and `android.package`. | 0004 #12 |
| 2 | Variants | Separate identifiers per build so they install side by side: `APP_VARIANT=development` → `com.reckonpath.app.dev`, `APP_VARIANT=preview` → `com.reckonpath.app.preview`, unset → production. | Part 8 §12.1 |

## Consequences

`app.json` holds the production identifier; `app.config.ts` appends the suffix by `APP_VARIANT`. `npm run ios` / `npm run android` build the `.dev` variant. Existing dev builds with `com.anonymous.ReckonPath` must be reinstalled, and existing `ios/` / `android/` regenerated with `APP_VARIANT=development npx expo prebuild --clean`. Firebase apps, Apple App IDs, and OAuth registrations use these identifiers. The EAS profiles set `APP_VARIANT` when `eas.json` is added.
