# Mealtime Bear

@docs/handoff/CLAUDE.md

Paths in the rules above are relative to `docs/handoff/`. That folder is the design handoff: don't edit it. Where it suggests SwiftUI, this app uses React Native with Expo, for iPhone and Android.

## Working here

- Node 24 (`nvm use`). Checks: `npm test`, `npm run typecheck`, `npm run lint`, `npm run format`.
- `ios/` and `android/` are generated. Configure native behavior in `app.json`, never by hand.
- `npm run android` makes a release build. `app.json` blocks internet access on Android, so a debug build can't load code from the Mac.
- Expo changes every release. Read `https://docs.expo.dev/versions/v58.0.0/` before using an Expo API.
- Add packages with `npx expo install`. Nothing that uses the network, tracks people or shows ads.

## Where things are

| Folder            | What it holds                                                            |
| ----------------- | ------------------------------------------------------------------------ |
| `src/domain`      | Types and rules. Imports no other layer.                                 |
| `src/application` | One class per use case that has rules, such as `SavePlan`.               |
| `src/data`        | SQLite repositories and migrations. Only ever add migrations to the end. |
| `src/family.ts`   | Connects the use cases to SQLite.                                        |
| `src/ui`          | Shared components, theme and app state. All wording is in `strings.ts`.  |
| `modules`         | Our own native code. Only reminders, for both phones.                    |
| `src/app`         | Screens. The file path is the route (Expo Router).                       |

## Decisions the owner has made

- Saved data stays in the iPhone's normal backups (December 30, 2026).
- When a streak ends with no rest days left, Today says nothing about it. The next check-in starts at 1 (December 31, 2026).
- No label scanning and no camera, though the handoff shows it (screen 69). Families type the label (December 31, 2026).
- No timers. The handoff has one after a steroid and one for a shot out of the fridge. The times the family enters show as text instead (December 31, 2026).
- Android is a real version of the app, beside iPhone (December 31, 2026). Its notes stay out of Google's backup, unlike on iPhone.
- The red button is only in check-in, in first-time setup and on the screen for notes that won't open. This replaces rule 1 under "Always" in the handoff: people will dial 911 from the phone itself (December 31, 2026). Not yet reviewed by a clinician.

- Lesson 6 said the red button is on every main screen. It now says "in every check-in" (December 31, 2026). Needs clinical review, like every lesson.

## Not decided yet

- How long a break earns "Welcome back." It's 14 days for now, in `badges.ts`.

## Easy to break

- Streaks, rest days and badges for days of notes are worked out from the diary every time, never stored.

- `EmergencySteps` must not depend on saved data, the network or anything loaded late. The app's error screen shows it too.
- Android has a Back button on every screen. A screen with steps, or one that must say something on the way out, handles it with `useBack`. `gestureEnabled: false` only stops the iPhone swipe.
- Hide decoration from screen readers with `aria-hidden`. `accessibilityElementsHidden` works on iPhone only.
- Every screen but the emergency one uses `Screen`. Its `emergencyFrom` shows the red button.
- Saved data holds ids such as `threw-up`, never words on screen. Don't rename an id without a migration.
- Food clues compare only days that have both a check-in and food written down, and are worked out every time. The limits are in `food-clues.ts` and need clinician review.
- Reminders use our own module, `modules/local-reminders`. Don't swap in `expo-notifications`: it puts Google's Firebase in the Android app.
- Reminders are all set again after every change and each time the app opens, so nothing is sent for a check-in or dose that's done. iPhones hold 64 at most, so daily ones only reach about two weeks ahead.
- Android may be late with a reminder: up to 10 minutes, or an hour if the phone is in a deep sleep. On-time ones need a permission Google limits to alarm and calendar apps.
- The phone doesn't say whether a report was shared or canceled. Closing the share sheet counts as shared.
- A visit marks its own day off in `family.ts`. It's never stored.
- Diet, medicine and stretching changes can be compared, but the app only knows when a medicine was first marked given. Never say when it started.
- `react-dom` is pinned in `package.json` only so `npm install` works. The app doesn't use it.
- `strings.test.ts` checks wording against the handoff. Mark anything new `NOT IN HANDOFF` and tell the owner.
