/*
 * The capitals the site needs, drawn rather than set, so they can take any height while
 * every stroke keeps its thickness. Proportions follow Geist Bold. Each is drawn in a box of
 * w × h with its top left corner at 0,0.
 */

type Draw = (c: CanvasRenderingContext2D, w: number, h: number, v: number, z: number) => void;

/** Letter widths relative to an H. `I` is one stroke wide. */
const WIDTH: Record<string, number> = { S: 1.02, A: 1.2, K: 1.08, H: 1, M: 1.3, B: 1.03, T: 1.06, R: 1.06, O: 1.1, W: 1.5, F: 0.86, E: 0.92, U: 1, L: 0.84, C: 1.04, N: 1.04, '-': 0.5, ' ': 0.52 };
export const STROKE = 0.275; // upright stroke, relative to the width of an H
const THIN = 0.76; // level strokes are lighter than upright ones, as in any grotesk

const poly = (c: CanvasRenderingContext2D, ...p: number[]) => {
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath();
};

/** How wide an upright stroke of thickness v is, cut level, once it leans by `run` per unit of height. */
const lean = (v: number, run: number) => v * Math.sqrt(1 + run * run);

/** Strokes a path with uprights v thick and levels z thick, by widening the pen sideways. */
const pen = (c: CanvasRenderingContext2D, v: number, z: number, path: (x: (n: number) => number) => void) => {
  const s = v / z;
  c.save();
  c.scale(s, 1);
  c.beginPath();
  path((n) => n / s);
  c.lineWidth = z;
  c.stroke();
  c.restore();
};

/** The stem of a B or R. It steps back where a bowl joins, as two soft edges on top of each other leave a notch. */
const stem = (c: CanvasRenderingContext2D, h: number, v: number, z: number, foot: boolean) => {
  const n = v * 0.82;
  c.beginPath();
  poly(c, 0, 0, n, 0, n, z / 2, v, z / 2, ...(foot ? [v, h - z / 2, n, h - z / 2, n, h] : [v, h]), 0, h);
  c.fill();
};

const shapeOfA = (w: number, h: number, v: number) => {
  const half = w / 2;
  const top = v * 0.62; // half the flat apex
  const t = lean(v, (half - top) / h) * 0.98;
  return {
    half,
    top,
    t,
    edge: (y: number) => (half - top) * (1 - y / h) + t, // inside edge of the left leg
    apex: h * (1 - (half - t) / (half - top)),
    bar: h * 0.79,
  };
};

const LETTERS: Record<string, Draw> = {
  ' ': () => {},

  '-': (c, w, h, _v, z) => c.fillRect(0, h * 0.49 - z / 2, w, z),

  L: (c, w, h, v, z) => {
    c.beginPath();
    poly(c, 0, 0, v, 0, v, h - z, w, h - z, w, h, 0, h);
    c.fill();
  },

  F: (c, w, h, v, z) => {
    const m = h * 0.51 - z / 2;
    c.beginPath();
    poly(c, 0, 0, w, 0, w, z, v, z, v, m, w * 0.92, m, w * 0.92, m + z, v, m + z, v, h, 0, h);
    c.fill();
  },

  E: (c, w, h, v, z) => {
    const m = h * 0.49 - z / 2;
    c.beginPath();
    poly(c, 0, 0, w * 0.98, 0, w * 0.98, z, v, z, v, m, w * 0.93, m, w * 0.93, m + z, v, m + z, v, h - z, w, h - z, w, h, 0, h);
    c.fill();
  },

  N: (c, w, h, v) => {
    const t = Math.min(lean(v, (w - v) / h), w * 0.46);
    c.beginPath();
    poly(c, 0, 0, t, 0, w - v, (h * (w - v - t)) / (w - t), w - v, 0, w, 0, w, h, w - t, h, v, (h * v) / (w - t), v, h, 0, h);
    c.fill();
  },

  U: (c, w, h, v, z) => {
    const [l, r, b, x1] = [v / 2, w - v / 2, h - z / 2, w / 2];
    const y = Math.max(h * 0.5, h - w * 0.62); // where the sides start to turn
    const s = (r - x1) * 0.36;
    pen(c, v, z, (x) => {
      c.moveTo(x(l), 0);
      c.lineTo(x(l), y);
      c.bezierCurveTo(x(l), b - (b - y) * 0.25, x(l + s), b, x(x1), b);
      c.bezierCurveTo(x(r - s), b, x(r), b - (b - y) * 0.25, x(r), y);
      c.lineTo(x(r), 0);
    });
  },

  C: (c, w, h, v, z) => {
    const [l, r, t, b, m] = [v / 2, w - v / 2, z / 2, h - z / 2, h / 2];
    const q = m - t;
    pen(c, v, z, (x) => {
      c.moveTo(x(r), t + q * 0.66);
      c.bezierCurveTo(x(r), t + q * 0.2, x(w * 0.76), t, x(w * 0.51), t);
      c.bezierCurveTo(x(l + w * 0.14), t, x(l), t + q * 0.25, x(l), m);
      c.bezierCurveTo(x(l), b - q * 0.25, x(l + w * 0.14), b, x(w * 0.51), b);
      c.bezierCurveTo(x(w * 0.76), b, x(r), b - q * 0.2, x(r), b - q * 0.66);
    });
  },

  I: (c, w, h) => c.fillRect(0, 0, w, h),

  H: (c, w, h, v, z) => {
    c.fillRect(0, 0, v, h);
    c.fillRect(w - v, 0, v, h);
    c.fillRect(v * 0.8, h * 0.49 - z / 2, w - v * 1.6, z);
  },

  T: (c, w, h, v, z) => {
    const l = (w - v) / 2;
    c.beginPath();
    poly(c, 0, 0, w, 0, w, z, l + v, z, l + v, h, l, h, l, z, 0, z);
    c.fill();
  },

  A: (c, w, h, v, z) => {
    const { half, top, t, edge, apex, bar } = shapeOfA(w, h, v);
    c.beginPath();
    poly(c, 0, h, half - top, 0, half + top, 0, w, h);
    if (bar - z > apex) poly(c, half, apex, edge(bar - z), bar - z, w - edge(bar - z), bar - z);
    poly(c, edge(bar), bar, w - edge(bar), bar, w - t, h, t, h);
    c.fill('evenodd');
  },

  K: (c, w, h, v) => {
    const slope = (h * 0.64) / (w - v);
    const t = Math.min(lean(v, 1 / slope), w * 0.46);
    const joint = h * 0.31;
    const at = w - t - joint / slope;
    c.fillRect(0, 0, v, h);
    c.beginPath();
    const x0 = v * 0.8;
    poly(c, w - t, 0, w, 0, x0, slope * (w - x0), x0, slope * (w - t - x0));
    c.fill();
    c.beginPath();
    poly(c, w - t * 0.98, h, w, h, at + t, joint, at, joint);
    c.fill();
  },

  M: (c, w, h, v) => {
    const half = w / 2;
    const foot = v * 0.4;
    const top = v * 1.3;
    let run = (half - foot - v * 0.2) / h;
    const t = Math.min(lean(v, run), top);
    run = (half - foot - top + t) / h;
    const notch = Math.min(h * 0.9, (half - top) / run);
    const armpit = Math.min(h, (v - top + t) / run);
    c.beginPath();
    poly(
      c,
      0, h, 0, 0, top, 0, half, notch, w - top, 0, w, 0, w, h, w - v, h, w - v, armpit,
      half + foot, h, half - foot, h, v, armpit, v, h,
    );
    c.fill();
  },

  R: (c, w, h, v, z) => {
    const a = w * 0.5;
    const r = w * 0.97 - v / 2;
    const y0 = z / 2;
    const y1 = h * 0.54;
    const k = (y1 - y0) * 0.2;
    const x0 = w * 0.42;
    const t = lean(v, (w - v - x0) / (h - y1));
    stem(c, h, v, z, false);
    pen(c, v, z, (x) => {
      c.moveTo(x(v * 0.8), y0);
      c.lineTo(x(a), y0);
      c.bezierCurveTo(x(r - (r - a) * 0.2), y0, x(r), y0 + k * 0.7, x(r), (y0 + y1) / 2);
      c.bezierCurveTo(x(r), y1 - k * 0.7, x(r - (r - a) * 0.2), y1, x(a), y1);
      c.lineTo(x(v * 0.8), y1);
    });
    c.beginPath();
    poly(c, x0, y1, x0 + t, y1, w, h, w - t, h);
    c.fill();
  },

  O: (c, w, h, v, z) => {
    const l = v / 2;
    const r = w - l;
    const [t, b, m, x1] = [z / 2, h - z / 2, h / 2, w / 2];
    const q = (m - t) * 0.5;
    const s = (r - x1) * 0.36;
    pen(c, v, z, (x) => {
      c.moveTo(x(x1), t);
      c.bezierCurveTo(x(r - s), t, x(r), t + q * 0.5, x(r), m);
      c.bezierCurveTo(x(r), b - q * 0.5, x(r - s), b, x(x1), b);
      c.bezierCurveTo(x(l + s), b, x(l), b - q * 0.5, x(l), m);
      c.bezierCurveTo(x(l), t + q * 0.5, x(l + s), t, x(x1), t);
      c.closePath();
    });
  },

  W: (c, w, h, v) => {
    const t = lean(v, (w * 0.24) / h) * 0.96;
    const tops = [0, w / 2 - t / 2, w - t]; // left edges of the three tops
    const feet = [w * 0.27 - t / 2, w * 0.73 - t / 2];
    c.beginPath();
    poly(c, tops[0], 0, tops[0] + t, 0, feet[0] + t, h, feet[0], h);
    poly(c, tops[1], 0, tops[1] + t, 0, feet[0] + t, h, feet[0], h);
    poly(c, tops[1], 0, tops[1] + t, 0, feet[1] + t, h, feet[1], h);
    poly(c, tops[2], 0, tops[2] + t, 0, feet[1] + t, h, feet[1], h);
    c.fill();
  },

  B: (c, w, h, v, z) => {
    const mid = h * 0.485;
    const a = w * 0.5;
    const r1 = w * 0.95 - v / 2;
    const r2 = w - v / 2;
    stem(c, h, v, z, true);
    pen(c, v, z, (x) => {
      const bowl = (y0: number, y1: number, r: number) => {
        const k = (y1 - y0) * 0.22;
        c.moveTo(x(v * 0.8), y0);
        c.lineTo(x(a), y0);
        c.bezierCurveTo(x(r - (r - a) * 0.2), y0, x(r), y0 + k * 0.7, x(r), (y0 + y1) / 2);
        c.bezierCurveTo(x(r), y1 - k * 0.7, x(r - (r - a) * 0.2), y1, x(a), y1);
        c.lineTo(x(v * 0.8), y1);
      };
      bowl(z / 2, mid, r1);
      bowl(mid, h - z / 2, r2);
    });
  },

  S: (c, w, h, v, z) => {
    const l = v / 2;
    const r = w - v / 2;
    const t = z / 2;
    const b = h - z / 2;
    const m = h / 2;
    const q = m - t;
    pen(c, v, z, (x) => {
      c.moveTo(x(r - w * 0.01), t + q * 0.62);
      c.bezierCurveTo(x(r - w * 0.01), t + q * 0.2, x(w * 0.74), t, x(w * 0.5), t);
      c.bezierCurveTo(x(w * 0.24), t, x(l + w * 0.015), t + q * 0.2, x(l + w * 0.015), t + q * 0.5);
      c.bezierCurveTo(x(l + w * 0.015), t + q * 0.88, x(w * 0.3), m - q * 0.08, x(w * 0.5), m);
      c.bezierCurveTo(x(w * 0.7), m + q * 0.08, x(r), m + q * 0.12, x(r), m + q * 0.5);
      c.bezierCurveTo(x(r), m + q * 0.8, x(w * 0.76), b, x(w * 0.5), b);
      c.bezierCurveTo(x(w * 0.25), b, x(l), m + q * 0.8, x(l), m + q * 0.36);
    });
  },
};

export type Placed = { ch: string; x: number; w: number };

/** Sets a word to fill `width`, starting at `left`. Returns the letters and the upright stroke. */
export function setWord(word: string, left: number, width: number, track = 0.075): { letters: Placed[]; stroke: number } {
  const chars = [...word];
  const wide = (ch: string) => WIDTH[ch] ?? STROKE;
  // Slanted sides carry their own white space, so pairs with an A sit closer.
  const space = (i: number) => {
    const pair = chars[i] + (chars[i + 1] ?? '');
    if (pair.length < 2) return 0;
    return pair.includes('A') ? (pair.includes('T') ? -0.175 : -0.06) + track : track;
  };
  const unit = width / chars.reduce((sum, ch, i) => sum + wide(ch) + space(i), 0);
  let x = left;
  const letters = chars.map((ch, i) => {
    const l = { ch, x, w: wide(ch) * unit };
    x += (wide(ch) + space(i)) * unit;
    return l;
  });
  return { letters, stroke: STROKE * unit };
}

const thin = (stroke: number, h: number) => Math.min(stroke * THIN, h * 0.19);

/** The window in an A: its middle, its tip, its sill and half the sill's width. */
export function counterOfA(l: Placed, y: number, h: number, stroke: number) {
  const a = shapeOfA(l.w, h, stroke);
  const sill = a.bar - thin(stroke, h);
  return { x: l.x + a.half, top: y + a.apex, base: y + sill, half: Math.max(0, a.half - a.edge(sill)) };
}

export function drawLetter(c: CanvasRenderingContext2D, l: Placed, y: number, h: number, stroke: number) {
  c.save();
  c.translate(l.x, y);
  LETTERS[l.ch](c, l.w, h, stroke, thin(stroke, h));
  c.restore();
}
