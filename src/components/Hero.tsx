import { SITE } from '../data/site';
import type { Project } from '../data/projects';
import { Icon } from './Icon';

/** `strip` is the pinned projects; their covers rise from the fold and lead into the list. */
export function Hero({ strip }: { strip: Project[] }) {
  return (
    <section id="top" className="hero" aria-label="Introduction">
      <div className="wrap">
        <p className="label hero-status">Open to freelance projects, internships and collaborations</p>
        <h1 className="hero-title">
          I turn problems into <span className="hero-mark">working software.</span>
          <span className="hero-caret" aria-hidden="true" />
        </h1>
        <p className="hero-sub">
          I'm Daniel, a fourth-year computer science student in the Philippines. I plan, design and build web apps, payment flows
          and interfaces that solve real problems for people.
        </p>
        <div className="hero-cta">
          <a className="btn btn-solid" href="#projects">
            See projects
          </a>
          <a className="btn btn-quiet" href={SITE.resume} download>
            Resume <Icon name="download" />
          </a>
          <a className="btn btn-hi" href="#contact">
            Contact me
          </a>
        </div>
        <div className="hero-strip" aria-hidden="true">
          {strip.map((p) => (
            <img key={p.repo} src={p.cover} alt="" width={1120} height={700} decoding="async" />
          ))}
        </div>
      </div>
    </section>
  );
}
