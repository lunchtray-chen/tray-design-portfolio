import { Fragment } from "react";
import {
  ANTENNAE,
  ART_BOUNDS,
  AIR_FEET,
  CANVAS,
  CANVAS_VIEWBOX,
  EARS,
  FACE,
  FEET,
  HEAD_SIZE,
  MOUTHS,
  SEGMENTS,
  parts,
  type MouthKey,
  type PartKey,
  type SegKey,
} from "./layout";

type XY = readonly [number, number];

/** One part, drawn with its box's top-left at `at` (ref px, in the coordinate space of the parent group). */
function Part({ name, at, className }: { name: PartKey; at: XY; className?: string }) {
  return (
    <g
      className={className}
      transform={`translate(${at[0]} ${at[1]})`}
      dangerouslySetInnerHTML={{ __html: parts[name].inner }}
    />
  );
}

/**
 * Everything below is laid out relative to each segment's centre, inside a group the rig moves with
 * `data-follow="<segment>"`. Several groups can follow the same segment (e.g. the head's antennae sit behind the
 * bodies but its face sits in front of everything), which is how the sheet's stacking order is kept while each
 * segment moves on its own.
 */
const seg = (k: SegKey) => SEGMENTS.find((s) => s.key === k)!;
const rel = (k: SegKey, [x, y]: XY): XY => [x - seg(k).center[0], y - seg(k).center[1]];
/** A part centred on its segment. */
const centred = (name: PartKey): XY => [-parts[name].w / 2, -parts[name].h / 2];
/** Head-box-relative point → head-centre-relative. */
const headRel = ([x, y]: XY): XY => [x - HEAD_SIZE[0] / 2, y - HEAD_SIZE[1] / 2];

function Follow({ k, children, className }: { k: SegKey; children: React.ReactNode; className?: string }) {
  const [x, y] = seg(k).center;
  return (
    <g data-follow={k} className={className} transform={`translate(${x} ${y})`}>
      {children}
    </g>
  );
}

/** Box for a >< eye centred where a dot eye's box sits. */
const xEyeOver = (dotBox: XY, dot: "eye-left" | "eye-right"): XY => {
  const x = dot === "eye-left" ? "eye-left-shaken" : "eye-right-shaken";
  return [dotBox[0] + parts[dot].w / 2 - parts[x].w / 2, dotBox[1] + parts[dot].h / 2 - parts[x].h / 2];
};

function FaceView({ view }: { view: "side" | "front" | "wide" }) {
  const f = FACE[view];
  const mouths = (Object.keys(MOUTHS) as MouthKey[]).filter((m) => MOUTHS[m].view === view);
  return (
    <g className="cat-face" data-face-view={view}>
      <g className="cat-eyes cat-eyes--dot">
        <Part name="eye-left" at={headRel(f.eyeL)} />
        <Part name="eye-right" at={headRel(f.eyeR)} />
      </g>
      {/* >< eyes (blink, shaken): measured on the front face; elsewhere centred on the dot eyes. */}
      <g className="cat-eyes cat-eyes--x">
        <Part name="eye-left-shaken" at={headRel(view === "front" ? FACE.shaken.eyeL : xEyeOver(f.eyeL, "eye-left"))} />
        <Part name="eye-right-shaken" at={headRel(view === "front" ? FACE.shaken.eyeR : xEyeOver(f.eyeR, "eye-right"))} />
      </g>
      <Part name="nose" at={headRel(f.nose)} />
      {mouths.map((m) => (
        <g key={m} className="cat-mouth" data-mouth-shape={m}>
          {MOUTHS[m].layers.map((l) => (
            <Part key={l.part} name={l.part} at={headRel(l.box)} />
          ))}
        </g>
      ))}
    </g>
  );
}

/**
 * The caterpillar, built from Tray's part SVGs in the sheet's "Normal" pose. Server-rendered as the static pile
 * piece; the live rig (rig.ts) moves the `data-follow` groups and drives the face through the root's data
 * attributes, so React never re-renders per frame:
 *   data-face  side | front | wide   (which face layout is showing; follows the mouth)
 *   data-mouth closed | prepare | open | chew | happy | heldClosed
 *   data-eyes  dot | x
 *   data-held  present while picked up (antennae → floppy ears)
 * and per body segment `data-lifted` on its follow groups while it's off the ground (the rig eases its feet in
 * under the middle of the segment).
 */
export function CaterpillarArt({ standalone = false }: { standalone?: boolean }) {
  const bodies = SEGMENTS.filter((s) => s.key.startsWith("b")).reverse(); // b4 at the back … b1 in front
  return (
    <div
      data-shape={standalone ? undefined : "caterpillar"}
      className={standalone ? "cat" : "shape-pile__item cat"}
      data-face="side"
      data-mouth="closed"
      data-eyes="dot"
      style={standalone ? undefined : { left: CANVAS.left, top: CANVAS.top, width: CANVAS.width, height: CANVAS.height }}
    >
      {/* In the pile the svg is a big canvas the rig moves the segments around in; standalone (the 404) it is
          cropped to the resting art. */}
      <svg
        className="cat__svg"
        viewBox={standalone ? `${ART_BOUNDS.x} ${ART_BOUNDS.y} ${ART_BOUNDS.w} ${ART_BOUNDS.h}` : CANVAS_VIEWBOX}
        aria-label={standalone ? undefined : "A caterpillar lying in the pile"}
        role={standalone ? undefined : "img"}
      >
        <Follow k="tail">
          <Part name="tail" at={centred("tail")} />
        </Follow>
        {/* Back to front, each segment's feet just behind its own body: so a segment's feet sit in front of every
            segment behind it (visible when they stack up in the air), but under their own segment. */}
        {bodies.map((s) => (
          <Fragment key={s.key}>
            <Follow k={s.key} className="cat-feet">
              {FEET.filter((f) => f.seg === s.key).map((f, i) => {
                const at = rel(s.key, f.box);
                // In the air the feet slide under the middle of the segment (as if facing forward): this far.
                const shift = AIR_FEET[i][0] - (at[0] + parts[f.part].w / 2);
                return (
                  <g key={f.part} className="cat-foot" data-shift-x={shift.toFixed(2)} data-shift-y={AIR_FEET[i][1]}>
                    <Part name={f.part} at={at} />
                  </g>
                );
              })}
            </Follow>
            <Follow k={s.key} className="cat-body">
              <Part name={s.part} at={centred(s.part)} />
            </Follow>
          </Fragment>
        ))}
        <Follow k="head" className="cat-head">
          {/* Antennae (resting) and ears (held) sit just behind the head but always in front of the body. */}
          <g className="cat-antennae">
            {ANTENNAE.map((a) => (
              <Part key={a.part} name={a.part} at={headRel(a.box)} />
            ))}
          </g>
          <g className="cat-ears">
            {EARS.map((e) => (
              <g key={e.part} className="cat-ear" data-side={e.side}>
                <Part name={e.part} at={headRel(e.box)} />
              </g>
            ))}
          </g>
          <Part name="head" at={headRel([0, 0])} />
          <FaceView view="side" />
          <FaceView view="wide" />
          <FaceView view="front" />
        </Follow>
      </svg>
    </div>
  );
}
