import type { AgeGroup, Sign, Texture, Trick } from "./types";

interface AgeOptions {
  signs: Sign[];
  tricks: Trick[];
  textures: Texture[];
}

/** What a family can pick at each age, in the order it's shown. */
export const AGE_OPTIONS: Record<AgeGroup, AgeOptions> = {
  baby: {
    signs: ["threw-up", "spit-up", "gagged", "cried-or-arched", "seemed-in-pain", "slept-badly"],
    tricks: ["short-feeds", "many-breaks", "coaxing", "only-milk"],
    textures: ["breast-milk", "formula", "puree", "soft-lumps"],
  },
  toddler: {
    signs: ["threw-up", "food-came-up", "gagged", "tummy-sore", "pushed-food-away", "slept-badly"],
    tricks: [
      "lots-of-drinks",
      "tiny-bites",
      "only-soft-foods",
      "held-in-mouth",
      "coaxing",
      "very-slow-meal",
    ],
    textures: ["meat", "bread", "rice", "raw-vegetables", "soft-foods", "milk"],
  },
  kid: {
    signs: ["threw-up", "food-came-up", "tummy-pain", "hurt-to-swallow", "heartburn", "chest-pain"],
    tricks: [
      "lots-of-drinks",
      "tiny-bites",
      "very-slow-meal",
      "lots-of-chewing",
      "avoided-a-food",
      "skipped-a-pill",
    ],
    textures: ["meat", "bread", "rice", "raw-vegetables", "pills"],
  },
  teen: {
    signs: ["threw-up", "food-came-up", "hurt-to-swallow", "chest-pain", "heartburn", "tummy-pain"],
    tricks: [
      "lots-of-drinks",
      "tiny-bites",
      "very-slow-meal",
      "lots-of-chewing",
      "avoided-a-food",
      "skipped-a-pill",
    ],
    textures: ["meat", "bread", "rice", "raw-vegetables", "pills"],
  },
};
