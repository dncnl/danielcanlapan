import { useEffect, useState } from 'react';
import { SITE, SKILL_GROUPS, TOOL_GROUPS } from '../data/site';
import { GITHUB_USER } from '../data/projects.config';
import { BrandMark } from './Brand';

interface Day {
  date: string;
  count: number;
  level: number;
}

/**
 * A year of GitHub contributions. Loaded in the browser after the page is up; if the request
 * fails for any reason the block simply shows a link to the profile instead.
 */
function Activity() {
  const [days, setDays] = useState<Day[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('bad status'))))
      .then((data: { contributions?: Day[] }) => {
        if (!Array.isArray(data.contributions) || data.contributions.length === 0) throw new Error('empty');
        setDays(data.contributions);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  const total = days ? days.reduce((sum, d) => sum + d.count, 0) : 0;
  // Pad the first week so each column is a Sunday-to-Saturday week.
  const pad = days ? new Date(`${days[0].date}T00:00:00`).getDay() : 0;

  return (
    <div className="activity">
      <div className="activity-head">
        <h3 className="sub-title">GitHub activity</h3>
        <a href={SITE.github} target="_blank" rel="noreferrer">
          github.com/{GITHUB_USER}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      {days && (
        <>
          <p className="label" style={{ marginTop: 'var(--space-2)' }}>
            {total} contributions in the last 12 months
          </p>
          <div className="activity-scroll" tabIndex={0} role="img" aria-label={`Contribution calendar: ${total} contributions in the last 12 months`}>
            <div className="activity-grid">
              {Array.from({ length: pad }, (_, i) => (
                <span key={`pad-${i}`} style={{ visibility: 'hidden' }} />
              ))}
              {days.map((d) => (
                <span key={d.date} data-level={d.level} title={`${d.date}: ${d.count}`} />
              ))}
            </div>
          </div>
        </>
      )}
      {failed && (
        <p className="label" style={{ marginTop: 'var(--space-2)' }}>
          The contribution calendar is unavailable right now; the profile link has the full history.
        </p>
      )}
    </div>
  );
}

/** One row of the marquee. The track holds the list twice so the loop has no seam. */
function MarqueeRow({ items, reverse }: { items: string[]; reverse?: boolean }) {
  const run = (copy: number) =>
    items.map((item) => (
      <li key={`${copy}-${item}`} className={copy ? 'marquee-item marquee-dup' : 'marquee-item'}>
        <BrandMark name={item} />
        {item}
      </li>
    ));
  return (
    <div className={`marquee${reverse ? ' marquee-reverse' : ''}`}>
      <ul className="marquee-track">
        {run(0)}
        {run(1)}
      </ul>
    </div>
  );
}

/** Every tool, scrolling past in two rows. Screen readers get the grouped lists instead. */
function ToolMarquee() {
  const [first, ...rest] = TOOL_GROUPS;
  return (
    <div className="tools">
      {TOOL_GROUPS.map((g) => (
        <div key={g.title} className="sr-only">
          <h3>{g.title}</h3>
          <ul>
            {g.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
      <div aria-hidden="true">
        <MarqueeRow items={[...first.items, ...rest[0].items]} />
        <MarqueeRow items={rest.slice(1).flatMap((g) => g.items)} reverse />
      </div>
    </div>
  );
}

export function Skills() {
  return (
    <section id="skills" className="section inverse" aria-labelledby="skills-title">
      <div className="wrap">
        <p className="label section-index">02 / Capabilities</p>
        <h2 id="skills-title" className="section-title">
          What I can <span className="accent">do for you</span>
        </h2>
        <ul className="skill-groups">
          {SKILL_GROUPS.map((g) => (
            <li key={g.title}>
              <h3 className="sub-title">{g.title}</h3>
              <p>{g.body}</p>
            </li>
          ))}
        </ul>
      </div>
      <ToolMarquee />
      <div className="wrap">
        <Activity />
      </div>
    </section>
  );
}
