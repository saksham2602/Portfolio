import { useEffect, useLayoutEffect, useRef } from 'react';
import { profile } from '../data/content';
import { clamp, damp, useFrame, usePointer } from '../lib/frame';
import { drawLetter, setWord, type Placed } from '../lib/letters';
import { useTheme } from '../lib/theme';

type Line = { letters: Placed[]; stroke: number };
type Layout = { W: number; H: number; gap: number; photo: number; img: number; top: Line; low: Line };

const LEAST = 0.29; // shortest a letter may get, as a share of the block
const STAGGER = 0.05;
const DROP = 0.95;
// Where the face is in the photo, as shares of its width and height, and the photo's proportions.
const FACE = { x: 0.49, y: 0.385, ratio: 4 / 3 };

/**
 * The name as one solid block. Both lines share a seam: wherever the pointer pulls it, the letters
 * above grow and the ones below give way, and the photo at lower left behaves like another letter.
 * Untouched, a slow wave runs along the seam.
 */
export function NameBlock({ ready, className = '' }: { ready: boolean; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const pointer = usePointer(root);
  const { theme } = useTheme();
  const layout = useRef<Layout | null>(null);
  const s = useRef({ h: [] as number[], v: [] as number[], pull: 0, since: -1, t: 0 });

  const build = () => {
    const el = canvas.current;
    if (!el || !photo.current || !img.current || !el.clientWidth || !el.clientHeight) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = (el.width = Math.round(el.clientWidth * dpr));
    const H = (el.height = Math.round(el.clientHeight * dpr));
    const gap = Math.round(clamp(W * 0.01, 5 * dpr, 16 * dpr));
    const photoW = Math.round(W * (el.clientWidth < 640 ? 0.23 : 0.165));
    layout.current = {
      W,
      H,
      gap,
      photo: photoW,
      img: Math.max(photoW * 2.1, (H * (1 - LEAST) * 1.2) / FACE.ratio),
      top: setWord(profile.first.toUpperCase(), 0, W),
      low: setWord(profile.last.toUpperCase(), photoW + gap, W - photoW - gap),
    };
    photo.current.style.width = `${photoW / dpr}px`;
    photo.current.style.height = `${(H * (1 - LEAST) - gap) / dpr}px`;
    img.current.style.width = `${layout.current.img / dpr}px`;
    s.current.h = s.current.h.map((h) => clamp(h, H * LEAST, H * (1 - LEAST) - gap));
    draw(0);
  };

  const draw = (dt: number) => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    const k = layout.current;
    if (!el || !ctx || !k || !photo.current || !img.current) return;
    const st = s.current;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    st.t += dt;
    if (ready && st.since < 0) st.since = 0;
    if (st.since >= 0) st.since += dt;

    const dpr = k.W / el.clientWidth;
    const min = k.H * LEAST;
    const max = k.H * (1 - LEAST) - k.gap;
    const p = pointer.current;
    st.pull = damp(st.pull, p.inside ? 1 : 0, 5, dt);

    const feet = k.top.letters.map((l, i) => {
      const x = (l.x + l.w / 2) / k.W;
      const wave = (min + max) / 2 + Math.sin(x * 5.2 - st.t * 0.75 - 1.2) * (max - min) * 0.34;
      const near = Math.exp(-(((x - (p.x * dpr) / k.W) / 0.17) ** 2) / 2) * st.pull;
      const want = clamp(wave + (p.y * dpr - wave) * near, min, max);
      if (st.h[i] === undefined) {
        st.h[i] = want;
        st.v[i] = 0;
      }
      // A slightly under-damped spring: a letter overshoots by a hair and settles.
      st.v[i] += ((want - st.h[i]) * 120 - st.v[i] * 16) * dt;
      st.h[i] += st.v[i] * dt;
      return clamp(st.h[i], min, max);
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

    ctx.clearRect(0, 0, k.W, k.H);
    ctx.fillStyle = ctx.strokeStyle = getComputedStyle(el).color;
    k.top.letters.forEach((l, i) => drawLetter(ctx, l, -hidden(i) * feet[i], feet[i], k.top.stroke));
    k.low.letters.forEach((l, i) => {
      const y = under(l.x, l.x + l.w);
      drawLetter(ctx, l, y + hidden(i + 2) * (k.H - y), k.H - y, k.low.stroke);
    });
    const y = under(0, k.photo);
    photo.current.style.transform = `translate3d(0,${((y + hidden(1) * (k.H - y)) / dpr).toFixed(1)}px,0)`;
    // The picture slides inside its frame, so the face stays in view however short the frame gets.
    const seen = k.H - y;
    const tall = k.img * FACE.ratio;
    const px = clamp(k.photo / 2 - k.img * FACE.x, k.photo - k.img, 0);
    const py = clamp(seen * 0.44 - tall * FACE.y, seen - tall, 0);
    img.current.style.transform = `translate3d(${(px / dpr).toFixed(1)}px,${(py / dpr).toFixed(1)}px,0)`;
  };

  // Layout effect, so a theme change is already drawn when the view transition takes its picture.
  useLayoutEffect(() => {
    draw(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ro = new ResizeObserver(build);
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame(root, draw);

  return (
    <div ref={root} className={`relative overflow-hidden ${className}`}>
      <h1 className="sr-only">{profile.name}</h1>
      <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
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
