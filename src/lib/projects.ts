// Pure ordering and filtering logic for the project list. No React, no I/O: unit tested in
// tests/projects.test.ts.
import type { Project } from '../data/projects';

/** The subset of GitHub's repo object that the site uses. */
export interface GitHubRepo {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  topics: string[];
  homepage: string | null;
  created_at: string;
  fork: boolean;
  archived: boolean;
  private: boolean;
}

export interface AutoRepoOptions {
  /** GitHub login that owns the repos; `<user>/<user>` is the profile README repo. */
  user: string;
  /** Inclusive lower bound on `created_at`, as YYYY-MM-DD. */
  cutoff: string;
  /** Extra repo names to leave out. */
  excludeRepos: string[];
  /** Projects already shown by hand, matched by repo name or repo URL. */
  existing: Pick<Project, 'repo' | 'repoUrl'>[];
}

const norm = (s: string) => s.trim().toLowerCase();
const normUrl = (s: string) => norm(s).replace(/\.git$/, '').replace(/\/+$/, '');

/**
 * Pinned projects first, in the order of `pinned`; then every other project in its original
 * order. Pinned names that match nothing are ignored.
 */
export function orderProjects<T extends { repo: string }>(projects: T[], pinned: string[]): T[] {
  const byName = new Map(projects.map((p) => [norm(p.repo), p]));
  const head: T[] = [];
  for (const name of pinned) {
    const match = byName.get(norm(name));
    if (match && !head.includes(match)) head.push(match);
  }
  return [...head, ...projects.filter((p) => !head.includes(p))];
}

/** Repos that should be auto-listed, newest first. */
export function filterAutoRepos(repos: GitHubRepo[], opts: AutoRepoOptions): GitHubRepo[] {
  const cutoff = Date.parse(`${opts.cutoff}T00:00:00Z`);
  const names = new Set([
    ...opts.existing.map((p) => norm(p.repo)),
    ...opts.excludeRepos.map(norm),
    norm(opts.user), // the profile README repo, e.g. dncnl/dncnl
  ]);
  const urls = new Set(opts.existing.map((p) => normUrl(p.repoUrl)));

  return repos
    .filter((r) => {
      if (r.fork || r.archived || r.private) return false;
      const created = Date.parse(r.created_at);
      if (Number.isNaN(created) || created < cutoff) return false;
      if (names.has(norm(r.name)) || urls.has(normUrl(r.html_url))) return false;
      return true;
    })
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
}

/** "ccs-helpdesk-bot" -> "Ccs Helpdesk Bot"; splits camelCase and keeps existing capitals. */
export function prettifyRepoName(name: string): string {
  return name
    .replace(/[-_.]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .trim()
    .split(/\s+/)
    .map((w) => (/[A-Z]/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

/** True when the repo was created less than `days` days before the end of `today` (YYYY-MM-DD). */
export function isNewRepo(createdAt: string, today: string, days: number): boolean {
  const age = Date.parse(`${today}T23:59:59Z`) - Date.parse(createdAt);
  return age >= 0 && age < days * 24 * 60 * 60 * 1000;
}
