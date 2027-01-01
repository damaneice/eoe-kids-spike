# Design an EoE tracking app

Design a fun, sticky iPhone app for adults (18+) with eosinophilic esophagitis (EoE). It should feel like Noom: quick to log, friendly, and a little rewarding every day. I'm not technical, so keep replies short and in plain words, decide small things yourself, and ask me one question at a time.

Make one clickable prototype and keep improving that same one. Use made-up sample data, clearly labelled.

## Start here
1. Research current EoE apps and what people say about them. Start with EoE OS, Leoe, BiteSense and Trigger Bites. Tell me what they do well and what's missing.
2. Look up the current ACG guideline and the medicine labels. My medical notes below were checked on December 30, 2026, so confirm them and tell me if anything has changed.
3. Show me the check-in screen and the Today screen first. Wait for my OK before building the rest.

## What makes EoE different. Design around this.
- **Feeling better doesn't prove the inflammation is gone.** Symptoms don't reliably match what a scope and biopsy show. The app must never say "in remission," "healed," "under control" or "your treatment is working."
- **People hide symptoms without noticing.** They drink a lot with meals, cut food tiny, eat slowly, avoid tough textures, chew far too long, or avoid pills. A day that seems easy may only be easy because of these workarounds, so track them.
- **Food triggers can't be proven by an app.** Reactions can be delayed, and scopes with biopsies are how doctors confirm a trigger food. ACG doesn't suggest using current allergy tests to choose which foods to cut.
- **Food can be stressful.** EoE is linked to food anxiety and restricted eating.

## The daily loop (under 15 seconds)
1. **Check in:** "How did food go down today?" Use four simple pictures on one scale: **Easy, Slow, Caught then passed, Stuck.** Test these words with me before finalizing them.
2. **Workarounds,** optional taps: extra drinks, tiny bites, took much longer, avoided a food, lots of chewing, skipped a pill.
3. **Other symptoms,** optional taps: chest pain, heartburn, throwing up or food coming back up, pain when swallowing.
4. **What it was,** optional: texture first (bread, meat, rice, raw vegetables, pills), then the food. No full food diary unless the person turns it on.
5. **Medicine:** one tap.
6. **Something back:** a one-minute lesson or one thing learned from their own entries.

Include "Same as yesterday," an optional evening check-in, and adding or fixing days up to a week back. Put a row of days across the top with a simple yellow check for each day done.

## Food stuck now
Put a **"Food is stuck"** button on every main screen. It must work offline and before setup is finished.
- **Call 911:** trouble breathing, can't swallow at all or can't swallow saliva, or severe chest pain.
- **Go to the emergency room:** food is stuck and won't go down or come up.
- Show the person's own plan from their doctor, word for word, plus their doctor's number.
- Don't suggest home tricks, foods, drinks or medicines to push food down.
- Choosing "Stuck" in a check-in asks "Is it stuck right now?" first. Yes opens this screen.
- Afterward, offer to record how long it lasted, what it was and whether they needed care. Remind them to tell their doctor, even if it passed.

## Setup survey (about 10 quick screens, all skippable except age)
- Are you 18 or older? If not, stop kindly, save nothing, and still show the emergency help.
- Diagnosed with EoE, or still finding out? Don't suggest a diagnosis.
- Swallowing trouble, workarounds, and food stuck in the past year
- Treatments: acid reducer (PPI), swallowed steroid, biologic, elimination diet, stretching (dilation)
- Asthma, eczema, hay fever or food allergies. If they have a food allergy that can cause a severe reaction, say this app doesn't cover allergic emergencies and to follow that plan.
- Last scope and next one
- What they want most: fewer scary meals, eating out, finding patterns, or being ready for the doctor
- Reminder time

Finish with a friendly "Your eating profile" that lists what to raise with the doctor. It never diagnoses or recommends a treatment.

## Features
- **Medicines:** search, scan a label, or type it. Always confirm before saving. Never suggest, calculate or change a dose.
- **Swallowed steroids:** a timer for the wait after a dose, using the time on that medicine's own instructions. The Eohilia label says nothing to eat or drink for 30 minutes, then rinse and spit, and to use it for up to 12 weeks. Other steroid prescriptions can differ. Some people swallow medicine from an asthma inhaler, so ask how they were told to take it.
- **Biologic shots:** include weekly and every two weeks. Reminders for the day before, the day of, taking it out of the fridge, and reordering. Track the body spot. **Never guess the next date after a late dose**, because the rules differ by schedule. Send them to their instructions or pharmacist.
- **Elimination diet:** a calm timeline of the phases their care team set: foods out, scope, food back in, scope. The app never picks foods to remove or bring back, and never sets the dates.
- **Scopes and stretching:** dates, and results typed exactly as written in the report, including eosinophil counts. Don't interpret them.
- **Patterns:** trouble days, workarounds, textures, and food-stuck events over time.
  - Show textures and situations as "clues." Never call a food a trigger.
  - Only show a clue with at least 28 days of check-ins and a difference bigger than chance would likely explain. Always show the counts.
  - If workarounds go up while trouble goes down, say so. It may not be real improvement.
- **"What changed since I started?"** Compare days before and after a treatment, with 28 check-in days on each side. Show what else changed. Always add: "Only a scope can show if the inflammation is better." Never suggest stopping a treatment.
- **Weekly question:** "Did EoE change what, where or with whom you ate this week?"
- **Doctor report:** one page with trouble days, food-stuck events, workarounds, medicine marked taken, diet phase, scope history and questions to ask.
- **Lessons:** about 12 short drafts with links to trusted sources. Mark them as drafts until a clinician approves them. Topics include workarounds, what a scope shows, getting ready for a scope, eating out, and what to do when food gets stuck.

Leave out air quality. Offer pollen as an optional extra only if the research supports it.

## Making it sticky, kindly
- **Streak:** any check-in counts, good day or bad. Every 5 check-ins earns a rest day that covers a missed one, up to 3 saved. Sick days and scope days don't break it.
- **Badges:** days checked in, coming back after a break, lessons, adding a food-stuck plan, sharing a report. Total days with medicine marked taken can earn badges too, but never days in a row.
- **Never reward** easy days, eating less, avoiding foods, sticking perfectly to a diet, or fewer food-stuck events. People might hide symptoms or restrict more.
- No red X's, no guilt, and no "you'll lose your streak" messages.
- No celebrations during or right after a food-stuck event.

## Safety and food
- No calories, weight goals, portion goals, "good" or "bad" foods, or food scores.
- If someone reports losing weight without trying, being afraid to eat, or eating fewer and fewer foods, gently suggest talking to their doctor or a dietitian. Show no numbers or targets.
- Don't copy medical questionnaires such as the DSQ or EEsAI unless we have permission to use them.
- A gastroenterologist and a dietitian who know EoE must review the emergency screen, lessons, pattern rules and diet wording before anyone uses it. Keep a list of what they need to check.

## Privacy
Keep everything on the phone. No account, ads or tracking. Reminders say only "You have a reminder" unless the person turns names on.

## Look and feel
- Bright, warm and simple, with short words and big buttons.
- Give it its own look. Don't copy Noom's art, words or characters.
- Use simple pictures of food moving down a path. Avoid medical drawings and anything gross.
- Make text easy to read, never rely on color alone, and support larger text.

## When the design is ready
Test every path, including food stuck now, a bad day, a missed day, a late shot, and someone who only feels better because of workarounds. Then make a handoff folder for Claude Code (iPhone first) with the plan, the rules for every screen, the exact wording, pictures of each screen, and open questions for the clinicians.

## Sources
- ACG guideline on EoE, January 2025: https://journals.lww.com/ajg/fulltext/2025/01000/acg_clinical_guideline__diagnosis_and_management.16.aspx
- ACG patient handout, including when to go to the emergency room: https://gi.org/wp-content/uploads/2025/05/ACG-EoE-Infographic-FINAL.pdf
- Emergency signs, Alberta Health: https://myhealth.alberta.ca/Health/aftercareinformation/pages/conditions.aspx?hwid=abs2990
- Workarounds ("IMPACT"): https://pmc.ncbi.nlm.nih.gov/articles/PMC8063595
- EoE and restricted eating: https://pmc.ncbi.nlm.nih.gov/articles/PMC9306337
- Scopes during food reintroduction, Mayo Clinic: https://www.mayoclinic.org/medical-professionals/digestive-diseases/news/use-of-dietary-strategies-in-treating-eoe/mac-20431442
- Eohilia label: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=56f2023a-69b2-4470-b4ad-af7ec1be527a
- Dupixent dosing for EoE: https://www.dupixenthcp.com/eoe/dosage-administration