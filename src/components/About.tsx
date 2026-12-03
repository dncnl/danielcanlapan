import { CREDENTIALS, SITE } from '../data/site';
import type { PointerEvent } from 'react';
import { Icon } from './Icon';

/** Track the pointer inside the portrait so the colour layer can bloom around it. */
function trackPointer(e: PointerEvent<HTMLDivElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--x', `${e.clientX - r.left}px`);
  el.style.setProperty('--y', `${e.clientY - r.top}px`);
}

/**
 * Round monochrome portrait. On hover a colour copy shows through a soft radial mask centred on
 * the pointer, so colour fades in gradually around the cursor.
 */
function Portrait() {
  return (
    <div className="about-portrait" onPointerMove={trackPointer} onPointerEnter={trackPointer}>
      <img src="/assets/portrait.webp" alt="Portrait of Daniel Martin Canlapan" width={480} height={480} loading="lazy" decoding="async" />
      <img className="portrait-color" src="/assets/portrait.webp" alt="" aria-hidden="true" width={480} height={480} loading="lazy" decoding="async" />
    </div>
  );
}

export function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="wrap">
        <p className="label section-index">03 / Profile</p>
        <h2 id="about-title" className="section-title">
          About <span className="accent">me</span>
        </h2>
        <div className="about-grid">
          <div className="about-copy">
            <Portrait />
            <p>
              I build software across the stack: web applications, machine learning models and the interfaces people actually use,
              backed by documentation that keeps it all legible.
            </p>
            <p>
              I like getting the plan right before I touch the interface or the API behind it, then writing it down so the next
              person doesn't have to guess. Most recently that meant Kape, a creator support page with Stripe payments, built in
              planned phases with automated tests.
            </p>
            <p>
              I'm drawn to accessible, socially driven technology that solves real problems for people and communities. I'm open to
              freelance projects, internships and collaborations, especially where design, data and engineering have to meet in the
              same room.
            </p>
          </div>
          <div className="facts">
            <div className="fact">
              <h3 className="label">Education</h3>
              <p>
                <strong>B.S. Computer Science</strong>, Angeles University Foundation. Fourth year, graduating in 2027. I completed
                my first year at Saint Louis University in Baguio City.
              </p>
            </div>
            <div className="fact">
              <h3 className="label">Recognition</h3>
              <p>
                <strong>Top 30 team</strong> at the Enactus Philippines National Competition 2026, among 200+ higher education
                institutions nationwide, with Kain.
              </p>
            </div>
            <div className="fact">
              <h3 className="label">Certifications</h3>
              <ul className="creds">
                {CREDENTIALS.map((c) => (
                  <li key={c.title} className="cred">
                    <img src={c.badge} alt="" width={240} height={240} loading="lazy" decoding="async" />
                    <div>
                      <strong>{c.title}</strong>, {c.issuer}
                      <br />
                      <a href={c.href} target="_blank" rel="noreferrer">
                        View credential
                        <span className="sr-only">
                          {' '}
                          for {c.title} (opens in a new tab)
                        </span>
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <a className="btn btn-solid" href={SITE.resume} download>
              Download my resume <Icon name="download" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
