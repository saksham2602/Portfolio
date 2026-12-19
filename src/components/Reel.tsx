import { useReducedMotion } from 'framer-motion';
import { useRef } from 'react';
import type { Project } from '../data/content';
import { clamp, damp, mod, useFrame } from '../lib/frame';
import { Roll } from './motion';

// In screens of scrolling: how long a project holds, and how long the next takes to open.
const HOLD = 0.65;
const OPEN = 0.85;
const TURN = HOLD + OPEN;

const GROUNDS = [
  { box: 'bg-black text-white', quiet: 'text-white/60', mark: 'bg-signal', solid: 'bg-signal text-black', line: 'border-white/30 hover:border-white' },
  { box: 'on-signal bg-signal text-black', quiet: 'text-black/70', mark: 'bg-black', solid: 'bg-black text-white', line: 'border-black/40 hover:border-black' },
  { box: 'bg-paper text-ink', quiet: 'text-soft', mark: 'bg-signal', solid: 'bg-ink text-paper', line: 'border-ink/30 hover:border-ink' },
];

/**
 * Featured projects, one per screen. The name travels behind the screenshot; a bar fills as you keep
 * scrolling, then the next project opens through the middle of this one. Every project is in the
 * document and reachable by keyboard. Reduced motion shows them one after another.
 */
export function Reel({ items }: { items: Project[] }) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLElement | null)[]>([]);
  const s = useRef({ x: 0, boost: 0, last: NaN });

  useFrame(root, (dt) => {
    const el = root.current;
    if (!el || !stage.current || !dt) return;
    const st = s.current;
    const top = el.getBoundingClientRect().top;
    const v = Number.isNaN(st.last) ? 0 : (st.last - top) / dt;
    st.last = top;
    st.boost = damp(st.boost, clamp(v, -4000, 4000) * 0.3, 7, dt);
    st.x += (70 + st.boost) * dt;

    const at = -top / stage.current.offsetHeight;
    layers.current.forEach((layer, i) => {
      if (!layer) return;
      const track = layer.querySelector<HTMLElement>('[data-track]')!;
      const unit = (track.firstElementChild as HTMLElement).offsetWidth;
      track.style.transform = `translate3d(${-mod(st.x, unit)}px,0,0)`;
      layer.style.setProperty('--hold', clamp((at - i * TURN) / HOLD).toFixed(4));
      if (!i) return;
      const open = clamp((at - i * TURN + OPEN) / OPEN);
      const eased = open * open * (3 - 2 * open);
      layer.style.clipPath = eased === 1 ? 'none' : `inset(${((1 - eased) * 50).toFixed(3)}%)`;
    });
  });

  /** Tabbing into a project that is not showing scrolls to it. */
  const reveal = (i: number) => {
    const el = root.current;
    const h = stage.current?.offsetHeight;
    if (reduce || !el || !h) return;
    const at = -el.getBoundingClientRect().top / h;
    if (at < i * TURN || at > i * TURN + HOLD)
      scrollTo({ top: scrollY + el.getBoundingClientRect().top + (i * TURN + 0.05) * h, behavior: 'instant' });
  };

  return (
    <div ref={root} style={reduce ? undefined : { height: `${(1 + (items.length - 1) * TURN + 0.35) * 100}svh` }}>
      <div ref={stage} className={reduce ? '' : 'sticky top-0 h-[100svh] min-h-[340px] overflow-hidden'}>
        {items.map((p, i) => {
          const g = GROUNDS[i % GROUNDS.length];
          const next = items[i + 1];
          return (
            <article
              key={p.name}
              ref={(el) => {
                layers.current[i] = el;
              }}
              aria-label={p.name}
              onFocus={(e) => {
                if (e.target.matches(':focus-visible')) reveal(i);
              }}
              className={`px-frame flex flex-col overflow-hidden pb-7 pt-[calc(var(--nav-h)+12px)] ${g.box} ${reduce ? 'relative h-[100svh] min-h-[340px]' : 'absolute inset-0'}`}
              style={reduce || !i ? undefined : { clipPath: 'inset(50%)' }}
            >
              <div className="relative grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] content-center items-center landscape:justify-items-end">
                <div aria-hidden className="t-reel pointer-events-none whitespace-nowrap portrait:relative portrait:-mx-[var(--margin)] landscape:absolute landscape:top-1/2 landscape:-translate-y-1/2 landscape:[left:calc(var(--margin)*-1)] landscape:[right:calc(var(--margin)*-1)]">
                  <div data-track className="flex w-max will-change-transform">
                    {[0, 1, 2, 3].map((k) => (
                      <span key={k} className="flex items-center">
                        {p.short ?? p.name}
                        <span className={`mx-[0.22em] inline-block h-[0.15em] w-[0.15em] ${g.mark}`} />
                      </span>
                    ))}
                  </div>
                </div>
                <a
                  href={p.href}
                  target="_blank"
                  rel="noreferrer"
                  tabIndex={-1}
                  aria-hidden
                  className="relative block aspect-[1280/880] max-h-full w-[min(100%,54vw,calc((100svh-260px)*1.4545))] overflow-hidden transition-transform duration-500 ease-out hover:scale-[1.02] portrait:mt-[clamp(1.5rem,7vw,4rem)] portrait:w-full"
                >
                  <img src={p.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-top" />
                </a>
              </div>

              <div className="grid-12 relative mt-6 items-end gap-y-5">
                <div className="col-span-4 md:col-span-5">
                  <h3 className="t-title">{p.name}</h3>
                  <p className={`mt-1.5 max-w-[44ch] ${g.quiet}`}>{p.kind}</p>
                </div>
                <div className="col-span-4 flex flex-wrap gap-2 md:col-span-4">
                  <a href={p.href} target="_blank" rel="noreferrer" aria-label={`${p.name} live site, new tab`} className={`roll-host t-label inline-flex h-11 items-center rounded-full px-5 active:scale-[0.97] ${g.solid}`}>
                    <Roll text="Live site ↗" />
                  </a>
                  {p.repo && (
                    <a href={p.repo} target="_blank" rel="noreferrer" aria-label={`${p.name} code on GitHub, new tab`} className={`roll-host t-label inline-flex h-11 items-center rounded-full border px-5 ${g.line}`}>
                      <Roll text="Code ↗" />
                    </a>
                  )}
                </div>
                {next && !reduce && (
                  <p className={`t-label col-span-4 max-md:hidden md:col-span-3 md:text-right ${g.quiet}`}>
                    Keep scrolling for
                    <br />
                    {next.name}
                  </p>
                )}
              </div>
              {next && !reduce && <span aria-hidden className={`absolute inset-x-0 bottom-0 h-1.5 origin-left ${g.mark}`} style={{ transform: 'scaleX(var(--hold, 0))' }} />}
            </article>
          );
        })}
      </div>
    </div>
  );
}
