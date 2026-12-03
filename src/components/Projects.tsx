import { lazy, Suspense, useState, type ReactNode } from 'react';
import type { Project } from '../data/projects';
import { SITE } from '../data/site';
import { prettifyRepoName, type GitHubRepo } from '../lib/projects';
import { PREVIEWS, type PreviewProps } from '../../remotion/config';
import { Icon } from './Icon';
import { BrandMark, hasMark } from './Brand';

const PreviewPlayer = lazy(() => import('./PreviewPlayer'));

/** Previews play only for a mouse or trackpad, and never when reduced motion is requested. */
const canPreview = () =>
  window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface FrameProps {
  index: number;
  name: string;
  isNew?: boolean;
  /** Cover image path; omit for repos that have no screenshot. */
  cover?: string;
  blankMeta?: string;
  preview?: PreviewProps;
  href: string;
  children: ReactNode;
}

/** One project, drawn as a labelled frame on a design canvas. Shared by every kind of project. */
function Frame({ index, name, isNew, cover, blankMeta, preview, href, children }: FrameProps) {
  const [playing, setPlaying] = useState(false);
  const start = () => {
    if (preview && canPreview()) setPlaying(true);
  };
  const stop = () => setPlaying(false);

  return (
    <li className="frame" onMouseEnter={start} onMouseLeave={stop} onFocus={start} onBlur={stop}>
      <div className="frame-head">
        <span className="label">
          {String(index).padStart(2, '0')} / {name}
        </span>
        {isNew && <span className="chip chip-hi">New</span>}
      </div>
      {/* The titled links below are the accessible route; this image link is a larger target for pointers. */}
      <a className="frame-media" href={href} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true">
        {cover ? (
          <img src={cover} alt="" width={1120} height={700} loading="lazy" decoding="async" />
        ) : (
          <span className="frame-blank">
            <strong>{name}</strong>
            {blankMeta && <span className="label">{blankMeta}</span>}
          </span>
        )}
        {playing && preview && (
          <span className="frame-player">
            <Suspense fallback={null}>
              <PreviewPlayer preview={preview} />
            </Suspense>
          </span>
        )}
        <span className="frame-select">
          <i />
          <i />
          <i />
          <i />
        </span>
      </a>
      {children}
    </li>
  );
}

function ExternalLink({ href, label, title }: { href: string; label: string; title: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {label}
      <span className="sr-only">
        {' '}
        for {title} (opens in a new tab)
      </span>
      <Icon name="external" />
    </a>
  );
}

function CuratedFrame({ project, index }: { project: Project; index: number }) {
  return (
    <Frame index={index} name={project.title} cover={project.cover} preview={PREVIEWS[project.repo.toLowerCase()]} href={project.liveUrl ?? project.repoUrl}>
      <h3 className="frame-title">{project.title}</h3>
      <p className="frame-tagline">{project.tagline}</p>
      <p className="frame-summary">{project.summary}</p>
      {project.note && <p className="frame-note">{project.note}</p>}
      <p className="label frame-meta">
        {project.role} · {project.context} · {project.year}
      </p>
      <ul className="chips" aria-label="Built with">
        {project.tags.map((t) => (
          <li key={t} className="chip">
            {hasMark(t) && <BrandMark name={t} className="chip-mark" />}
            {t}
          </li>
        ))}
      </ul>
      <div className="frame-links">
        {project.liveUrl && <ExternalLink href={project.liveUrl} label="Live site" title={project.title} />}
        <ExternalLink href={project.repoUrl} label="Code" title={project.title} />
      </div>
    </Frame>
  );
}

function AutoFrame({ repo, index, isNew }: { repo: GitHubRepo; index: number; isNew: boolean }) {
  const title = prettifyRepoName(repo.name);
  const tags = [...(repo.language ? [repo.language] : []), ...repo.topics];
  return (
    <Frame index={index} name={title} isNew={isNew} blankMeta={repo.language ?? undefined} href={repo.homepage ?? repo.html_url}>
      <h3 className="frame-title">{title}</h3>
      {repo.description && <p className="frame-summary">{repo.description}</p>}
      {tags.length > 0 && (
        <ul className="chips" aria-label="Language and topics">
          {tags.map((t) => (
            <li key={t} className="chip">
              {hasMark(t) && <BrandMark name={t} className="chip-mark" />}
              {t}
            </li>
          ))}
        </ul>
      )}
      <div className="frame-links">
        {repo.homepage && <ExternalLink href={repo.homepage} label="Live site" title={title} />}
        <ExternalLink href={repo.html_url} label="Code" title={title} />
      </div>
    </Frame>
  );
}

export interface AutoRepoItem {
  repo: GitHubRepo;
  isNew: boolean;
}

export function Projects({ projects, autoRepos }: { projects: Project[]; autoRepos: AutoRepoItem[] }) {
  return (
    <section id="projects" className="section projects" aria-labelledby="projects-title">
      <div className="wrap">
        <p className="label section-index">01 / Selected work</p>
        <h2 id="projects-title" className="section-title">
          Things I've <span className="accent">built</span>
        </h2>
        <p className="section-lede">
          Each one started with a problem to solve: taking a payment, answering a student's question, planning a meal on a budget.
        </p>
        <ul className="frames">
          {projects.map((p, i) => (
            <CuratedFrame key={p.repo} project={p} index={i + 1} />
          ))}
          {autoRepos.map(({ repo, isNew }, i) => (
            <AutoFrame key={repo.name} repo={repo} index={projects.length + i + 1} isNew={isNew} />
          ))}
        </ul>
        <p className="section-lede frames-more">
          Coursework, experiments and everything else live on <a href={SITE.github}>my GitHub profile</a>.
        </p>
      </div>
    </section>
  );
}
