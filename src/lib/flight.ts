/*
 * The flight from the hero into the work: through the A of BHATIA to "AI THAT WORKS" on lime, then
 * through the A of THAT, which is cut out of the canvas: the next section is already behind it.
 * All rects are in canvas pixels of the world they belong to.
 */
import { clamp } from './frame';
import { counterOfA, drawLetter, setWord, type Placed } from './letters';

export type Rect = { x: number; y: number; w: number; h: number };
export type Triangle = { x: number; top: number; base: number; half: number };
type Ctx = CanvasRenderingContext2D;

const INK = '#0D0D0C';
export const LIME = '#CDF23E';

const smooth = (t: number) => t * t * (3 - 2 * t);

/** The view after travelling a share t of the way from a to b, at an even rate of zoom. */
export function zoom(a: Rect, b: Rect, t: number): Rect {
  const e = smooth(clamp(t));
  const r = b.w / a.w;
  const s = r ** e;
  const at = (p: number, q: number) => {
    const still = p + (q - p) / (1 - r); // the one point that does not move on screen
    return still - (still - p) * s;
  };
  return { x: at(a.x, b.x), y: at(a.y, b.y), w: a.w * s, h: a.h * s };
}

/** The largest rect of a given shape that fits in the window of an A, sitting near its foot. */
export function fit(t: Triangle, aspect: number): Rect {
  const tall = t.base - t.top;
  const lift = 0.05;
  const h = ((t.half * (1 - lift)) / (aspect / 2 + t.half / tall)) * 0.96;
  return { x: t.x - (h * aspect) / 2, y: t.base - tall * lift - h, w: h * aspect, h };
}

/** Points the canvas so that `view` fills `screen`. */
export function look(c: Ctx, screen: Rect, view: Rect) {
  const k = screen.w / view.w;
  c.translate(screen.x - view.x * k, screen.y - view.y * k);
  c.scale(k, k);
  return k;
}

const clipTo = (c: Ctx, t: Triangle) => {
  c.beginPath();
  c.moveTo(t.x, t.top);
  c.lineTo(t.x + t.half, t.base);
  c.lineTo(t.x - t.half, t.base);
  c.closePath();
  c.clip();
};

/** Cuts the window of an A, or with none the whole canvas, away from `y` on screen downwards. */
export function cutOut(c: Ctx, t: Triangle | null, y: number) {
  c.save();
  if (t) clipTo(c, t);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, Math.ceil(y) + 1, c.canvas.width, c.canvas.height); // a pixel of overlap hides the join
  c.restore();
}

/** Paints inside the window of an A, with the world beyond it laid over `at`. */
export function through(c: Ctx, t: Triangle, at: Rect, W: number, paint: () => void) {
  c.save();
  clipTo(c, t);
  c.restore();
  // Bled a pixel under the letter, so the page never shows between the two.
  c.strokeStyle = LIME;
  c.lineWidth = 2 / c.getTransform().a;
  c.stroke();
  c.save();
  c.clip();
  c.translate(at.x, at.y);
  c.scale(at.w / W, at.w / W);
  paint();
  c.restore();
}

// The world beyond the first A: the claim, at full height.

type Claim = { lines: { letters: Placed[]; stroke: number; foot: number; tall: number }[]; window: Triangle; at: Rect };

export function setClaim(W: number, H: number): Claim {
  const m = Math.min(W, H) * 0.05;
  const gap = m * 0.5;
  const words = H < W ? ['AI THAT', 'WORKS'] : ['AI', 'THAT', 'WORKS'];
  const tall = (H - m * 2 - gap * (words.length - 1)) / words.length;
  const lines = words.map((text, i) => ({
    ...setWord(text, m, W - m * 2, 0.14),
    foot: m + tall * (i + 1) + gap * i,
    tall,
  }));
  const line = lines[words.length - 2];
  const a = line.letters.filter((l) => l.ch === 'A').pop()!; // the A of THAT
  const window = counterOfA(a, line.foot - line.tall, line.tall, line.stroke);
  return { lines, window, at: fit(window, W / H) };
}

/** `grown` runs 0 to 1: bare lime at first, then the letters rise into place one after another. */
export function paintClaim(c: Ctx, claim: Claim, W: number, H: number, grown: number) {
  c.fillStyle = LIME;
  c.fillRect(-W * 9, -H * 9, W * 19, H * 19);
  c.fillStyle = c.strokeStyle = INK;
  for (const [n, line] of claim.lines.entries()) {
    c.save();
    if (grown < 1) {
      c.beginPath();
      c.rect(0, line.foot - line.tall, W, line.tall);
      c.clip();
    }
    line.letters.forEach((l, i) => {
      const down = (1 - clamp(grown * 1.6 - i * 0.05 - n * 0.12)) ** 3;
      if (down < 1) drawLetter(c, l, line.foot - line.tall * (1 - down), line.tall, line.stroke);
    });
    c.restore();
  }
}
