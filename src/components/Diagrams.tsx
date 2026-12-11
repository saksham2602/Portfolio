import { animate, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { EASE } from './motion';

/**
 * Steps through `steps` phases every `ms` while `active`. Reduced motion holds the
 * final phase, so every diagram still shows its finished state.
 */
function usePhase(active: boolean, steps: number, ms: number) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState(reduce ? steps - 1 : 0);
  useEffect(() => {
    if (!active || reduce) return;
    const id = setInterval(() => setPhase((p) => (p + 1) % steps), ms);
    return () => clearInterval(id);
  }, [active, reduce, steps, ms]);
  return phase;
}

/** Smoothly follows a number upward; snaps back down instantly. */
function useTween(target: number, duration: number) {
  const [v, setV] = useState(target);
  useEffect(() => {
    if (target <= v) {
      setV(target);
      return;
    }
    const c = animate(v, target, { duration, ease: 'linear', onUpdate: setV });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  return v;
}

/** Stable pseudo-random numbers so the illustration looks the same on every visit. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function Frame({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col border border-white/15">
      <div className="t-data flex items-center justify-between gap-4 border-b border-white/15 px-4 py-2.5 text-white/55">
        <span className="min-w-0 truncate">{caption}</span>
        <span className="shrink-0">Illustration</span>
      </div>
      <div className="relative flex-1 p-4 md:p-6">{children}</div>
    </div>
  );
}

/* ───────────────────────── Sourcing: one run over 200 candidates ───────────────────────── */

type Match = 'strong' | 'close' | 'inferred' | 'none';

export function SourcingDiagram({ active }: { active: boolean }) {
  // 0 idle → 1 scanning → 2 grouped → 3 hold
  const phase = usePhase(active, 4, 1900);
  const cells = useMemo(() => {
    const rnd = seeded(41);
    return Array.from({ length: 200 }, (_, i): { i: number; m: Match } => {
      const r = rnd();
      const m: Match = r < 0.09 ? 'strong' : r < 0.26 ? 'close' : r < 0.37 ? 'inferred' : 'none';
      return { i, m };
    });
  }, []);
  const count = (m: Match) => cells.filter((c) => c.m === m).length;
  const grouped = phase >= 2;
  const scanning = phase === 1;

  return (
    <Frame caption="Auto-source preview · 200 candidates">
      <div className="flex h-full flex-col gap-5">
        <div className="relative">
          <div className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[5px]">
            {cells.map(({ i, m }) => {
              const col = i % 20;
              const on = grouped && m !== 'none';
              return (
                <span
                  key={i}
                  className="aspect-square rounded-full transition-[background-color,box-shadow,opacity,transform] duration-500"
                  style={{
                    transitionDelay: grouped ? `${col * 28}ms` : '0ms',
                    backgroundColor:
                      on && m === 'strong' ? 'rgb(var(--signal))' : on && m === 'inferred' ? 'rgba(240,240,237,0.85)' : 'transparent',
                    boxShadow:
                      on && m === 'close'
                        ? 'inset 0 0 0 1.5px rgb(var(--signal))'
                        : on
                          ? 'none'
                          : 'inset 0 0 0 1px rgba(240,240,237,0.18)',
                    transform: on ? 'scale(1)' : 'scale(0.72)',
                  }}
                />
              );
            })}
          </div>
          {/* scan bar */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-y-[-6px] w-[2px] bg-signal"
            initial={false}
            animate={scanning ? { left: ['0%', '100%'], opacity: [1, 1, 0] } : { left: '0%', opacity: 0 }}
            transition={scanning ? { duration: 1.6, ease: 'linear', times: [0, 0.9, 1] } : { duration: 0 }}
          />
        </div>

        <dl className="t-data mt-auto grid grid-cols-2 gap-x-6 gap-y-2 text-white/75 sm:grid-cols-4">
          {(
            [
              ['strong', 'Strong', 'bg-signal'],
              ['close', 'Close', 'ring-[1.5px] ring-inset ring-signal'],
              ['inferred', 'AI-inferred', 'bg-white/85'],
              ['none', 'Below bar', 'ring-1 ring-inset ring-white/25'],
            ] as const
          ).map(([m, label, dot]) => (
            <div key={m} className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dot}`} aria-hidden />
              <dt>{label}</dt>
              <dd className="ml-auto text-white">{grouped ? count(m) : '–'}</dd>
            </div>
          ))}
        </dl>
        <div className="t-data flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/15 pt-3 text-white/55">
          <span className={scanning ? 'text-signal' : ''}>1 Infer skills from the job</span>
          <span>→</span>
          <span className={scanning ? 'text-signal' : ''}>2 Match the talent pool</span>
          <span>→</span>
          <span className={grouped ? 'text-signal' : ''}>3 Preview, then add</span>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Support: the cheapest layer that can answer ───────────────────────── */

const LAYERS = [
  { name: 'Chitchat gate', cost: 'free' },
  { name: 'Keyword rules', cost: 'free' },
  { name: 'RAG over approved answers', cost: '1 embedding + 1 completion' },
  { name: 'Guardrailed LLM', cost: '1 completion' },
  { name: 'Human handoff', cost: 'agent console' },
];

const QUESTIONS = [
  { q: 'hi!', stop: 0 },
  { q: 'My assessment link has expired', stop: 1 },
  { q: 'The camera is not detected on Safari', stop: 2 },
  { q: 'Can I take the test on a tablet?', stop: 3 },
  { q: 'Please move my interview to Friday', stop: 4 },
];

export function PipelineDiagram({ active }: { active: boolean }) {
  const step = usePhase(active, QUESTIONS.length, 2600);
  const { q, stop } = QUESTIONS[step];

  return (
    <Frame caption="One question, five layers">
      <div className="flex h-full flex-col">
        <div className="mb-5 flex items-center gap-3">
          <span className="t-data text-white/50">Candidate</span>
          <motion.span
            key={q}
            className="t-label rounded-full border border-white/25 px-3 py-1.5 text-white"
            initial={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            “{q}”
          </motion.span>
        </div>
        <ol className="relative flex flex-1 flex-col">
          {LAYERS.map((l, i) => {
            const passed = i < stop;
            const here = i === stop;
            return (
              <li key={l.name} className="relative flex flex-1 items-center gap-4 border-t border-white/15 py-2.5 last:border-b">
                <span className="relative grid h-5 w-5 shrink-0 place-items-center">
                  <span
                    className={`h-2.5 w-2.5 rounded-full transition-colors duration-300 ${
                      here ? 'bg-signal' : passed ? 'bg-white/35' : 'ring-1 ring-inset ring-white/30'
                    }`}
                    style={{ transitionDelay: `${i * 140}ms` }}
                  />
                </span>
                <span
                  className={`t-label flex-1 transition-colors duration-300 ${here ? 'text-signal' : passed ? 'text-white/40 line-through decoration-white/30' : 'text-white/80'}`}
                  style={{ transitionDelay: `${i * 140}ms` }}
                >
                  {l.name}
                </span>
                <span className={`t-data hidden text-right sm:block ${here ? 'text-white' : 'text-white/40'}`}>
                  {here ? (i === 4 ? 'handed to a person' : 'answered') : l.cost}
                </span>
              </li>
            );
          })}
          {/* travelling marker */}
          <motion.span
            aria-hidden
            className="absolute left-[9px] top-0 h-[calc(100%)] w-px origin-top bg-signal"
            key={`line-${step}`}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: (stop + 0.5) / LAYERS.length }}
            transition={{ duration: 0.25 + stop * 0.14, ease: 'easeOut' }}
          />
        </ol>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Interview: room scan and integrity signals ───────────────────────── */

const TICKS = 72;

export function RoomScanDiagram({ active }: { active: boolean }) {
  const reduce = useReducedMotion();
  // 0..5: ticks light up during 0-2, checks land 3-5
  const phase = usePhase(active, 6, 1200);
  const sweep = reduce ? 1 : Math.min(1, phase / 2);
  const degrees = useTween(sweep * 360, 1.2);
  const checks = [
    { label: 'Answer integrity', result: 'No AI-written answers flagged', at: 3 },
    { label: 'Speaker detection', result: 'Another voice at 12:41', at: 4, flag: true },
    { label: 'Room scan', result: 'Full circle, 2 frames flagged', at: 5, flag: true },
  ];

  return (
    <Frame caption="Proctoring review">
      <div className="grid h-full items-center gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="relative mx-auto aspect-square w-full max-w-[280px]">
          <svg viewBox="-100 -100 200 200" className="h-full w-full" aria-hidden>
            {Array.from({ length: TICKS }, (_, i) => {
              const a = (i / TICKS) * Math.PI * 2 - Math.PI / 2;
              const lit = i / TICKS < sweep;
              const long = i % 6 === 0;
              const r1 = long ? 74 : 80;
              return (
                <line
                  key={i}
                  x1={Math.cos(a) * r1}
                  y1={Math.sin(a) * r1}
                  x2={Math.cos(a) * 92}
                  y2={Math.sin(a) * 92}
                  stroke={lit ? 'rgb(var(--signal))' : 'rgba(240,240,237,0.22)'}
                  strokeWidth={long ? 2 : 1.25}
                  style={{
                    transition: 'stroke 200ms',
                    transitionDelay: lit ? `${Math.max(0, i / TICKS - (phase - 1) * 0.5) * 2400}ms` : '0ms',
                  }}
                />
              );
            })}
            {(phase === 1 || phase === 2) && (
              <motion.line
                key={`arm-${phase}`}
                x1="0"
                y1="0"
                x2="0"
                y2="-66"
                stroke="rgb(var(--signal))"
                strokeWidth="1.5"
                style={{ originX: 0.5, originY: 1 }}
                initial={{ rotate: (phase - 1) * 180 }}
                animate={{ rotate: phase * 180 }}
                transition={{ duration: 1.2, ease: 'linear' }}
              />
            )}
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <div className="t-readout text-white">
                {Math.round(degrees)}°
              </div>
              <div className="t-data text-white/55">room scan</div>
            </div>
          </div>
        </div>
        <ul className="flex flex-col">
          {checks.map((c) => {
            const done = reduce || phase >= c.at;
            return (
              <li key={c.label} className="border-t border-white/15 py-3 last:border-b">
                <div className="t-label flex items-center justify-between text-white/80">
                  {c.label}
                  <span className={`t-data ${done ? (c.flag ? 'text-signal' : 'text-white') : 'text-white/50'}`}>
                    {done ? (c.flag ? 'flagged' : 'clear') : 'checking'}
                  </span>
                </div>
                <motion.div
                  className="t-data mt-1 text-white/55"
                  initial={false}
                  animate={{ opacity: done ? 1 : 0.25 }}
                  transition={{ duration: 0.4 }}
                >
                  {done ? c.result : '···'}
                </motion.div>
              </li>
            );
          })}
          <li className="flex items-baseline justify-between pt-4">
            <span className="t-label text-white/80">Trust score</span>
            <span className="t-readout text-signal">
              {reduce || phase >= 5 ? '71' : '—'}
            </span>
          </li>
        </ul>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Commerce: 98 endpoints behind guards ───────────────────────── */

const GUARDS = ['JWT rotation', 'Hashed refresh tokens', 'Role guards', 'Rate limits', 'CORS + Helmet'];

export function EndpointsDiagram({ active }: { active: boolean }) {
  const reduce = useReducedMotion();
  const phase = usePhase(active, 7, 900); // 0 open, 1-5 guards land, 6 hold
  const guarded = reduce ? 5 : Math.min(5, phase);
  const cols = 14;
  const isLocked = (col: number) => (col + 1) / cols <= guarded / 5 + 0.001;
  const lockedCount = Array.from({ length: cols }, (_, c) => c).filter(isLocked).length * 7;

  return (
    <Frame caption="API surface · 98 endpoints">
      <div className="flex h-full flex-col gap-5">
        <div className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-[5px]">
          {Array.from({ length: 98 }, (_, i) => {
            const col = i % cols;
            const locked = isLocked(col);
            return (
              <span
                key={i}
                className="relative aspect-square transition-[background-color,box-shadow] duration-300"
                style={{
                  transitionDelay: `${(col % Math.ceil(cols / 5)) * 50}ms`,
                  backgroundColor: locked ? 'rgb(var(--signal))' : 'transparent',
                  boxShadow: locked ? 'none' : 'inset 0 0 0 1px rgba(240,240,237,0.25)',
                }}
              />
            );
          })}
        </div>
        <ul className="t-data mt-auto flex flex-wrap gap-2">
          {GUARDS.map((g, i) => (
            <li
              key={g}
              className={`rounded-full px-3 py-1.5 transition-colors duration-300 ${
                i < guarded ? 'bg-white text-black' : 'border border-white/25 text-white/50'
              }`}
            >
              {g}
            </li>
          ))}
        </ul>
        <div className="t-data flex items-center justify-between border-t border-white/15 pt-3 text-white/55">
          <span>Endpoints guarded</span>
          <span className="text-white">{lockedCount} / 98</span>
        </div>
      </div>
    </Frame>
  );
}
