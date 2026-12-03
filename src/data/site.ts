// Site-wide content, sourced from my resume (public/assets/Daniel_Canlapan_Resume.pdf).

export const SITE = {
  name: 'Daniel Martin Canlapan',
  email: 'danielcanlapan0402@gmail.com',
  resume: '/assets/Daniel_Canlapan_Resume.pdf',
  github: 'https://github.com/dncnl',
  linkedin: 'https://www.linkedin.com/in/daniel-martin-canlapan-1b2760380',
} as const;

export const NAV_SECTIONS = [
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const;

export const SKILL_GROUPS = [
  {
    title: 'Full-stack web development',
    body: 'Next.js (App Router), React and TypeScript front ends; RESTful APIs with Node.js, Express and PostgreSQL; automated testing with Vitest; deployment on Vercel.',
  },
  {
    title: 'Payments and e-commerce',
    body: 'Stripe Checkout, subscriptions, webhooks, the Customer Portal and refunds; headless storefronts on the Shopify Storefront API (GraphQL).',
  },
  {
    title: 'Mobile and interface design',
    body: 'Flutter mobile UI, Tkinter and CustomTkinter desktop apps, and UI prototyping in Figma.',
  },
  {
    title: 'Machine learning and data analysis',
    body: 'Predictive models, with data preprocessing and visualisation in Python.',
  },
  {
    title: 'Technical documentation',
    body: 'System documentation, architecture overviews, READMEs and literature reviews, written so the next person does not have to guess.',
  },
];

export const TOOL_GROUPS = [
  { title: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'Java', 'C#', 'C++', 'Dart'] },
  {
    title: 'Libraries and frameworks',
    items: ['Next.js', 'React', 'Tailwind CSS', 'Node.js', 'Express', 'Flutter', 'pandas', 'NumPy', 'scikit-learn', 'Seaborn', 'Tkinter'],
  },
  {
    title: 'Tools and platforms',
    items: ['Git', 'GitHub', 'VS Code', 'Vercel', 'PostgreSQL', 'Supabase', 'Stripe CLI', 'Claude Code', 'Lovable', 'Figma'],
  },
];

export const CREDENTIALS = [
  {
    title: 'Microsoft Certified: Azure Data Fundamentals (DP-900)',
    issuer: 'Microsoft',
    badge: '/assets/credentials/microsoft-azure-data-fundamentals.svg',
    href: 'https://learn.microsoft.com/en-us/users/danielcanlapan-5189/credentials/fb93d000d4abccd2',
  },
  {
    title: 'Introduction to Data Science',
    issuer: 'Cisco',
    badge: '/assets/credentials/cisco-intro-to-data-science.webp',
    href: 'https://www.credly.com/badges/95acc8ae-eb98-4e9d-9779-076f3c5820db/public_url',
  },
  {
    title: 'Introduction to Cybersecurity',
    issuer: 'Cisco',
    badge: '/assets/credentials/cisco-intro-to-cybersecurity.webp',
    href: 'https://www.credly.com/badges/c81fc21d-45e7-48a7-818b-af6fe0832e6b/public_url',
  },
];
