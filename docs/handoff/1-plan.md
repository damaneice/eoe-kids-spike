# The plan

## Who it's for

- An adult caring for one or more children with EoE, or a child who is still being checked for it.
- Teens 13 to 17 can do their own check-ins on the same phone by switching from **Parent** to their name.
- Everything stays on one phone. Caregivers can't sync or share accounts in version 1. This was the owner's choice.

## What makes it work

1. A check-in takes under 15 seconds.
2. Something useful comes back every time: a pattern, a lesson or a next step.
3. Tricks that make eating easier are tracked next to hard days, because an easy day can hide trouble.
4. The family arrives at the doctor with one clear page.

## Suggested build choices

These are suggestions for Claude Code. Change them if there's a better reason.

- SwiftUI and SwiftData, no server.
- Local notifications only.
- Turn on iOS file protection for the data store.
- Make the doctor report a PDF on the phone, and share it with the iPhone share sheet.
- Read labels on the phone with Apple's own text recognition. The person confirms every field.
- Bundle the fonts, lessons and emergency screen in the app so they work offline.
- Keep all wording in one strings file, so clinician edits are easy.
- Keep the pattern rules in one small module with its own tests.

## Build order

Each step should run on a phone before the next one starts.

| Step | Build | Done when |
|---|---|---|
| 1 | Emergency screen, red button, phone calls, doctor's own plan | It opens in airplane mode on a fresh install, before setup |
| 2 | Setup, eating profile, adding more than one child | Under 18 stops, saves nothing and still shows emergency help |
| 3 | Check-in, Today, streak and rest days, sick and scope days | A check-in saves in under 15 seconds and survives closing the app |
| 4 | Medicines, steroid timer, shots | The late-shot path never fills in a date |
| 5 | Food journal and food clues | The rules in "Pattern rules" below pass their tests |
| 6 | Diet timeline, scopes and stretching | Results show exactly as typed |
| 7 | Patterns, before and after, doctor report | Tricks hiding trouble is caught, and the report shares as a PDF |
| 8 | Lessons, badges, reminders | A locked phone shows no names by default |
| 9 | VoiceOver, larger text, small and large iPhones | Every check at the end of this file passes |
| 10 | Clinician changes, then a small test with families | Every item in `4-clinician-questions.md` is answered |

## What to store

- **Child:** name (optional), age group, setup answers, doctor plan (words, name, phone), foods the doctor confirmed.
- **Check-in:** child, day, time of day (day or evening), who answered (parent or teen), picture picked, signs, times threw up, tricks, hard textures, food name.
- **Stuck event:** child, date, how it ended, how long, what it was, care received.
- **Day off:** child, day, sick or scope.
- **Meal:** child, day, meal, foods, food groups, first time trying it.
- **Medicine:** child, name, kind, label words, times, how it's given, wait, after the wait, week number. Shots also have: how often, next date, fridge time, number left, reminder choices.
- **Dose:** medicine, day, slot, given or not. Shots also have the body spot.
- **Diet phase:** kind (foods out or food back in), foods, start, end, care team notes.
- **Scope visit:** type, date, how to get ready, questions, report words, eosinophil count as text.
- **Weekly answer:** child, week, amount, what changed.
- **App:** lessons read, badges earned, reports shared, reminder settings.

Store days as calendar days, not times, so travel and clock changes don't move a check-in.

## Pattern rules

All of these need clinician review.

**Hard day.** Any check-in that day, day or evening, has Hard or Refused (Skipped it for teens), or Threw up, or Food seemed stuck.

**Trick day.** Any check-in that day has at least one answer under "What made eating easier?" other than "None of these."

**Chance test.** Fisher's exact test, two-sided. The working code is `luck()` in `prototype/Main.dc.html`.

**Food clue.** Compare days a food group was eaten with days it wasn't. A day counts as hard if that day or the next day was hard. Show a food under "Foods to ask the doctor about" only when all of these are true:
- at least 28 check-in days
- at least 7 days with the food and 7 days without it
- a higher share of hard days with the food
- the chance test is below 0.05 divided by 6, because six food groups are checked at once

Otherwise say there's no clear difference, or not enough days yet. Always show the counts.

**Tricks hiding trouble.** Split the last six weeks into the first three and the last three. Show the warning when there are at least 28 check-in days, the share of hard days went down, the share of trick days went up, and both changes are below 0.05 on the chance test.

**Before and after a treatment.** Needs at least 28 check-in days on each side. Show both counts, say if the change could just be chance, and list anything else that changed.

## Streak rules

- Any check-in counts, good day or bad.
- Every 5 check-ins earns a rest day. Up to 3 can be saved.
- A missed day uses a saved rest day by itself.
- Sick days and scope days don't break the streak and don't use a rest day. They also don't count as check-ins.
- A booked scope or stretching marks its day by itself.
- Days up to a week back can be added or fixed.
- What the app says when a streak does end isn't decided. See `5-known-gaps.md`.

## Badge rules

| Badge | Earned at |
|---|---|
| Days of notes | 1, 5, 10, 20, 50, 100, 200, 365 check-in days in total |
| Lessons | 1, 6, 12 read |
| Medicine | 1, 10, 25, 50, 100, 200, 365 days marked given in total |
| Plan ready | A food-stuck plan is added |
| Doctor report | A report is shared |
| Welcome back | A check-in after a break |

Lessons are shared across the family. The rest are per child. An earned badge never goes away.

## Checks before anyone uses it

| Try this | What should happen |
|---|---|
| Tap the red button on a fresh install in airplane mode | Emergency screen opens right away |
| Tap the red button halfway through setup, then close it | Setup is right where it was |
| Pick "Food seemed stuck," then "Yes, get help" | Emergency screen opens |
| Pick "Food seemed stuck," then "No, it's over now" | Offers to record it, then says to tell the doctor. No badge, streak or cheerful picture |
| Log a hard day with throwing up | "Got it. Hard days count too." The streak grows |
| Miss a day with a rest day saved | The day shows Rest and the streak holds |
| Mark a missed day as sick | The rest day comes back |
| Mark a shot late | Next date stays blank and the family is sent to the instructions or pharmacist |
| Give a shot on time | Next date moves by the schedule the family entered |
| Hard days drop while tricks climb | "Fewer hard days, but more tricks" shows in Patterns, and a note shows in the report |
| 27 check-in days | No clues and no change warnings |
| Log a food that's out in the diet plan | No scolding. It says to go ahead and write it down |
| Answer No to "Are you 18 or older?" | Stops kindly, saves nothing, red button still works |
| Lock the phone and wait for a reminder | Only "You have a reminder" |
| Delete the app | All data is gone |
| Set text to the largest size | Nothing is cut off, and the red button still shows |
