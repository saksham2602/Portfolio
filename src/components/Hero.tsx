import { motion, useReducedMotion } from 'framer-motion';
import { useRef } from 'react';
import { profile } from '../data/content';
import { EASE, GridLines, Lines, Magnetic, Roll, useIST } from './motion';
import { NameBlock } from './NameBlock';

function Meta({ label, value, delay, ready, className = '' }: { label: string; value: string; delay: number; ready: boolean; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={`t-label ${className}`}
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={ready ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      <div className="text-soft">{label}</div>
      <div>{value}</div>
    </motion.div>
  );
}

export function Hero({ ready }: { ready: boolean }) {
  const reduce = useReducedMotion();
  const time = useIST();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const lines = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  return (
    <section ref={section} id="top" className="pointer-events-none relative z-20">
      <div ref={stage} className="sticky top-0 min-h-[100svh] md:min-h-[max(100svh,580px)] flex overflow-x-clip">
        <div ref={lines} className="absolute inset-0 origin-top-left">
          <GridLines show={ready} />
        </div>
        {/* Reaches past the stage, for phones whose address bar slides away. */}
        <canvas ref={canvas} aria-hidden className="pointer-events-none absolute left-0 top-0 h-[calc(100%+100lvh-100svh)] w-full" />
        <div
          ref={sheet}
          className="px-frame pointer-events-auto relative flex w-full origin-top-left flex-col pb-7 pt-[calc(var(--nav-h)+20px)]"
          onFocus={(e) => {
            // Tabbing back into the hero from further down brings it back.
            if (!reduce && e.target.matches(':focus-visible') && scrollY > innerHeight * 0.2) scrollTo({ top: 0, behavior: 'instant' });
          }}
        >
          <div className="relative grid-12 gap-y-4 border-b border-rule pb-5">
            <Meta className="col-span-2 md:col-span-3" label="Software developer" value="AI systems & full-stack" delay={0.55} ready={ready} />
            <Meta className="col-span-2 md:col-span-3" label="Building" value="AI agents & web products" delay={0.62} ready={ready} />
            <Meta className="col-span-2 md:col-span-3" label="Based in India" value={time} delay={0.69} ready={ready} />
            <Meta className="col-span-2 md:col-span-3 md:text-right" label="Available for" value="Full-time roles & freelance" delay={0.76} ready={ready} />
          </div>

          <NameBlock ready={ready} section={section} stage={stage} canvas={canvas} sheets={[lines, sheet]} className="mt-5 min-h-[190px] flex-1 md:min-h-[280px]" />

          <div className="relative grid-12 mt-6 items-end gap-y-6">
            <Lines
              as="p"
              className="t-title col-span-4 max-w-[46ch] md:col-span-7"
              immediate={ready}
              delay={0.45}
              stagger={0.05}
              lines={[
                <>
                  I build AI that ships: support agents, search and matching, voice and vision, plus the full-stack
                  apps around them. <span className="text-soft">Bring me the problem.</span>
                </>,
              ]}
            />
            <motion.div
              className="col-span-4 flex flex-wrap items-center gap-3 md:col-span-5 md:justify-end"
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={ready ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.8, ease: EASE, delay: 0.85 }}
            >
              <a href="#work" className="roll-host t-label order-last ml-2 inline-flex items-center gap-2 text-soft hover:text-ink md:order-none md:ml-0 md:mr-2">
                <Roll text="See the work" />
                <span aria-hidden>↓</span>
              </a>
              <Magnetic>
                <a
                  href={`mailto:${profile.email}`}
                  className="roll-host t-label inline-flex h-12 items-center rounded-full border border-ink px-6 transition-colors hover:bg-ink hover:text-paper active:scale-[0.97]"
                >
                  <Roll text="Email me" />
                </a>
              </Magnetic>
              <Magnetic>
                <a
                  href={profile.resume}
                  target="_blank"
                  rel="noreferrer"
                  className="roll-host t-label inline-flex h-12 items-center rounded-full bg-signal px-6 text-black transition-transform active:scale-[0.97]"
                >
                  <Roll text="Download resume" />
                </a>
              </Magnetic>
            </motion.div>
          </div>
        </div>
      </div>
      {/* The runway for the flight. The next section comes up behind its last screen. */}
      <div aria-hidden className="motion-safe:h-[205svh]" />
    </section>
  );
}
