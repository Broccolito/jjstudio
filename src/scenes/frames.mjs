/* The photographs the run is built on, and every number that is read off them.

   docs/design/equipment-and-scenarios.md §5.1 (the slot table), §3.5 (the three true
   things), §8.2 gate 1. Build-time only; nothing here reaches the browser.

   THIS IS THE ONLY PLACE CAPTURE NUMBERS COME FROM. No focal length, f-number, shutter,
   ISO or clock time is typed anywhere else in this repository's source — not in a template,
   not in a locale file, not in a comment that someone might later copy. Every one of them
   is read from docs/assets/exif-raw.json at build time and formatted here. §9's copy carries
   {f1}, {n1}, {iso1} and so on; this module fills them.

   Trap 15 is the shape of every lookup below: a slot with no EXIF row, a body with no
   sensor width, a photograph with no manifest entry and a pair whose two frames are in the
   wrong order all throw with the name. A reader that returned undefined would put NaN in a
   readout and an empty wedge on a plan, and both look like a drawing bug rather than a
   missing file.
*/
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const EXIF_PATH = "docs/assets/exif-raw.json";

/* ---- the slots ---------------------------------------------------------------
   §5.1. Selected by category AND slug, because 7n1a8230 exists in both family and
   graduation and picking by slug alone would silently take the wrong frame.

   The two wedding slugs carry the couple's names. They are already in image URLs on the
   live site; they must never be printed as visible text or used in a caption, which is why
   nothing below is a label and every caption comes from run.alt.* in the locale files. */
export const SLOTS = [
  { id: "k3",  cat: "wedding",    slug: "lu-joe84",    alt: "run.alt.k3",  clock: true },
  /* No clock: this camera's EXIF reads 02:17 on the following day, so it was set to
     another time zone. The page says "same ceremony" and prints no interval. */
  { id: "k3b", cat: "wedding",    slug: "lu-joe83",    alt: "run.alt.k3b", clock: false },
  { id: "k4a", cat: "family",     slug: "7n1a7903",    alt: "run.alt.k4a", clock: true },
  { id: "k4b", cat: "family",     slug: "7n1a7915",    alt: "run.alt.k4b", clock: true },
  { id: "k5",  cat: "graduation", slug: "7n1a7717",    alt: "run.alt.k5",  clock: true },
  { id: "k6a", cat: "family",     slug: "20250101-6",  alt: "run.alt.k6a", clock: true },
  { id: "k6b", cat: "family",     slug: "20250101-50", alt: "run.alt.k6b", clock: true },
];

/* Pairs, and what the interval between them is printed as. The unit is a decision about
   the copy ("34 seconds later" against "1 h 44 min later"), not about the arithmetic: the
   difference itself is always read from the two rows. */
export const PAIRS = [
  { id: "k4", first: "k4a", second: "k4b", unit: "seconds" },
  { id: "k6", first: "k6a", second: "k6b", unit: "hm" },
];

/* The region of K4a's frame that K4b covers, in fractions of K4a, for the four corner
   ticks and for the photograph that grows out of them.

   The ratio of the focal lengths predicts a centred rectangle 62.5% of the width (40/64).
   Fitted against the two 400px derivatives it is 55% and sits left of centre, because the
   family also regrouped and he closed the distance a little between the two frames. §5.3
   says exactly this: EXIF proves the focal lengths and the 34 seconds, it does not prove
   that he stood still. The plan draws the camera not moving, which is the specification's
   choice; the ticks are fitted to the photographs, which is what a visitor compares. */
export const CROP = { k4: { x: 0.10, y: 0.11, w: 0.55, h: 0.55 } };

/* Sensor width in millimetres, per the EXIF model string, for the angle of view. Keyed by
   the exact string in the file so a third body cannot be guessed at: it throws instead. */
const BODIES = {
  "Canon EOS R5": { sensorW: 36, gear: "r5" },
  "ILCE-6300": { sensorW: 23.5, gear: "a6300" },
};

/* The same two numbers, reachable by the gear id, because the plan draws a wedge for a
   camera that is not holding a slot's frame — K1, K2 and K7 are plan scenes with no
   photograph at all, and their wedge still has to be a true angle. */
export const SENSOR_MM = Object.fromEntries(
  Object.values(BODIES).map((b) => [b.gear, b.sensorW]));

/* ---- formatters --------------------------------------------------------------
   One formatter per quantity, used by the readouts, the copy placeholders and the
   drawings alike, so a number cannot be printed two ways on one page. */

/* Focal length as an integer. Every row in the file is a whole number of millimetres. */
export const focal = (row) => Math.round(Number(row.fl));

/* The shortest exact spelling of the f-number: 2, 2.8, 3.2, 5, 5.6. Not "2.0" — the
   specification's own prose writes "85mm f/2" and "24mm f/5", and one spelling everywhere
   beats two spellings that are each right somewhere. */
export const fnum = (row) => {
  const v = Number(row.fn);
  return String(Number(v.toFixed(2)));
};

/* Shutter as 1/x, rounded the way a camera rounds it: 0.0025 s is 1/400, not 1/400.0001.
   An exposure of a second or longer is printed in seconds; none of the 37 frames is, and a
   future one that is would otherwise print "1/1". */
export const shutter = (row) => {
  const e = Number(row.exp);
  if (!(e > 0)) throw new Error(`frames.mjs: ${row.file} has no usable exposure time`);
  return e >= 1 ? `${Number(e.toFixed(1))}s` : `1/${Math.round(1 / e)}`;
};

export const iso = (row) => Number(row.iso);

/* The clock, to the second, as the file records it. Seconds are kept because the K4 pair's
   whole point is 34 of them. */
export const clock = (row) => {
  const m = String(row.dt).match(/\s(\d{2}:\d{2}:\d{2})$/);
  if (!m) throw new Error(`frames.mjs: ${row.file} has no usable timestamp "${row.dt}"`);
  return m[1];
};

const seconds = (row) => {
  const m = String(row.dt).match(/^(\d{4}):(\d{2}):(\d{2})\s(\d{2}):(\d{2}):(\d{2})$/);
  if (!m) throw new Error(`frames.mjs: ${row.file} has no usable timestamp "${row.dt}"`);
  const [, y, mo, d, h, mi, s] = m.map(Number);
  return Date.UTC(y, mo - 1, d, h, mi, s) / 1000;
};

/* ---- the three true things (§3.5) --------------------------------------------
   Each is computed from a capture number, never typed. */

/* Entrance pupil diameter in millimetres: focal ÷ f-number. Drawn to one common scale, so
   the 85 at f/2 really is nine times the area of the 24 at f/5 on screen. */
export const pupil = (f, n) => f / n;

/* Angle of view in degrees: 2·atan(w / 2f). The only true angle on the plan. */
export const aov = (f, sensorW) => (2 * Math.atan(sensorW / (2 * f)) * 180) / Math.PI;

/* Depth of field, from the standard formula with a 0.03mm circle of confusion and an
   ASSUMED subject distance held in the pose table. Schematic: it is drawn as a band and
   labelled "In focus (approximate)", and it is never printed as a number. Returns metres,
   with `far: Infinity` past the hyperfocal distance. */
export function dof(f, n, distM, coc = 0.03) {
  const s = distM * 1000;
  const H = (f * f) / (n * coc) + f;
  const near = (s * (H - f)) / (H + s - 2 * f);
  const far = s >= H ? Infinity : (s * (H - f)) / (H - s);
  return { near: near / 1000, far: far / 1000 };
}

/* ---- the join ----------------------------------------------------------------
   The manifest is the authority for which file a (category, slug) names, and the EXIF
   extract is keyed by that same source path. Joining through the manifest rather than by
   re-deriving a slug from a filename means the slug rule lives once, in
   tools/build-images.py, instead of twice. */
export function loadFrames(manifest) {
  const rows = JSON.parse(readFileSync(join(ROOT, EXIF_PATH), "utf8"));
  if (!Array.isArray(rows) || !rows.length)
    throw new Error(`frames.mjs: ${EXIF_PATH} is missing or empty`);
  const byPath = new Map(rows.map((r) => [r.file, r]));
  const images = (manifest && manifest.images) || [];
  if (!images.length) throw new Error("frames.mjs: the image manifest is empty");

  const bySlot = new Map();
  for (const slot of SLOTS) {
    if (bySlot.has(slot.id)) throw new Error(`frames.mjs: slot "${slot.id}" is declared twice`);
    const img = images.find((i) => i.category === slot.cat && i.slug === slot.slug);
    if (!img) throw new Error(`frames.mjs: no image ${slot.cat}/${slot.slug} in the manifest`);
    const row = byPath.get(img.source);
    if (!row) throw new Error(`frames.mjs: no EXIF row for ${img.source} (slot ${slot.id})`);
    const body = BODIES[row.model];
    if (!body) throw new Error(`frames.mjs: unknown body "${row.model}" on ${row.file}`
      + ` — add its sensor width to BODIES or the angle of view cannot be computed`);
    const f = focal(row);
    const n = Number(row.fn);
    bySlot.set(slot.id, {
      ...slot,
      img,
      row,
      body: body.gear,
      focal: f,
      fnum: n,
      f: String(f),
      n: fnum(row),
      shutter: shutter(row),
      iso: iso(row),
      clock: slot.clock ? clock(row) : null,
      at: seconds(row),
      pupilMm: pupil(f, n),
      aovDeg: aov(f, body.sensorW),
      sensorW: body.sensorW,
    });
  }

  /* Intervals, by subtraction on the two rows and nothing else. */
  const intervals = new Map();
  for (const p of PAIRS) {
    const a = bySlot.get(p.first), b = bySlot.get(p.second);
    if (!a || !b) throw new Error(`frames.mjs: pair "${p.id}" names a slot that does not exist`);
    const d = b.at - a.at;
    if (!(d > 0)) throw new Error(`frames.mjs: pair "${p.id}" is not in chronological order`
      + ` (${a.slug} to ${b.slug} is ${d}s)`);
    if (p.unit === "seconds") intervals.set(p.id, { unit: "seconds", n: String(d) });
    else {
      /* 1 h 43 min 54 s prints as "1 h 44 min": the minutes are rounded, not truncated,
         because truncating loses a minute the reader can see in the two clock times. */
      const total = Math.round(d / 60);
      intervals.set(p.id, { unit: "hm", h: String(Math.floor(total / 60)), m: String(total % 60) });
    }
  }

  /* Everything the ruler and the count lines need, from all 37 rows with data. Here
     rather than in ruler.mjs for the same reason as the rest of this file: one place. */
  const withData = rows.filter((r) => r.fl && r.model);
  const lensOf = (r) => (r.model === "ILCE-6300" ? "second"
    : /85mm/.test(r.lens || "") ? "prime" : "zoom");
  const stats = {
    total: withData.length,
    counts: { zoom: 0, prime: 0, second: 0 },
    furthest: 0,
    points: withData.map((r) => ({ f: focal(r), lens: lensOf(r) })),
  };
  for (const r of withData) {
    stats.counts[lensOf(r)] += 1;
    stats.furthest = Math.max(stats.furthest, focal(r));
  }

  return {
    get(id) {
      const fr = bySlot.get(id);
      if (!fr) throw new Error(`frames.mjs: no slot "${id}"`
        + ` — slots are ${SLOTS.map((s) => s.id).join(", ")}`);
      return fr;
    },
    interval(id) {
      const v = intervals.get(id);
      if (!v) throw new Error(`frames.mjs: no interval "${id}"`);
      return v;
    },
    crop(id) {
      const c = CROP[id];
      if (!c) throw new Error(`frames.mjs: no crop rectangle "${id}"`);
      return c;
    },
    slots: [...bySlot.values()],
    stats,
  };
}
