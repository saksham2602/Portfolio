/*
 * The eight capitals of "SAKSHAM BHATIA", drawn rather than set, so they can take any height while
 * every stroke keeps its thickness. Proportions follow Geist Bold. Each is drawn in a box of
 * w × h with its top left corner at 0,0.
 */

type Draw = (c: CanvasRenderingContext2D, w: number, h: number, v: number, z: number) => void;

/** Letter widths relative to an H. `I` is one stroke wide. */
const WIDTH: Record<string, number> = { S: 1.02, A: 1.2, K: 1.08, H: 1, M: 1.3, B: 1.03, T: 1.06 };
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

const LETTERS: Record<string, Draw> = {
  I: (c, w, h) => c.fillRect(0, 0, w, h),

  H: (c, w, h, v, z) => {
    c.fillRect(0, 0, v, h);
    c.fillRect(w - v, 0, v, h);
    c.fillRect(v - 1, h * 0.49 - z / 2, w - 2 * v + 2, z);
  },

  T: (c, w, h, v, z) => {
    c.fillRect(0, 0, w, z);
    c.fillRect((w - v) / 2, 0, v, h);
  },

  A: (c, w, h, v, z) => {
    const half = w / 2;
    const top = v * 0.62; // half the flat apex
    const run = (half - top) / h;
    const t = lean(v, run) * 0.98;
    const edge = (y: number) => (half - top) * (1 - y / h) + t; // inside edge of the left leg
    const apex = h * (1 - (half - t) / (half - top));
    const bar = h * 0.79;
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
    poly(c, w - t, 0, w, 0, v - 1, slope * (w - v + 1), v - 1, slope * (w - t - v + 1));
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

  B: (c, w, h, v, z) => {
    const mid = h * 0.485;
    const a = w * 0.5;
    const r1 = w * 0.95 - v / 2;
    const r2 = w - v / 2;
    c.fillRect(0, 0, v, h);
    pen(c, v, z, (x) => {
      const bowl = (y0: number, y1: number, r: number) => {
        const k = (y1 - y0) * 0.22;
        c.moveTo(x(v - 1), y0);
        c.lineTo(x(a), y0);
        c.bezierCurveTo(x(r - (r - a) * 0.2), y0, x(r), y0 + k * 0.7, x(r), (y0 + y1) / 2);
        c.bezierCurveTo(x(r), y1 - k * 0.7, x(r - (r - a) * 0.2), y1, x(a), y1);
        c.lineTo(x(v - 1), y1);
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
export function setWord(word: string, left: number, width: number): { letters: Placed[]; stroke: number } {
  const chars = [...word];
  const wide = (ch: string) => WIDTH[ch] ?? STROKE;
  // Slanted sides carry their own white space, so pairs with an A sit closer.
  const space = (i: number) => {
    const pair = chars[i] + (chars[i + 1] ?? '');
    if (pair.length < 2) return 0;
    return pair.includes('A') ? (pair.includes('T') ? -0.1 : 0.015) : 0.075;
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

export function drawLetter(c: CanvasRenderingContext2D, l: Placed, y: number, h: number, stroke: number) {
  c.save();
  c.translate(l.x, y);
  LETTERS[l.ch](c, l.w, h, stroke, Math.min(stroke * THIN, h * 0.19));
  c.restore();
}
