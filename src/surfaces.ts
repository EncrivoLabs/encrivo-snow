/** Width of one column of a snow pile, in CSS pixels. */
export const COL = 2;

/**
 * Something snow settles on: any element matching the selector. Plain
 * elements collect snow along their top edge, kept clear of rounded corners.
 * `data-snow="shape"` follows the outline of the SVG inside instead, so snow
 * sits on each letter of a logo.
 */
export type Surface = {
  el: Element;
  shape: boolean;
  max: number;
  /** The width the columns below were measured for */
  width: number;
  /** How far below the element's top edge snow rests; NaN where none can */
  rest: Float32Array;
  /** Most snow each column may hold, so piles taper towards their ends */
  room: Float32Array;
  pile: Float32Array;
  /** Stretches of neighbouring columns that form one pile, as [first, last] */
  runs: [number, number][];
  /** Which run each column belongs to, or -1 */
  runOf: Int16Array;
  /**
   * Whether each run can be seen right now. Checked run by run, because part
   * of an element can be covered by something else on the page
   */
  seen: Uint8Array;
  ready: boolean;
  left: number;
  top: number;
  /** Whether any of its runs can be seen */
  shown: boolean;
  /** For shapes: a first dusting of snow, played the first time it shows */
  dusted: number;
};

/** Splits a surface's columns into piles and sets how much each can hold. */
export function measureRuns(surface: Pick<Surface, "rest" | "room" | "max" | "runOf" | "runs" | "seen">) {
  const { rest, room, max } = surface;
  const runs: [number, number][] = [];
  let start = -1;
  for (let i = 0; i <= rest.length; i++) {
    const open = i < rest.length && !Number.isNaN(rest[i]);
    // A step taller than a few pixels splits a shape into separate piles
    const step = open && start >= 0 && Math.abs(rest[i] - rest[i - 1]) > 3;
    if (start >= 0 && (!open || step)) {
      runs.push([start, i - 1]);
      start = -1;
    }
    if (open && start < 0) start = i;
  }
  surface.runOf.fill(-1);
  runs.forEach(([first, last], run) => {
    for (let i = first; i <= last; i++) {
      const edge = Math.min(i - first, last - i) * COL;
      room[i] = Math.min(max, 1 + edge * 0.55);
      surface.runOf[i] = run;
    }
  });
  surface.runs = runs;
  surface.seen = new Uint8Array(runs.length);
}

export function buildSurface(el: Element, rect: DOMRect, pileHeight: number): Surface {
  const cols = Math.max(1, Math.ceil(rect.width / COL));
  const shape = el.getAttribute("data-snow") === "shape";
  const surface: Surface = {
    el,
    shape,
    max: Number(el.getAttribute("data-snow-max")) || pileHeight,
    width: rect.width,
    rest: new Float32Array(cols).fill(NaN),
    room: new Float32Array(cols),
    pile: new Float32Array(cols),
    runs: [],
    runOf: new Int16Array(cols).fill(-1),
    seen: new Uint8Array(0),
    ready: false,
    left: rect.left,
    top: rect.top,
    shown: false,
    dusted: shape ? 0 : 1,
  };

  if (!shape) {
    // Keep clear of rounded corners: snow can't sit on a curve
    const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    const inset = Math.min(radius, rect.height / 2) * 0.6;
    for (let i = 0; i < cols; i++) {
      const x = (i + 0.5) * COL;
      if (x > inset && x < rect.width - inset) surface.rest[i] = 0;
    }
    measureRuns(surface);
    surface.ready = true;
    return surface;
  }

  // Draw the SVG and read back the top of its outline, column by column
  const svg = el.querySelector("svg");
  if (!svg) return surface;
  const box = svg.getBoundingClientRect();
  const width = Math.round(box.width);
  const height = Math.round(box.height);
  if (!width || !height) return surface;
  const markup = new XMLSerializer()
    .serializeToString(svg)
    .replace(/<svg/, `<svg width="${width}" height="${height}"`)
    .replace(/currentColor/g, "#000");
  const image = new Image();
  image.onload = () => {
    const sample = document.createElement("canvas");
    sample.width = width;
    sample.height = height;
    const sctx = sample.getContext("2d", { willReadFrequently: true });
    if (!sctx) return;
    sctx.drawImage(image, 0, 0, width, height);
    const alpha = sctx.getImageData(0, 0, width, height).data;
    const offsetX = box.left - rect.left;
    const offsetY = box.top - rect.top;
    for (let i = 0; i < cols; i++) {
      const x = Math.round((i + 0.5) * COL - offsetX);
      if (x < 0 || x >= width) continue;
      for (let y = 0; y < height; y++) {
        if (alpha[(y * width + x) * 4 + 3] > 128) {
          surface.rest[i] = offsetY + y;
          break;
        }
      }
    }
    measureRuns(surface);
    surface.ready = true;
  };
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  return surface;
}
