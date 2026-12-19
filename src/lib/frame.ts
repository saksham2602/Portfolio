import { useEffect, useRef } from 'react';

type ElRef = { current: HTMLElement | null };

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mod = (v: number, n: number) => ((v % n) + n) % n;
/** Frame-rate independent easing towards a target. Higher k settles faster. */
export const damp = (from: number, to: number, k: number, dt: number) => from + (to - from) * (1 - Math.exp(-k * dt));

/**
 * Runs `cb` every frame, but only while the element is on screen and the tab is visible.
 * Under reduced motion it runs once with dt = 0 (and again on resize), so `cb` must be
 * able to draw a complete resting state from its initial values.
 */
export function useFrame(ref: ElRef, cb: (dt: number, t: number) => void) {
  const latest = useRef(cb);
  useEffect(() => {
    latest.current = cb;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let last = 0;
    let visible = false;
    const tick = (now: number) => {
      const dt = clamp((now - last) / 1000, 0.001, 0.05);
      last = now;
      latest.current(dt, now / 1000);
      raf = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      if (mq.matches) {
        latest.current(0, 0);
      } else if (visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        sync();
      },
      { rootMargin: '10%' },
    );
    const ro = new ResizeObserver(() => {
      if (mq.matches) latest.current(0, 0);
    });
    io.observe(el);
    ro.observe(el);
    document.addEventListener('visibilitychange', sync);
    mq.addEventListener('change', sync);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', sync);
      mq.removeEventListener('change', sync);
    };
  }, [ref]);
}

/** Pointer position relative to the element, kept in a ref so it never re-renders. */
export function usePointer(ref: ElRef) {
  const p = useRef({ x: 0, y: 0, inside: false });
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      p.current = { x, y, inside: x >= 0 && y >= 0 && x <= r.width && y <= r.height };
    };
    const gone = () => {
      p.current.inside = false;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') gone();
    };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', move, { passive: true });
    addEventListener('pointerup', up);
    addEventListener('pointercancel', gone);
    document.documentElement.addEventListener('pointerleave', gone);
    return () => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerdown', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', gone);
      document.documentElement.removeEventListener('pointerleave', gone);
    };
  }, [ref]);
  return p;
}
