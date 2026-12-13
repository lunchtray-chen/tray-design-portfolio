/**
 * Rapier collision groups: 16 bits of membership << 16 | 16 bits of what it collides with.
 * The caterpillar never collides with itself; food being eaten passes through the caterpillar.
 */
const WORLD = 1, FOOD = 2, CAT = 4;
const g = (member: number, filter: number) => ((member << 16) | filter) >>> 0;

export const GROUPS = {
  bounds: g(WORLD, WORLD | FOOD | CAT),
  food: g(FOOD, WORLD | FOOD | CAT),
  foodInMouth: g(FOOD, WORLD | FOOD),
  cat: g(CAT, WORLD | FOOD),
};
