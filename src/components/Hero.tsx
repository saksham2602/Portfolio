import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { profile } from '../data/content';
import { EASE, GridLines, Lines, Magnetic, Roll, useIST } from './motion';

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
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const time = useIST();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const nameShift = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);
  const lastShift = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);
  const photoScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);

  return (
    <section ref={ref} id="top" className="px-frame relative pb-section pt-[calc(var(--nav-h)+28px)]">
      <GridLines show={ready} />
      <div className="relative">
      <div className="grid-12 gap-y-5 border-b border-rule pb-6">
        <Meta className="col-span-2 md:col-span-3" label="Software developer" value="AI systems & full-stack" delay={0.55} ready={ready} />
        <Meta className="col-span-2 md:col-span-3" label="Now" value="Unberry, AI hiring platform" delay={0.62} ready={ready} />
        <Meta className="col-span-2 md:col-span-3" label="Based in India" value={time} delay={0.69} ready={ready} />
        <Meta className="col-span-2 md:col-span-3 md:text-right" label="Available for" value="Full-time roles & freelance" delay={0.76} ready={ready} />
      </div>

      <h1 className="t-display t-hero mt-[clamp(20px,3vw,44px)]" aria-label={profile.name}>
        <motion.span className="block" style={reduce ? undefined : { x: nameShift }}>
          <Lines lines={[profile.first]} immediate={ready} delay={0.05} />
        </motion.span>
      </h1>

      <div className="grid-12 mt-[clamp(10px,1.5vw,24px)] gap-y-8">
        <motion.figure
          className="relative col-span-2 col-start-3 aspect-[3/4] overflow-hidden bg-ink/10 md:col-span-3 md:col-start-1 md:row-span-2"
          initial={reduce ? false : { clipPath: 'inset(100% 0% 0% 0%)' }}
          animate={ready ? { clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
          transition={{ duration: 1.2, ease: EASE, delay: 0.25 }}
        >
          <motion.img
            src={profile.photo}
            alt="Saksham Bhatia"
            className="h-full w-full object-cover grayscale transition-[filter] duration-700 hover:grayscale-0"
            style={reduce ? undefined : { scale: photoScale }}
            loading="eager"
            decoding="async"
          />
          <figcaption className="t-data absolute bottom-2 left-2 bg-paper px-1.5 py-0.5 text-ink">SB / 2026</figcaption>
        </motion.figure>

        <div className="t-display t-hero order-first col-span-4 self-start pr-[0.055em] text-right md:order-none md:col-span-9" aria-hidden>
          <motion.span className="block" style={reduce ? undefined : { x: lastShift }}>
            <Lines lines={[profile.last]} immediate={ready} delay={0.14} />
          </motion.span>
        </div>

        <div className="col-span-4 md:col-span-8 md:col-start-5 lg:col-span-7 lg:col-start-6">
          <Lines
            as="p"
            className="t-title max-w-[46ch]"
            immediate={ready}
            delay={0.45}
            stagger={0.05}
            lines={[
              <>
                I build production AI for a hiring platform: candidate sourcing, a support agent that replaced
                Freshchat, and interview proctoring. <span className="text-soft">Full-stack too.</span>
              </>,
            ]}
          />
          <motion.div
            className="mt-7 flex flex-wrap items-center gap-3"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.8, ease: EASE, delay: 0.85 }}
          >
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
            <Magnetic>
              <a
                href={`mailto:${profile.email}`}
                className="roll-host t-label inline-flex h-12 items-center rounded-full border border-ink px-6 transition-colors hover:bg-ink hover:text-paper active:scale-[0.97]"
              >
                <Roll text="Email me" />
              </a>
            </Magnetic>
            <a href="#work" className="roll-host t-label ml-2 inline-flex items-center gap-2 text-soft hover:text-ink">
              <Roll text="See the work" />
              <span aria-hidden>↓</span>
            </a>
          </motion.div>
        </div>
      </div>
      </div>
    </section>
  );
}
