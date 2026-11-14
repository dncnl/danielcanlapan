# Daniel Martin Canlapan: portfolio

My personal portfolio: a single scrolling page with my projects, skills, background and
contact details, with content taken from my resume.

Live at [danielcanlapan.vercel.app](https://danielcanlapan.vercel.app).

## Stack

- **Vite + React + TypeScript**, pre-rendered to static HTML at build time and hydrated in the
  browser.
- **Plain CSS** driven by one token file (`src/styles/tokens.css`).
- **Remotion** (`@remotion/player`) for the hover previews on pinned projects, loaded on demand.
- **Vitest** for the project-list logic, **ESLint** for linting.
- Hosted on **Vercel**.

## Run it

```
npm install
npm run dev        # local development server
npm run build      # fetch repos, type-check, build, pre-render into dist/
npm run preview    # serve the production build
npm test           # unit tests
npm run lint
```

## Layout

| Path | What it is |
|---|---|
| `index.html` | Page shell, meta tags, and the script that applies the saved theme before first paint |
| `src/styles/tokens.css` | Design tokens: colour (both themes), type, spacing, shape, motion |
| `src/styles/site.css` | All component styles, written against the tokens |
| `src/components/` | One file per section: `Nav`, `Hero`, `Projects`, `Skills`, `About`, `Contact` |
| `src/data/site.ts` | Name, links, skills and certifications |
| `src/data/projects.ts` | Hand-written project entries |
| `src/data/projects.config.ts` | Pinned order, auto-listing cutoff and exclusions |
| `src/data/auto-repos.json` | Snapshot of my public repos, refreshed on every build |
| `src/lib/projects.ts` | Pure ordering and filtering functions (unit tested) |
| `scripts/fetch-repos.mjs` | Build step that refreshes `auto-repos.json` from the GitHub API |
| `scripts/prerender.mjs` | Build step that writes the rendered HTML into `dist/index.html` |
| `remotion/` | Preview compositions, with their own [README](remotion/README.md) |
| `public/` | Resume PDF, favicons, portrait, badges and project images |

## Editing the project list

Everything is controlled from `src/data/projects.config.ts`:

- **`pinned`**: repo names shown first, in exactly this order. Reorder by editing the array.
  Every other hand-written project follows in the order it appears in `projects.ts`.
- **`AUTO_REPO_CUTOFF`**: public repos created on or after this date are listed automatically
  after the hand-written projects, newest first.
- **`excludeRepos`**: repo names that should never be listed automatically.
- **`NEW_BADGE_DAYS`**: how long an auto-listed repo keeps its "New" badge.

Auto-listing always skips forks, archived and private repos, the profile README repo, and any
repo that already has a hand-written entry.

To give an auto-listed repo a proper write-up and cover image, add an entry for it in
`src/data/projects.ts`; it then stops being auto-listed.

## How new repos reach the site

The repo list is fetched **at build time**, not in the visitor's browser. The site is static,
so this keeps the page fast, avoids GitHub's 60-requests-per-hour limit for visitors, and keeps
any token on the build server.

- `npm run build` runs `scripts/fetch-repos.mjs` first. If GitHub is unreachable or rate-limits
  the request, the script keeps the committed snapshot and the build carries on.
- `.github/workflows/daily-rebuild.yml` triggers a Vercel deploy once a day so new repos appear
  and "New" badges expire without a push. It needs one repository secret,
  `VERCEL_DEPLOY_HOOK_URL` (create a Deploy Hook in the Vercel project settings).
- Optional: set `GITHUB_TOKEN` in the Vercel project's environment variables to raise the rate
  limit. It is only read by the build script.

## Design notes

- **Palette**: mostly duotone, bone white and soft black, with one neon green highlight. On
  light surfaces the neon is only a fill behind dark text; a deep green handles text links.
- **Type**: Bricolage Grotesque for headings, Gloock for accent words, Hanken Grotesk for body
  text and Martian Mono for small labels. All self-hosted through Fontsource.
- **Signature**: design-tool touches. A phrase in the headline is highlighted like selected
  text beside a blinking caret, and hovering a project "selects" its frame.
- **Shape**: square frames and images, pill-shaped buttons. No divider lines or card borders.
- **Motion**: only the headline highlight, hover feedback and the project previews. Everything
  is switched off for visitors who ask their device to reduce motion.
