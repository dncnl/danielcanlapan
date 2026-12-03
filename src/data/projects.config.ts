// The settings you are most likely to edit. Everything else derives from them.

/** GitHub account whose public repos are auto-listed. */
export const GITHUB_USER = 'dncnl';

/**
 * Projects shown first, in exactly this order. Each entry is a repo name (case-insensitive)
 * matching a project in `projects.ts`. Reorder by editing this one array.
 */
export const pinned: string[] = [
  'handoff',
  'usuba-matcha-market',
  'Kape',
  'AUF-Enrollment-Assistance',
];

/** Only repos created on or after this date (YYYY-MM-DD) are auto-listed. */
export const AUTO_REPO_CUTOFF = '2026-11-01';

/** Repo names (case-insensitive) that must never be auto-listed. */
export const excludeRepos: string[] = ['sselect-lifelonglearning'];

/** Auto-listed repos younger than this many days get a "New" badge. */
export const NEW_BADGE_DAYS = 30;
