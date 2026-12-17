import type RAPIER from "@dimforge/rapier2d-compat";
import { GROUPS } from "../groups";
import type { Face } from "./brain";
import { ART_BOUNDS, canvasViewBox, EARS, HEAD_SIZE, MOUTH_POINT, PLACEMENT, SEGMENTS, toStage, type SegKey } from "./layout";

type R = typeof RAPIER;
type Vec = { x: number; y: number };

/**
 * The caterpillar as a chain of rotation-locked bodies (head, four body segments) in stage px. The art is always
 * drawn upright — physics only moves each segment — so legs point down and the face never goes upside down.
 *
 * Forces, applied every fixed step on top of Rapier's contacts and rope joints (which cap each link's stretch):
 *   - link springs keep neighbours at their rest spacing (shorter when a link hangs vertically, as on the sheet,
 *     where lifted segments stack tighter),
 *   - straightening pulls each middle segment towards the midpoint of its neighbours (soft while held so it dangles
 *     and curls, firmer on the ground),
 *   - after a drop, "relax" slides each segment back out level behind the one before it, so it lies flat again,
 *   - while held, a critically-damped spring pulls the head to the pointer (mass-normalised, capped).
 * The tail ball is not simulated: it trails the last segment on a jiggly spring.
 */
export const RIG = {
  gravity: 2200,
  link: { hz: 7, zeta: 0.8, verticalShrink: [0.02, 0.23, 0.23, 0.23], ropeSlack: 1.1 },
  straighten: { heldHz: 1.1, freeHz: 2.4, zeta: 0.6 },
  relax: { hz: 1.4, zeta: 0.9, rampIn: 0.4, keepAwake: 3.5, flipAfter: 1.2 },
  drag: { hz: 4.5, zeta: 0.9, maxAccel: 40000, grabOffsetDecay: 0.12 },
  // While held: links stay within ±maxAngle of hanging straight down, slowing over the last softZone degrees.
  swing: { maxAngle: 90, softZone: 25, maxOutSpeed: 900, linkDamping: 5 },
  tail: { hz: 5, zeta: 0.45 },
  ears: { hz: 3.2, zeta: 0.3, gain: 0.02, max: 35 },
  lift: { offAfter: 0.1, onAfter: 0.12, flyingSpeed: 160, feetEase: 0.11 }, // feetEase: s, time constant
  damping: 0.6,
  // Eating makes it fatter, for good (no limit, never slims): every bite grows a segment by `perBite` of its size
  // (the middle two most), so a 4-bite tomato fattens it four times as much as a 1-bite blueberry. Growth plays on
  // a bouncy spring so it visibly "gulps" bigger.
  fat: {
    perBite: { head: 0, b1: 0.017, b2: 0.043, b3: 0.043, b4: 0.017 } as Record<string, number>,
    hz: 2.6,
    zeta: 0.35,
  },
};

const w = (hz: number) => 2 * Math.PI * hz;

type Seg = {
  key: SegKey;
  body: RAPIER.RigidBody;
  colliders: RAPIER.Collider[];
  mass: number;
  grounded: boolean;
  groundChange: number; // time the grounded state last flipped
  airborne: boolean;
  airChange: number;
  lifted: boolean;
  prev: Vec;
  cur: Vec;
  groups: SVGGElement[]; // follow groups to move
  feet: SVGGElement[]; // follow groups whose data-lifted we toggle
  liftT: number; // 0 on the ground … 1 in the air, eased (drives the feet sliding under the middle)
  liftDrawn: number; // last liftT written to the DOM
  footEls: { el: SVGGElement; sx: number; sy: number }[];
  r0: number; // ball radius at normal size (stage px)
  ry: number; // art half-height (ref px)
  feetY0: number; // feet collider offset at normal size
  bodies: SVGGElement[]; // body art groups (scaled when fat)
  feetGroups: SVGGElement[]; // feet groups (dropped to stay under a fatter body)
  size: number; // current scale (1 = normal), applied to colliders and art
};

export type Rig = ReturnType<typeof createRig>;

export function createRig(R: R, world: RAPIER.World, root: HTMLElement) {
  const s = PLACEMENT.scale;
  const segs: Seg[] = SEGMENTS.filter((d) => d.key !== "tail").map((d) => {
    const [x, y] = toStage(d.center);
    const body = world.createRigidBody(
      R.RigidBodyDesc.dynamic()
        .setTranslation(x, y)
        .lockRotations()
        .setLinearDamping(RIG.damping)
        .setCcdEnabled(true),
    );
    const r = d.ry * s * 0.96;
    const feetBottom = (ART_BOUNDS.y + ART_BOUNDS.h - d.center[1]) * s; // every segment's feet touch the sheet's ground line
    const colliders = [
      world.createCollider(R.ColliderDesc.ball(r).setFriction(0.3).setRestitution(0.05).setCollisionGroups(GROUPS.cat), body),
      world.createCollider(
        R.ColliderDesc.cuboid(d.rx * s * 0.42, 7)
          .setTranslation(0, feetBottom - 7)
          .setDensity(0.15)
          .setFriction(1.1)
          .setCollisionGroups(GROUPS.cat),
        body,
      ),
    ];
    const groups = [...root.querySelectorAll<SVGGElement>(`[data-follow="${d.key}"]`)];
    // Rapier only updates mass properties on the next step, so compute it (density 1 ball + light feet).
    const mass = Math.PI * r * r + 4 * (d.rx * s * 0.42) * 7 * 0.15;
    return {
      key: d.key, body, colliders, mass, grounded: true, groundChange: 0, airborne: false, airChange: 0, lifted: false,
      prev: { x, y }, cur: { x, y }, groups, feet: groups, liftT: 0, liftDrawn: 0,
      footEls: [...root.querySelectorAll<SVGGElement>(`.cat-feet[data-follow="${d.key}"] .cat-foot`)].map((el) => ({
        el, sx: Number(el.dataset.shiftX), sy: Number(el.dataset.shiftY),
      })),
      r0: r, ry: d.ry, feetY0: feetBottom - 7, size: 1,
      bodies: groups.filter((g) => g.classList.contains("cat-body")),
      feetGroups: groups.filter((g) => g.classList.contains("cat-feet")),
    };
  });
  const head = segs[0];
  const totalMass = segs.reduce((m, sg) => m + sg.mass, 0);
  const rest0 = segs.slice(1).map((sg, i) => Math.hypot(sg.cur.x - segs[i].cur.x, sg.cur.y - segs[i].cur.y));
  const rest = [...rest0];
  segs.slice(1).forEach((sg, i) => {
    world.createImpulseJoint(R.JointData.rope(rest0[i] * RIG.link.ropeSlack, { x: 0, y: 0 }, { x: 0, y: 0 }), segs[i].body, sg.body, false);
  });
  // Frozen in the composed pose until touched (see world.ts).
  let frozen = true;
  for (const sg of segs) sg.body.setBodyType(R.RigidBodyType.Fixed, false);
  const catHandles = new Set(segs.flatMap((sg) => sg.colliders.map((c) => c.handle)));

  // Tail (visual only), ears (visual only).
  const tailDef = SEGMENTS.find((d) => d.key === "tail")!;
  const b4Def = SEGMENTS.find((d) => d.key === "b4")!;
  const tailOffset = { along: (tailDef.center[0] - b4Def.center[0]) * s, up: (b4Def.center[1] - tailDef.center[1]) * s };
  const [tx, ty] = toStage(tailDef.center);
  const tail = { p: { x: tx, y: ty }, v: { x: 0, y: 0 }, prev: { x: tx, y: ty }, groups: [...root.querySelectorAll<SVGGElement>('[data-follow="tail"]')] };
  const earEls = [...root.querySelectorAll<SVGGElement>(".cat-ear")];
  const ears = EARS.map(() => ({ a: 0, v: 0 }));

  let facingLeft = true; // the art faces left (head on the left)
  let releasedAt = -Infinity;
  let relaxDir = 1; // +1: body lies out to the right of the head (facing left)
  let relaxFlipped = false;
  let held = false;
  let headBob = 0;
  const fat = { bites: 0, shown: 0, v: 0 };

  /** Ease the shown fatness towards the bites eaten (bouncy) and resize colliders to match. */
  function stepFat(dt: number) {
    const F = RIG.fat;
    const k = w(F.hz) ** 2, c = 2 * F.zeta * w(F.hz);
    fat.v += (k * (fat.bites - fat.shown) - c * fat.v) * dt;
    fat.shown += fat.v * dt;
    const sizes = segs.map((sg) => Math.max(0.9, 1 + F.perBite[sg.key] * fat.shown));
    let changed = false;
    segs.forEach((sg, i) => {
      const f = sizes[i];
      if (Math.abs(f - sg.size) < 0.002) return;
      changed = true;
      sg.size = f;
      const [ball, feet] = sg.colliders;
      ball.setRadius(sg.r0 * f);
      ball.setDensity(1 / (f * f)); // same mass, so every tuned force still fits
      // Feet stay under the bottom of the bigger body (which rises off the floor as the ball grows).
      feet.setTranslationWrtParent({ x: 0, y: sg.feetY0 + sg.ry * s * (f - 1) });
    });
    if (!changed) return;
    // Fatter segments sit a little further apart (only a little: the rope joints cap each link at its slack).
    for (let i = 0; i < rest.length; i++) {
      const extra = (segs[i].r0 * (segs[i].size - 1) + segs[i + 1].r0 * (segs[i + 1].size - 1)) * 0.3;
      rest[i] = Math.min(rest0[i] * (RIG.link.ropeSlack - 0.04), rest0[i] + extra);
    }
    if (!frozen) wakeAll();
  }

  const vel = (sg: Seg) => sg.body.linvel();

  function wakeAll() {
    for (const sg of segs) sg.body.wakeUp();
  }

  function updateGrounded(t: number) {
    for (const sg of segs) {
      let g = false;
      for (const c of sg.colliders) {
        // Collect partners first: calling back into the world from inside its own callback is not allowed.
        const others: RAPIER.Collider[] = [];
        world.contactPairsWith(c, (other) => { if (!catHandles.has(other.handle)) others.push(other); });
        for (const other of others) {
          world.contactPair(c, other, (m, flipped) => {
            if (m.numContacts() === 0) return;
            const n = m.normal();
            // The manifold normal points from its first collider to its second.
            const ny = flipped ? -n.y : n.y;
            if (ny > 0.5) g = true;
          });
          if (g) break;
        }
        if (g) break;
      }
      if (g !== sg.grounded) {
        sg.grounded = g;
        sg.groundChange = t;
      }
      // Belly shows when a segment is off the ground while held, or flying (not when it lies bridging a gap).
      const v = sg.body.linvel();
      const airborne = !sg.grounded && (held || Math.hypot(v.x, v.y) > RIG.lift.flyingSpeed);
      if (airborne !== sg.airborne) {
        sg.airborne = airborne;
        sg.airChange = t;
      }
      const since = t - sg.airChange;
      const lifted = sg.key !== "head" && (airborne ? sg.lifted || since >= RIG.lift.offAfter : sg.lifted && since < RIG.lift.onAfter);
      if (lifted !== sg.lifted) {
        sg.lifted = lifted;
        for (const g2 of sg.feet) g2.toggleAttribute("data-lifted", lifted);
      }
    }
  }

  /** One fixed step of forces. `target` = where the head should be (stage px) while held, `targetVel` its velocity. */
  function step(dt: number, t: number, target: Vec | null, targetVel: Vec) {
    updateGrounded(t);
    const kLift = 1 - Math.exp(-dt / RIG.lift.feetEase);
    for (const sg of segs) sg.liftT += ((sg.lifted ? 1 : 0) - sg.liftT) * kLift;
    stepFat(dt);
    if (frozen) return;
    // After a drop, don't let it fall asleep mid-heap: stay awake (so "relax" keeps working) until it's flat. If
    // it's still heaped a moment after landing, the side it's laying out towards is probably blocked (it hung
    // straight down, so either side was a guess): try the other side once.
    if (!held && t - releasedAt < RIG.relax.keepAwake) {
      const flat = segs.slice(1).every((sg, i) => {
        const a = segs[i].body.translation(), b = sg.body.translation();
        return Math.abs(b.y - a.y) < 0.35 * Math.hypot(b.x - a.x, b.y - a.y);
      });
      if (!flat) {
        wakeAll();
        if (!relaxFlipped && t - releasedAt > RIG.relax.flipAfter) {
          relaxFlipped = true;
          relaxDir = -relaxDir;
        }
      }
    }
    const awake = segs.some((sg) => !sg.body.isSleeping());
    for (const sg of segs) sg.body.resetForces(false);
    if (!awake && !held) return;

    const pos = segs.map((sg) => sg.body.translation());
    const v = segs.map(vel);
    const force = segs.map(() => ({ x: 0, y: 0 }));
    const push = (i: number, fx: number, fy: number) => { force[i].x += fx; force[i].y += fy; };

    // Facing (with hysteresis; frozen while held so it doesn't flip as the chain swings).
    const dxChain = pos[segs.length - 1].x - pos[0].x;
    if (!held && dxChain > 60) facingLeft = true;
    else if (!held && dxChain < -60) facingLeft = false;

    // Link springs.
    const kL = w(RIG.link.hz) ** 2, cL = 2 * RIG.link.zeta * w(RIG.link.hz);
    for (let i = 0; i < segs.length - 1; i++) {
      const dx = pos[i + 1].x - pos[i].x, dy = pos[i + 1].y - pos[i].y;
      const L = Math.hypot(dx, dy) || 1;
      const ux = dx / L, uy = dy / L;
      const restL = rest[i] * (1 - RIG.link.verticalShrink[i] * uy * uy);
      const vrel = (v[i + 1].x - v[i].x) * ux + (v[i + 1].y - v[i].y) * uy;
      const mu = (segs[i].mass * segs[i + 1].mass) / (segs[i].mass + segs[i + 1].mass);
      const f = mu * (kL * (L - restL) + cL * vrel);
      push(i, f * ux, f * uy);
      push(i + 1, -f * ux, -f * uy);
    }

    // Straightening.
    const sHz = held ? RIG.straighten.heldHz : RIG.straighten.freeHz;
    const kS = w(sHz) ** 2, cS = 2 * RIG.straighten.zeta * w(sHz);
    for (let i = 1; i < segs.length - 1; i++) {
      const mx = (pos[i - 1].x + pos[i + 1].x) / 2, my = (pos[i - 1].y + pos[i + 1].y) / 2;
      const mvx = (v[i - 1].x + v[i + 1].x) / 2, mvy = (v[i - 1].y + v[i + 1].y) / 2;
      const m = segs[i].mass;
      const fx = m * (kS * (mx - pos[i].x) + cS * (mvx - v[i].x));
      const fy = m * (kS * (my - pos[i].y) + cS * (mvy - v[i].y));
      push(i, fx, fy);
      push(i - 1, -fx / 2, -fy / 2);
      push(i + 1, -fx / 2, -fy / 2);
    }

    // Links resist swinging sideways relative to each other (settles wobble without slowing the whole chain).
    const cW = RIG.swing.linkDamping;
    for (let i = 0; i < segs.length - 1; i++) {
      const dx = pos[i + 1].x - pos[i].x, dy = pos[i + 1].y - pos[i].y;
      const L = Math.hypot(dx, dy) || 1;
      const px = -dy / L, py = dx / L;
      const vperp = (v[i + 1].x - v[i].x) * px + (v[i + 1].y - v[i].y) * py;
      const mu = (segs[i].mass * segs[i + 1].mass) / (segs[i].mass + segs[i + 1].mass);
      const f = -mu * cW * vperp;
      push(i + 1, f * px, f * py);
      push(i, -f * px, -f * py);
    }

    // Held: no link may swing up past horizontal (relative to straight down), so the body can't whirl around the
    // head; at most it sweeps ~180°. A one-sided velocity constraint, head first so corrections carry down the
    // chain: near the limit, motion carrying a link further round is removed, and past it the link is steered back.
    if (held) {
      const lim = (RIG.swing.maxAngle * Math.PI) / 180;
      const soft = lim - (RIG.swing.softZone * Math.PI) / 180;
      for (let i = 0; i < segs.length - 1; i++) {
        const dx = pos[i + 1].x - pos[i].x, dy = pos[i + 1].y - pos[i].y;
        const L = Math.hypot(dx, dy) || 1;
        const theta = Math.atan2(dx, dy); // 0 = hanging straight down
        const abs = Math.abs(theta);
        if (abs <= soft) continue;
        // +perp turns the link back towards straight down when theta > 0; "inward" speed is towards down.
        const px = -dy / L, py = dx / L, s = Math.sign(theta);
        if (abs > lim) {
          // Slipped past (the solver adds a little after this): put it back on the limit, same link length.
          const p2 = { x: pos[i].x + s * Math.sin(lim) * L, y: pos[i].y + Math.cos(lim) * L };
          segs[i + 1].body.setTranslation(p2, true);
          pos[i + 1] = p2;
        }
        const vi = segs[i].body.linvel(), vj = segs[i + 1].body.linvel();
        const inward = s * ((vj.x - vi.x) * px + (vj.y - vi.y) * py);
        // Soft zone: the outward speed allowed shrinks to 0 at the limit (eases to a stop). Past it: steer back.
        const wantInward = abs >= lim ? 0 : -RIG.swing.maxOutSpeed * ((lim - abs) / (lim - soft));
        if (inward >= wantInward) continue;
        const dv = (wantInward - inward) * s;
        segs[i + 1].body.setLinvel({ x: vj.x + dv * px, y: vj.y + dv * py }, true);
        v[i + 1] = segs[i + 1].body.linvel();
      }
    }

    // Relax to lying flat after a drop.
    if (!held) {
      const ramp = Math.min(1, Math.max(0, (t - releasedAt) / RIG.relax.rampIn));
      const kR = ramp * w(RIG.relax.hz) ** 2, cR = ramp * 2 * RIG.relax.zeta * w(RIG.relax.hz);
      for (let i = 1; i < segs.length; i++) {
        const tx2 = pos[i - 1].x + relaxDir * rest[i - 1];
        const mu = (segs[i].mass * segs[i - 1].mass) / (segs[i].mass + segs[i - 1].mass);
        const fx = mu * (kR * (tx2 - pos[i].x) - cR * (v[i].x - v[i - 1].x));
        // Equal and opposite, so it only rearranges itself; one-sided forces made the whole caterpillar slide.
        push(i, fx, 0);
        push(i - 1, -fx, 0);
      }
    }

    // Held: pull the head to the pointer.
    if (held && target) {
      const kD = w(RIG.drag.hz) ** 2, cD = 2 * RIG.drag.zeta * w(RIG.drag.hz);
      let ax = kD * (target.x - pos[0].x) + cD * (targetVel.x - v[0].x);
      let ay = kD * (target.y - pos[0].y) + cD * (targetVel.y - v[0].y);
      const a = Math.hypot(ax, ay);
      if (a > RIG.drag.maxAccel) { ax *= RIG.drag.maxAccel / a; ay *= RIG.drag.maxAccel / a; }
      // Accelerate the whole chain's worth of mass, and carry its weight.
      push(0, totalMass * ax, totalMass * ay);
    }

    segs.forEach((sg, i) => {
      if (force[i].x || force[i].y) sg.body.addForce(force[i], held);
    });

    // Tail: spring to its spot behind the last segment, along the direction of the last link.
    const last = pos[segs.length - 1], before = pos[segs.length - 2];
    let dx = last.x - before.x, dy = last.y - before.y;
    const L = Math.hypot(dx, dy) || 1;
    dx /= L; dy /= L;
    const perp = facingLeft ? { x: dy, y: -dx } : { x: -dy, y: dx };
    const goal = { x: last.x + dx * tailOffset.along + perp.x * tailOffset.up, y: last.y + dy * tailOffset.along + perp.y * tailOffset.up };
    const kT = w(RIG.tail.hz) ** 2, cT = 2 * RIG.tail.zeta * w(RIG.tail.hz);
    const lv = v[segs.length - 1];
    tail.prev = { ...tail.p };
    tail.v.x += (kT * (goal.x - tail.p.x) + cT * (lv.x - tail.v.x)) * dt;
    tail.v.y += (kT * (goal.y - tail.p.y) + cT * (lv.y - tail.v.y)) * dt;
    tail.p.x += tail.v.x * dt;
    tail.p.y += tail.v.y * dt;

    // Ears flop against the head's motion (only visible while held): lifting droops them (left ear rotates
    // anticlockwise, right ear clockwise), sideways motion makes both trail.
    const kE = w(RIG.ears.hz) ** 2, cE = 2 * RIG.ears.zeta * w(RIG.ears.hz);
    const hv = v[0], flip = facingLeft ? 1 : -1;
    EARS.forEach((e, i) => {
      const goalA = Math.max(-RIG.ears.max, Math.min(RIG.ears.max, (e.side * -hv.y + flip * 0.5 * hv.x) * RIG.ears.gain));
      const ear = ears[i];
      ear.v += (kE * (goalA - ear.a) - cE * ear.v) * dt;
      ear.a += ear.v * dt;
    });
  }

  /** Snapshot positions after a world step (for interpolation). */
  function afterStep() {
    for (const sg of segs) {
      sg.prev = sg.cur;
      const p = sg.body.translation();
      sg.cur = { x: p.x, y: p.y };
    }
  }

  const toRef = (x: number, y: number) => [ART_BOUNDS.x + (x - PLACEMENT.left) / s, ART_BOUNDS.y + (y - PLACEMENT.top) / s];
  const mirror = () => (facingLeft ? "" : " scale(-1 1)");

  function render(alpha: number, chewing: boolean) {
    headBob += ((chewing ? 5 : 0) - headBob) * 0.35;
    for (const sg of segs) {
      const x = sg.prev.x + (sg.cur.x - sg.prev.x) * alpha;
      const y = sg.prev.y + (sg.cur.y - sg.prev.y) * alpha;
      const [rx, ry] = toRef(x, y);
      const bob = sg.key === "head" ? headBob : 0;
      const tr = `translate(${rx.toFixed(2)} ${(ry + bob).toFixed(2)})${mirror()}`;
      if (sg.size === 1) {
        for (const g of sg.groups) g.setAttribute("transform", tr);
      } else {
        // Fatter: the body art scales about its centre and the feet drop to stay under its bottom edge.
        const grow = `${tr} scale(${sg.size.toFixed(4)})`;
        const drop = `${tr} translate(0 ${(sg.ry * (sg.size - 1)).toFixed(2)})`;
        for (const g of sg.groups) g.setAttribute("transform", sg.bodies.includes(g) ? grow : sg.feetGroups.includes(g) ? drop : tr);
      }
      // Feet slide in under the middle of the segment as it leaves the ground (and back out as it lands).
      if (Math.abs(sg.liftT - sg.liftDrawn) > 0.002) {
        sg.liftDrawn = sg.liftT;
        const e = sg.liftT * sg.liftT * (3 - 2 * sg.liftT); // smoothstep
        for (const f of sg.footEls) f.el.setAttribute("transform", `translate(${(f.sx * e).toFixed(2)} ${(f.sy * e).toFixed(2)})`);
      }
    }
    const tpx = tail.prev.x + (tail.p.x - tail.prev.x) * alpha, tpy = tail.prev.y + (tail.p.y - tail.prev.y) * alpha;
    const [trx, try_] = toRef(tpx, tpy);
    for (const g of tail.groups) g.setAttribute("transform", `translate(${trx.toFixed(2)} ${try_.toFixed(2)})${mirror()}`);
    earEls.forEach((el, i) => {
      const e = EARS[i];
      const px = e.pivot[0] - HEAD_SIZE[0] / 2, py = e.pivot[1] - HEAD_SIZE[1] / 2;
      el.setAttribute("transform", `rotate(${ears[i].a.toFixed(2)} ${px} ${py})`);
    });
  }

  let lastFace = "";
  function setFace(f: Face) {
    const key = `${f.face}|${f.mouth}|${f.eyes}|${f.held}`;
    if (key === lastFace) return;
    lastFace = key;
    root.dataset.face = f.face;
    root.dataset.mouth = f.mouth;
    root.dataset.eyes = f.eyes;
    root.toggleAttribute("data-held", f.held);
  }

  return {
    segs,
    colliderHandles: catHandles,
    step,
    afterStep,
    render,
    setFace,
    get facingLeft() { return facingLeft; },
    get held() { return held; },
    /** Resize the caterpillar's SVG canvas (stage px) to cover everywhere it can now reach. */
    fitCanvas(c: { left: number; top: number; width: number; height: number }) {
      root.style.left = `${c.left}px`;
      root.style.top = `${c.top}px`;
      root.style.width = `${c.width}px`;
      root.style.height = `${c.height}px`;
      root.querySelector("svg")?.setAttribute("viewBox", canvasViewBox(c));
    },
    get frozen() { return frozen; },
    unfreeze() {
      if (!frozen) return;
      frozen = false;
      for (const sg of segs) sg.body.setBodyType(R.RigidBodyType.Dynamic, true);
    },
    grab() {
      held = true;
      this.unfreeze();
      wakeAll();
    },
    release(t: number) {
      held = false;
      releasedAt = t;
      relaxDir = facingLeft ? 1 : -1;
      relaxFlipped = false;
      wakeAll();
    },
    /** Took `bites` bites: grow fatter, for good. */
    feed(bites: number) {
      fat.bites += bites;
      this.unfreeze(); // bigger colliders need to push the body up off the floor
    },
    get fatness() { return fat.shown; },
    headPos: () => head.body.translation(),
    headVel: () => head.body.linvel(),
    /** The mouth in stage px (side view). */
    mouthPoint(): Vec {
      const p = head.body.translation();
      return { x: p.x + (facingLeft ? 1 : -1) * MOUTH_POINT[0] * s, y: p.y + MOUTH_POINT[1] * s };
    },
  };
}
