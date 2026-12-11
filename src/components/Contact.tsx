import { AnimatePresence, motion } from 'framer-motion';
import { useState, type FormEvent } from 'react';
import { profile, services } from '../data/content';
import { EASE, Lines, Magnetic, Rise, Roll, useIST } from './motion';

const FORM_ENDPOINT = 'https://formspree.io/f/mzzvrkna';

type Status = 'idle' | 'sending' | 'sent' | 'error';

function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus('sending');
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }

  const field =
    'w-full border-0 border-b border-ink/30 bg-transparent py-3 text-[1.0625rem] outline-none transition-[border-color,box-shadow] placeholder:text-soft focus:border-ink focus:shadow-[0_1px_0_0_rgb(var(--ink))] focus-visible:outline-none';

  return (
    <form onSubmit={submit} className="space-y-6" noValidate={false}>
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className="t-label text-soft">Name</span>
          <input name="name" required autoComplete="name" className={field} placeholder="Your name" />
        </label>
        <label className="block">
          <span className="t-label text-soft">Email</span>
          <input name="email" type="email" required autoComplete="email" className={field} placeholder="you@company.com" />
        </label>
      </div>
      <label className="block">
        <span className="t-label text-soft">What are you hiring for, or building?</span>
        <textarea name="message" required rows={4} className={`${field} resize-none`} placeholder="A role, a product, a deadline…" />
      </label>
      <div className="flex flex-wrap items-center gap-5">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="roll-host t-label inline-flex h-12 items-center rounded-full bg-ink px-7 text-paper transition-[transform,opacity] active:scale-[0.97] disabled:opacity-50"
        >
          <Roll text={status === 'sending' ? 'Sending…' : 'Send message'} />
        </button>
        <AnimatePresence mode="wait">
          {status === 'sent' && (
            <motion.p key="sent" role="status" className="t-label" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              Sent. Thanks, your message is on its way.
            </motion.p>
          )}
          {status === 'error' && (
            <motion.p key="err" role="alert" className="t-label" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              That didn’t go through. Email me directly at{' '}
              <a className="underline underline-offset-4" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
              .
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(profile.email);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          location.href = `mailto:${profile.email}`;
        }
      }}
      className="t-label relative inline-flex h-10 items-center overflow-hidden rounded-full border border-ink/25 px-4 hover:border-ink"
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={copied ? 'y' : 'n'}
          initial={{ y: '110%' }}
          animate={{ y: 0 }}
          exit={{ y: '-110%' }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          {copied ? 'Copied' : 'Copy email'}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export function Contact() {
  const time = useIST();
  return (
    <>
      <section aria-labelledby="clients-title" className="px-frame pt-section">
        <div className="grid-12 gap-y-10 border-t border-ink pt-8">
          <div className="col-span-4 md:col-span-3">
            <h2 id="clients-title" className="t-subhead">
              <Lines lines={['Need it', 'built?']} />
            </h2>
            <a
              href="#contact"
              className="roll-host t-label mt-8 inline-flex h-11 items-center rounded-full bg-signal px-5 text-black transition-transform active:scale-[0.97]"
            >
              <Roll text="Start a project" />
            </a>
          </div>
          {services.map((s, i) => (
            <Rise key={s.title} className="col-span-4 flex flex-col md:col-span-3" delay={i * 0.07}>
              <h3 className="t-title border-b border-ink pb-3">{s.title}</h3>
              <p className="mt-4 max-w-[40ch] text-soft">{s.body}</p>
              <a href={s.proof.href} {...(s.proof.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} className="t-label mt-5 underline decoration-rule underline-offset-4 hover:decoration-ink">
                {s.proof.label}
              </a>
            </Rise>
          ))}
        </div>
      </section>

      <section id="contact" aria-labelledby="contact-title" className="px-frame pt-section">
        <h2 id="contact-title" className="t-display">
          <Lines lines={['Let’s', 'build it.']} stagger={0.09} />
        </h2>

        <div className="grid-12 mt-14 gap-y-14 md:mt-20">
          <div className="col-span-4 md:col-span-5">
            <p className="t-label text-soft">Write to</p>
            <Magnetic strength={0.15}>
              <a
                href={`mailto:${profile.email}`}
                className="t-readout mt-2 inline-block underline decoration-signal decoration-[3px] underline-offset-[6px] hover:decoration-ink"
               
              >
                {profile.email.split('@')[0]}
                <wbr />@{profile.email.split('@')[1]}
              </a>
            </Magnetic>
            <div className="mt-6 flex flex-wrap gap-2">
              <CopyEmail />
              <a href={profile.resume} target="_blank" rel="noreferrer" className="roll-host t-label inline-flex h-10 items-center rounded-full bg-signal px-4 text-black">
                <Roll text="Resume (PDF)" />
              </a>
            </div>
            <ul className="mt-12 border-t border-rule">
              {profile.links.map((l) => (
                <li key={l.label} className="border-b border-rule">
                  <a href={l.href} target="_blank" rel="noreferrer" className="roll-host t-title flex items-center justify-between py-3">
                    <Roll text={l.label} />
                    <span aria-hidden className="text-soft">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-4 md:col-span-6 md:col-start-7">
            <ContactForm />
          </div>
        </div>
      </section>

      <footer className="px-frame mt-section border-t border-rule py-6">
        <div className="grid-12 t-label gap-y-3 text-soft">
          <span className="col-span-2 md:col-span-4">© 2026 Saksham Bhatia</span>
          <span className="t-data col-span-2 md:col-span-4">India · {time}</span>
          <a href="#top" className="roll-host col-span-4 hover:text-ink md:col-span-4 md:text-right">
            <Roll text="Back to top ↑" />
          </a>
        </div>
      </footer>
    </>
  );
}
