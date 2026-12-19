import { stack } from '../data/content';
import { Lines, Rise } from './motion';

function Row({ words, reverse = false }: { words: string[]; reverse?: boolean }) {
  const run = (
    <span className="flex shrink-0 items-center">
      {words.map((w) => (
        <span key={w} className="flex items-center">
          <span className="px-[0.35em]">{w}</span>
          <span aria-hidden className="inline-block h-[0.16em] w-[0.16em] bg-signal" />
        </span>
      ))}
    </span>
  );
  return (
    <div className="group flex overflow-hidden whitespace-nowrap" aria-hidden>
      <div
        className="flex group-hover:[animation-play-state:paused]"
        style={{ animation: `${reverse ? 'marquee-reverse' : 'marquee'} ${words.length * 3.2}s linear infinite` }}
      >
        {run}
        {run}
      </div>
    </div>
  );
}

/** The tools running past at headline size, then the same list by group, to read. */
export function Stack() {
  const ai = stack['AI & LLMs'];
  const rest = [...stack.Frontend, ...stack['Backend & data']];

  return (
    <section aria-labelledby="stack-title" className="pt-section">
      <h2 id="stack-title" className="px-frame t-headline mb-10">
        <Lines lines={['Tools I ship with']} />
      </h2>

      <div className="t-headline border-y border-ink py-3 !leading-[1.05]">
        <Row words={ai} />
        <div className="text-soft">
          <Row words={rest} reverse />
        </div>
      </div>

      <dl className="px-frame mt-8 md:mt-10">
        {Object.entries(stack).map(([group, items], i) => (
          <Rise key={group} delay={i * 0.06} className="grid-12 gap-y-2 border-b border-rule py-4 last:border-b-0 md:py-5">
            <dt className="col-span-4 font-semibold md:col-span-3">{group}</dt>
            <dd className="col-span-4 text-soft md:col-span-9">{items.join(', ')}</dd>
          </Rise>
        ))}
      </dl>
    </section>
  );
}
