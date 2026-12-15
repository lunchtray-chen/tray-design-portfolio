import type { MouthKey } from "./layout";
import { MOUTHS } from "./layout";

export type MealPhase = "open" | "chew";
export type BrainInput = {
  held: boolean; // the user is holding the caterpillar
  moving: boolean; // …and moving the pointer
  shaken: boolean;
  foodNear: boolean; // a user-held food item is within the prepare zone of the mouth
  meal: MealPhase | null; // a meal is in progress
  blink: boolean; // mid-blink (eyes squeeze to >< for a moment)
};

/** Idle blinking: every `min`–`max` s the eyes squeeze shut (><) for `duration` s, sometimes twice in a row. */
export const BLINK = { duration: 0.14, min: 2.5, max: 6, doubleChance: 0.25, doubleGap: 0.28 };
export type Face = { face: "side" | "front" | "wide"; mouth: MouthKey; eyes: "dot" | "x"; held: boolean };

/**
 * Picks the face from what's happening. Being held always wins (rule 7: it can't eat while held — the world also
 * cancels any meal on grab and ignores food nearby).
 */
export function decideFace(i: BrainInput): Face {
  let mouth: MouthKey;
  if (i.held) mouth = i.moving ? "happy" : "heldClosed";
  else if (i.meal) mouth = i.meal;
  else if (i.foodNear) mouth = "prepare";
  else mouth = "closed";
  return { face: MOUTHS[mouth].view, mouth, eyes: (i.held && i.shaken) || i.blink ? "x" : "dot", held: i.held };
}

/**
 * Meal timing. The caterpillar eats only while the user holds food at its lips: open → chomp, repeating, one bite
 * per chomp. A food item takes `chomps` chomps in total (the last swallows it), counted across visits, so food
 * pulled away early stays half-eaten and picks up where it left off next time.
 */
export const MEAL = {
  open: 0.34,
  chew: 0.28,
  chomps: 3, // default bites to swallow a food
  /** Per-shape bite counts (shape name prefix → bites); anything not listed takes `chomps`. */
  chompsBy: { blueberry: 1, carrot: 2, peas: 2, tomato: 4 } as Record<string, number>,
  regrow: 9,
};

/** How many bites a food takes to finish, by shape name ("blueberry-2" matches "blueberry"). */
export function chompsFor(name: string): number {
  const key = Object.keys(MEAL.chompsBy).find((k) => name === k || name.startsWith(`${k}-`));
  return key ? MEAL.chompsBy[key] : MEAL.chomps;
}

export type Meal = { t0: number; chomps: number; phase: MealPhase };

/** Advances a meal to time t; returns true on the tick a chomp lands (the mouth snaps shut). */
export function stepMeal(m: Meal, t: number): boolean {
  const cycle = MEAL.open + MEAL.chew;
  const elapsed = t - m.t0;
  const n = Math.floor(elapsed / cycle);
  m.phase = elapsed - n * cycle < MEAL.open ? "open" : "chew";
  const chomps = n + (m.phase === "chew" ? 1 : 0);
  if (chomps > m.chomps) {
    m.chomps = chomps;
    return true;
  }
  return false;
}
