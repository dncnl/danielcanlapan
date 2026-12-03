import { useState } from 'react';
import { SITE } from '../data/site';
import { Icon } from './Icon';
import { BrandMark } from './Brand';

export function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the mailto link above still works */
    }
  };

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="wrap">
        <p className="label section-index">04 / Contact</p>
        <h2 id="contact-title" className="section-title">
          Got a problem <span className="accent">worth solving?</span>
        </h2>
        <p className="section-lede">
          Freelance projects, internships, collaborations, or just a question about something I've built. I usually reply within a
          couple of days.
        </p>
        <a className="contact-email" href={`mailto:${SITE.email}`}>
          {SITE.email}
        </a>
        <div className="contact-actions">
          <button className="btn btn-solid" type="button" onClick={copy}>
            <Icon name={copied ? 'check' : 'copy'} /> {copied ? 'Copied' : 'Copy email'}
          </button>
          <a className="btn btn-quiet" href={SITE.github} target="_blank" rel="noreferrer">
            <BrandMark name="GitHub" className="icon" /> GitHub<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a className="btn btn-quiet" href={SITE.linkedin} target="_blank" rel="noreferrer">
            <BrandMark name="LinkedIn" className="icon" /> LinkedIn<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a className="btn btn-quiet" href={SITE.resume} download>
            Resume <Icon name="download" />
          </a>
        </div>
        <span className="sr-only" aria-live="polite">
          {copied ? 'Email address copied to your clipboard' : ''}
        </span>
      </div>
    </section>
  );
}
