import { describe, expect, it } from "vitest";
import { chompsFor, decideFace, MEAL, stepMeal, type BrainInput, type Meal } from "./brain";
import { Gestures } from "./gestures";

const base: BrainInput = { held: false, moving: false, shaken: false, foodNear: false, meal: null, blink: false };

describe("decideFace", () => {
  it("rests with a closed side face", () => {
    expect(decideFace(base)).toEqual({ face: "side", mouth: "closed", eyes: "dot", held: false });
  });
  it("opens slightly when held food comes near", () => {
    expect(decideFace({ ...base, foodNear: true }).mouth).toBe("prepare");
  });
  it("eats: wide open then chewing", () => {
    expect(decideFace({ ...base, meal: "open" })).toMatchObject({ face: "wide", mouth: "open" });
    expect(decideFace({ ...base, meal: "chew" })).toMatchObject({ face: "side", mouth: "chew" });
  });
  it("faces front when held: open moving, closed still", () => {
    expect(decideFace({ ...base, held: true, moving: true })).toMatchObject({ face: "front", mouth: "happy", held: true });
    expect(decideFace({ ...base, held: true })).toMatchObject({ face: "front", mouth: "heldClosed" });
  });
  it("shows >< eyes when shaken", () => {
    expect(decideFace({ ...base, held: true, moving: true, shaken: true }).eyes).toBe("x");
  });
  it("blinks with >< eyes in any state, without changing the mouth", () => {
    expect(decideFace({ ...base, blink: true })).toMatchObject({ eyes: "x", mouth: "closed", face: "side" });
    expect(decideFace({ ...base, blink: true, meal: "open" })).toMatchObject({ eyes: "x", face: "wide" });
    expect(decideFace({ ...base, blink: true, held: true, moving: true })).toMatchObject({ eyes: "x", mouth: "happy" });
  });
  it("can't eat while held (rule 7)", () => {
    expect(decideFace({ ...base, held: true, foodNear: true }).mouth).toBe("heldClosed");
    expect(decideFace({ ...base, held: true, moving: true, meal: "chew" }).mouth).toBe("happy");
  });
});

describe("stepMeal", () => {
  it("chomps once per open/chew cycle for as long as it runs", () => {
    const m: Meal = { t0: 0, chomps: 0, phase: "open" };
    const cycle = MEAL.open + MEAL.chew;
    let chomps = 0;
    for (let t = 0; t < cycle * 3 - 0.01; t += 1 / 120) if (stepMeal(m, t)) chomps++;
    expect(chomps).toBe(3);
    expect(m.phase).toBe("chew");
  });
  it("starts with the mouth open", () => {
    const m: Meal = { t0: 1, chomps: 0, phase: "chew" };
    expect(stepMeal(m, 1.05)).toBe(false);
    expect(m.phase).toBe("open");
  });
});

/** Feed a pointer trace at 60fps: pos(t) in px. */
function trace(g: Gestures, from: number, to: number, pos: (t: number) => [number, number]) {
  for (let t = from; t <= to + 1e-9; t += 1 / 60) g.sample(t, ...pos(t));
}

describe("Gestures", () => {
  it("turns moving on quickly and off only after staying slow", () => {
    const g = new Gestures();
    trace(g, 0, 0.3, (t) => [t * 300, 0]);
    expect(g.moving).toBe(true);
    trace(g, 0.3, 0.4, () => [90, 0]); // stopped for 100ms: still "moving"
    expect(g.moving).toBe(true);
    trace(g, 0.4, 0.7, () => [90, 0]);
    expect(g.moving).toBe(false);
  });
  it("ignores slow drifting below the on threshold", () => {
    const g = new Gestures();
    trace(g, 0, 1, (t) => [t * 20, 0]);
    expect(g.moving).toBe(false);
  });
  it("detects a shake and holds it briefly", () => {
    const g = new Gestures();
    // 6Hz side-to-side, ±60px → peak speed ≈ 2260px/s
    trace(g, 0, 0.6, (t) => [60 * Math.sin(2 * Math.PI * 6 * t), 0]);
    expect(g.shaken(0.6)).toBe(true);
    trace(g, 0.6, 1.0, () => [0, 0]);
    expect(g.shaken(1.0)).toBe(true);
    trace(g, 1.0, 1.6, () => [0, 0]);
    expect(g.shaken(1.6)).toBe(false);
  });
  it("does not call a slow wave a shake", () => {
    const g = new Gestures();
    trace(g, 0, 2, (t) => [60 * Math.sin(2 * Math.PI * 1 * t), 0]); // peak ≈ 377px/s
    expect(g.shaken(2)).toBe(false);
  });
});

describe("chompsFor", () => {
  it("gives each shape its bite count", () => {
    expect(chompsFor("blueberry-1")).toBe(1);
    expect(chompsFor("blueberry-3")).toBe(1);
    expect(chompsFor("carrot")).toBe(2);
    expect(chompsFor("peas")).toBe(2);
    expect(chompsFor("tomato")).toBe(4);
    expect(chompsFor("orange")).toBe(MEAL.chomps);
    expect(chompsFor("star")).toBe(3);
  });
});
