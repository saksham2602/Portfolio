/*
 * THESIS: Each shipped system is a Swiss concert poster that assembles itself; refuses the
 *   dark-gradient hero + icon-card grid every dev portfolio ships.
 * OWN-WORLD: Poster paper and press ink, one Chevron Lime (#CDF23E) owning whole regions;
 *   Geist set huge and tight on a 12-column grid; 1px rules, no shadows, no rounding but pills.
 * STORY: Visitor sees a name and a one-line claim, watches four AI/commerce systems run as
 *   diagrams, scans experience and projects, then takes the resume or writes in.
 * FIRST VIEWPORT: Meta row in four columns; "SAKSHAM" over "BHATIA" as one block of stretching
 *   capitals that share a seam, photo set in as a letter at lower left; claim left, Email /
 *   Resume right below. Resume also pinned in the nav.
 * FORM: Swiss Grid in Motion, grounded list position 4 (seed bc8216ff), staging: card-stack
 *   procession of system posters.
 */
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import { useEffect, useState } from 'react';
import { Contact } from './components/Contact';
import { Experience } from './components/Experience';
import { Hero } from './components/Hero';
import { Loader } from './components/Loader';
import { Nav } from './components/Nav';
import { Projects } from './components/Projects';
import { Stack } from './components/Stack';
import { Systems } from './components/Systems';
import { ThemeProvider } from './lib/theme';

function seenIntro() {
  try {
    return sessionStorage.getItem('intro') === '1';
  } catch {
    return false;
  }
}

function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = matchMedia('(pointer: coarse)').matches;
    if (!enabled || reduce || coarse) return;

    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    let id = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);

    // In-page anchors scroll through Lenis, offset by the fixed header.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const hash = a.getAttribute('href')!;
      const el = hash === '#top' ? document.body : document.querySelector(hash);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: hash === '#top' ? 0 : -8, duration: 1.4 });
      history.replaceState(null, '', hash);
    };
    document.addEventListener('click', onClick);

    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener('click', onClick);
      lenis.destroy();
    };
  }, [enabled]);
}

export default function App() {
  const [showIntro] = useState(() => !seenIntro());
  const [ready, setReady] = useState(!showIntro);
  useSmoothScroll(ready);

  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <a href="#work" className="t-label sr-only z-[60] rounded-full bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to work
        </a>
        {showIntro && (
          <Loader
            onDone={() => {
              try {
                sessionStorage.setItem('intro', '1');
              } catch {
                /* ignore */
              }
              setReady(true);
            }}
          />
        )}
        <Nav ready={ready} />
        <main>
          <Hero ready={ready} />
          <Systems />
          <Experience />
          <Projects />
          <Stack />
          <Contact />
        </main>
      </MotionConfig>
    </ThemeProvider>
  );
}
