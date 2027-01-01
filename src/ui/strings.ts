import type { BadgeId } from "@/domain/badges";
import type { DietPhaseKind } from "@/domain/diet";
import type { StepStatus } from "@/domain/diet-timeline";
import type { Food, FoodGroup, MealKind } from "@/domain/food";
import type { Verdict } from "@/domain/before-after";
import type { HardDays } from "@/domain/food-clues";
import type { LessonId } from "@/domain/lessons";
import type { BeforeAndAfter } from "@/domain/patterns";
import type {
  AfterWait,
  DoseSlot,
  FridgeTime,
  MedicineKind,
  ShotReminder,
  ShotSchedule,
  ShotsLeft,
  ShotSpot,
  SteroidForm,
  Wait,
} from "@/domain/medicine";
import type {
  AgeGroup,
  DayOffKind,
  Level,
  Care,
  Condition,
  Diagnosis,
  Goal,
  LastScope,
  NextScope,
  OrNone,
  ReminderChoice,
  Sign,
  StuckCare,
  StuckDuration,
  StuckEnding,
  StuckPastYear,
  Texture,
  Trick,
  Worry,
  YesNoNotSure,
} from "@/domain/types";
import type { VisitKind } from "@/domain/visits";
import type { WeeklyAmount, WeeklyChange } from "@/domain/weekly";

/**
 * Every word the app shows, so a clinician's edits all land here. The words come from
 * docs/handoff/3-exact-wording.md. Emergency, allergy, medicine, diet and lesson wording must not
 * change without telling the owner.
 *
 * Lines marked NOT IN HANDOFF were written while building and still need the owner's OK.
 */

const NONE = "None of these";

/** “Theo’s”, or “Your child’s” when no name was given. */
export function whose(name: string): string {
  return name ? `${name}’s` : "Your child’s";
}

/** “Theo’s”, or “your child’s” in the middle of a sentence. */
export function whoseInside(name: string): string {
  return name ? `${name}’s` : "your child’s";
}

function who(name: string): string {
  return name || "your child";
}

/** Foods for kids and teens. The wording file leaves these out, so they come from the prototype. */
export const kidAndTeenFoods = {
  "cereal-with-milk": "Cereal with milk",
  pizza: "Pizza",
  pasta: "Pasta",
  "peanut-butter-sandwich": "Peanut butter sandwich",
  tofu: "Tofu",
  apple: "Apple",
  shrimp: "Shrimp",
  burger: "Burger",
  burrito: "Burrito",
  smoothie: "Smoothie",
  "protein-bar": "Protein bar",
  eggs: "Eggs",
  sushi: "Sushi",
};

export const labels = {
  ageGroup: {
    baby: "Baby, under 1",
    toddler: "Toddler, 1 to 3",
    kid: "Kid, 4 to 12",
    teen: "Teen, 13 to 17",
  } satisfies Record<AgeGroup, string>,

  /** Stands in for a missing name on the child buttons. */
  ageShort: {
    baby: "Baby",
    toddler: "Toddler",
    kid: "Kid",
    teen: "Teen",
  } satisfies Record<AgeGroup, string>,

  level: {
    baby: { easy: "Easy", slow: "Fussy", hard: "Hard", refused: "Refused" },
    toddler: { easy: "Easy", slow: "Fussy", hard: "Hard", refused: "Refused" },
    kid: { easy: "Easy", slow: "Slow", hard: "Hard", refused: "Refused" },
    teen: { easy: "Easy", slow: "Slow", hard: "Hard", refused: "Skipped it" },
  } satisfies Record<AgeGroup, Record<Level, string>>,

  medicineKind: {
    everyday: "Everyday medicine",
    steroid: "Swallowed steroid",
    shot: "Shot",
  } satisfies Record<MedicineKind, string>,

  slot: {
    morning: "Morning",
    midday: "Midday",
    evening: "Evening",
    bedtime: "Bedtime",
    today: "Today",
  } satisfies Record<DoseSlot, string>,

  steroidForm: {
    packet: "Drink from a packet",
    paste: "Mixed into a paste",
    inhaler: "Swallowed from an inhaler",
    other: "Another way",
  } satisfies Record<SteroidForm, string>,

  wait: {
    none: "No wait",
    "15": "15 minutes",
    "30": "30 minutes",
    "45": "45 minutes",
    "60": "60 minutes",
    "not-sure": "Not sure",
  } satisfies Record<Wait, string>,

  afterWait: {
    "rinse-and-spit": "Rinse and spit",
    "drink-water": "Drink some water",
    "brush-teeth": "Brush teeth",
    "not-sure": "Not sure",
  } satisfies Record<AfterWait, string>,

  shotSchedule: {
    "every-week": "Every week",
    "every-2-weeks": "Every 2 weeks",
    other: "Something else",
  } satisfies Record<ShotSchedule, string>,

  fridgeTime: {
    "30": "30 minutes",
    "45": "45 minutes",
    "not-sure": "Not sure",
  } satisfies Record<FridgeTime, string>,

  shotsLeft: { "0": "0", "1": "1", "2": "2", "3": "3", "4": "4" } satisfies Record<
    ShotsLeft,
    string
  >,

  shotReminder: {
    "day-before": "Day before",
    "day-of": "Day of",
    fridge: "Out of the fridge",
    reorder: "Reorder",
  } satisfies Record<ShotReminder, string>,

  shotSpot: {
    "right-arm": "Right upper arm",
    "left-arm": "Left upper arm",
    "right-belly": "Belly, right side",
    "left-belly": "Belly, left side",
    "right-thigh": "Right thigh",
    "left-thigh": "Left thigh",
  } satisfies Record<ShotSpot, string>,

  foodGroup: {
    milk: "Milk and dairy",
    egg: "Egg",
    wheat: "Wheat",
    soy: "Soy",
    nuts: "Peanuts and tree nuts",
    fish: "Fish and shellfish",
  } satisfies Record<FoodGroup, string>,

  /** In the journal, after “Has:”. “Nuts” is NOT IN HANDOFF wording file: from the prototype. */
  foodGroupShort: {
    milk: "Milk",
    egg: "Egg",
    wheat: "Wheat",
    soy: "Soy",
    nuts: "Nuts",
    fish: "Fish",
  } satisfies Record<FoodGroup, string>,

  meal: {
    bottle: "Bottle or nursing",
    solids: "Solids",
    breakfast: "Breakfast",
    lunch: "Lunch",
    dinner: "Dinner",
    snack: "Snack",
  } satisfies Record<MealKind, string>,

  food: {
    "breast-milk": "Breast milk",
    "regular-formula": "Regular formula",
    "soy-formula": "Soy formula",
    "special-formula": "Special formula",
    "baby-oatmeal": "Baby oatmeal",
    "sweet-potato": "Sweet potato",
    "peanut-puffs": "Peanut puffs",
    banana: "Banana",
    yogurt: "Yogurt",
    "scrambled-egg": "Scrambled egg",
    milk: "Milk",
    cheese: "Cheese",
    toast: "Toast",
    "mac-and-cheese": "Mac and cheese",
    "peanut-butter": "Peanut butter",
    chicken: "Chicken",
    rice: "Rice",
    "fish-sticks": "Fish sticks",
    ...kidAndTeenFoods,
  } satisfies Record<Food, string>,

  dayOff: { sick: "Sick day", scope: "Scope day" } satisfies Record<DayOffKind, string>,

  sign: {
    "threw-up": "Threw up",
    "spit-up": "Spit up a lot",
    "food-came-up": "Food came back up",
    gagged: "Gagged",
    "cried-or-arched": "Cried or arched back",
    "seemed-in-pain": "Seemed in pain",
    "tummy-sore": "Tummy seemed sore",
    "pushed-food-away": "Pushed food away",
    "slept-badly": "Slept badly",
    "tummy-pain": "Tummy pain",
    "hurt-to-swallow": "Hurt to swallow",
    heartburn: "Heartburn",
    "chest-pain": "Chest pain",
    stuck: "Food seemed stuck",
    none: NONE,
  } satisfies Record<OrNone<Sign | "stuck">, string>,

  worry: {
    weight: "Losing weight, or not growing as expected",
    "scared-to-eat": "Scared to eat",
    "fewer-foods": "Eating fewer and fewer foods",
    none: NONE,
  } satisfies Record<OrNone<Worry>, string>,

  trick: {
    "short-feeds": "Lots of short feeds",
    "many-breaks": "Many breaks",
    coaxing: "Needed coaxing",
    "only-milk": "Only wanted milk",
    "lots-of-drinks": "Lots of drinks",
    "tiny-bites": "Tiny bites",
    "only-soft-foods": "Only soft foods",
    "held-in-mouth": "Held food in mouth",
    "very-slow-meal": "Very slow meal",
    "lots-of-chewing": "Lots of chewing",
    "avoided-a-food": "Avoided a food",
    "skipped-a-pill": "Skipped a pill",
    none: NONE,
  } satisfies Record<OrNone<Trick>, string>,

  texture: {
    "breast-milk": "Breast milk",
    formula: "Formula",
    puree: "Purée",
    "soft-lumps": "Soft lumps",
    meat: "Meat",
    bread: "Bread",
    rice: "Rice",
    "raw-vegetables": "Raw vegetables",
    "soft-foods": "Soft foods",
    milk: "Milk",
    pills: "Pills",
  } satisfies Record<Texture, string>,

  diagnosis: {
    yes: "Yes",
    "finding-out": "Still finding out",
    "not-sure": "Not sure",
  } satisfies Record<Diagnosis, string>,

  stuckPastYear: {
    no: "No",
    once: "Once",
    few: "A few times",
    many: "Many times",
    "not-sure": "Not sure",
  } satisfies Record<StuckPastYear, string>,

  care: {
    "acid-reducer": "Acid reducer (PPI)",
    steroid: "Swallowed steroid",
    shots: "Shots (biologic)",
    diet: "Elimination diet",
    stretching: "Stretching (dilation)",
    none: "None yet",
  } satisfies Record<OrNone<Care>, string>,

  condition: {
    asthma: "Asthma",
    eczema: "Eczema",
    "hay-fever": "Hay fever",
    "food-allergies": "Food allergies",
    none: NONE,
  } satisfies Record<OrNone<Condition>, string>,

  severeAllergy: { yes: "Yes", no: "No", "not-sure": "Not sure" } satisfies Record<
    YesNoNotSure,
    string
  >,

  lastScope: {
    never: "Never",
    "past-year": "In the past year",
    "over-a-year": "More than a year ago",
    "not-sure": "Not sure",
  } satisfies Record<LastScope, string>,

  nextScope: {
    booked: "Booked",
    "not-booked": "Not booked",
    "not-sure": "Not sure",
  } satisfies Record<NextScope, string>,

  goal: {
    "calmer-meals": "Calmer meals",
    "eating-out": "Eating out with less worry",
    "trigger-foods": "Narrowing down trigger foods",
    "ready-for-doctor": "Being ready for the doctor",
  } satisfies Record<Goal, string>,

  reminder: {
    "13:00": "After lunch, 1:00",
    "19:00": "After dinner, 7:00",
    "20:30": "Bedtime, 8:30",
    off: "No reminders",
  } satisfies Record<ReminderChoice, string>,

  stuckEnding: {
    "went-down": "It went down",
    "came-up": "It came back up",
    "doctor-removed": "A doctor removed it",
  } satisfies Record<StuckEnding, string>,

  stuckDuration: {
    "under-5-min": "Under 5 minutes",
    "5-to-30-min": "5 to 30 minutes",
    "30-min-to-2-h": "30 minutes to 2 hours",
    "over-2-h": "Over 2 hours",
    "not-sure": "Not sure",
  } satisfies Record<StuckDuration, string>,

  stuckCare: {
    none: "No",
    "called-doctor": "Called the doctor",
    "went-to-er": "Went to the ER",
    "called-911": "Called 911",
  } satisfies Record<StuckCare, string>,
};

export const common = {
  appName: "Mealtime Bear",
  back: "Back",
  save: "Save",
  saved: "Saved.",
  removed: "Removed.",
  redButton: "Choking or food stuck",
  childButtons: "Whose information", // NOT IN HANDOFF (screen readers only)
  selected: "✓ ",
};

/** Screens 20 to 23. Needs clinical review: 4-clinician-questions.md, section A. */
export const emergency = {
  title: "Choking or stuck",
  close: "Close",
  teenAlone: "Alone? Get an adult right now.",
  call911Heading: "Call 911 if your child:",
  call911Signs: [
    "is struggling to breathe, or can’t cry, talk or cough",
    "can’t swallow at all, or can’t swallow their saliva",
    "has severe chest pain",
    "passes out or won’t wake up",
  ],
  call911: "Call 911",
  choking: "Choking? If you know choking first aid, start it now.",
  erHeading: "Go to the emergency room if:",
  erSigns: [
    "food seems stuck and won’t go down or come up",
    "they may have swallowed a battery, magnet or other object",
  ],
  littleOnesLead: "Little ones can’t tell you.",
  littleOnes: " Drooling, gagging or suddenly refusing food can mean something is stuck.",
  whosePlan: "Whose plan", // screen readers only, from the prototype's code
  planHeading: (name: string) => `${whose(name)} plan from the doctor`,
  planHeadingDuringSetup: "Your plan from the doctor",
  noPlan: "No plan added yet. Follow the steps above.",
  callDoctor: (doctor: string) => `Call ${doctor || "the doctor"}`,
  over: "It’s not stuck anymore",
  overDuringSetup: "Tell the doctor, even though it’s over. You can write it down after setup.",
  /** NOT IN HANDOFF. Shown if saved plans can’t be read, so it never claims there’s no plan. */
  planUnavailable: "We couldn’t open your plan. Follow the steps above.",
  /** NOT IN HANDOFF. Shown if the phone refuses to start a call. */
  callFailedTitle: "The call didn’t start",
  callFailed: (number: string) => `Use any phone to call ${number}.`,
};

/** Screen 24, then 18. */
export const afterward = {
  title: "What happened?",
  notNow: "Not now",
  intro: (name: string) => `For ${whoseInside(name)} doctor. Fill in what you can.`,
  stillStuck: "Still drooling, gagging, in pain or can’t swallow? It may still be stuck.",
  goBack: "Go back for help",
  ending: "How did it end?",
  duration: "How long did it last?",
  food: "What was it?",
  care: "Did you get care?",
  tellDoctor: "Tell the doctor about this, even though it passed.",
  tellDoctorNext: (name: string) =>
    `Tell ${whoseInside(name)} doctor about this, even though it’s over.`,
};

/** Screen 25. */
export const planForm = {
  title: (name: string) => `${whose(name)} food-stuck plan`,
  intro: "Type the doctor’s exact words. We’ll show them just as you write them.",
  words: "What the doctor said to do",
  doctor: "Doctor or clinic",
  phone: "Phone number",
  noPlanYet: "Don’t have a plan yet? Ask the doctor: “What should we do if food gets stuck?”",
  save: "Save plan",
  saved: "Plan saved.",
  savedNewBadge: "Plan saved. New badge: Plan ready.",
  savedEmpty: "No plan saved.",
};

/** Screens 30 to 42. */
export const setup = {
  welcome: "Hi! Let’s get to know your child.",
  welcomeIntro:
    "About 11 quick questions. You can skip almost all of them, and everything stays on this phone.",
  start: "Let’s go",
  progress: (step: number, total: number) => `${step} of ${total}`,
  progressSpoken: (step: number, total: number) => `Question ${step} of ${total}`,
  next: "Next",
  skip: "Skip",
  finished: "You’re all set!",

  adult: {
    title: "Are you 18 or older?",
    intro: "This app is for the grown-up who takes care of the child.",
    yes: "Yes",
    no: "No",
    required: "Pick Yes or No",
    reminder: "Please pick Yes or No.",
  },
  under18: {
    title: "This app is for grown-ups.",
    thanks:
      "Thanks for telling us. Please ask a parent or another adult who takes care of you to set it up.",
    nothingSaved: "Nothing was saved.",
    emergency: "Is food stuck, or is someone choking? Get an adult now and tap the red button.",
    back: "Go back",
  },
  child: {
    title: "Who are you caring for?",
    intro: "We need an age so we can ask the right questions.",
    name: "First name or nickname",
    namePlaceholder: "Optional",
    age: "Age",
    required: "Pick an age to go on",
    reminder: "Please pick an age.",
  },
  diagnosis: {
    title: (name: string) => `Has a doctor said ${who(name)} has EoE?`,
    notConfirmed:
      "That’s okay. This app can’t tell you if it’s EoE, but it can help you keep good notes for the doctor.",
  },
  signs: {
    title: "What have you noticed lately?",
    intro: "Tap any that fit.",
    worries: "Any of these too?",
    worryNote: "It’s a good idea to talk to the doctor or a dietitian about this soon.",
  },
  tricks: {
    title: "What makes eating easier?",
    intro: "Small tricks can hide trouble, so they’re worth knowing.",
  },
  stuck: {
    title: "Has food gotten stuck in the past year?",
    note: "Make sure the doctor knows, even if it passed. We’ll add it to your list.",
  },
  care: {
    title: (name: string) => `What care is ${who(name)} getting now?`,
    intro: "Tap any that fit.",
  },
  conditions: {
    title: (name: string) => `Does ${who(name)} have any of these?`,
    intro: "Tap any that fit.",
    severe: "Can a food allergy cause a severe reaction?",
    severeYes: "This app doesn’t cover allergic emergencies. Always follow your allergy plan.",
    severeNotSure:
      "This app doesn’t cover allergic emergencies. Ask the doctor if you need an allergy plan.",
  },
  scopes: {
    title: "Tell us about scopes",
    intro: "A scope is when the doctor looks at the food pipe with a tiny camera.",
    last: "Last scope",
    next: "Next scope",
  },
  goal: { title: "What do you want most?" },
  reminder: {
    title: "When should we remind you to check in?",
    intro: "Your phone will only say “You have a reminder.”",
  },
};

/** Screen 43. */
export const profile = {
  title: (name: string) => `${whose(name)} eating profile`,
  tag: "From your answers",
  ask: "Bring these up with the doctor",
  askStuck: (often: string) => `Food got stuck in the past year (${often}).`,
  askPlan: "What to do if food gets stuck. Ask for a plan you can add here.",
  askWorries: (worries: string) => `${worries}. Ask if a dietitian could help too.`,
  askTricks: (tricks: string) => `The tricks that make eating easier: ${tricks}.`,
  askCause: "What could be causing the eating trouble.",
  askSteroid: "Exactly how to give the steroid, and how long to wait before eating or drinking.",
  askDiet: "What comes next in the diet, and when.",
  askScope: "Whether another scope is needed, and when.",
  askAllergy: "Whether you need a food allergy plan.",
  noticed: "What you’ve noticed",
  easier: "What makes eating easier",
  easierNote: "These can hide trouble, so we’ll keep track of them too.",
  care: "Care right now",
  goal: "What you want most",
  allergy: "This app doesn’t cover allergic emergencies. Always follow the allergy plan.",
  disclaimer: "This only repeats what you told us. It isn’t a diagnosis or advice about treatment.",
  start: "Start using the app",
  // NOT IN HANDOFF from here down: 5-known-gaps.md asks for changing and removing a child.
  change: "Change answers",
  remove: (name: string) => `Remove ${who(name)}`,
  removeTitle: (name: string) => `Remove ${who(name)}?`,
  removeWarning: "This deletes everything saved about them on this phone. It can’t be undone.",
  removeConfirm: "Remove",
  removeCancel: "Cancel",
};

/** Screens 01 to 06, and 44. */
export const today = {
  /** The handoff says to drop the caregiver’s name or ask for it. Setup doesn’t ask, so it’s dropped. */
  hello: "Hi!",
  chooseChild: "Choose a child", // screen readers only, from the prototype’s code
  lastSevenDays: "The last seven days", // screen readers only, from the prototype’s code
  dayMarks: { rest: "Rest", sick: "Sick", scope: "Scope" },
  dayDone: (day: string) => `${day}, checked in. Change it`,
  dayRest: (day: string) => `${day}, rest day used. Add a check-in`,
  dayOff: (day: string, kind: DayOffKind) => `${day}, ${kind} day. Add a check-in`,
  dayToday: (day: string) => `${day}, today. Check in`,
  dayMissed: (day: string) => `${day}, no check-in. Add one`,
  firstDay: "Your first day!",
  streak: (days: number) => `${days}-day streak.`,
  earnRest: "Every 5 check-ins earns a rest day.",
  restSaved: (days: number) => (days === 1 ? "1 rest day saved." : `${days} rest days saved.`),
  same: "Same as yesterday",
  askDayOff: "Sick day or scope day?",
  dayOffNote: "Your streak is safe. Check in if you want to.",
  undo: "Undo",
  checkedIn: "You checked in today",
  teenCheckedIn: (name: string) => `${name || "Your teen"} checked in.`,
  evening: (what: string) => `Evening: ${what}`,
  change: "Change it",
  addEvening: "Add evening",
  changeEvening: "Change evening", // NOT IN HANDOFF wording file: from the prototype
};

export const tabs = {
  label: "Main",
  today: "Today",
  food: "Food",
  patterns: "Patterns",
  meds: "Meds",
  more: "More",
};

export const dayOff = {
  title: "A day off from checking in",
  intro: (day: string | null) =>
    `For ${day ?? "today"}. Your streak stays safe, and it won’t use a rest day.`,
  sick: "Sick day",
  sickLine: "A cold, a fever or a tummy bug",
  scope: "Scope day",
  scopeLine: "A scope or stretching visit",
  drinking: "Refusing drinks or peeing much less? Call the doctor now.",
  neverMind: "Never mind",
  saved: "Saved. Your streak is safe.",
};

/** Screens 07 to 15. The warnings need clinical review: 4-clinician-questions.md, section B. */
export const checkIn = {
  close: "Close check-in",
  today: "Today",
  evening: "This evening",
  whoIsCheckingIn: "Who is checking in", // screen readers only, from the prototype’s code
  parent: "Parent",
  question: (about: { ageGroup: AgeGroup; name: string; teen: boolean; when: string }) => {
    if (about.teen) return `How did eating go for you ${about.when}?`;
    const what = about.ageGroup === "baby" ? "feeding" : "eating";
    return `How did ${what} go for ${who(about.name)} ${about.when}?`;
  },
  when: { today: "today", evening: "this evening", past: "that day" },
  signs: "What did you see?",
  signsTeen: "What did you notice?",
  signsIntro: "Optional. Tap any that fit.",
  howMany: "How many times?",
  counts: { "1": "1", "2": "2", "3": "3+" },
  tricks: "What made eating easier?",
  tricksIntro: "Small tricks can hide trouble.",
  textures: "What was hard to eat?",
  texturesBaby: "What was hard to take?",
  food: "Which food? (optional)",
  wasDayOff: "It was a sick or scope day",
  addWhatHappened: "Add what happened",
  changeWhatHappened: "Change what happened",
  done: "Done",
  pick: "Pick a picture to finish",
  pickReminder: "Pick one of the four pictures first.",
  stuckNow: "Is it stuck right now?",
  stuckYes: "Yes, get help",
  stuckNo: "No, it’s over now",
  chestPain: "Severe chest pain right now? Call 911.",
  refused: {
    baby: "Refusing every feed, or far fewer wet diapers? Call the doctor now.",
    parent: "Refusing drinks too, or peeing much less? Call the doctor now.",
    teen: "Can’t drink either, or peeing much less? Tell an adult and call the doctor now.",
  },
  threwUp: {
    baby: "Green, bloody or very forceful? Get emergency care. For any other throwing up under age 1, call the doctor.",
    parent: "Green or bloody? Get emergency care.",
    teen: "Green or bloody? Tell an adult now and get emergency care.",
  },
};

/** Screens 16 to 18, and “After a check-in” in part 2 of the wording. */
export const finish = {
  stuck: "Thanks for writing it down.",
  hard: "Got it. Hard days count too.",
  evening: "Evening added.",
  today: "That’s today done.",
  past: "Day saved.",
  newBadge: "New badge",
  daysOfNotes: (days: number) => (days === 1 ? "1 day of notes" : `${days} days of notes`),
  nextStep: "Next step",
  goodToKnow: "Good to know",
  fromCheckIns: "From your check-ins",
  whyHeading: "Why this helps",
  teenStuck: "Tell your parent and your doctor about this, even though it’s over.",
  easy: "An easy day is good to write down too. It can’t show what’s happening inside, though. Only a scope can show if there’s inflammation.",
  easyWithTricks: (n: number) =>
    `You picked Easy, plus ${n} ${n === 1 ? "thing" : "things"} that made eating easier. Both matter. Small tricks can make a hard day look easy.`,
  why: "Kids can’t always say what hurts. Your notes help the doctor see it.",
  whyTeen: "Your notes help your doctor see what eating is really like for you.",
  ofDays: (days: number, of: number) => `${days} of the last ${of} check-in days`,
  threwUp: (name: string, count: string) =>
    `${name || "Your child"} threw up on ${count}. Worth telling the doctor.`,
  threwUpTeen: (count: string) =>
    `You threw up on ${count}. Tell your parent, and bring it up with your doctor.`,
  trick: (trick: string, count: string) => `“${trick}” came up on ${count}.`,
  hardMeals: (count: string) => `Hard or refused meals came up on ${count}.`,
  tellDoctor: " Worth telling the doctor.",
  tellYourDoctor: " Worth telling your doctor.", // NOT IN HANDOFF wording file: the prototype says this to teens
  back: "Back to Today",
};

/** Screens 60 to 62 and 65, and the medicine cards elsewhere. Needs clinical review. */
export const medicines = {
  title: "Medicines",
  none: "No medicines yet.",
  toldUs: (list: string) =>
    `You told us about: ${list}. Add each one so we can help you keep track.`,
  add: "Add a medicine",
  neverDose: "This app never suggests or changes a dose. Follow the label and the care team.",
  change: "Change",
  changeNamed: (name: string) => `Change ${name}`, // screen readers only
  label: (words: string) => `Label: “${words}”`,
  markGiven: "Mark given",
  given: "✓ Given",
  /** “Morning medicine” */
  slotTitle: (slot: DoseSlot) => (slot === "today" ? "Medicine" : `${labels.slot[slot]} medicine`),
  /** “Wait before eating: 30 minutes”. NOT IN HANDOFF as a line: the owner took out the timers. */
  detail: (what: string, answer: string) => `${what}: ${answer}`,
  askWait: "Ask the pharmacist how long to wait before eating.",
  week: (week: number) => {
    if (week > 12) {
      return `Week ${week}. The label is for up to 12 weeks. Ask the doctor what’s next.`;
    }
    const line = `Week ${week} of up to 12 on the label.`;
    return week > 9 ? `${line} Ask the doctor what comes next.` : line;
  },

  shotEvery: (schedule: ShotSchedule | null) =>
    `Shot, ${schedule ? labels.shotSchedule[schedule].toLowerCase() : "schedule not set"}`,
  shotToday: "Shot day is today",
  shotNotMarked: (day: string) => `The ${day} shot isn’t marked`,
  nextShot: (day: string, days: number) =>
    `Next: ${day} (${days === 1 ? "tomorrow" : `${days} days`})`,
  noDate: "No date set",
  setDate: "Set the date",
  dateChanged: "The date changed",
  gaveIt: "We gave the shot",
  whatHappened: "No problem. What happened?",
  onTime: "We gave it on time",
  late: "We gave it late",
  notYet: "Not yet",
  noShots: "No shots marked yet.",
  lastShot: (day: string, spot: string) => `Last shot: ${day}${spot && `, ${spot}`}.`,
  leftAtHome: (left: ShotsLeft) => `${left} left at home.`,
  lastOne: "Last one at home. Time to reorder.",
  noneLeft: "None left at home. Time to reorder.",

  cardToday: "Shot day",
  cardTomorrow: "Shot tomorrow",
  cardNotMarked: "Shot not marked yet",
  open: "Open",
};

/** Screens 63, 64, 66 and 67. Needs clinical review. */
export const shotForm = {
  close: "Close",
  where: "Where did it go?",
  newSpot: "Try a new spot each time.",
  lastTime: (spot: string) => `Last time: ${spot}. Try a new spot each time.`,
  tapSpot: "Tap a spot on Teddy",
  usedLast: (spot: string) => `${spot}, used last time`,
  leftAndRight: "L and R are the child’s own left and right.",
  sameSpot: "That’s the same spot as last time. If you haven’t given it yet, pick a different one.",
  dupixent:
    "From the Dupixent instructions: stay 2 inches from the belly button, and skip skin that’s sore, bruised or scarred. Only a caregiver should use the upper arm.",
  dupixentTeen:
    "After training, teens can give their own Dupixent shot. An adult should give it or watch.",
  saveNoSpot: "Save without a spot",
  savedNext: (day: string) => `Saved. Next shot: ${day}.`,
  savedNoDate: "Saved. Add the next date when you know it.",

  noGuess: "Let’s not guess the next date",
  rules: "The rules after a late or moved shot depend on the medicine and how often it’s given.",
  check: "Check “missed dose” in the instructions, or call the pharmacist.",
  gaveOn: "Day you gave it",
  nextDate: "Next date they gave you",
  newDate: "New date they gave you",
  blankOk: "Don’t know yet? Save it blank and come back after you call.",
  savedAfterCall: "Saved. Add the date after you call.",
};

/** Screens 68 to 72. Needs clinical review. */
export const medicineForm = {
  step: (step: number) => `Step ${step} of 3`,
  title: (name: string) => `Add a medicine for ${who(name)}`,
  search: "Search or type the name",
  useTyped: "Use the name I typed",
  acidReducer: "Acid reducer",
  cancel: "Cancel",
  copy: "Copy the details from the label or the doctor.",
  changeIntro: "Change what you need.", // NOT IN HANDOFF wording file: from the prototype
  name: "Medicine",
  kind: "What kind is it?",
  pickKind: "Pick what kind it is.",
  words: "What does the label say?",
  wordsIntro: "Copy it word for word.",
  times: "When do you give it?",
  timesIntro: "Tap every time that fits.",
  form: "How were you told to give it?",
  formIntro: "Swallowed steroids come in a few forms.",
  wait: "How long to wait before eating or drinking?",
  waitIntro: "Use the instructions you were given.",
  waitNotSure: "Ask the pharmacist how long to wait before eating.",
  afterWait: "What happens after the wait?",
  eohilia:
    "From the Eohilia label: for age 11 and up, for up to 12 weeks. Nothing to eat or drink for 30 minutes, then rinse and spit. If the doctor told you something else, follow the doctor.",
  week: "Which week are you in?",
  schedule: "How often?",
  scheduleIntro: "Use what the doctor ordered.",
  nextShot: "Next shot date",
  fridge: "How long out of the fridge first?",
  fridgeIntro: "Use the time in the instructions that came with it.",
  left: "Shots left at home",
  remind: "Remind me",
  remindIntro: "Your phone only says “You have a reminder.”",
  checkIt: "Check it",
  remove: "Remove this medicine",

  matches: "Does this match the label?",
  matchesIntro: "Look at the box or bottle while you check.",
  notAdded: "Not added",
  fix: "Fix it",
  save: "Yes, save",
  rows: {
    child: "For",
    name: "Medicine",
    kind: "Kind",
    words: "Label says",
    times: "When",
    form: "How",
    wait: "Wait before eating",
    afterWait: "After the wait",
  },
};

/** The prototype shows these when checking a shot, but the wording file only lists a steroid. */
export const shotRows = {
  child: "Your child",
  schedule: "How often",
  nextShot: "Next shot",
  fridge: "Out of the fridge",
  left: "Shots left at home",
  reminders: "Reminders",
  off: "Off",
  week: "Week", // NOT IN HANDOFF: rule 8 says to confirm every detail, and it wasn’t listed
};

/** NOT IN HANDOFF. */
export const medicineExtras = {
  removeTitle: (name: string) => `Remove ${name}?`,
  removeWarning:
    "It won’t show here anymore. What you marked given stays on this phone for the doctor report.",
  previousMonth: "Month before", // screen readers only
  nextMonth: "Month after", // screen readers only
};

/** Screens 90 to 92. Needs clinical review: 4-clinician-questions.md. */
export const patterns = {
  title: "Patterns",
  empty: "Patterns start after your first check-in.",
  onceAWeek: "Once a week",
  question: (name: string) => `Did EoE change what, where or with whom ${who(name)} ate this week?`,
  amounts: { no: "No", little: "A little", lot: "A lot" } satisfies Record<WeeklyAmount, string>,
  changes: {
    "different-food": "Different food",
    "skipped-party": "Skipped a party",
    "didnt-eat-out": "Didn’t eat out",
    "ate-alone": "Ate alone",
    "hard-at-school": "Hard at school",
  } satisfies Record<WeeklyChange, string>,
  aLot: "That’s a lot to carry. It’s worth telling the doctor how much it affects daily life.",
  thanks: "Thanks. It’ll be in the doctor report.",

  hiding: "Fewer hard days, but more tricks",
  hidingCounts: ({ before, after }: BeforeAndAfter) =>
    `Hard days went from ${before.hard} of ${before.days} to ${after.hard} of ${after.days}. Days with tricks went from ${before.tricks} of ${before.days} to ${after.tricks} of ${after.days}.`,
  hidingTell: "This may not be real improvement. Tell the doctor about both.",
  onlyAScope: "Only a scope can show if the inflammation is better.",

  hard: "Hard days",
  hardMeaning: "Hard or refused meals, throwing up, or food stuck",
  tricks: "Days with eating tricks",
  tricksMeaning: "Like extra drinks, tiny bites or very slow meals",
  noCount: "–", // NOT IN HANDOFF wording file: from the prototype
  noDays: "none", // NOT IN HANDOFF wording file: from the prototype
  ofDays: (days: number) => `of ${days}`,
  /** For the wide bars that show when text is large. */
  countOf: (count: number, days: number) => `${count} of ${days}`,
  weekSpoken: (day: string, what: string) => `Week of ${day}: ${what}`,
  noCheckIns: "no check-ins",
  hardSpoken: (count: number, days: number) => `${count} of ${days} check-in days were hard`,
  tricksSpoken: (count: number, days: number) =>
    `${count} of ${days} check-in days had eating tricks`,
  early: (days: number) =>
    `${days} of 28 check-in days so far. We’ll wait for 28 before pointing out any change.`,

  alsoNoted: "Also noted",
  threwUp: "Threw up",
  days: (days: number) => (days === 1 ? "1 day" : `${days} days`),
  gotStuck: "Food got stuck",
  noneNoted: "None noted",
  hardToGetDown: "Hard to get down",

  change: "What changed since a treatment started?",
  changeWait:
    "When a treatment starts, we can compare the days before and after. It takes 28 check-in days on each side.",
  changeSince: (what: string) => `What changed since ${what}?`,
  before: "Before",
  after: "After",
  daysWithTricks: "Days with tricks",
  verdict: {
    chance: "The change in hard days could just be chance.",
    "fewer-hard": "There were fewer hard days.",
    "fewer-hard-more-tricks":
      "There were fewer hard days, but more days with tricks. The tricks may be hiding trouble.",
    "more-hard": "There were more hard days. Tell the doctor.",
  } satisfies Record<Verdict, string>,
  alsoChanged: "What else changed:",
  makeReport: "Make a doctor report",
};

/** NOT IN HANDOFF, apart from “came out”. Says what the app knows, and never when a medicine began. */
export const careChanges = {
  cameOut: (foods: string) => `${foods} came out`,
  cameBackIn: (foods: string) => `${foods} came back in`,
  outEnded: (foods: string) => `Foods out (${foods}) ended`,
  backInEnded: (foods: string) => `Food back in (${foods}) ended`,
  firstMarked: (medicine: string) => `${medicine} was first marked given`,
  stretching: "Stretching (dilation)",
  /** “Egg came out Nov 20.” */
  on: (what: string, day: string) => `${what} ${day}.`,
  mayBeEarlier: (day: string) => `First marked given here ${day}. It may have started before that.`,
  nothingElse: "Nothing else you wrote down.",
};

/** Screen 93. Needs clinical review: 4-clinician-questions.md. */
export const report = {
  newBadge: "New badge: Doctor report.",
  title: "Doctor report",
  heading: (name: string, age: string) => `${name || "Your child"}, ${age.toLowerCase()}`,
  range: (days: number, period: string) =>
    `${days} check-in ${days === 1 ? "day" : "days"}, ${period}`,
  dates: (from: string, to: string) => `${from} to ${to}`,
  noCheckIns: "No check-ins yet",
  hard: "Hard days",
  countOf: (count: number, days: number) => `${count} of ${days}`,
  threwUp: "Threw up",
  countOfDays: (count: number, days: number) =>
    `${count} of ${days} ${days === 1 ? "day" : "days"}`,
  stuck: "Food stuck",
  noneNoted: "None noted",
  tricks: "Days with eating tricks",
  hiding: "Tricks went up while hard days went down.",
  hardToGetDown: "Hard to get down (days)",
  medicines: "Medicines",
  noneAdded: "None added",
  given: (medicine: string, days: string) => `${medicine}: marked given ${days}`,
  removed: (medicine: string) => `${medicine} (removed from the app)`, // NOT IN HANDOFF
  diet: "Diet",
  noDiet: "No diet plan",
  noDietNow: "Plan added, nothing active today",
  phase: { out: "Foods out", "back-in": "Food back in" } satisfies Record<DietPhaseKind, string>,
  phaseNow: "Now",
  phaseDone: "Done",
  noEnd: (from: string) => `${from}, no end date yet`,
  phaseNotes: "Notes from the care team",
  scopes: "Scopes",
  next: "Next",
  visit: {
    scope: "Scope with biopsies",
    stretching: "Stretching (dilation)",
    both: "Scope with biopsies, stretching (dilation)", // NOT IN HANDOFF: it only says “Both”
  } satisfies Record<VisitKind, string>,
  reportSays: "Report says",
  eosinophils: "Eosinophil count",
  askFoods: "Foods to ask about (clues, not proof)",
  weekly: "Did EoE change eating this week?",
  disclaimer:
    "Notes kept by a caregiver. Not a diagnosis. Fewer hard days doesn’t show whether inflammation is better.",
  questions: "Questions to ask",
  staysHere: "Nothing leaves this phone unless you choose to share it.",
  share: "Share or print",
  /** NOT IN HANDOFF. */
  cannotShare: "This phone can’t share files, so the report wasn’t made.",
  /** NOT IN HANDOFF. */
  shareFailed: "The report didn’t open for sharing. Please try again.",
};

export const dayWords = { today: "Today", yesterday: "Yesterday" };

/** Screens 50 and 51, and the food card on Today. */
export const food = {
  title: "Food",
  sides: "Journal or clues", // screen readers only, from the prototype’s code
  journal: "Journal",
  clues: "Food clues",
  add: "Add food",
  empty: (name: string) => `Nothing here yet. Add what ${who(name)} eats. No amounts needed.`,
  journalTitle: "Food journal",
  addedToday: (count: number) => {
    if (count === 0) return "Nothing added today";
    return count === 1 ? "1 thing added today" : `${count} things added today`;
  },
  noCheckIn: "No check-in yet",
  checkIn: (what: string) => `Check-in: ${what}`,
  has: (groups: string) => `Has: ${groups}`,
  newFood: "New food",
  changeMeal: (meal: string, foods: string) => `Change ${meal}: ${foods}`, // screen readers only
  onDoctorsList: (group: string, name: string) =>
    `${group} is on ${whoseInside(name)} list from the doctor. Go ahead and write it down. It helps the doctor to know.`,
};

/** Screens 52 and 53. The allergy warning needs clinical review: 4-clinician-questions.md, 12. */
export const mealForm = {
  close: "Close",
  day: "Day",
  title: (name: string) => `What did ${who(name)} have?`,
  foods: "Foods",
  foodsIntro: "Tap all that fit. No amounts needed.",
  other: "Something else",
  groups: "Did it have any of these?",
  groupsIntro: "We guess from the foods you tap. Check the label and fix it.",
  firstTime: "First time trying one of these",
  allergy:
    "Trouble breathing, or swelling of the lips, tongue or throat? Call 911. For hives or sudden vomiting, follow the allergy plan or call the doctor now.",
  pick: "Pick a food to save",
  pickReminder: "Tap a food, or type one.",
  added: "Added to the journal.",
  changed: "Changed.",
  remove: "Remove this", // NOT IN HANDOFF wording file: from the prototype
};

/** Screens 54 and 55. Needs clinical review: 4-clinician-questions.md, section D. */
export const foodClues = {
  closer: "Getting closer to your first clues",
  start: "Clues start with your notes",
  progress: (days: number) => `${days} of 28 check-in days`,
  why: "We wait for 28 days so one bad day doesn’t put the blame on the wrong food.",
  askTitle: "Foods to ask the doctor about",
  from: (days: number) =>
    `From ${days} check-in days. “Hard” means a hard or refused meal, throwing up, or food stuck, that day or the next.`,
  withIt: "With it:",
  withoutIt: "Without it:",
  hardDays: (hard: number, days: number) => `hard days ${hard} of ${days}`,
  notProof: "This is a clue, not proof. Something else may have changed on those days.",
  addToList: "Add to my doctor list",
  onList: "✓ On your doctor list",
  nothing: "No food stands out right now. That doesn’t mean every food is fine.",
  others: "Other foods",
  noDifference: (withIt: HardDays, withoutIt: HardDays) =>
    `No clear difference. Hard days: ${withIt.hard} of ${withIt.days} with it, ${withoutIt.hard} of ${withoutIt.days} without.`,
  notEnough: (days: number) =>
    `Eaten on ${days} ${days === 1 ? "day" : "days"}. Not enough to say yet.`,
  dontCut: "Please don’t cut foods out on your own.",
  dontCutWhy: "Growing kids need them. The care team can do it safely.",
  how: "How a trigger food is found",
  howSteps: [
    "You keep notes and spot clues.",
    "The doctor picks foods to take out for a while.",
    "Foods come back a little at a time.",
    "Scopes show which food brings the inflammation back.",
  ],
  confirmed: "Triggers the doctor confirmed",
  confirmedIntro: "Only tap a food if the doctor told you.",
};

/** Screens 80 and 81. Needs clinical review: 4-clinician-questions.md, section F. */
export const diet = {
  title: "Diet timeline",
  intro: "The care team sets the foods and dates. We just keep track.",
  empty: "No diet plan here. Only add one if the care team gave you one.",
  status: { done: "Done", now: "Now", next: "Next", later: "Later" } satisfies Record<
    StepStatus,
    string
  >,
  kind: { out: "Foods out", "back-in": "Food back in" } satisfies Record<DietPhaseKind, string>,
  phase: (kind: DietPhaseKind, foods: string) => `${diet.kind[kind]}: ${foods}`,
  noDate: "No date yet",
  dates: (starts: string, ends: string) => `${starts} to ${ends}`,
  noEnd: (starts: string) => `${starts}, no end date yet`,
  onlyEnd: (ends: string) => `Ends ${ends}`, // NOT IN HANDOFF: for an end date with no start
  mistake: "Had some by mistake?",
  mistakeText: "It happens. Write it in the food journal so the care team knows.",
  addPhase: "Add a phase",
  addScope: "Add a scope",
  worried:
    "Worried about growth, weight or getting enough to eat? Call the doctor or dietitian. You don’t have to wait for the next visit.",
  /** On Add food. */
  isOut: (group: string, name: string) =>
    `${group} is out right now in ${whoseInside(name)} plan. Go ahead and write it down. It helps the care team to know.`,
  /** On More. */
  outNow: (foods: string) => `Out now: ${foods}`,
  planAdded: "Plan added",
  noPlan: "No plan added",
};

/** Screen 82. */
export const phaseForm = {
  add: "Add a phase",
  change: "Change this phase",
  intro: "Use the plan from the care team. This app never picks foods or dates.",
  kind: "What happens in this phase?",
  foods: "Which foods?",
  other: "Something else",
  starts: "Starts",
  ends: "Ends",
  blankOk: "No date yet? Leave it blank.",
  notes: "Notes from the care team",
  notesIntro: "Their words, not ours.",
  pickFood: "Pick a food from the plan.",
  backward: "The end date is before the start.",
  remove: "Remove this phase",
  removeTitle: "Remove this phase?", // NOT IN HANDOFF
  removeWarning: "This deletes it from this phone. It can’t be undone.", // NOT IN HANDOFF
};

/** Screen 83, and the visit card on Today. */
export const visits = {
  title: "Scopes and stretching",
  intro: "Dates and results, just as the report says them.",
  kind: {
    scope: "Scope with biopsies",
    stretching: "Stretching (dilation)",
    both: "Scope and stretching", // NOT IN HANDOFF wording file: from the prototype
  } satisfies Record<VisitKind, string>,
  /** “Today” and “Tomorrow” are NOT IN HANDOFF wording file: from the prototype. */
  inDays: (days: number) => {
    if (days === 0) return "Today";
    return days === 1 ? "Tomorrow" : `In ${days} days`;
  },
  soon: (when: string, day: string) => `${when}, ${day}`,
  open: "Open",
  change: "Change",
  changeNamed: (kind: string, day: string) => `Change ${kind} on ${day}`, // screen readers only
  prep: "How to get ready",
  noPrep:
    "Nothing added yet. Ask the clinic when to stop food and drinks, and which medicines to give.",
  questions: "Questions to ask",
  none: "Nothing added yet.",
  add: "Add a scope or stretching",
  past: "Past",
  report: "Report says:",
  noReport: "Not added yet.",
  eosinophils: "Eosinophil count:",
  dontExplain: (name: string) =>
    `We don’t explain results. Ask the doctor what they mean for ${who(name)}.`,
  /** On More. “Next:” is NOT IN HANDOFF wording file: from the prototype. */
  next: (day: string) => `Next: ${day}`,
  noneBooked: "No date booked",
};

/** Screens 84 and 85. */
export const visitForm = {
  add: "Add a visit",
  addResults: "Add results",
  change: "Change this visit",
  kind: "What is it?",
  kinds: {
    scope: "Scope with biopsies",
    stretching: "Stretching (dilation)",
    both: "Both",
  } satisfies Record<VisitKind, string>,
  date: "Date",
  pickDate: "Pick a date first.", // NOT IN HANDOFF
  prep: "How to get ready",
  prepIntro: "Copy the clinic’s instructions, word for word.",
  questions: "Questions to ask",
  report: "What the report says",
  reportIntro: "Copy it exactly, even if it’s confusing.",
  eosinophils: "Eosinophil count",
  eosinophilsIntro: "Just as it’s written on the report.",
  remove: "Remove this",
  removeTitle: "Remove this visit?", // NOT IN HANDOFF
  removeWarning: "This deletes it from this phone. It can’t be undone.", // NOT IN HANDOFF
};

/** Screen 99. */
export const more = {
  title: "More",
  plan: (name: string) => `${whose(name)} food-stuck plan`,
  planAdded: "Added. Tap to change it",
  planMissing: "Not added yet",
  report: "Doctor report",
  reportLine: "One page for the next visit",
  profile: (name: string) => `${whose(name)} eating profile`,
  profileLine: "From your answers",
  setUp: "Set up a child",
  setUpLine: "About 2 minutes",
  lessonsLine: (read: number, all: number) => `${read} of ${all} read.`,
  badgesLine: (earned: number, name: string) => `${earned} earned for ${name || "your child"}`,
  checkInAt: (time: string) => `Check-in at ${time}`,
  noCheckIn: "No check-in reminder",
  namesHidden: "names hidden",
  namesShowing: "names showing",
};

interface LessonWords {
  title: string;
  paragraphs: string[];
  tryThis: string;
  source: string;
  url: string;
}

/** Part 3. Drafts, every one, until a clinician approves it. */
export const lessonWords: Record<LessonId, LessonWords> = {
  "picky-or-more": {
    title: "Picky eater, or something more?",
    paragraphs: [
      "Lots of kids are picky. But some kids turn down food because it hurts, feels stuck or comes back up.",
      "Watch for gagging, throwing up, tummy pain, very slow meals, or saying no to foods they used to love.",
    ],
    tryThis: "Write down what you see at one meal today.",
    source: "UVA Health Children’s",
    url: "https://childrens.uvahealth.com/services/pediatric-allergies/eoe",
  },
  "hidden-tricks": {
    title: "Tricks that hide trouble",
    paragraphs: [
      "Kids find ways to get food down. They drink a lot, take tiny bites, chew forever or skip tough foods.",
      "These tricks can make a hard meal look easy. That’s why we ask about them every day.",
    ],
    tryThis: "Count how many sips go with one sandwich.",
    source: "Medical review of EoE",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8063595",
  },
  "feeling-better": {
    title: "Why feeling better isn’t the whole story",
    paragraphs: [
      "Meals can get easier while the food pipe is still inflamed. It can also go the other way.",
      "That’s why doctors often repeat a scope after a treatment starts or changes.",
    ],
    tryThis: "Ask the doctor when the next scope should be.",
    source: "Pediatric EoE review",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5000297",
  },
  "what-a-scope-shows": {
    title: "What a scope shows",
    paragraphs: [
      "During a scope, the doctor looks at the food pipe with a tiny camera while your child sleeps or is very relaxed.",
      "They also take tiny samples, called biopsies. The samples show if there’s inflammation that the camera can’t see.",
    ],
    tryThis: "Ask when the biopsy results will be ready.",
    source: "Children’s Hospital of Philadelphia",
    url: "https://www.chop.edu/treatments/endoscopy",
  },
  "ready-for-a-scope": {
    title: "Getting ready for a scope",
    paragraphs: [
      "Kids do better when they know what’s coming. Use simple, true words: “You’ll take a nap, and the doctor will look at your food pipe.”",
      "The clinic will tell you when to stop food and drinks. Follow their times exactly.",
    ],
    tryThis: "Let your child pick comfy clothes for the day.",
    source: "Mass General for Children",
    url: "https://massgeneral.org/children/endoscopy/answering-your-childs-questions-about-endoscopies",
  },
  "food-stuck": {
    // CHANGED FROM HANDOFF, needs clinical review: it said the red button is on every main screen.
    title: "When food gets stuck",
    paragraphs: [
      "Food can stick in the food pipe. Little ones may drool, gag or refuse everything.",
      "The red button is in every check-in. It tells you when to call 911 and when to go to the emergency room.",
    ],
    tryThis: "Add your doctor’s plan under More.",
    source: "American College of Gastroenterology",
    url: "https://gi.org/wp-content/uploads/2025/05/ACG-EoE-Infographic-FINAL.pdf",
  },
  "finding-triggers": {
    title: "How trigger foods are found",
    paragraphs: [
      "There’s no quick test that finds EoE trigger foods for sure. Reactions can take days or longer.",
      "Doctors take foods out, do a scope, then bring foods back a little at a time and check again.",
    ],
    tryThis: "Keep using the food journal. It helps you ask better questions.",
    source: "Rady Children’s Health, Orange County",
    url: "https://choc.org/gastroenterology/eosinophilic-esophagitis/food-elimination/",
  },
  "before-cutting-food": {
    title: "Before you cut a food",
    paragraphs: [
      "It’s tempting to stop a food right away. But growing kids need the energy and nutrients in it.",
      "A dietitian can find safe swaps so your child still gets what they need.",
    ],
    tryThis: "Ask the clinic if they have a dietitian who knows EoE.",
    source: "Children’s Hospital of Philadelphia",
    url: "https://www.chop.edu/health-resources/eoe-diet",
  },
  "swallowed-steroids": {
    title: "Swallowed steroids, made simple",
    paragraphs: [
      "Some kids swallow a steroid to calm the food pipe. It works by coating it on the way down.",
      "Food or drink too soon can wash it away, so there’s usually a wait. Instructions differ, so follow yours.",
    ],
    tryThis: "Do one dose with the nurse watching to check your steps.",
    source: "Boston Children’s Hospital",
    url: "https://childrenshospital.org/sites/default/files/2024-08/egid-common-medications.pdf",
  },
  "eating-out": {
    title: "Eating out with less worry",
    paragraphs: [
      "Look at the menu ahead of time. Pick a quiet hour so no one feels rushed.",
      "Have one short line ready: “My child has a condition that makes some foods hard to swallow.”",
    ],
    tryThis: "Practice your line once at home.",
    source: "AGA, My EoE Life",
    url: "https://myeoelife.gastro.org/?p=426",
  },
  school: {
    title: "School and daycare",
    paragraphs: [
      "Teachers can help if they know what to look for. Share the food-stuck plan and how much time your child needs to eat.",
      "Some families set up a written plan with the school, called a 504 plan.",
    ],
    tryThis: "Give the school a copy of the food-stuck plan.",
    source: "American Partnership for Eosinophilic Disorders",
    url: "https://apfed.org/advocacy/school-advocacy/middle-and-high-school-accommodations/",
  },
  "scary-food": {
    title: "When food feels scary",
    paragraphs: [
      "After choking or getting food stuck, some kids get scared to eat. That’s real, and it’s not bad behavior.",
      "If your child is eating fewer and fewer foods, losing weight or dreading meals, tell the doctor. There’s help for this.",
    ],
    tryThis: "Keep one meal calm today. No pushing, no bribes.",
    source: "Research on EoE and restricted eating (adults)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9306337",
  },
};

/** Screens 94 and 95, and the card on Today. */
export const lessons = {
  title: "1-minute lessons",
  progress: (read: number, all: number) => `${read} of ${all} read.`,
  allDrafts: "All are drafts until a doctor and dietitian approve them.",
  card: "1-minute lesson (draft)",
  draft: "Draft, not yet approved",
  tryThis: "Try this",
  learnMore: "Learn more:",
  done: "Got it",
  newBadge: (read: number) =>
    read === 1 ? "New badge: 1 lesson read." : `New badge: ${read} lessons read.`,
  /** NOT IN HANDOFF. For screen readers, on a lesson that's been read. */
  read: "Read",
  /** NOT IN HANDOFF. */
  linkFailed: "That page didn’t open. Please try again.",
};

/** Screen 96. */
export const badges = {
  title: "Badges",
  intro: "Patches for Teddy, for keeping notes and getting ready.",
  names: {
    notes: "Days of notes",
    lessons: "Lessons",
    plan: "Plan ready",
    report: "Doctor report",
    medicine: "Medicine",
    "welcome-back": "Welcome back",
  } satisfies Record<BadgeId, string>,
  start: {
    notes: "Do your first check-in",
    lessons: "Read your first lesson",
    plan: "Add a food-stuck plan",
    report: "Share a report",
    medicine: "Mark a medicine given",
  },
  earned: {
    plan: "You added a food-stuck plan",
    report: "You shared a report",
    "welcome-back": "You came back after a break",
  },
  counts: {
    notes: (n: number) => (n === 1 ? "1 check-in day" : `${n} check-in days`),
    lessons: (n: number) => (n === 1 ? "1 lesson read" : `${n} lessons read`),
    medicine: (n: number) => (n === 1 ? "1 day marked given" : `${n} days marked given`),
  },
  next: (level: number) => `Next at ${level}.`,
  promise:
    "Badges never depend on easy days, what your child eats or how closely you follow a diet. You can’t lose one.",
};

/** Screens 97 and 98. */
export const reminders = {
  title: "Reminders",
  generic: "You have a reminder",
  previewNote: "This is what a locked phone shows.",
  previewSpoken: (text: string) => `What your locked phone will show: ${text}`,
  names: "Show names",
  namesIntro: "Off keeps it private",
  namesWarning: "Anyone who sees this phone could read them.",
  checkIn: "Daily check-in",
  checkInIntro: "One reminder, no nagging",
  time: "Time",
  medicines: "Everyday medicines",
  medicinesIntro: "At the times you set",
  shots: "Shots",
  shotsIntro: "The ones you picked for each shot",
  visits: "Scopes and stretching",
  visitsIntro: "A week before and the day before",
  noStreak: "Reminders never mention your streak.",
  on: "On",
  off: "Off",
  /** NOT IN HANDOFF, from here down. */
  bookedTime: (time: string) => `Reminders for shots, scopes and stretching come at ${time}.`,
  keepOpening: "Open the app at least once a week so your reminders keep coming.",
  hour: "Hour",
  minutes: "Minutes",
  earlier: "Earlier",
  later: "Later",
  notAsked: "Your phone hasn’t said yes to reminders yet.",
  allow: "Allow reminders",
  denied: "Reminders are turned off for this app in your phone’s settings.",
  openSettings: "Open settings",
};

/** What a locked phone says with names turned on. Only the check-in words are from the handoff. */
export const reminderWords = {
  checkIn: (name: string) =>
    name === "" ? "Time for today’s check-in" : `Time for ${name}’s check-in`,
  /** NOT IN HANDOFF, from here down. */
  medicine: (name: string) => (name === "" ? "Time for medicine" : `Time for ${name}’s medicine`),
  shotTomorrow: (name: string) => (name === "" ? "Shot tomorrow" : `Shot tomorrow for ${name}`),
  shotToday: (name: string) => (name === "" ? "Shot today" : `Shot today for ${name}`),
  reorder: (name: string) =>
    name === "" ? "Time to reorder shots" : `Time to reorder shots for ${name}`,
  visitInAWeek: (name: string) => (name === "" ? "Visit in a week" : `Visit in a week for ${name}`),
  visitTomorrow: (name: string) => (name === "" ? "Visit tomorrow" : `Visit tomorrow for ${name}`),
};

/** NOT IN HANDOFF. */
export const trouble = {
  title: "We couldn’t open your notes.",
  text: "The red button still works.",
  retry: "Try again",
  notSaved: "That didn’t save. Please try again.",
};
