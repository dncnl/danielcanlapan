// Hand-written project entries, sourced from my resume and each repo's README.
// The order here is the fallback order for anything not listed in `pinned`
// (see projects.config.ts).

export interface Project {
  /** GitHub repo name; used for pinning and for de-duplicating auto-listed repos. */
  repo: string;
  title: string;
  tagline: string;
  summary: string;
  role: string;
  context: string;
  year: string;
  tags: string[];
  repoUrl: string;
  liveUrl?: string;
  /** Path under /public. */
  cover: string;
  /** Extra disclaimer or outcome shown under the summary. */
  note?: string;
}

export const PROJECTS: Project[] = [
  {
    repo: 'handoff',
    title: 'Handoff',
    tagline: 'A 3D, hand-led portfolio experience',
    summary:
      'A rigged 3D hand reaches out; hold to shake it and fragments assemble into a screen that carries the portfolio across five sections, the hand changing pose for each. Three.js with custom shaders and lazy-loaded bloom, GSAP timelines, and a quality tier that drops effects when the frame rate falls. Strict TypeScript on Vite, with touch, keyboard and reduced-motion paths.',
    role: 'Solo developer: design, 3D, motion and build',
    context: 'Personal project',
    year: '2026',
    tags: ['TypeScript', 'Three.js', 'GSAP', 'WebGL'],
    repoUrl: 'https://github.com/dncnl/handoff',
    liveUrl: 'https://handoff-kappa-one.vercel.app',
    cover: '/projects/handoff/cover.webp',
  },
  {
    repo: 'help-desk-lite',
    title: 'Help Desk Lite',
    tagline: 'Logging and prioritising IT support tickets',
    summary:
      'Staff pick a category and get three fixes to try first; anything still broken becomes a ticket, prioritised P1 to P4 from impact and urgency and moved across an Open, In progress and Resolved board. Plain HTML, CSS and vanilla JavaScript modules with no framework or build step: accessible, responsive, saved in localStorage, and documented with a plain-language user guide and a technical reference.',
    role: 'Solo developer: planning, build, testing and documentation',
    context: 'Work sample for an IT internship application',
    year: '2026',
    tags: ['JavaScript', 'HTML', 'CSS', 'Accessibility'],
    repoUrl: 'https://github.com/dncnl/help-desk-lite',
    liveUrl: 'https://help-desk-lite-six.vercel.app',
    cover: '/projects/help-desk-lite/cover.webp',
    note: "An unofficial design study inspired by The Back Room Offshoring Inc.'s visual identity; not affiliated with or endorsed by them.",
  },
  {
    repo: 'AUF-Enrollment-Assistance',
    title: 'AUF Enrollment Assistance',
    tagline: 'AI answers for new students',
    summary:
      'New Angeles University Foundation students type a question, or tap a quick pick, and MobileBERT QnA pulls the exact answer from the official enrollment guidelines, showing its confidence and highlighting the source sentence. It runs fully in the browser on TensorFlow.js with self-hosted weights, beside a seven-step enrollment timeline with progress tracking, campus wayfinding and FAQs.',
    role: 'Main developer: UI, build and MobileBERT integration',
    context: 'Class project for PTF50, Web-Based AI Development',
    year: '2026',
    tags: ['JavaScript', 'TensorFlow.js', 'MobileBERT', 'Accessibility'],
    repoUrl: 'https://github.com/dncnl/AUF-Enrollment-Assistance',
    liveUrl: 'https://auf-enrollassist.vercel.app',
    cover: '/projects/auf-enrollment-assistance/cover.webp',
    note: 'A class project; not an official Angeles University Foundation service.',
  },
  {
    repo: 'kalinga',
    title: 'Kalinga',
    tagline: 'An AI care companion for migrant caregivers',
    summary:
      'I helped scope the problem, stakeholders and MVP, then designed and built the front end of the multi-screen Flutter app: onboarding, patient profiles, daily check-ins, medication tracking and emergency help, multilingual and offline-first.',
    role: 'Frontend developer and planning contributor',
    context: 'Taiwan Presidential Hackathon, International Track',
    year: '2026',
    tags: ['Flutter', 'Dart', 'UI/UX', 'Figma'],
    repoUrl: 'https://github.com/dncnl/kalinga',
    cover: '/projects/kalinga/cover.webp',
    note: 'Built as an initial submission for the Presidential Hackathon.',
  },
  {
    repo: 'kain-enactus-2026',
    title: 'Kain',
    tagline: 'A budget-to-meal-plan app for Filipino families',
    summary:
      'Enter a food budget and household size; Kain runs local recipes through a bounded-knapsack solver to return the most nutritious plan that fits, with an exact shopping list and a chart of daily nutrition coverage. Fully client-side and offline-capable: no server, and no network needed after the first load.',
    role: 'Developer, planning and documentation',
    context: 'Enactus Philippines National Competition 2026, Early-Stage Project Track',
    year: '2026',
    tags: ['JavaScript', 'PWA', 'Tailwind CSS', 'Chart.js'],
    repoUrl: 'https://github.com/dncnl/kain-enactus-2026',
    liveUrl: 'https://kain-enactus.vercel.app',
    cover: '/projects/kain-enactus-2026/cover.webp',
    note: 'Our team placed in the Top 30 out of 200+ higher education institutions nationwide.',
  },
  {
    repo: 'usuba-matcha-market',
    title: 'Usuba Matcha Market',
    tagline: 'A headless Shopify storefront for a made-up matcha brand',
    summary:
      'A mobile-first demo store that loads products, variants and collections from Shopify through the Storefront API (GraphQL), with a persisted cart and Shopify checkout. I designed the calm, premium brand, tested the store logic with Vitest, and built it with Lovable (AI-assisted).',
    role: 'Solo developer',
    context: 'Personal project',
    year: '2026',
    tags: ['React', 'TypeScript', 'TanStack Start', 'Shopify Storefront API', 'Tailwind CSS'],
    repoUrl: 'https://github.com/dncnl/usuba-matcha-market',
    liveUrl: 'https://usuba-matcha-market.lovable.app',
    cover: '/projects/usuba-matcha-market/cover.webp',
    note: 'Demo store for portfolio purposes. Not a real business.',
  },
  {
    repo: 'Kape',
    title: 'Kape',
    tagline: 'A creator support and membership page, paid through Stripe',
    summary:
      'A "Buy Me a Coffee" style app for Filipino creators. A visitor picks 1, 3 or 5 coffees, leaves a note and pays with Stripe Checkout; signed webhooks put the note on the supporter wall seconds later. Supporters can join a monthly membership and manage it in the Stripe Customer Portal, and the creator gets a password-protected dashboard with earnings and a 30-day chart. Prices live on the server and 65 Vitest tests cover pricing, webhooks and API routes.',
    role: 'Solo developer: design and build',
    context: 'Personal project',
    year: '2026',
    tags: ['Next.js', 'TypeScript', 'Stripe', 'Tailwind CSS', 'Vitest'],
    repoUrl: 'https://github.com/dncnl/Kape',
    liveUrl: 'https://kape-weld.vercel.app',
    cover: '/projects/kape/cover.webp',
    note: 'Payments run in a Stripe sandbox only; the demo creator is fictional.',
  },
];
