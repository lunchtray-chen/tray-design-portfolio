/**
 * Caterpillar layout, measured from reference/hero-reference/caterpillar.png. The sheet is drawn at exactly the
 * parts' SVG scale, so these are "ref px": absolute positions of each part's box in the sheet's "Normal" figure
 * (body) or relative to the head box's top-left (face). Part keys match src/data/caterpillar-parts.json.
 */
import partsJson from "@/data/caterpillar-parts.json";
import pile from "@/data/pile.json";

export type PartKey = keyof typeof partsJson;
export const parts = partsJson as Record<PartKey, { w: number; h: number; inner: string }>;
type XY = readonly [number, number];

// ---- Body (absolute ref px, "Normal" figure) ----
export type SegKey = "head" | "b1" | "b2" | "b3" | "b4" | "tail";
export const SEGMENTS: { key: SegKey; part: PartKey; center: XY; rx: number; ry: number }[] = [
  { key: "head", part: "head", center: [459, 611], rx: 145, ry: 115 },
  { key: "b1", part: "body-1", center: [637.8, 612.5], rx: 124, ry: 113.5 },
  { key: "b2", part: "body-2", center: [803.4, 612.7], rx: 114.6, ry: 104.7 },
  { key: "b3", part: "body-3", center: [964.8, 612.5], rx: 124, ry: 113.5 },
  { key: "b4", part: "body-4", center: [1133.1, 619.7], rx: 112.9, ry: 105.7 },
  { key: "tail", part: "tail", center: [1232, 508.5], rx: 64, ry: 61.5 },
];

/** Feet: absolute box top-left (ref px) and the segment they belong to. All sit behind the bodies. */
export const FEET: { part: PartKey; box: XY; seg: SegKey }[] = [
  { part: "foot-1", box: [539.5, 697], seg: "b1" },
  { part: "foot-2", box: [600.5, 696], seg: "b1" },
  { part: "foot-3", box: [714, 692], seg: "b2" },
  { part: "foot-4", box: [776.5, 692], seg: "b2" },
  { part: "foot-5", box: [882.5, 689], seg: "b3" },
  { part: "foot-6", box: [947.5, 691], seg: "b3" },
  { part: "foot-7", box: [1067.5, 692], seg: "b4" },
  { part: "foot-8", box: [1132, 692], seg: "b4" },
];
/**
 * In the air the feet stay under their segment but slide in under its middle, as if it's turned to face forward
 * (on the ground they sit towards the front, in profile). Each foot's horizontal centre relative to the segment
 * centre when fully lifted, and how far it tucks up (ref px). The rig eases between the two.
 */
export const AIR_FEET: readonly XY[] = [[-36, -4], [30, -4]];

// ---- Head furniture (relative to the head box top-left; head box is 290×230) ----
export const HEAD_BOX: XY = [314, 496];
export const HEAD_SIZE: XY = [290, 230];
/** Antennae (resting) and ears (picked up). Ears pivot at their inner end so they can flop. */
export const ANTENNAE: { part: PartKey; box: XY }[] = [
  { part: "antenna-2", box: [130, -102] },
  { part: "antenna-1", box: [174, -83] },
];
export const EARS: { part: PartKey; box: XY; pivot: XY; side: -1 | 1 }[] = [
  { part: "antenna-clicked-2", box: [-66, 9], pivot: [86, 26], side: -1 },
  { part: "antenna-clicked-1", box: [200, 6], pivot: [206, 22], side: 1 },
];

/** Face layouts. "side" = the three-quarter resting face, "front" = picked up. The nose is the face anchor. */
export const FACE = {
  side: { eyeL: [13, 109] as XY, eyeR: [226, 114] as XY, nose: [34, 115] as XY },
  front: { eyeL: [28, 101] as XY, eyeR: [242, 101] as XY, nose: [61, 92] as XY },
  /** With the mouth wide open the eyes and nose ride up the face. */
  wide: { eyeL: [18, 61] as XY, eyeR: [223, 61] as XY, nose: [33, 32] as XY },
  /** Shaken "><" eyes (24×30) only happen while held, so only the front view has them. */
  shaken: { eyeL: [24, 95] as XY, eyeR: [241, 95] as XY },
};

export type MouthKey = "closed" | "prepare" | "open" | "chew" | "happy" | "heldClosed";
/** Each mouth's parts and box positions, in the view the mouth belongs to. */
export const MOUTHS: Record<MouthKey, { view: "side" | "front" | "wide"; layers: { part: PartKey; box: XY }[] }> = {
  closed: { view: "side", layers: [{ part: "mouth-noclick-closed", box: [64, 153] }] },
  // Drawn on the closed mouth's exact corner/peak points, so it shares its box.
  prepare: { view: "side", layers: [{ part: "mouth-noclick-slightly-open", box: [64, 153] }] },
  chew: { view: "side", layers: [{ part: "mouth-noclick-chewing", box: [46, 146] }] },
  open: { view: "wide", layers: [{ part: "mouth-noclick-wide-open", box: [23, 70] }] },
  // Peak aligned with mouth-clicked-closed's peak (59.5, 5.3 in its box at 82.5, 131.7).
  happy: { view: "front", layers: [{ part: "mouth-clicked-surprised", box: [84, 131.5] }] },
  heldClosed: { view: "front", layers: [{ part: "mouth-clicked-closed", box: [82.5, 131.7] }] },
};

/** Mouth point (ref px, relative to the head centre) used for food proximity and bites. */
export const MOUTH_POINT: XY = [-22, 52];

// ---- Placement in the hero pile ----
/** The art's bounding box in ref px (antenna tip to feet, head to tail). */
export const ART_BOUNDS = { x: 314, y: 394, w: 982, h: 374 };
/**
 * Where the caterpillar lies in the 640px pile stage: its "caterpillar" entry in src/data/pile.json (left and bottom
 * of the art's bounding box, and its width, which sets the scale).
 */
const CAT = pile.items.find((i) => i.name === "caterpillar")!;
const CAT_SCALE = CAT.width / ART_BOUNDS.w;
export const PLACEMENT = { left: CAT.left, top: pile.box.height - CAT.bottom - Math.round(ART_BOUNDS.h * CAT_SCALE), scale: CAT_SCALE };

/**
 * The caterpillar's SVG box, in stage px: everywhere it can be dragged or thrown (the world's walls sit ~200px
 * outside the pile and its ceiling at -1200). Covering the reachable area means it never depends on SVG overflow,
 * which some browsers clip to the element's box once it's composited. Only painted shapes take clicks.
 */
export const CANVAS = { left: -700, top: -1300, width: 2900, height: 2000 };
/** The SVG viewBox (ref px) that maps a canvas box in stage px onto the art's coordinates. */
export const canvasViewBox = (c: { left: number; top: number; width: number; height: number }) =>
  [
    ART_BOUNDS.x + (c.left - PLACEMENT.left) / PLACEMENT.scale,
    ART_BOUNDS.y + (c.top - PLACEMENT.top) / PLACEMENT.scale,
    c.width / PLACEMENT.scale,
    c.height / PLACEMENT.scale,
  ].map((n) => +n.toFixed(3)).join(" ");
/** Server-rendered default; the live world refits the canvas to its walls (the browser window's edges). */
export const CANVAS_VIEWBOX = canvasViewBox(CANVAS);

/** Ref px (absolute, sheet) → stage px. */
export const toStage = ([x, y]: XY): [number, number] => [
  PLACEMENT.left + (x - ART_BOUNDS.x) * PLACEMENT.scale,
  PLACEMENT.top + (y - ART_BOUNDS.y) * PLACEMENT.scale,
];
export const segCenter = (k: SegKey) => SEGMENTS.find((s) => s.key === k)!.center;
