import RAPIER from "@dimforge/rapier2d-compat";
import { BLINK, chompsFor, decideFace, MEAL, stepMeal, type Meal } from "./caterpillar/brain";
import { Gestures } from "./caterpillar/gestures";
import { createRig, RIG } from "./caterpillar/rig";
import { bite, createFood, restore, toLocal, toWorld, type Food, type Vec } from "./food";
import { GROUPS } from "./groups";

/**
 * The live hero pile: a Rapier 2D world in stage px (y down) with the food shapes as convex hulls and the
 * caterpillar rig. Fixed 120Hz steps, rendered every animation frame with interpolation between steps.
 * Everything starts asleep in the composed layout, so nothing moves until it's touched.
 */
const STEP = 1 / 120;
// Stage px from the mouth to the held food's outline. Within `prepare` the mouth opens a little and the food stops
// colliding with the caterpillar, so it can be brought right up to the lips; within `bite` it starts eating, and
// keeps eating for as long as the food is held within `letGo`.
export const EAT = { prepare: 130, bite: 32, letGo: 60 };
/** liveOnLoad: physics runs from page load (false = everything stays frozen in the composed pose until touched). */
export const PILE = { liveOnLoad: true };
const FOOD_DRAG = { hz: 5, zeta: 0.85, maxAccel: 60000 };
// Food overlapping the caterpillar without colliding with it: food offered to the mouth (passes through on
// purpose), or food found sunk more than `stuckDepth` px into it (dropped onto it, or squashed in while it was
// dragged hard). It's pushed apart from the segments it overlaps until clear, then collides again; after
// `maxWait` it collides again regardless.
const PASS_THROUGH = { pushAccel: 5000, maxWait: 4, stuckDepth: 20, checkEvery: 6 };

type Drag =
  | { kind: "cat"; id: number; offset: Vec; t0: number }
  | { kind: "food"; id: number; food: Food; local: Vec }
  | { kind: "spent"; id: number }; // the pointer is still down but its food was swallowed

type ActiveMeal = Meal & { food: Food };

let rapierReady: Promise<void> | null = null;

/**
 * `isCancelled` is checked after the (only) await: in dev React mounts effects twice, and a cancelled attach that
 * finished late used to tear down the live one's DOM state, leaving the pile unclickable.
 */
export async function attachWorld(
  stage: HTMLElement,
  stageHeight: number,
  opts: { debug?: boolean; isCancelled?: () => boolean } = {},
): Promise<() => void> {
  rapierReady ??= RAPIER.init();
  await rapierReady;
  if (opts.isCancelled?.()) return () => {};
  const R = RAPIER;
  const world = new R.World({ x: 0, y: RIG.gravity });
  world.timestep = STEP;
  world.lengthUnit = 100;

  // ---- Bodies ----
  const foods: Food[] = [];
  stage.querySelectorAll<HTMLElement>(".shape-pile__item:not(.cat)").forEach((el) => {
    const f = createFood(R, world, el, stageHeight);
    if (f) foods.push(f);
  });
  const catEl = stage.querySelector<HTMLElement>(".cat");
  const rig = catEl ? createRig(R, world, catEl) : null;

  // Bounds: floor at the stage bottom, a high ceiling so throws come back, and side walls at the browser window's
  // edges, so everything can roam the whole hero, over the text too (but never past a shape that already bleeds
  // off the edge). The walls follow window resizes.
  const T = 400, CEILING = -1200, WIDE = 20000;
  const fixed = world.createRigidBody(R.RigidBodyDesc.fixed());
  const box = (cx: number, cy: number, hw: number, hh: number) =>
    world.createCollider(R.ColliderDesc.cuboid(hw, hh).setTranslation(cx, cy).setFriction(0.8).setCollisionGroups(GROUPS.bounds), fixed);
  box(0, stageHeight + T / 2, WIDE, T / 2);
  box(0, CEILING - T / 2, WIDE, T / 2);
  const wallHalfH = (stageHeight - CEILING) / 2 + T;
  const wallY = (stageHeight + CEILING) / 2;
  const leftWall = box(0, wallY, T / 2, wallHalfH);
  const rightWall = box(0, wallY, T / 2, wallHalfH);
  const foodLeft = Math.min(...foods.map((f) => f.home.x - f.size / 2)) - 10;
  const foodRight = Math.max(...foods.map((f) => f.home.x + f.size / 2)) + 10;
  function fitBounds() {
    const r = stage.getBoundingClientRect();
    const k = r.height / stageHeight || 1;
    const minX = Math.min(-r.left / k, foodLeft);
    const maxX = Math.max((document.documentElement.clientWidth - r.left) / k, foodRight);
    leftWall.setTranslationWrtParent({ x: minX - T / 2, y: wallY });
    rightWall.setTranslationWrtParent({ x: maxX + T / 2, y: wallY });
    rig?.fitCanvas({ left: minX - 40, top: CEILING - 100, width: maxX - minX + 80, height: stageHeight - CEILING + 160 });
  }
  fitBounds();
  const onResize = () => fitBounds();
  window.addEventListener("resize", onResize);

  // Everything starts frozen (fixed) in the composed pose: Rapier wakes sleeping bodies on any contact, and the
  // composed pile is full of them. A body thaws when it's grabbed or when something moving touches it, so nothing
  // stirs until touched and knocks spread naturally.
  const thaw = new Map<number, () => void>(); // body handle → unfreeze
  for (const f of foods) {
    thaw.set(f.body.handle, () => {
      if (f.body.isFixed()) f.body.setBodyType(R.RigidBodyType.Dynamic, true);
    });
  }
  if (rig) for (const sg of rig.segs) thaw.set(sg.body.handle, () => rig.unfreeze());
  const isFrozen = (b: RAPIER.RigidBody) => b.isFixed() && thaw.has(b.handle);
  function spreadThaw() {
    const moving = [...foods.filter((f) => !f.eaten).map((f) => f.collider), ...(rig?.segs.flatMap((s) => s.colliders) ?? [])]
      .filter((c) => { const b = c.parent(); return b && b.isDynamic() && !b.isSleeping(); });
    for (const c of moving) {
      // Collect partners first: calling back into the world from inside its own callback is not allowed.
      const others: RAPIER.Collider[] = [];
      world.contactPairsWith(c, (other) => others.push(other));
      for (const other of others) {
        const ob = other.parent();
        if (!ob || !isFrozen(ob)) continue;
        let touching = false;
        world.contactPair(c, other, (m) => { if (m.numContacts() > 0) touching = true; });
        if (touching) thaw.get(ob.handle)!();
      }
    }
  }
  // Live from the start: everything wakes on load (and settles into its resting pose, then sleeps), instead of
  // waiting for the first touch.
  if (PILE.liveOnLoad) for (const t of thaw.values()) t();

  // ---- State ----
  let drag: Drag | null = null;
  let pointer: Vec = { x: 0, y: 0 };
  let meal: ActiveMeal | null = null;
  let gulpUntil = 0;
  let nextBlink = 1.5 + Math.random() * 2;
  let blinkUntil = 0;
  let stuckTick = 0;
  const restoreGroups: { food: Food; at: number }[] = [];
  const gestures = new Gestures();
  let time = 0;

  // ---- Input ----
  const toStage = (e: PointerEvent): Vec => {
    const r = stage.getBoundingClientRect();
    const k = r.height / stageHeight;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  };

  const onDown = (e: PointerEvent) => {
    // Main button only: a right-click (or Ctrl/two-finger click) opens the context menu, which swallows the release.
    if (drag || e.button !== 0 || !e.isPrimary) return;
    const el = (e.target as Element).closest<HTMLElement>(".shape-pile__item");
    if (!el) return;
    const p = toStage(e);
    if (el === catEl && rig) {
      e.preventDefault();
      if (meal) stopMeal();
      gulpUntil = 0;
      const h = rig.headPos();
      drag = { kind: "cat", id: e.pointerId, offset: { x: h.x - p.x, y: h.y - p.y }, t0: time };
      rig.grab();
      gestures.reset();
      catEl.classList.add("is-dragging");
    } else {
      const food = foods.find((f) => f.el === el);
      if (!food || food.eaten) return;
      e.preventDefault();
      thaw.get(food.body.handle)!();
      food.body.wakeUp();
      food.body.setAngularDamping(1.5);
      drag = { kind: "food", id: e.pointerId, food, local: toLocal(food, p) };
      el.classList.add("is-dragging");
      // Food in hand is lifted in front of the caterpillar (z-index) and passes through all of it, so it can be
      // carried over the body to the lips without shoving it around. On release it collides again once clear.
      food.collider.setCollisionGroups(GROUPS.foodInMouth);
      const pending = restoreGroups.findIndex((r) => r.food === food);
      if (pending >= 0) restoreGroups.splice(pending, 1);
    }
    pointer = p;
    stage.setPointerCapture(e.pointerId);
    setCursor("grabbing");
  };
  const onMove = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    // The button is already up but the release never arrived (it can get lost, e.g. to a menu or another window):
    // let go now rather than leave the shape stuck to the pointer.
    if (e.pointerType === "mouse" && (e.buttons & 1) === 0) return endDrag(e.clientX, e.clientY);
    pointer = toStage(e);
  };
  const endFoodDrag = () => {
    if (drag?.kind !== "food") return;
    const f = drag.food;
    if (meal?.food === f) stopMeal();
    f.body.resetForces(true);
    f.body.resetTorques(true);
    f.body.setAngularDamping(0.2);
    f.el.classList.remove("is-dragging");
    if (f.collider.collisionGroups() === GROUPS.foodInMouth && !restoreGroups.some((r) => r.food === f)) {
      restoreGroups.push({ food: f, at: time });
    }
  };
  /** Let go of whatever is held. Safe to call more than once. */
  const endDrag = (clientX?: number, clientY?: number) => {
    if (!drag) return;
    const id = drag.id;
    if (drag.kind === "cat" && rig && catEl) {
      rig.release(time);
      catEl.classList.remove("is-dragging");
    }
    endFoodDrag();
    drag = null;
    if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
    // Still over a shape after letting go? Keep the hand; otherwise back to the arrow.
    const over = clientX === undefined || clientY === undefined ? null : document.elementFromPoint(clientX, clientY);
    setCursor(isGrabbable(over) ? "pointer" : "");
  };
  const onUp = (e: PointerEvent) => {
    if (drag && e.pointerId === drag.id) endDrag(e.clientX, e.clientY);
  };
  const onLostCapture = (e: PointerEvent) => {
    if (drag && e.pointerId === drag.id) endDrag(e.clientX, e.clientY);
  };
  const onBlur = () => endDrag();
  // Cursor: a hand over anything grabbable, a fist while dragging. Set on the stage (and inherited by the art)
  // rather than on the SVG shapes in CSS, because Safari ignores `cursor` on SVG elements.
  const setCursor = (c: string) => { if (stage.style.cursor !== c) stage.style.cursor = c; };
  const isGrabbable = (t: EventTarget | null) => t instanceof Element && !!t.closest(".shape-pile__item");
  const onOver = (e: PointerEvent) => { if (!drag) setCursor(isGrabbable(e.target) ? "pointer" : ""); };
  const onOut = (e: PointerEvent) => { if (!drag && !isGrabbable(e.relatedTarget)) setCursor(""); };
  stage.addEventListener("pointerdown", onDown);
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerup", onUp);
  stage.addEventListener("pointercancel", onUp);
  stage.addEventListener("pointerover", onOver);
  stage.addEventListener("pointerout", onOut);
  stage.addEventListener("lostpointercapture", onLostCapture);
  // Backstops for a release that never reaches the stage: let go on any release in the page, or when the window
  // loses focus mid-drag (switching apps, a dialog).
  window.addEventListener("pointerup", onUp);
  window.addEventListener("blur", onBlur);
  stage.classList.add("is-physical");

  /** How far two colliders interpenetrate, px (0 if apart). Tests the shapes directly: narrow-phase pairs don't
   * exist for pairs whose collision groups exclude each other. */
  function overlapDepth(a: RAPIER.Collider, b: RAPIER.Collider) {
    const hit = a.contactCollider(b, 0);
    return hit ? Math.max(0, -hit.distance) : 0;
  }

  // ---- Eating (only while the user holds food at the lips) ----
  function startMeal(food: Food) {
    food.el.classList.add("is-eating");
    meal = { food, t0: time, chomps: 0, phase: "open" };
  }
  /** Pulled away, dropped, or the caterpillar was grabbed: stop, keeping whatever bites were taken. */
  function stopMeal() {
    if (!meal) return;
    meal.food.el.classList.remove("is-eating");
    meal = null;
  }
  /** The point on the food's outline nearest the mouth, in food-local px. */
  function edgeNearMouth(food: Food, mouth: Vec): Vec {
    const proj = food.collider.projectPoint(mouth, false);
    return toLocal(food, proj ? proj.point : mouth);
  }
  function swallow(food: Food, at: Vec) {
    if (drag?.kind === "food" && drag.food === food) {
      endFoodDrag();
      drag = { kind: "spent", id: drag.id };
    }
    stopMeal();
    const w = food.el.offsetWidth, h = food.el.offsetHeight;
    food.el.style.transformOrigin = `${at.x + w / 2}px ${at.y + h / 2}px`;
    food.el.classList.add("is-swallowed");
    food.eaten = true;
    food.regrowAt = time + MEAL.regrow;
    food.body.resetForces(false);
    food.body.resetTorques(false);
    food.body.setEnabled(false);
  }
  function regrow(food: Food) {
    restore(R, world, food);
    food.eaten = false;
    food.regrowAt = null;
    food.body.setTranslation({ x: food.home.x, y: -220 }, true);
    food.body.setRotation(food.home.angle, true);
    food.body.setLinvel({ x: 0, y: 0 }, true);
    food.body.setAngvel(0, true);
    food.body.setEnabled(true);
    food.cur = food.prev = { x: food.home.x, y: -220, a: food.home.angle };
    food.el.classList.remove("is-swallowed");
    food.el.style.transformOrigin = "";
  }

  // ---- Fixed step ----
  function fixedStep() {
    time += STEP;
    let foodNear = false;

    // Held food: spring the grab point to the pointer.
    if (drag?.kind === "food") {
      const f = drag.food;
      const pa = toWorld(f, drag.local);
      const va = f.body.velocityAtPoint(pa);
      const m = f.body.mass();
      const k = (2 * Math.PI * FOOD_DRAG.hz) ** 2, c = 2 * FOOD_DRAG.zeta * 2 * Math.PI * FOOD_DRAG.hz;
      let ax = k * (pointer.x - pa.x) - c * va.x, ay = k * (pointer.y - pa.y) - c * va.y - RIG.gravity;
      const a = Math.hypot(ax, ay);
      if (a > FOOD_DRAG.maxAccel) { ax *= FOOD_DRAG.maxAccel / a; ay *= FOOD_DRAG.maxAccel / a; }
      f.body.resetForces(false);
      f.body.resetTorques(false);
      f.body.addForceAtPoint({ x: m * ax, y: m * ay }, pa, true);

      // Rule 7: no eating while the caterpillar is held. Only food the user is holding counts: it eats while the
      // food stays at its lips, and stops (keeping the bites) when it's pulled away.
      if (rig && !rig.held) {
        const mouth = rig.mouthPoint();
        const proj = f.collider.projectPoint(mouth, false);
        if (proj) {
          const d = proj.isInside ? 0 : Math.hypot(proj.point.x - mouth.x, proj.point.y - mouth.y);
          foodNear = d < EAT.prepare;
          if (meal?.food === f && d > EAT.letGo) stopMeal();
          else if (!meal && d < EAT.bite) startMeal(f);
        }
      }
    }

    // Caterpillar.
    if (rig) {
      let target: Vec | null = null;
      if (drag?.kind === "cat") {
        const decay = Math.exp(-(time - drag.t0) / RIG.drag.grabOffsetDecay);
        target = { x: pointer.x + drag.offset.x * decay, y: pointer.y + drag.offset.y * decay };
      }
      rig.step(STEP, time, target, { x: gestures.vx, y: gestures.vy });
    }

    // The meal: each chomp takes a bite from the edge nearest the mouth; the last one swallows the food.
    if (meal && rig && stepMeal(meal, time)) {
      const f = meal.food;
      const edge = edgeNearMouth(f, rig.mouthPoint());
      const total = chompsFor(f.name);
      f.chomps++;
      rig.feed(1); // every bite fattens it the same, whatever the food
      if (f.chomps >= total) {
        swallow(f, edge);
        gulpUntil = time + 0.3; // one last chew
      } else {
        bite(R, world, f, edge, f.chomps / total); // equal slices: a 4-bite tomato loses a quarter each time
      }
    }

    // Catch food sunk deep into the caterpillar (any cause) and hand it to the push-out below.
    if (rig && ++stuckTick % PASS_THROUGH.checkEvery === 0) {
      for (const f of foods) {
        if (f.eaten || f.body.isFixed() || meal?.food === f || (drag?.kind === "food" && drag.food === f)) continue;
        if (restoreGroups.some((r) => r.food === f)) continue;
        const sunk = rig.segs.some((sg) => sg.colliders.some((c) => overlapDepth(c, f.collider) > PASS_THROUGH.stuckDepth));
        if (sunk) {
          f.collider.setCollisionGroups(GROUPS.foodInMouth);
          restoreGroups.push({ food: f, at: time });
        }
      }
    }

    // Food that passed through the caterpillar collides with it again once they no longer overlap. While it still
    // overlaps (e.g. dropped onto the body), it's eased out of the nearest segments so it can't settle inside;
    // after `PASS_THROUGH.maxWait` collisions come back regardless and the solver finishes separating them.
    for (let i = restoreGroups.length - 1; i >= 0; i--) {
      const { food, at } = restoreGroups[i];
      const held = drag?.kind === "food" && drag.food === food;
      if (time < at || meal?.food === food || held) continue;
      const inside = rig ? rig.segs.filter((sg) => sg.colliders.some((c) => overlapDepth(c, food.collider) > 2)) : [];
      if (inside.length && time - at < PASS_THROUGH.maxWait) {
        // Float it up and out, drifting away from the nearest segment: pushing straight away from segments
        // cancels out when food is wedged between two, and pushing down only pins it against the floor.
        food.body.resetForces(false); // forces persist in Rapier; this push is re-applied fresh each step
        const fp = food.body.translation(), m = food.body.mass();
        const near = inside.reduce((a, b) => {
          const pa = a.body.translation(), pb = b.body.translation();
          return Math.hypot(pa.x - fp.x, pa.y - fp.y) <= Math.hypot(pb.x - fp.x, pb.y - fp.y) ? a : b;
        }).body.translation();
        const side = Math.sign(fp.x - near.x) || 1;
        const a = PASS_THROUGH.pushAccel;
        food.body.addForce({ x: m * a * 0.45 * side, y: -m * (a + RIG.gravity) }, true);
        continue;
      }
      food.body.resetForces(true);
      food.collider.setCollisionGroups(GROUPS.food);
      restoreGroups.splice(i, 1);
    }
    for (const f of foods) if (f.eaten && f.regrowAt !== null && time >= f.regrowAt) regrow(f);

    world.step();
    spreadThaw();

    for (const f of foods) {
      if (f.eaten) continue;
      f.prev = f.cur;
      const t = f.body.translation();
      f.cur = { x: t.x, y: t.y, a: f.body.rotation() };
    }
    rig?.afterStep();
    if (time >= nextBlink) {
      blinkUntil = time + BLINK.duration;
      nextBlink = Math.random() < BLINK.doubleChance
        ? time + BLINK.doubleGap
        : time + BLINK.min + Math.random() * (BLINK.max - BLINK.min);
    }
    if (rig) {
      rig.setFace(
        decideFace({
          held: rig.held,
          moving: gestures.moving,
          shaken: gestures.shaken(time),
          foodNear,
          meal: meal?.phase ?? (time < gulpUntil ? "chew" : null),
          blink: time < blinkUntil,
        }),
      );
    }
  }

  // ---- Render ----
  function render(alpha: number) {
    for (const f of foods) {
      if (f.eaten || f.body.isFixed()) continue;
      const x = f.prev.x + (f.cur.x - f.prev.x) * alpha;
      const y = f.prev.y + (f.cur.y - f.prev.y) * alpha;
      const a = f.prev.a + (f.cur.a - f.prev.a) * alpha;
      const tr = `${(x - f.home.x).toFixed(2)}px ${(y - f.home.y).toFixed(2)}px`;
      const ro = `${(a - f.baseAngle).toFixed(4)}rad`;
      if (f.el.style.translate !== tr) f.el.style.translate = tr;
      if (f.el.style.rotate !== ro) f.el.style.rotate = ro;
    }
    rig?.render(alpha, meal?.phase === "chew" || time < gulpUntil);
    if (debugCtx) drawDebug(debugCtx);
  }

  // ---- Debug overlay (?debug=pile) ----
  let debugCanvas: HTMLCanvasElement | null = null;
  let debugCtx: CanvasRenderingContext2D | null = null;
  if (opts.debug) {
    debugCanvas = document.createElement("canvas");
    debugCanvas.className = "shape-pile__debug";
    debugCanvas.width = stage.offsetWidth;
    debugCanvas.height = stageHeight;
    stage.appendChild(debugCanvas);
    debugCtx = debugCanvas.getContext("2d");
    (window as unknown as { __pile: unknown }).__pile = { world, rig, foods, get time() { return time; } };
  }
  function drawDebug(g: CanvasRenderingContext2D) {
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    const { vertices: v, colors: c } = world.debugRender();
    g.lineWidth = 1.5;
    for (let i = 0; i < v.length / 4; i++) {
      g.strokeStyle = `rgba(${c[i * 8] * 255},${c[i * 8 + 1] * 255},${c[i * 8 + 2] * 255},0.9)`;
      g.beginPath();
      g.moveTo(v[i * 4], v[i * 4 + 1]);
      g.lineTo(v[i * 4 + 2], v[i * 4 + 3]);
      g.stroke();
    }
    if (rig) {
      const m = rig.mouthPoint();
      g.strokeStyle = "rgba(255,0,128,.8)";
      for (const r of [EAT.prepare, EAT.bite]) { g.beginPath(); g.arc(m.x, m.y, r, 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = "#000";
      g.font = "14px monospace";
      rig.segs.forEach((sg) => {
        g.fillText(`${sg.key}${sg.grounded ? " g" : ""}${sg.lifted ? " L" : ""}`, sg.cur.x - 20, sg.cur.y);
      });
      g.fillText(`moving ${gestures.moving} shaken ${gestures.shaken(time)} v ${Math.hypot(gestures.vx, gestures.vy).toFixed(0)} meal ${meal?.phase ?? "-"}`, 10, 20);
    }
  }

  // ---- Loop (only while on screen) ----
  let raf = 0;
  let last = 0;
  let acc = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - (last || now)) / 1000);
    last = now;
    if (drag?.kind === "cat") gestures.sample(time + acc, pointer.x, pointer.y);
    acc += dt;
    let n = 0;
    while (acc >= STEP && n++ < 8) {
      fixedStep();
      acc -= STEP;
    }
    if (n >= 8) acc = 0;
    render(acc / STEP);
  };
  const io = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    else if (!entry.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
  });
  io.observe(stage);

  return () => {
    io.disconnect();
    window.removeEventListener("resize", onResize);
    cancelAnimationFrame(raf);
    stage.removeEventListener("pointerdown", onDown);
    stage.removeEventListener("pointermove", onMove);
    stage.removeEventListener("pointerup", onUp);
    stage.removeEventListener("pointercancel", onUp);
    stage.removeEventListener("pointerover", onOver);
    stage.removeEventListener("pointerout", onOut);
    stage.removeEventListener("lostpointercapture", onLostCapture);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("blur", onBlur);
    stage.style.cursor = "";
    stage.classList.remove("is-physical");
    for (const f of foods) {
      f.el.style.translate = f.el.style.rotate = f.el.style.maskImage = f.el.style.transformOrigin = "";
      f.el.classList.remove("is-dragging", "is-eating", "is-swallowed");
    }
    debugCanvas?.remove();
    world.free();
  };
}
