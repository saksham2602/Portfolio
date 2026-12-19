import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { profile } from '../data/content';
import { cutOut, fit, LIME, look, paintClaim, setClaim, through, zoom, type Rect } from '../lib/flight';
import { clamp, damp, useFrame, usePointer } from '../lib/frame';
import { counterOfA, drawLetter, setWord, type Placed } from '../lib/letters';
import { useTheme } from '../lib/theme';

type Line = { letters: Placed[]; stroke: number };
type Layout = {
  dpr: number;
  /** The block, inside the stage. */
  X: number;
  Y: number;
  W: number;
  H: number;
  gap: number;
  photo: number;
  img: number;
  top: Line;
  low: Line;
  /** What the visitor sees of the stage while it is pinned. */
  screen: Rect;
  claim: ReturnType<typeof setClaim>;
};

const LEAST = 0.29; // shortest a letter may get, as a share of the block
const STAGGER = 0.05;
const DROP = 0.95;
const DOOR = 2; // the A of BHATIA you fly through
const LEGS = [1.15, 0.9]; // screens of scrolling for each leg of the flight
const WORDS = 0.48; // how far in the claim starts to rise: any sooner and it is too small to read
// Where the face is in the photo, as shares of its width and height, and the photo's proportions.
const FACE = { x: 0.49, y: 0.385, ratio: 4 / 3 };

/**
 * The name as one solid block. Both lines share a seam: wherever the pointer pulls it, the letters
 * above grow and the ones below give way, and the photo at lower left behaves like another letter.
 * Untouched, a slow wave runs along the seam.
 *
 * Scrolling then flies through the A of the last name and on into the work; see lib/flight.ts.
 * The canvas covers the whole stage for that, and `sheets` are the parts of the hero that travel.
 */
export function NameBlock({
  ready,
  className = '',
  section,
  stage,
  canvas,
  sheets,
}: {
  ready: boolean;
  className?: string;
  section: RefObject<HTMLElement>;
  stage: RefObject<HTMLDivElement>;
  canvas: RefObject<HTMLCanvasElement>;
  sheets: RefObject<HTMLElement>[];
}) {
  const root = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const pointer = usePointer(root);
  const { theme } = useTheme();
  const layout = useRef<Layout | null>(null);
  const s = useRef({ h: [] as number[], v: [] as number[], pull: 0, since: -1, t: 0, at: 0 });

  const build = () => {
    const el = canvas.current;
    const box = root.current;
    const st = stage.current;
    if (!el || !box || !st || !photo.current || !img.current || !box.clientWidth || !box.clientHeight) return;
    const dpr = Math.min(devicePixelRatio || 1, 2, 3200 / st.clientWidth);
    el.width = Math.round(el.clientWidth * dpr);
    el.height = Math.round(el.clientHeight * dpr);
    // A stage taller than the screen is pinned by its foot, so nothing in it is out of reach.
    const tall = Math.min(st.clientHeight, innerHeight);
    st.style.top = `${tall - st.clientHeight}px`;
    const screen = { x: 0, y: (st.clientHeight - tall) * dpr, w: st.clientWidth * dpr, h: tall * dpr };

    const W = Math.round(box.clientWidth * dpr);
    const H = Math.round(box.clientHeight * dpr);
    const gap = Math.round(clamp(W * 0.01, 5 * dpr, 16 * dpr));
    const photoW = Math.round(W * (box.clientWidth < 640 ? 0.23 : 0.165));
    const claim = setClaim(screen.w, screen.h);
    let X = 0;
    let Y = 0;
    for (let n: HTMLElement | null = box; n && n !== st; n = n.offsetParent as HTMLElement | null) {
      X += n.offsetLeft;
      Y += n.offsetTop;
    }
    layout.current = {
      dpr,
      X: X * dpr,
      Y: Y * dpr,
      W,
      H,
      gap,
      photo: photoW,
      img: Math.max(photoW * 2.1, (H * (1 - LEAST) * 1.2) / FACE.ratio),
      top: setWord(profile.first.toUpperCase(), 0, W),
      low: setWord(profile.last.toUpperCase(), photoW + gap, W - photoW - gap),
      screen,
      claim,
    };
    photo.current.style.width = `${photoW / dpr}px`;
    photo.current.style.height = `${(H * (1 - LEAST) - gap) / dpr}px`;
    img.current.style.width = `${layout.current.img / dpr}px`;
    s.current.h = s.current.h.map((h) => clamp(h, H * LEAST, H * (1 - LEAST) - gap));
    s.current.at = -1;
    draw(0);
  };

  /** How far along the flight is: 0 at the hero, 1 with the claim on screen, 2 once you are through its A. */
  const travelled = (k: Layout) => {
    if (!section.current) return 0;
    let d = (-section.current.getBoundingClientRect().top * k.dpr - k.screen.y) / k.screen.h;
    for (let i = 0; i < LEGS.length; i++) {
      if (d < LEGS[i]) return i + Math.max(0, d) / LEGS[i];
      d -= LEGS[i];
    }
    return LEGS.length;
  };

  const draw = (dt: number) => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    const k = layout.current;
    if (!el || !ctx || !k || !photo.current || !img.current) return;
    const st = s.current;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const u = still ? 0 : travelled(k);
    st.t += dt;
    if (ready && st.since < 0) st.since = 0;
    if (st.since >= 0) st.since += dt;
    if (u >= 1 && u === st.at) return; // nothing moves in there but you
    st.at = u;

    const { screen, claim } = k;
    const { w: SW, h: SH } = screen;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, el.width, el.height);

    for (const sheet of sheets)
      if (sheet.current) {
        sheet.current.style.opacity = u >= 1 ? '0' : '';
        sheet.current.style.pointerEvents = u >= 1 ? 'none' : '';
      }
    // The next section comes up behind the canvas, on the same lime.
    const next = ((section.current?.nextElementSibling?.getBoundingClientRect().top ?? innerHeight) - el.getBoundingClientRect().top) * k.dpr;
    if (u >= LEGS.length) {
      ctx.fillStyle = LIME;
      ctx.fillRect(0, 0, el.width, el.height);
      cutOut(ctx, null, next);
      return;
    }
    if (u >= 1) {
      const home: Rect = { x: 0, y: 0, w: SW, h: SH };
      look(ctx, screen, zoom(home, claim.at, u - 1));
      paintClaim(ctx, claim, SW, SH, 1);
      cutOut(ctx, claim.window, next);
      return;
    }

    const min = k.H * LEAST;
    const max = k.H * (1 - LEAST) - k.gap;
    const p = pointer.current;
    st.pull = damp(st.pull, p.inside && !u ? 1 : 0, 5, dt);
    // Setting off, the letters come to rest in one pose with the door standing tall.
    const off = clamp(u / 0.3);
    const settle = off * off * (3 - 2 * off);

    const feet = k.top.letters.map((l, i) => {
      const x = (l.x + l.w / 2) / k.W;
      const wave = (min + max) / 2 + Math.sin(x * 5.2 - st.t * 0.75 - 1.2) * (max - min) * 0.34;
      const near = Math.exp(-(((x - (p.x * k.dpr) / k.W) / 0.17) ** 2) / 2) * st.pull;
      const want = clamp(wave + (p.y * k.dpr - wave) * near, min, max);
      if (st.h[i] === undefined) {
        st.h[i] = want;
        st.v[i] = 0;
      }
      // A slightly under-damped spring: a letter overshoots by a hair and settles.
      st.v[i] += ((want - st.h[i]) * 120 - st.v[i] * 16) * dt;
      st.h[i] += st.v[i] * dt;
      const rest = min + (max - min) * (0.12 + Math.min(0.75, ((x - 0.55) / 0.5) ** 2));
      return clamp(st.h[i], min, max) * (1 - settle) + rest * settle;
    });
    // A lower letter starts under the longest upper letter it sits beneath.
    const under = (x0: number, x1: number) => {
      const slack = k.gap * 0.6;
      return k.gap + Math.max(min, ...feet.filter((_, i) => k.top.letters[i].x < x1 - slack && k.top.letters[i].x + k.top.letters[i].w > x0 + slack));
    };

    // Entrance: the first name drops in from the rule above, the last name rises from below.
    const hidden = (i: number) => {
      if (still) return 0;
      if (st.since < 0) return 1;
      return (1 - clamp((st.since - 0.05 - i * STAGGER) / DROP)) ** 4;
    };

    const door = k.low.letters[DOOR];
    const doorY = under(door.x, door.x + door.w);
    const gap = counterOfA(door, doorY + hidden(DOOR + 2) * (k.H - doorY), k.H - doorY, k.low.stroke);
    const window = { ...gap, x: gap.x + k.X, top: gap.top + k.Y, base: gap.base + k.Y };
    const at = fit(window, SW / SH);
    const view = zoom(screen, at, u);
    ctx.save();
    const scale = look(ctx, screen, view);
    if (hidden(9) > 0) {
      ctx.beginPath();
      ctx.rect(k.X, k.Y, k.W, k.H);
      ctx.clip();
    }
    ctx.save();
    ctx.translate(k.X, k.Y);
    ctx.fillStyle = ctx.strokeStyle = getComputedStyle(el).color;
    k.top.letters.forEach((l, i) => drawLetter(ctx, l, -hidden(i) * feet[i], feet[i], k.top.stroke));
    k.low.letters.forEach((l, i) => {
      const y = under(l.x, l.x + l.w);
      drawLetter(ctx, l, y + hidden(i + 2) * (k.H - y), k.H - y, k.low.stroke);
    });
    ctx.restore();
    if (gap.half > 1)
      through(ctx, window, at, SW, () => paintClaim(ctx, claim, SW, SH, clamp((u - WORDS) / (0.96 - WORDS))));
    ctx.restore();

    const move = u
      ? `translate(${(screen.x - view.x * scale) / k.dpr}px,${(screen.y - view.y * scale) / k.dpr}px) scale(${scale})`
      : '';
    for (const sheet of sheets) if (sheet.current) sheet.current.style.transform = move;

    const y = under(0, k.photo);
    photo.current.style.transform = `translate3d(0,${((y + hidden(1) * (k.H - y)) / k.dpr).toFixed(1)}px,0)`;
    // The picture slides inside its frame, so the face stays in view however short the frame gets.
    const seen = k.H - y;
    const tall = k.img * FACE.ratio;
    const px = clamp(k.photo / 2 - k.img * FACE.x, k.photo - k.img, 0);
    const py = clamp(seen * 0.44 - tall * FACE.y, seen - tall, 0);
    img.current.style.transform = `translate3d(${(px / k.dpr).toFixed(1)}px,${(py / k.dpr).toFixed(1)}px,0)`;
  };

  // Layout effect, so a theme change is already drawn when the view transition takes its picture.
  useLayoutEffect(() => {
    draw(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme]);

  useEffect(() => {
    if (!root.current || !stage.current) return;
    const ro = new ResizeObserver(build);
    ro.observe(root.current);
    ro.observe(stage.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame(section, draw);

  return (
    <div ref={root} className={`relative overflow-hidden ${className}`}>
      <h1 className="sr-only">{profile.name}</h1>
      <div ref={photo} className="absolute left-0 top-0 overflow-hidden" style={{ transform: 'translateY(200vh)' }}>
        <img
          ref={img}
          src={profile.photo}
          alt="Saksham Bhatia"
          className="h-auto max-w-none grayscale transition-[filter] duration-700 hover:grayscale-0"
          loading="eager"
          decoding="async"
        />
      </div>
    </div>
  );
}
