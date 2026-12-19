import { useEffect, useRef } from 'react';
import { services } from '../data/content';
import { clamp, damp, useFrame, usePointer } from '../lib/frame';
import { drawLetter, setWord } from '../lib/letters';
import { Lines, Roll } from './motion';

type Row = { word: ReturnType<typeof setWord>; top: number; h: number };
type Layout = { dpr: number; wide: boolean; W: number; H: number; gap: number; least: number; rows: Row[] };

const COLS = 36; // each seam is followed at this many points across, so a change runs along the line
const N = services.length;

/**
 * What can be hired, as one block of three lines in the hero's stretching capitals. The line under
 * the pointer takes the room and the other two give way; untouched, scrolling passes it down from
 * line to line. The copy beside each line is always there. On phones each word stands up as it arrives.
 */
export function Offer() {
  const root = useRef<HTMLUListElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const slots = useRef<(HTMLDivElement | null)[]>([]);
  const pointer = usePointer(root);
  const layout = useRef<Layout | null>(null);
  // Seams between the lines, as offsets from the top of the block; the first and last never move.
  const s = useRef({ seams: [] as number[][], goal: [] as number[], focus: -1, drawn: '' });

  const build = () => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv || !el.clientWidth) return;
    const wide = matchMedia('(min-width: 768px)').matches;
    const copy = Math.max(...items.current.map((li) => li?.offsetHeight ?? 0));
    // The two lines that give way still leave room for their copy.
    el.style.minHeight = wide ? `${Math.ceil(copy * 3.9)}px` : '';
    const W = el.clientWidth;
    const H = el.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2, 3200 / W);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    const gap = wide ? clamp(W * 0.011, 10, 22) : 0;
    const width = wide ? items.current[0]!.offsetLeft - parseFloat(getComputedStyle(el).columnGap) : W;
    layout.current = {
      dpr,
      wide,
      W: width,
      H,
      gap,
      least: Math.max(copy + gap, H * 0.2),
      rows: services.map((v, i) => ({
        word: setWord(v.poster, 0, width, 0.1),
        top: slots.current[i]?.offsetTop ?? 0,
        h: slots.current[i]?.offsetHeight ?? 0,
      })),
    };
    s.current.seams = [];
    s.current.drawn = '';
    draw(0);
  };

  const draw = (dt: number) => {
    const cv = canvas.current;
    const el = root.current;
    const ctx = cv?.getContext('2d');
    const k = layout.current;
    if (!cv || !el || !ctx || !k) return;
    const st = s.current;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const box = el.getBoundingClientRect();
    const tops: number[][] = [];
    const feet: number[][] = [];

    if (k.wide) {
      const p = pointer.current;
      const even = Array.from({ length: N + 1 }, (_, i) => (k.H + k.gap) * (i / N));
      if (!st.seams.length) {
        st.seams = even.map((y) => Array(COLS).fill(y));
        st.goal = even;
      }
      if (!still) {
        // How much of the spare room each line asks for.
        const passing = ((innerHeight * 0.5 - box.top) / k.H) * N - 0.5;
        const picked = p.inside ? Math.max(0, st.goal.findIndex((y, i) => p.y < (st.goal[i + 1] ?? Infinity) && p.y >= y)) : st.focus;
        const want = services.map((_, i) => (picked >= 0 ? +(i === picked) : Math.exp(-((clamp(passing, -0.2, N - 0.8) - i) ** 2) / 0.22)));
        const sum = want.reduce((a, b) => a + b, 0);
        let y = 0;
        st.goal = [0, ...want.map((w) => (y += k.least + ((k.H + k.gap - k.least * N) * w) / sum))];
        const from = p.inside ? clamp(p.x / k.W) : 0;
        st.seams.forEach((seam, n) =>
          seam.forEach((at, c) => {
            seam[c] = damp(at, st.goal[n], 11 - 7.5 * Math.abs(c / (COLS - 1) - from), dt);
          }),
        );
      }
      services.forEach((_, n) => {
        const span = (seam: number[], x0: number, x1: number) =>
          seam.slice(Math.floor(clamp(x0 / k.W) * (COLS - 1)), Math.ceil(clamp(x1 / k.W) * (COLS - 1)) + 1);
        tops.push(k.rows[n].word.letters.map((l) => Math.max(...span(st.seams[n], l.x, l.x + l.w))));
        feet.push(k.rows[n].word.letters.map((l) => Math.min(...span(st.seams[n + 1], l.x, l.x + l.w)) - k.gap));
      });
    } else {
      k.rows.forEach((r) => {
        const come = still ? 1 : (innerHeight * 0.98 - box.top - r.top - r.h * 0.5) / (innerHeight * 0.4);
        feet.push(r.word.letters.map(() => r.top + r.h));
        tops.push(r.word.letters.map((_, i) => r.top + r.h * 0.65 * (1 - clamp(come * 1.5 - i * 0.05)) ** 3));
      });
    }

    const state = [...tops, ...feet].map((row) => row.map((y) => y.toFixed(1)).join()).join();
    if (state === st.drawn) return;
    st.drawn = state;
    ctx.setTransform(k.dpr, 0, 0, k.dpr, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = ctx.strokeStyle = '#0D0D0C';
    k.rows.forEach((r, n) => r.word.letters.forEach((l, i) => drawLetter(ctx, l, tops[n][i], feet[n][i] - tops[n][i], r.word.stroke)));
    items.current.forEach((li, n) => {
      if (li) li.style.transform = k.wide ? `translate3d(0,${st.seams[n][COLS - 1].toFixed(1)}px,0)` : '';
    });
  };

  useEffect(() => {
    if (!root.current) return;
    const ro = new ResizeObserver(build);
    ro.observe(root.current);
    items.current.forEach((li) => li && ro.observe(li));
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame(root, draw);

  return (
    <section aria-labelledby="offer-title" className="on-signal px-frame mt-section bg-signal pb-[clamp(48px,6vw,88px)] pt-[clamp(64px,8vw,120px)] text-black">
      <div className="grid-12 items-end gap-y-8">
        <h2 id="offer-title" className="t-headline col-span-4 md:col-span-8">
          <Lines lines={['Need it built?']} />
        </h2>
        <div className="col-span-4">
          <a href="#contact" className="roll-host t-label inline-flex h-12 items-center rounded-full bg-black px-6 text-white transition-transform active:scale-[0.97]">
            <Roll text="Start a project" />
          </a>
        </div>
      </div>

      <ul ref={root} className="grid-12 relative mt-[clamp(40px,5vw,72px)] gap-y-12 md:h-[62svh]">
        <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
        {services.map((v, i) => (
          <li
            key={v.title}
            ref={(el) => {
              items.current[i] = el;
            }}
            onFocus={() => (s.current.focus = i)}
            onBlur={() => (s.current.focus = -1)}
            className="col-span-4 md:absolute md:right-0 md:top-0 md:w-[calc((100%-var(--gutter)*11)/3+var(--gutter)*3)]"
          >
            <div
              ref={(el) => {
                slots.current[i] = el;
              }}
              aria-hidden
              className="mb-5 h-[30vw] md:hidden"
            />
            <div className="md:border-t md:border-black md:pb-2 md:pt-3">
              <h3 className="sr-only">{v.title}</h3>
              <p className="max-w-[40ch] text-[clamp(1.0625rem,1.2vw,1.3125rem)] leading-[1.4]">{v.body}</p>
              <a
                href={v.proof.href}
                className="t-label mt-3 inline-flex min-h-6 items-center font-semibold underline decoration-black/40 underline-offset-4 hover:decoration-black"
              >
                {v.proof.label}
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
