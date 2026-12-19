import { motion, useInView, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useRef } from 'react';
import { systems, type System, type SystemId } from '../data/content';
import { EndpointsDiagram, PipelineDiagram, RoomScanDiagram, SourcingDiagram } from './Diagrams';
import { CountUp, GridLines, Lines, Rise } from './motion';

const DIAGRAMS: Record<SystemId, (p: { active: boolean }) => JSX.Element> = {
  sourcing: SourcingDiagram,
  support: PipelineDiagram,
  interview: RoomScanDiagram,
  commerce: EndpointsDiagram,
};

function Panel({
  system,
  index,
  total,
  progress,
}: {
  system: System;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const active = useInView(ref, { margin: '-30% 0px -30% 0px' });
  const reduce = useReducedMotion();
  const Diagram = DIAGRAMS[system.id];

  // As later panels slide over this one, it shrinks back and dims.
  const last = index === total - 1;
  const start = (index + 0.35) / total;
  const covered = (index + 1) / total;
  const scale = useTransform(progress, [start, 1], [1, 1 - (total - 1 - index) * 0.045]);
  const dim = useTransform(progress, [start, covered, 1], [0, 0.4, 0.6]);

  return (
    <div
      className="md:sticky md:h-[min(780px,calc(100svh-var(--nav-h)-40px))]"
      style={{ top: `calc(var(--nav-h) + 16px + ${index * 14}px)` }}
    >
      <motion.article
        ref={ref}
        aria-labelledby={`sys-${system.id}`}
        className="relative grid h-full origin-top grid-cols-1 gap-8 bg-black p-5 text-white md:grid-cols-12 md:gap-gutter md:p-8 lg:p-10"
        style={reduce ? undefined : { scale }}
      >
        <div className="flex flex-col md:col-span-5">
          <div className="t-data flex justify-between text-white/55">
            <span>
              {system.where} · {system.when}
            </span>
            <span aria-label={`System ${index + 1} of ${total}`}>
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </div>
          <h3 id={`sys-${system.id}`} className="t-subhead mt-6">
            {system.title[0]}
            <br />
            <span className="text-white/45">{system.title[1]}</span>
          </h3>
          <p className="mt-5 max-w-[46ch]" style={{ color: 'rgba(240,240,237,0.72)' }}>
            {system.summary}
          </p>
          <dl className="mt-auto pt-8">
            {system.facts.map((f) => (
              <div key={f.label} className="grid grid-cols-[minmax(5.5rem,auto)_1fr] items-baseline gap-4 border-t border-white/15 py-2.5">
                <dt className="sr-only">{f.label}</dt>
                <dd className="t-title text-signal">
                  <CountUp value={f.value} />
                </dd>
                <dd className="t-label text-white/70">{f.label}</dd>
              </div>
            ))}
          </dl>
          <p className="t-data mt-4 text-white/60">{system.stack.join('  /  ')}</p>
        </div>
        <div className="min-h-[340px] md:col-span-7">
          <Diagram active={active} />
        </div>
        {!reduce && !last && (
          <motion.div aria-hidden className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: dim }} />
        )}
      </motion.article>
    </div>
  );
}

export function Systems() {
  const stackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stackRef, offset: ['start start', 'end end'] });

  return (
    <section id="work" aria-labelledby="work-title" className="on-signal relative z-10 bg-signal text-black motion-safe:-mt-[38svh]">
      <div className="relative">
      <GridLines tone="rgb(13 13 12 / 0.12)" />
      <div className="px-frame grid-12 relative gap-y-8 pb-14 pt-section">
        <h2 id="work-title" className="t-headline col-span-4 md:col-span-8">
          <Lines lines={['Shipped AI,', 'running in production.']} />
        </h2>
        <Rise className="col-span-4 self-end md:col-span-4" delay={0.15}>
          <p className="max-w-[40ch]">
            Four systems I have built and shipped. The same patterns fit any product. The diagrams are illustrations of how
            each one works, not screenshots of client software.
          </p>
        </Rise>
      </div>
      </div>

      <div ref={stackRef} className="px-frame flex flex-col gap-6 pb-section md:gap-[12vh]">
        {systems.map((s, i) => (
          <Panel key={s.id} system={s} index={i} total={systems.length} progress={scrollYProgress} />
        ))}
      </div>
    </section>
  );
}
