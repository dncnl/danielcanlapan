// Refreshes src/data/auto-repos.json from the GitHub REST API before each build.
//
// - Runs at build time only, so visitors never hit GitHub's rate limit.
// - An optional GITHUB_TOKEN is read from the build environment and never reaches the browser.
// - On any failure (network, rate limit, bad response) it leaves the committed snapshot in
//   place and exits successfully, so the site still builds and shows the last known list.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const USER = 'dncnl';
const OUT = fileURLToPath(new URL('../src/data/auto-repos.json', import.meta.url));
const URL_ = `https://api.github.com/users/${USER}/repos?type=owner&sort=created&direction=desc&per_page=100`;

try {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'portfolio-build',
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const res = await fetch(URL_, { headers, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error('unexpected response shape');

  const repos = data.map((r) => ({
    name: r.name,
    html_url: r.html_url,
    description: r.description ?? null,
    language: r.language ?? null,
    topics: Array.isArray(r.topics) ? r.topics : [],
    homepage: r.homepage || null,
    created_at: r.created_at,
    fork: Boolean(r.fork),
    archived: Boolean(r.archived),
    private: Boolean(r.private),
  }));

  writeFileSync(OUT, JSON.stringify({ fetchedAt: new Date().toISOString(), repos }, null, 2) + '\n');
  console.log(`fetch-repos: saved ${repos.length} repos`);
} catch (err) {
  console.log(`fetch-repos: keeping the existing snapshot (${err instanceof Error ? err.message : err})`);
}
