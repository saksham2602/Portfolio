import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { profile } from '../data/content';
import { useTheme } from '../lib/theme';
import { EASE, Roll, useIST } from './motion';

const LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#contact', label: 'Contact' },
];

/** Split-circle switch. The theme change itself wipes in from this button. */
function ThemeSwitch() {
  const { theme, toggle } = useTheme();
  const ref = useRef<HTMLButtonElement>(null);
  const dark = theme === 'dark';
  return (
    <button
      ref={ref}
      type="button"
      onClick={() => toggle(ref.current)}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="grid h-10 w-10 place-items-center rounded-full border border-ink/20 transition-colors hover:border-ink"
    >
      <motion.svg
        width="18"
        height="18"
        viewBox="0 0 18 18"
        animate={{ rotate: dark ? 180 : 0 }}
        transition={{ duration: 0.7, ease: EASE }}
        aria-hidden
      >
        <circle cx="9" cy="9" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 1a8 8 0 0 1 0 16z" fill="currentColor" />
      </motion.svg>
    </button>
  );
}

/** Dynamic-island status: a dot and a word; opens to show availability and the local time. */
function StatusPill() {
  const [open, setOpen] = useState(false);
  const time = useIST();
  return (
    <motion.a
      layout
      href="#contact"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      className="relative hidden h-10 items-center gap-2.5 overflow-hidden rounded-full bg-black pl-3.5 pr-4 text-white lg:flex"
      style={{ borderRadius: 999 }}
      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
    >
      <motion.span layout className="relative h-2 w-2 shrink-0 rounded-full bg-signal" style={{ animation: 'pulse-dot 2.4s ease-in-out infinite' }} />
      <AnimatePresence mode="popLayout" initial={false}>
        {open ? (
          <motion.span
            key="open"
            layout
            className="t-label flex items-center gap-3 whitespace-nowrap"
            initial={{ opacity: 0, filter: 'blur(4px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, filter: 'blur(4px)' }}
            transition={{ duration: 0.25 }}
          >
            <span>Open to full-time roles & freelance</span>
            <span className="t-data text-white/60">{time}</span>
          </motion.span>
        ) : (
          <motion.span
            key="closed"
            layout
            className="t-label whitespace-nowrap"
            initial={{ opacity: 0, filter: 'blur(4px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, filter: 'blur(4px)' }}
            transition={{ duration: 0.25 }}
          >
            Available
          </motion.span>
        )}
      </AnimatePresence>
    </motion.a>
  );
}

export function Nav({ ready }: { ready: boolean }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const last = useRef(0);

  useMotionValueEvent(scrollY, 'change', (y) => {
    setScrolled(y > 24);
    setHidden(y > last.current && y > 400 && !menu);
    last.current = y;
  });

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [menu]);

  return (
    <>
      <motion.header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${
          scrolled || menu ? 'border-b border-rule bg-paper/90 backdrop-blur-md' : 'border-b border-transparent'
        }`}
        initial={{ y: -80 }}
        animate={{ y: ready && !hidden ? 0 : -80 }}
        transition={{ duration: 0.6, ease: EASE, delay: ready && !scrolled ? 0.5 : 0 }}
      >
        <nav className="px-frame grid-12 h-[var(--nav-h)] items-center" aria-label="Main">
          <a href="#top" className="roll-host t-label col-span-2 font-semibold md:col-span-3">
            <Roll text="Saksham Bhatia" />
          </a>

          <ul className="hidden items-center gap-7 md:col-span-5 md:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="roll-host t-label text-soft transition-colors hover:text-ink">
                  <Roll text={l.label} />
                </a>
              </li>
            ))}
          </ul>

          <div className="col-span-2 flex items-center justify-end gap-2 md:col-span-4">
            <StatusPill />
            <span className="hidden md:block">
              <ThemeSwitch />
            </span>
            <a
              href={profile.resume}
              target="_blank"
              rel="noreferrer"
              className="roll-host t-label flex h-10 items-center rounded-full bg-signal px-4 text-black transition-transform active:scale-[0.97]"
            >
              <Roll text="Resume" />
            </a>
            <button
              type="button"
              className="t-label grid h-10 place-items-center rounded-full border border-ink/20 px-4 md:hidden"
              aria-expanded={menu}
              aria-controls="mobile-menu"
              onClick={() => setMenu((m) => !m)}
            >
              {menu ? 'Close' : 'Menu'}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {menu && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col justify-between bg-paper px-frame pb-8 pt-[calc(var(--nav-h)+32px)] md:hidden"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <ul>
              {LINKS.map((l, i) => (
                <li key={l.href} className="overflow-hidden border-b border-rule">
                  <motion.a
                    href={l.href}
                    onClick={() => setMenu(false)}
                    className="t-headline block py-3"
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.7, ease: EASE, delay: 0.15 + i * 0.06 }}
                  >
                    {l.label}
                  </motion.a>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-3">
              <ThemeSwitch />
              <a href={profile.resume} target="_blank" rel="noreferrer" className="t-label rounded-full bg-signal px-5 py-3.5 text-black">
                Download resume
              </a>
              <a href={`mailto:${profile.email}`} className="t-label rounded-full border border-ink px-5 py-3.5">
                Email me
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
