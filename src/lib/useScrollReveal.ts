import { useEffect } from 'react';

/** Rise in with a soft focus pull. */
const FADE = ['.section-index', '.section-lede', '.skill-groups > li', '.tools', '.activity', '.about-copy', '.fact', '.contact-actions', '.footer-top > *'].join(',');
/** Rise out of a mask, like a line of type sliding up from behind a ruler. */
const MASK = ['.section-title', '.contact-email'].join(',');

/**
 * Scroll motion, driven by GSAP ScrollTrigger:
 * - entrances: fail open. Only elements still below the fold when this runs get hidden, and each
 *   is revealed by its own scroll position (no timers), so nothing on screen blinks out and
 *   nothing stays hidden if this never runs;
 * - project frames: entrances, plus the screenshot drifting inside its frame as you scroll.
 */
export function useScrollReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([{ default: gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        const fold = window.innerHeight * 0.92;
        const below = (sel: string) => gsap.utils.toArray<HTMLElement>(sel).filter((el) => el.getBoundingClientRect().top > fold);

        const ctx = gsap.context(() => {
          const fades = below(FADE);
          if (fades.length) {
            gsap.set(fades, { autoAlpha: 0, y: 40, filter: 'blur(10px)' });
            ScrollTrigger.batch(fades, {
              start: 'top 90%',
              once: true,
              onEnter: (batch) =>
                gsap.to(batch, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.2, ease: 'expo.out', stagger: 0.08, clearProps: 'filter,transform' }),
            });
          }

          const masks = below(MASK);
          if (masks.length) {
            gsap.set(masks, { clipPath: 'inset(0% 0% 100% 0%)', yPercent: 35 });
            ScrollTrigger.batch(masks, {
              start: 'top 88%',
              once: true,
              onEnter: (batch) =>
                gsap.to(batch, { clipPath: 'inset(-10% -5% -20% -5%)', yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1, clearProps: 'clipPath,transform' }),
            });
          }

          const frames = below('.frame');
          if (frames.length) {
            gsap.set(frames, { autoAlpha: 0, y: 70, scale: 0.97 });
            ScrollTrigger.batch(frames, {
              start: 'top 92%',
              once: true,
              onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, scale: 1, duration: 1.4, ease: 'expo.out', stagger: 0.12, clearProps: 'transform' }),
            });
          }

          // Parallax: the image moves through a CSS variable on `translate`, so it never fights the hover zoom on `transform`.
          gsap.utils.toArray<HTMLElement>('.frame-media').forEach((media) => {
            gsap.fromTo(
              media,
              { '--py': '-4%' },
              { '--py': '4%', ease: 'none', scrollTrigger: { trigger: media, start: 'top bottom', end: 'bottom top', scrub: 0.6 } },
            );
          });
        });

        cleanup = () => ctx.revert();
      })
      .catch(() => {
        /* nothing was hidden, so the page is already complete */
      });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);
}
