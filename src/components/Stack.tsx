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

export function Stack() {
  const ai = stack['AI & LLMs'];
  const rest = [...stack.Frontend, ...stack['Backend & data']];

  return (
    <section aria-labelledby="stack-title" className="pt-section">
      <div className="px-frame grid-12 mb-10 gap-y-6">
        <h2 id="stack-title" className="t-headline col-span-4 md:col-span-8">
          <Lines lines={['Tools I ship with']} />
        </h2>
      </div>

      <div className="t-headline border-y border-ink py-3 !leading-[1.05]">
        <Row words={ai} />
        <div className="text-soft">
          <Row words={rest} reverse />
        </div>
      </div>

      <div className="px-frame grid-12 mt-12 gap-y-10">
        {Object.entries(stack).map(([group, items], i) => (
          <Rise key={group} className="col-span-2 md:col-span-3" delay={i * 0.06}>
            <h3 className="t-label border-b border-ink pb-2 font-semibold">{group}</h3>
            <ul className="mt-3 space-y-1.5">
              {items.map((t) => (
                <li key={t} className="t-label text-soft">
                  {t}
                </li>
              ))}
            </ul>
          </Rise>
        ))}
      </div>
    </section>
  );
}
