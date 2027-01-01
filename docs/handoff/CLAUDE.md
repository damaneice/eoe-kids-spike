# Mealtime Bear: rules for building

iPhone app for adults caring for a child (0 to 17) with eosinophilic esophagitis. The owner is not technical. Keep replies short and in plain words, decide small things yourself, and ask one question at a time.

Read `1-plan.md` to `6-look-and-feel.md` before writing code. If two files disagree, this file wins. Then `2-screen-rules.md`, then `3-exact-wording.md`, then the prototype.

## Never

1. Never say "in remission," "healed," "under control" or "your treatment is working," or anything that means the same.
2. Never call a food a trigger. The app shows clues. Only a doctor confirms a trigger.
3. Never suggest, calculate or change a dose. Never suggest stopping a treatment.
4. Never fill in the next shot date after a late, moved or missed shot. The family types the date they were given.
5. Never choose foods to remove or bring back, and never set diet dates.
6. Never interpret scope results. Show them exactly as typed.
7. Never suggest foods, drinks, medicines or home tricks to push stuck food down.
8. Never show calories, weights, portion goals, food scores, or "good" and "bad" foods.
9. Never reward easy days, eating less, avoiding foods, sticking to a diet, fewer food-stuck events, or medicine days in a row.
10. Never use red X's, guilt, or messages about losing a streak.
11. Never celebrate during or right after a food-stuck event. That covers badges, cheerful art and streak text.
12. Never add accounts, ads, analytics, tracking or third-party SDKs. Nothing leaves the phone unless the person shares it.
13. Never copy questions from the DSQ, EEsAI or other medical questionnaires.
14. Never change emergency, allergy, medicine, diet or lesson wording without telling the owner. It needs clinical review.

## Always

1. The red "Choking or food stuck" button is on every main screen and every setup screen. It works offline and before setup is finished.
2. Picking "Food seemed stuck" asks "Is it stuck right now?" before anything else.
3. After a food-stuck event, remind the family to tell the doctor, even if it passed.
4. Any before-and-after comparison ends with "Only a scope can show if the inflammation is better."
5. Show counts beside every pattern or clue, such as "16 of 22."
6. If eating tricks go up while hard days go down, say so.
7. Notifications say only "You have a reminder" unless names are turned on.
8. Confirm every medicine detail with the person before saving it.
9. Lessons carry the "Draft, not yet approved" tag until a clinician approves that lesson.
10. Use shape, words or icons along with color. Support VoiceOver and larger text.
11. Label made-up data as sample data. Never ship sample data in the real app.

## Words

Short, warm, plain. "Hard day," not "symptomatic day." "Tricks" for eating workarounds. Copy wording from `3-exact-wording.md`, including curly quotes and apostrophes. Leave out lines that mention the prototype or say "(sample)."
