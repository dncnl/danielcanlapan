import { useEffect, useId, useRef, useState } from 'react';
import { NAV_SECTIONS, SITE } from '../data/site';
import { Icon } from './Icon';

const YEAR = __BUILD_DATE__.slice(0, 4);

/** My local time, ticking. Rendered after hydration only, so server and client markup match. */
function LocalTime() {
  const [parts, setParts] = useState<{ hour: string; minute: string; period: string } | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit' });
    const tick = () => {
      const p = fmt.formatToParts(new Date());
      const get = (type: string) => p.find((x) => x.type === type)?.value ?? '';
      setParts({ hour: get('hour'), minute: get('minute'), period: get('dayPeriod') });
    };
    tick();
    const id = window.setInterval(tick, 10_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <p className="footer-time">
      {parts ? (
        <>
          {parts.hour}
          <span className="colon">:</span>
          {parts.minute} {parts.period}
        </>
      ) : (
        '--:--'
      )}
    </p>
  );
}

/**
 * The hero character, flat, peeking over the footer wordmark. It rises into view when the footer
 * arrives, breathes, blinks, watches the pointer and waves on hover; it is also the back-to-top
 * link. Without JavaScript it simply sits there, peeking.
 */
function Buddy() {
  const ref = useRef<HTMLAnchorElement>(null);
  const grad = useId();

  useEffect(() => {
    const link = ref.current;
    if (!link || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([{ default: gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        const svg = link.querySelector('svg')!;
        const rig = svg.querySelector('.buddy-rig')!;
        const look = svg.querySelector('.buddy-look')!;
        const eyes = svg.querySelector('.buddy-eyes')!;
        const arm = svg.querySelector('.buddy-arm')!;

        const ctx = gsap.context(() => {
          gsap.from(svg, {
            yPercent: 75,
            duration: 1.3,
            ease: 'back.out(1.7)',
            scrollTrigger: { trigger: link, start: 'top bottom', toggleActions: 'play none none reverse' },
          });
          gsap.to(rig, { scaleY: 1.035, scaleX: 0.985, svgOrigin: '60 120', duration: 1.7, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        });

        const blink = () => {
          if (cancelled) return;
          ctx.add(() =>
            gsap
              .timeline({ delay: 1.8 + Math.random() * 3, onComplete: blink })
              .to(eyes, { scaleY: 0.1, svgOrigin: '60 58', duration: 0.07, ease: 'power2.in' })
              .to(eyes, { scaleY: 1, duration: 0.12, ease: 'power2.out' }),
          );
        };
        blink();

        const qx = gsap.quickTo(look, 'x', { duration: 0.5, ease: 'power3' });
        const qy = gsap.quickTo(look, 'y', { duration: 0.5, ease: 'power3' });
        const onMove = (e: PointerEvent) => {
          const r = svg.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height * 0.45);
          qx(gsap.utils.clamp(-1, 1, dx / 400) * 6);
          qy(gsap.utils.clamp(-1, 1, dy / 300) * 4);
        };
        let waving: gsap.core.Timeline | null = null;
        const wave = () => {
          if (waving?.isActive()) return;
          waving = gsap
            .timeline()
            .to(arm, { rotation: -55, svgOrigin: '97 76', duration: 0.3, ease: 'back.out(2)' })
            .to(arm, { rotation: -30, duration: 0.15, ease: 'sine.inOut', repeat: 3, yoyo: true })
            .to(arm, { rotation: 0, duration: 0.45, ease: 'power3.inOut' });
        };

        window.addEventListener('pointermove', onMove, { passive: true });
        link.addEventListener('pointerenter', wave);
        link.addEventListener('focus', wave);
        cleanup = () => {
          window.removeEventListener('pointermove', onMove);
          link.removeEventListener('pointerenter', wave);
          link.removeEventListener('focus', wave);
          waving?.kill();
          ctx.revert();
        };
      })
      .catch(() => {
        /* it just stays put */
      });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <a className="buddy" href="#top" ref={ref} aria-label="Back to top">
      <span className="buddy-tip" aria-hidden="true">
        Back to top
      </span>
      <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id={grad} cx="38%" cy="28%" r="80%">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.6" stopColor="#ececea" />
            <stop offset="1" stopColor="#cdcdcb" />
          </radialGradient>
        </defs>
        <g className="buddy-rig">
          <ellipse cx="22" cy="80" rx="12" ry="8" fill={`url(#${grad})`} transform="rotate(18 22 80)" />
          <g className="buddy-arm">
            <ellipse cx="98" cy="80" rx="12" ry="8" fill={`url(#${grad})`} transform="rotate(-18 98 80)" />
          </g>
          <path d="M23 130 V62 C23 30 40 15 60 15 C80 15 97 30 97 62 V130 Z" fill={`url(#${grad})`} />
          <g className="buddy-look">
            <g className="buddy-eyes" fill="#111">
              <ellipse cx="49" cy="58" rx="3.6" ry="4.6" />
              <ellipse cx="71" cy="58" rx="3.6" ry="4.6" />
            </g>
            <path d="M53 69 Q60 76 67 69" fill="none" stroke="#111" strokeWidth="3.2" strokeLinecap="round" />
            <ellipse cx="42" cy="68" rx="5" ry="3" fill="#000" opacity="0.06" />
            <ellipse cx="78" cy="68" rx="5" ry="3" fill="#000" opacity="0.06" />
          </g>
        </g>
      </svg>
    </a>
  );
}

function FooterLink({ href, label, external }: { href: string; label: string; external?: boolean }) {
  return (
    <li>
      <a href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
        {label}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    </li>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <div>
            <p className="footer-name">{SITE.name}</p>
            <p className="footer-role">Software developer and computer science student building web apps, payment flows and interfaces.</p>
          </div>
          <nav className="footer-col" aria-labelledby="footer-sitemap">
            <h2 id="footer-sitemap" className="label">
              Sitemap
            </h2>
            <ul>
              {NAV_SECTIONS.map((s) => (
                <FooterLink key={s.id} href={`#${s.id}`} label={s.label} />
              ))}
            </ul>
          </nav>
          <div className="footer-col">
            <h2 className="label">Elsewhere</h2>
            <ul>
              <FooterLink href={SITE.github} label="GitHub" external />
              <FooterLink href={SITE.linkedin} label="LinkedIn" external />
              <FooterLink href={`mailto:${SITE.email}`} label="Email" />
              <FooterLink href={SITE.resume} label="Resume (PDF)" />
            </ul>
          </div>
          <div className="footer-col">
            <h2 className="label">Local time</h2>
            <LocalTime />
            <p className="label footer-time-zone">Philippines, GMT+8</p>
          </div>
        </div>
      </div>
      <div className="wrap">
        <div className="footer-mark">
          <span className="footer-word" aria-hidden="true">
            Canlapan
          </span>
          <Buddy />
        </div>
        <div className="footer-bottom">
          <p>
            © {YEAR} {SITE.name}. All rights reserved.
          </p>
          <a href="#top">
            Back to top <Icon name="arrow" />
          </a>
        </div>
      </div>
    </footer>
  );
}
