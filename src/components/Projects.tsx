import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useState } from 'react';
import { projects, profile, type Project } from '../data/content';
import { EASE, Lines, Roll } from './motion';
import { Reel } from './Reel';

const featured = projects.filter((p) => p.featured);
const others = projects.filter((p) => !p.featured);

/** Typographic stand-in for projects without a screenshot. */
function TypePreview({ p }: { p: Project }) {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-signal p-5 text-black">
      <span className="t-data">{p.stack.join(' / ')}</span>
      <span className="t-readout">
        {p.name}
      </span>
    </div>
  );
}

export function Projects() {
  const [hovered, setHovered] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 28, mass: 0.5 });
  const y = useSpring(useMotionValue(0), { stiffness: 260, damping: 28, mass: 0.5 });
  const current = hovered !== null ? others[hovered] : null;

  // Places the preview beside the pointer, kept inside the viewport. When the preview is
  // hidden it jumps there, so it never flies in from the corner (e.g. when the wheel
  // scrolls a row under a cursor that has not moved).
  const W = 320;
  const H = 220;
  const place = (cx: number, cy: number, instant: boolean) => {
    const gap = 32;
    let px = cx + gap;
    if (px + W > innerWidth - 16) px = cx - gap - W;
    const py = Math.min(Math.max(cy - H / 2, 16), innerHeight - H - 16);
    if (instant) {
      x.jump(px);
      y.jump(py);
    } else {
      x.set(px);
      y.set(py);
    }
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="pt-section"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        place(e.clientX, e.clientY, hovered === null);
      }}
    >
      <div className="px-frame">
        <h2 id="projects-title" className="t-display mb-8 md:mb-12">
          <Lines lines={['Side', 'projects']} stagger={0.09} />
        </h2>
        <p className="t-label mb-8 text-soft">Built outside work: an AI reader, a 3D product site, a storefront, agents, computer vision and real-time video.</p>
      </div>

      <Reel items={featured} />

      <div className="px-frame pt-[clamp(64px,8vw,120px)]">
      <h3 className="t-title mb-5">Also built</h3>
      <ul className="border-t border-ink" onMouseLeave={() => setHovered(null)}>
        {others.map((p, i) => {
          const dim = hovered !== null && hovered !== i;
          const primary = p.href ?? p.repo;
          return (
            <li
              key={p.name}
              onMouseEnter={(e) => {
                // Also fires when scrolling moves a row under a still cursor; it still carries the pointer position.
                place(e.clientX, e.clientY, hovered === null);
                setHovered(i);
              }}
              className={`grid-12 items-baseline gap-y-2 border-b border-rule py-5 transition-opacity duration-300 md:py-7 ${dim ? 'opacity-35' : ''}`}
            >
              {primary ? (
                <a
                  href={primary}
                  target="_blank"
                  rel="noreferrer"
                  onFocus={(e) => {
                    // Keyboard: show the preview beside the focused title.
                    const r = e.currentTarget.getBoundingClientRect();
                    place(Math.min(r.right, innerWidth / 2), r.top + r.height / 2, hovered === null);
                    setHovered(i);
                  }}
                  onBlur={() => setHovered(null)}
                  className="roll-host t-subhead col-span-4 md:col-span-6"
                >
                  <Roll text={p.name} />
                </a>
              ) : (
                <span className="roll-host t-subhead col-span-4 md:col-span-6">
                  <Roll text={p.name} />
                </span>
              )}
              <span className="t-label col-span-4 text-soft md:col-span-3">{p.kind}</span>
              <span className="t-data col-span-4 flex gap-4 md:col-span-3 md:justify-end">
                {p.year && <span className="text-soft">{p.year}</span>}
                {p.status && <span className="text-soft">{p.status}</span>}
                {p.href && (
                  <a href={p.href} target="_blank" rel="noreferrer" className="underline decoration-rule underline-offset-4 hover:decoration-ink">
                    Live ↗
                  </a>
                )}
                {p.repo && (
                  <a href={p.repo} target="_blank" rel="noreferrer" className="underline decoration-rule underline-offset-4 hover:decoration-ink">
                    Code ↗
                  </a>
                )}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <p className="t-label text-soft">More on GitHub, including coursework and experiments.</p>
        <a href={profile.links[0].href} target="_blank" rel="noreferrer" className="roll-host t-label inline-flex h-11 items-center rounded-full border border-ink px-5 hover:bg-ink hover:text-paper">
          <Roll text="All repositories" />
        </a>
      </div>
      </div>

      {/* Cursor-following preview, pointer devices only. */}
      {!reduce && (
        <motion.div
          aria-hidden
          className="pointer-events-none fixed left-0 top-0 z-30 hidden overflow-hidden shadow-[0_24px_48px_-24px_rgb(0_0_0/0.35)] transition-opacity duration-300 [@media(hover:hover)]:block"
          style={{ x, y, width: W, height: H, opacity: current ? 1 : 0 }}
        >
          <AnimatePresence mode="popLayout">
            {current && (
              <motion.div
                key={current.name}
                className="absolute inset-0"
                initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
                animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                {current.image ? (
                  <img src={current.image} alt="" className="h-full w-full object-cover object-top" />
                ) : (
                  <TypePreview p={current} />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
