import Matter from "matter-js";

const { Engine, Runner, Bodies, Composite, Constraint, Events, Sleeping, Vertices } = Matter;

type Vec = { x: number; y: number };
type Item = {
  el: HTMLElement;
  body: Matter.Body;
  baseAngle: number; // the CSS rotation from pile.json, radians
  center: Vec; // element centre in stage coords at rest
  offset: Vec; // element centre minus body centroid, in the body's frame at angle 0
};

const SAMPLES = 48;

/** Sample every path in a shape's SVG into stage-space points (unrotated, relative to the element's centre). */
function sampleOutline(el: HTMLElement): Vec[] {
  const svg = el.querySelector("svg");
  if (!svg) return [];
  const vb = svg.viewBox.baseVal;
  const w = el.offsetWidth, h = el.offsetHeight;
  const sx = w / vb.width, sy = h / vb.height;
  const mirror = svg.style.transform.includes("scaleX(-1)");
  const pts: Vec[] = [];
  svg.querySelectorAll<SVGGeometryElement>("path, circle").forEach((p) => {
    if (p.getAttribute("fill") === "none") return;
    const len = p.getTotalLength();
    for (let i = 0; i < SAMPLES; i++) {
      const pt = p.getPointAtLength((len * i) / SAMPLES);
      let x = (pt.x - vb.x) * sx;
      const y = (pt.y - vb.y) * sy;
      if (mirror) x = w - x;
      pts.push({ x: x - w / 2, y: y - h / 2 });
    }
  });
  return pts;
}

const rot = (v: Vec, a: number): Vec => ({ x: v.x * Math.cos(a) - v.y * Math.sin(a), y: v.x * Math.sin(a) + v.y * Math.cos(a) });

export function attachPhysics(stage: HTMLElement, stageHeight: number): () => void {
  const engine = Engine.create({ enableSleeping: true, gravity: { x: 0, y: 1, scale: 0.0012 } });
  const items: Item[] = [];

  stage.querySelectorAll<HTMLElement>(".shape-pile__item").forEach((el) => {
    const angle = (parseFloat(el.style.transform.replace(/[^\d.-]/g, "")) || 0) * (Math.PI / 180);
    const w = el.offsetWidth, h = el.offsetHeight;
    const left = parseFloat(el.style.left), bottom = parseFloat(el.style.bottom);
    const center = { x: left + w / 2, y: stageHeight - bottom - h / 2 };
    const local = sampleOutline(el);
    if (local.length < 3) return;
    const world = Vertices.hull(local.map((p) => {
      const r = rot(p, angle);
      return { x: r.x + center.x, y: r.y + center.y };
    }) as unknown as Matter.Vertex[]);
    const centroid = Vertices.centre(world);
    const body = Bodies.fromVertices(centroid.x, centroid.y, [world], {
      friction: 0.6, frictionStatic: 1, restitution: 0.15, density: 0.0015,
    });
    // fromVertices may nudge the centre slightly; measure against the body's actual position.
    const offset = { x: center.x - body.position.x, y: center.y - body.position.y };
    Sleeping.set(body, true);
    items.push({ el, body, baseAngle: angle, center, offset });
  });

  // Bounds: floor at the stage bottom, walls just outside the pile, a high ceiling so throws come back.
  const xs = items.map((i) => i.center.x);
  const minX = Math.min(...xs) - 200, maxX = Math.max(stage.offsetWidth, Math.max(...xs) + 200);
  const T = 400;
  const floor = Bodies.rectangle((minX + maxX) / 2, stageHeight + T / 2, maxX - minX + 2 * T, T, { isStatic: true, friction: 0.8 });
  const left = Bodies.rectangle(minX - T / 2, stageHeight / 2 - 600, T, stageHeight + 1600, { isStatic: true });
  const right = Bodies.rectangle(maxX + T / 2, stageHeight / 2 - 600, T, stageHeight + 1600, { isStatic: true });
  const ceiling = Bodies.rectangle((minX + maxX) / 2, -1200 - T / 2, maxX - minX + 2 * T, T, { isStatic: true });
  Composite.add(engine.world, [...items.map((i) => i.body), floor, left, right, ceiling]);

  const render = () => {
    for (const it of items) {
      if (it.body.isSleeping && !it.el.style.translate) continue;
      const c = rot(it.offset, it.body.angle);
      const dx = it.body.position.x + c.x - it.center.x;
      const dy = it.body.position.y + c.y - it.center.y;
      it.el.style.translate = `${dx}px ${dy}px`;
      it.el.style.rotate = `${it.body.angle}rad`;
    }
  };
  Events.on(engine, "afterUpdate", render);

  // ---- Dragging with pointer events (Matter's Mouse blocks page scroll, so we do our own) ----
  const scale = () => stage.getBoundingClientRect().height / stageHeight;
  const toStage = (e: PointerEvent): Vec => {
    const r = stage.getBoundingClientRect();
    const s = scale();
    return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s };
  };
  let drag: { constraint: Matter.Constraint; el: HTMLElement; id: number } | null = null;

  const onDown = (e: PointerEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(".shape-pile__item");
    const it = el && items.find((i) => i.el === el);
    if (!it || drag) return;
    e.preventDefault();
    const p = toStage(e);
    const local = rot({ x: p.x - it.body.position.x, y: p.y - it.body.position.y }, -it.body.angle);
    Sleeping.set(it.body, false);
    const constraint = Constraint.create({ pointA: p, bodyB: it.body, pointB: local, stiffness: 0.18, damping: 0.1, length: 0 });
    Composite.add(engine.world, constraint);
    el.setPointerCapture(e.pointerId);
    el.classList.add("is-dragging");
    drag = { constraint, el, id: e.pointerId };
  };
  const onMove = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.constraint.pointA = toStage(e);
  };
  const onUp = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    Composite.remove(engine.world, drag.constraint);
    drag.el.classList.remove("is-dragging");
    drag = null;
  };
  stage.addEventListener("pointerdown", onDown);
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerup", onUp);
  stage.addEventListener("pointercancel", onUp);
  stage.classList.add("is-physical");

  // Only simulate while the pile is on screen.
  const runner = Runner.create();
  let running = false;
  const io = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !running) { Runner.run(runner, engine); running = true; }
    else if (!entry.isIntersecting && running) { Runner.stop(runner); running = false; }
  });
  io.observe(stage);

  return () => {
    io.disconnect();
    Runner.stop(runner);
    Events.off(engine, "afterUpdate", render);
    stage.removeEventListener("pointerdown", onDown);
    stage.removeEventListener("pointermove", onMove);
    stage.removeEventListener("pointerup", onUp);
    stage.removeEventListener("pointercancel", onUp);
    stage.classList.remove("is-physical");
    for (const it of items) { it.el.style.translate = ""; it.el.style.rotate = ""; }
    Composite.clear(engine.world, false);
    Engine.clear(engine);
  };
}

