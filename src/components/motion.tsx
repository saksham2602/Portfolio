import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type MotionProps,
} from 'framer-motion';
import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react';

export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Masked line reveal: each line slides up out of its own clip box.
 * Content is in the DOM and readable before and without the animation.
 */
export function Lines({
  lines,
  className = '',
  lineClassName = '',
  delay = 0,
  stagger = 0.07,
  as: Tag = 'span',
  immediate = false,
}: {
  lines: ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  as?: ElementType;
  /** Animate on mount instead of on scroll into view. */
  immediate?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const reduce = useReducedMotion();
  const show = immediate || inView;

  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block pb-[0.06em] -mb-[0.06em] [overflow-x:visible] [overflow-y:clip]">
          <motion.span
            className={`block ${lineClassName}`}
            initial={reduce ? false : { y: '105%' }}
            animate={show ? { y: '0%' } : undefined}
            transition={{ duration: 0.95, ease: EASE, delay: delay + i * stagger }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/** Fade + rise for blocks of body copy. */
export function Rise({
  children,
  className = '',
  delay = 0,
  ...rest
}: { children: ReactNode; className?: string; delay?: number } & MotionProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/**
 * Text roll: the label sits above a copy of itself; hover slides both up,
 * letter by letter. Screen readers read the label once.
 */
export function Roll({ text, className = '' }: { text: string; className?: string }) {
  const letters = Array.from(text);
  return (
    <span className={`roll relative inline-flex overflow-hidden ${className}`} aria-label={text}>
      <span aria-hidden className="flex">
        {letters.map((ch, i) => (
          <span
            key={i}
            className="roll-ch relative inline-block whitespace-pre transition-transform duration-[450ms] ease-out"
            style={{ transitionDelay: `${i * 18}ms` }}
          >
            {ch}
            <span className="absolute left-0 top-[120%]">{ch}</span>
          </span>
        ))}
      </span>
    </span>
  );
}

/** Pulls its child toward the pointer, springs back on leave. Pointer devices only. */
export function Magnetic({ children, strength = 0.3 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });
  const reduce = useReducedMotion();

  return (
    <motion.span
      ref={ref}
      className="inline-block"
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

/** Counts up to a number once it scrolls into view. Keeps any prefix/suffix (e.g. "4,600+"). */
export function CountUp({ value, className = '' }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  const match = value.match(/^([^\d]*)([\d,]+)(.*)$/);
  const [shown, setShown] = useState(reduce || !match ? value : value.replace(/[\d,]+/, '0'));

  useEffect(() => {
    if (!inView || reduce || !match) return;
    const target = Number(match[2].replace(/,/g, ''));
    const withComma = match[2].includes(',');
    const controls = animate(0, target, {
      duration: Math.min(1.6, 0.6 + target / 4000),
      ease: EASE,
      onUpdate: (v) => {
        const n = Math.round(v);
        setShown(`${match[1]}${withComma ? n.toLocaleString('en-US') : n}${match[3]}`);
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce]);

  return (
    <span ref={ref} className={className} aria-label={value}>
      <span aria-hidden>{shown}</span>
    </span>
  );
}

/** Live Indian Standard Time, e.g. "14:32 IST". */
export function useIST() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Kolkata',
    }).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 15000);
    return () => clearInterval(id);
  }, []);
  return `${time} IST`;
}

/**
 * The page grid made visible: 12 column hairlines (4 on phones) that draw down
 * from the top, so the grid lands first and the type drops into it.
 */
export function GridLines({ show = true, tone = 'rgb(var(--rule) / 0.7)', delay = 0 }: { show?: boolean; tone?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className="px-frame pointer-events-none absolute inset-0 grid-12">
      {Array.from({ length: 12 }, (_, i) => (
        <motion.span
          key={i}
          className={`relative h-full origin-top border-l ${i === 11 ? 'border-r' : i === 3 ? 'border-r md:border-r-0' : ''} ${i >= 4 ? 'hidden md:block' : ''}`}
          style={{ borderColor: tone }}
          initial={reduce ? false : { scaleY: 0 }}
          animate={show ? { scaleY: 1 } : undefined}
          transition={{ duration: 1.4, ease: EASE, delay: delay + i * 0.035 }}
        />
      ))}
    </div>
  );
}
