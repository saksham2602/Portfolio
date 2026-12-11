import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { useRef } from 'react';
import { experience } from '../data/content';
import { CountUp, Lines, Rise } from './motion';

export function Experience() {
  const listRef = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 75%', 'end 60%'] });
  const draw = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });

  return (
    <section id="experience" aria-labelledby="exp-title" className="px-frame pt-section">
      <div className="grid-12 gap-y-12">
        <div className="col-span-4 md:col-span-4">
          <div className="md:sticky md:top-[calc(var(--nav-h)+32px)]">
            <h2 id="exp-title" className="t-subhead">
              <Lines lines={['Experience']} />
            </h2>
            <Rise delay={0.1}>
              <dl className="mt-10 max-w-[22rem]">
                {[
                  ['730+', 'commits at Unberry'],
                  ['740+', 'merged pull requests'],
                  ['12', 'production repositories'],
                ].map(([v, l]) => (
                  <div key={l} className="flex items-baseline justify-between gap-4 border-t border-rule py-3 last:border-b">
                    <dt className="t-label text-soft">{l}</dt>
                    <dd className="t-title">
                      <CountUp value={v} />
                    </dd>
                  </div>
                ))}
              </dl>
            </Rise>
          </div>
        </div>

        <ol ref={listRef} className="relative col-span-4 md:col-span-8 md:col-start-5 lg:col-span-7 lg:col-start-6">
          <span aria-hidden className="absolute bottom-0 left-[5px] top-2 w-px bg-rule" />
          <motion.span
            aria-hidden
            className="absolute bottom-0 left-[5px] top-2 w-px origin-top bg-ink"
            style={reduce ? undefined : { scaleY: draw }}
          />
          {experience.map((r, i) => (
            <li key={r.company} className="relative pb-16 pl-10 last:pb-0 md:pl-14">
              <span aria-hidden className="absolute left-0 top-2 h-[11px] w-[11px] border border-ink bg-paper" />
              <Rise delay={i * 0.05}>
                <p className="t-data text-soft">
                  {r.from} — {r.to}
                </p>
                <h3 className="t-subhead mt-3">
                  {r.company}
                </h3>
                <p className="t-title mt-2 text-soft">{r.role}</p>
                <ul className="mt-6 max-w-[62ch] space-y-3">
                  {r.points.map((p) => (
                    <li key={p} className="grid grid-cols-[1.25rem_1fr]">
                      <span aria-hidden className="text-soft">–</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </Rise>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
