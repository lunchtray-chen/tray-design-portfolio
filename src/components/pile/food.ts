import type RAPIER from "@dimforge/rapier2d-compat";
import { GROUPS } from "./groups";

type R = typeof RAPIER;
export type Vec = { x: number; y: number };

const SAMPLES = 48;

/** Sample every filled shape in an item's SVG into px points, unrotated, relative to the element's centre. */
export function sampleOutline(el: HTMLElement): Vec[] {
  const svg = el.querySelector("svg");
  if (!svg) return [];
  const vb = svg.viewBox.baseVal;
  const w = el.offsetWidth, h = el.offsetHeight;
  const sx = w / vb.width, sy = h / vb.height;
  const mirror = svg.style.transform.includes("scaleX(-1)");
  const pts: Vec[] = [];
  svg.querySelectorAll<SVGGeometryElement>("path, circle, ellipse, rect, polygon").forEach((p) => {
    if (p.getAttribute("fill") === "none" || p.closest("mask, defs, clipPath")) return;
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

export const rot = (v: Vec, a: number): Vec => ({
  x: v.x * Math.cos(a) - v.y * Math.sin(a),
  y: v.x * Math.sin(a) + v.y * Math.cos(a),
});

export type Bite = { x: number; y: number; r: number };

export type Food = {
  el: HTMLElement;
  name: string;
  body: RAPIER.RigidBody;
  collider: RAPIER.Collider;
  outline: Vec[]; // element-local px
  bites: Bite[];
  size: number; // rough diameter, px
  home: { x: number; y: number; angle: number }; // resting pose from the composed pile
  baseAngle: number; // the CSS rotation already on the element
  eaten: boolean;
  chomps: number; // bites taken so far (it's swallowed on chompsFor(name))
  regrowAt: number | null;
  prev: { x: number; y: number; a: number };
  cur: { x: number; y: number; a: number };
};

function hullDesc(R: R, pts: Vec[]) {
  const flat = new Float32Array(pts.length * 2);
  pts.forEach((p, i) => { flat[i * 2] = p.x; flat[i * 2 + 1] = p.y; });
  return R.ColliderDesc.convexHull(flat);
}

export function createFood(R: R, world: RAPIER.World, el: HTMLElement, stageHeight: number): Food | null {
  const angle = (parseFloat(el.style.transform.replace(/[^\d.-]/g, "")) || 0) * (Math.PI / 180);
  const w = el.offsetWidth, h = el.offsetHeight;
  const center = { x: parseFloat(el.style.left) + w / 2, y: stageHeight - parseFloat(el.style.bottom) - h / 2 };
  const outline = sampleOutline(el);
  const desc = outline.length >= 3 && hullDesc(R, outline);
  if (!desc) return null;
  const body = world.createRigidBody(
    R.RigidBodyDesc.dynamic()
      .setTranslation(center.x, center.y)
      .setRotation(angle)
      .setCcdEnabled(true)
      .setLinearDamping(0.05)
      .setAngularDamping(0.2),
  );
  const collider = world.createCollider(
    desc.setFriction(0.6).setRestitution(0.12).setCollisionGroups(GROUPS.food),
    body,
  );
  body.setBodyType(R.RigidBodyType.Fixed, false); // frozen in the composed pose until touched (see world.ts)
  const xs = outline.map((p) => p.x), ys = outline.map((p) => p.y);
  const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const pose = { x: center.x, y: center.y, a: angle };
  return {
    el, name: el.dataset.shape ?? "", body, collider, outline, bites: [], size,
    home: { x: center.x, y: center.y, angle }, baseAngle: angle, eaten: false, chomps: 0, regrowAt: null,
    prev: { ...pose }, cur: { ...pose },
  };
}

/** World point → the food's element-local px (unrotated, relative to its centre). */
export function toLocal(f: Food, p: Vec): Vec {
  const t = f.body.translation();
  return rot({ x: p.x - t.x, y: p.y - t.y }, -f.body.rotation());
}
export function toWorld(f: Food, p: Vec): Vec {
  const t = f.body.translation();
  const r = rot(p, f.body.rotation());
  return { x: r.x + t.x, y: r.y + t.y };
}

/**
 * Bite the food at `edge` (element-local px), `depth` 0…1 into it towards its centre. The hole is a cluster of
 * three circles so the edge scallops like a real bite; it's drawn as a CSS mask on the element and the collider is
 * re-hulled from the outline points that survive.
 */
export function bite(R: R, world: RAPIER.World, f: Food, edge: Vec, depth: number) {
  const len = Math.hypot(edge.x, edge.y) || 1;
  const n = { x: -edge.x / len, y: -edge.y / len }; // inward
  const t = { x: -n.y, y: n.x };
  const r = f.size * 0.2;
  const c = { x: edge.x + n.x * f.size * (0.06 + depth * 0.3), y: edge.y + n.y * f.size * (0.06 + depth * 0.3) };
  f.bites.push(
    { x: c.x, y: c.y, r },
    { x: c.x + t.x * r * 0.95 - n.x * r * 0.25, y: c.y + t.y * r * 0.95 - n.y * r * 0.25, r: r * 0.78 },
    { x: c.x - t.x * r * 0.95 - n.x * r * 0.25, y: c.y - t.y * r * 0.95 - n.y * r * 0.25, r: r * 0.78 },
  );
  applyBiteMask(f);
  const kept = f.outline.filter((p) => !f.bites.some((b) => Math.hypot(p.x - b.x, p.y - b.y) < b.r));
  const desc = kept.length >= 3 && hullDesc(R, kept);
  if (desc) {
    const groups = f.collider.collisionGroups();
    world.removeCollider(f.collider, false);
    f.collider = world.createCollider(desc.setFriction(0.6).setRestitution(0.12).setCollisionGroups(groups), f.body);
  }
}

function applyBiteMask(f: Food) {
  const w = f.el.offsetWidth, h = f.el.offsetHeight;
  const layers = f.bites.map(
    (b) => `radial-gradient(circle ${b.r}px at ${b.x + w / 2}px ${b.y + h / 2}px, transparent 98%, #000 100%)`,
  );
  f.el.style.maskImage = layers.join(", ");
  f.el.style.maskComposite = layers.map(() => "intersect").join(", ");
  f.el.style.setProperty("-webkit-mask-composite", layers.map(() => "source-in").join(", "));
}

/** Put a (regrown) food item back to whole: no bites, full collider. */
export function restore(R: R, world: RAPIER.World, f: Food) {
  f.bites = [];
  f.chomps = 0;
  f.el.style.maskImage = "";
  f.el.style.maskComposite = "";
  f.el.style.removeProperty("-webkit-mask-composite");
  const desc = hullDesc(R, f.outline);
  if (desc) {
    world.removeCollider(f.collider, false);
    f.collider = world.createCollider(desc.setFriction(0.6).setRestitution(0.12).setCollisionGroups(GROUPS.food), f.body);
  }
}
