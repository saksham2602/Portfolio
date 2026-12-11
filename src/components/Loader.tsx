import { AnimatePresence, animate, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { EASE } from './motion';

const WORDS = ['Sourcing', 'Support agents', 'AI interviews', 'Full-stack'];
const COUNT_S = 2.8; // counter run: each word holds ~0.7s
const STRIPS = 12;
const STRIP_S = 0.5; // each column's lift
const STAGGER_S = 0.025; // ≈ 3.6s start to finish

/**
 * Intro, about three and a half seconds: a poster counter runs 000 → 100 while the four kinds of work
 * roll past, then the black sheet splits into the 12 grid columns, which lift away one
 * after another as the hero sets itself underneath. Click, key or scroll skips it.
 * Runs once per session; reduced motion skips it.
 */
export function Loader({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  const [p, setP] = useState(0); // linear progress, drives the words at an even pace
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const left = useRef(false);

  const leave = useCallback(() => {
    if (left.current) return;
    left.current = true;
    setN(100);
    setP(1);
    setLeaving(true);
    onDone();
  }, [onDone]);

  useEffect(() => {
    if (reduce) {
      onDone();
      return;
    }
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts?.ready ?? Promise.resolve();
    // Counter eases in and out; the words advance linearly so each gets the same hold.
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const c = animate(0, 1, {
      duration: COUNT_S,
      ease: 'linear',
      onUpdate: (v) => {
        setP(v);
        setN(Math.round(ease(v) * 100));
      },
      // Never reveal the hero in a fallback face; fonts are almost always ready by now.
      onComplete: () => fonts.then(leave),
    });
    const skip = () => leave();
    addEventListener('pointerdown', skip, { once: true });
    addEventListener('keydown', skip, { once: true });
    addEventListener('wheel', skip, { once: true, passive: true });
    return () => {
      c.stop();
      removeEventListener('pointerdown', skip);
      removeEventListener('keydown', skip);
      removeEventListener('wheel', skip);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (reduce || gone) return null;

  const word = WORDS[Math.min(WORDS.length - 1, Math.floor(p * WORDS.length))];

  return (
    <div role="status" aria-label="Loading portfolio" className="fixed inset-0 z-[100] text-white">
      {/* The sheet: 12 columns that lift in sequence. */}
      <div aria-hidden className="absolute inset-0 flex">
        {Array.from({ length: STRIPS }, (_, i) => (
          <motion.span
            key={i}
            className="-mr-px h-full flex-1 bg-black"
            initial={{ y: '0%' }}
            animate={leaving ? { y: '-101%' } : undefined}
            transition={{ duration: STRIP_S, ease: EASE, delay: i * STAGGER_S }}
            onAnimationComplete={i === STRIPS - 1 ? () => leaving && setGone(true) : undefined}
          />
        ))}
      </div>

      {/* Grid hairlines on the sheet, so the columns read as the page grid before they split. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 flex"
        animate={{ opacity: leaving ? 0 : 1 }}
        transition={{ duration: 0.15 }}
      >
        {Array.from({ length: STRIPS }, (_, i) => (
          <span key={i} className="h-full flex-1 border-l border-white/[0.07] first:border-l-0" />
        ))}
      </motion.div>

      <motion.div
        className="px-frame relative flex h-full flex-col justify-between py-6"
        animate={{ opacity: leaving ? 0 : 1, y: leaving ? -12 : 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        <div className="grid-12 t-label">
          <span className="col-span-2 md:col-span-4">Saksham Bhatia</span>
          <span className="col-span-2 hidden md:col-span-4 md:block">AI systems & full-stack products</span>
          <span className="col-span-2 text-right md:col-span-4">Portfolio 2026</span>
        </div>

        <div>
          <div className="t-title relative mb-5 h-[1.2em] overflow-hidden !leading-[1.2]" aria-hidden>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={word}
                className="block text-white/85"
                initial={{ y: '100%' }}
                animate={{ y: '0%' }}
                exit={{ y: '-100%' }}
                transition={{ duration: 0.55, ease: EASE }}
              >
                {word}
              </motion.span>
            </AnimatePresence>
          </div>
          <div className="relative mb-4 h-px w-full bg-white/15">
            <div className="absolute left-0 top-[-0.5px] h-[2px] bg-signal" style={{ width: `${n}%` }} />
          </div>
          <div className="flex items-end justify-between gap-6">
            <span className="t-label hidden text-white/60 sm:block">Click or press any key to skip</span>
            <span className="t-display t-hero ml-auto pr-[0.055em] leading-[0.8] [font-feature-settings:'tnum']" aria-hidden>
              {String(n).padStart(3, '0')}
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
