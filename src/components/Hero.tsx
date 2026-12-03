import type { CSSProperties } from 'react';
import { SITE } from '../data/site';
import type { Project } from '../data/projects';
import { Icon } from './Icon';
import { SocialLink } from './Brand';
import { HeroStage } from './HeroStage';

/** `strip` is the pinned projects; their covers rise from the fold and lead into the list. */
export function Hero({ strip }: { strip: Project[] }) {
  return (
    <section id="top" className="hero" aria-label="Introduction">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <h1 className="hero-title rise" style={{ '--i': 0 } as CSSProperties}>
            I turn problems into <span className="hero-mark">working software.</span>
            <span className="hero-caret" aria-hidden="true" />
          </h1>
          <p className="hero-sub rise" style={{ '--i': 1 } as CSSProperties}>
            I'm Daniel, a fourth-year computer science student in the Philippines. I plan, design and build web apps, payment flows
            and interfaces that solve real problems for people.
          </p>
          <div className="hero-cta rise" style={{ '--i': 2 } as CSSProperties}>
            <a className="btn btn-solid" href="#projects">
              See projects <Icon name="arrow" />
            </a>
            <a className="btn btn-quiet" href={SITE.resume} download>
              Resume <Icon name="download" />
            </a>
            <a className="btn btn-quiet" href="#contact">
              Contact me
            </a>
          </div>
          <div className="hero-meta rise" style={{ '--i': 3 } as CSSProperties}>
            <div className="hero-social">
              <SocialLink name="GitHub" href={SITE.github} />
              <SocialLink name="LinkedIn" href={SITE.linkedin} />
            </div>
            <p className="label">
              B.S. Computer Science, class of 2027
              <br />
              Based in the Philippines, GMT+8
            </p>
          </div>
        </div>
        <HeroStage />
      </div>
      <div className="wrap">
        <div className="hero-strip" aria-hidden="true">
          {strip.map((p) => (
            <img key={p.repo} src={p.cover} alt="" width={1120} height={700} decoding="async" />
          ))}
        </div>
      </div>
    </section>
  );
}
