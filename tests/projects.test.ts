import { describe, expect, it } from 'vitest';
import { filterAutoRepos, isNewRepo, orderProjects, prettifyRepoName, type GitHubRepo } from '../src/lib/projects';
import { PROJECTS } from '../src/data/projects';
import { pinned } from '../src/data/projects.config';

const repo = (over: Partial<GitHubRepo> & { name: string }): GitHubRepo => ({
  html_url: `https://github.com/dncnl/${over.name}`,
  description: null,
  language: null,
  topics: [],
  homepage: null,
  created_at: '2026-11-05T00:00:00Z',
  fork: false,
  archived: false,
  private: false,
  ...over,
});

const opts = {
  user: 'dncnl',
  cutoff: '2026-11-01',
  excludeRepos: ['Secret-Thing'],
  existing: [{ repo: 'Kape', repoUrl: 'https://github.com/dncnl/Kape' }],
};

describe('orderProjects', () => {
  it('puts pinned projects first in pinned order, then the rest in their original order', () => {
    const list = [{ repo: 'a' }, { repo: 'b' }, { repo: 'c' }, { repo: 'd' }];
    expect(orderProjects(list, ['C', 'a']).map((p) => p.repo)).toEqual(['c', 'a', 'b', 'd']);
  });

  it('ignores pinned names that match nothing and never duplicates', () => {
    const list = [{ repo: 'a' }, { repo: 'b' }];
    expect(orderProjects(list, ['missing', 'b', 'B']).map((p) => p.repo)).toEqual(['b', 'a']);
  });

  it('gives the site the required pinned order with real data', () => {
    expect(orderProjects(PROJECTS, pinned).map((p) => p.title)).toEqual([
      'Handoff',
      'Usuba Matcha Market',
      'Kape',
      'AUF Enrollment Assistance',
      'Help Desk Lite',
      'Kalinga',
      'Kain',
    ]);
  });
});

describe('filterAutoRepos', () => {
  // A mocked GitHub API response covering every exclusion rule.
  const response: GitHubRepo[] = [
    repo({ name: 'older-new', created_at: '2026-11-01T00:00:00Z' }),
    repo({ name: 'newest', created_at: '2026-11-12T09:00:00Z' }),
    repo({ name: 'before-cutoff', created_at: '2026-10-31T23:59:59Z' }),
    repo({ name: 'a-fork', fork: true }),
    repo({ name: 'archived-one', archived: true }),
    repo({ name: 'private-one', private: true }),
    repo({ name: 'dncnl' }),
    repo({ name: 'kape' }), // already listed, different case
    repo({ name: 'renamed', html_url: 'https://github.com/dncnl/Kape/' }), // already listed, by URL
    repo({ name: 'secret-thing' }), // in excludeRepos, different case
    repo({ name: 'bad-date', created_at: 'not a date' }),
  ];

  it('keeps only eligible repos, newest first', () => {
    expect(filterAutoRepos(response, opts).map((r) => r.name)).toEqual(['newest', 'older-new']);
  });

  it('includes a repo created exactly on the cutoff date', () => {
    const names = filterAutoRepos(response, opts).map((r) => r.name);
    expect(names).toContain('older-new');
    expect(names).not.toContain('before-cutoff');
  });

  it('returns an empty list for an empty response', () => {
    expect(filterAutoRepos([], opts)).toEqual([]);
  });
});

describe('prettifyRepoName', () => {
  it('turns separators into spaces and capitalises words', () => {
    expect(prettifyRepoName('ccs-helpdesk-bot')).toBe('Ccs Helpdesk Bot');
    expect(prettifyRepoName('my_cool.repo')).toBe('My Cool Repo');
  });
  it('keeps existing capitals and splits camelCase', () => {
    expect(prettifyRepoName('SnakeGame-TeachableMachine')).toBe('Snake Game Teachable Machine');
  });
});

describe('isNewRepo', () => {
  it('is true inside the window and false outside it', () => {
    expect(isNewRepo('2026-11-10T00:00:00Z', '2026-11-14', 30)).toBe(true);
    expect(isNewRepo('2026-10-01T00:00:00Z', '2026-11-14', 30)).toBe(false);
  });
});
