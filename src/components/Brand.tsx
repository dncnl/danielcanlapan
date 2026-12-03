// Brand marks for the tools and profiles named on the site. Paths come from simple-icons (CC0)
// and are drawn in one colour (currentColor), so they follow the duotone palette in both themes.
import {
  siAnthropic,
  siChartdotjs,
  siClaude,
  siCplusplus,
  siCss,
  siDart,
  siDotnet,
  siExpress,
  siFigma,
  siFlutter,
  siGit,
  siGithub,
  siGreensock,
  siHtml5,
  siJavascript,
  siNextdotjs,
  siNodedotjs,
  siNumpy,
  siOpenjdk,
  siPandas,
  siPostgresql,
  siPwa,
  siPython,
  siReact,
  siScikitlearn,
  siShopify,
  siStripe,
  siSupabase,
  siTailwindcss,
  siTanstack,
  siTensorflow,
  siThreedotjs,
  siTypescript,
  siVercel,
  siVitest,
  siWebgl,
} from 'simple-icons';

// simple-icons no longer ships LinkedIn's mark, so it is kept here.
const LINKEDIN =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z';

/** Lower-cased tool name → SVG path on a 24px grid. */
const MARKS: Record<string, string> = {
  typescript: siTypescript.path,
  javascript: siJavascript.path,
  python: siPython.path,
  java: siOpenjdk.path,
  'c#': siDotnet.path,
  'c++': siCplusplus.path,
  dart: siDart.path,
  'next.js': siNextdotjs.path,
  react: siReact.path,
  'tailwind css': siTailwindcss.path,
  'node.js': siNodedotjs.path,
  express: siExpress.path,
  flutter: siFlutter.path,
  pandas: siPandas.path,
  numpy: siNumpy.path,
  'scikit-learn': siScikitlearn.path,
  git: siGit.path,
  github: siGithub.path,
  vercel: siVercel.path,
  postgresql: siPostgresql.path,
  supabase: siSupabase.path,
  stripe: siStripe.path,
  'stripe cli': siStripe.path,
  'claude code': siClaude.path,
  claude: siClaude.path,
  anthropic: siAnthropic.path,
  figma: siFigma.path,
  'three.js': siThreedotjs.path,
  gsap: siGreensock.path,
  webgl: siWebgl.path,
  html: siHtml5.path,
  css: siCss.path,
  'tensorflow.js': siTensorflow.path,
  pwa: siPwa.path,
  'chart.js': siChartdotjs.path,
  vitest: siVitest.path,
  'shopify storefront api': siShopify.path,
  'tanstack start': siTanstack.path,
  linkedin: LINKEDIN,
};

export const hasMark = (name: string) => name.toLowerCase() in MARKS;

/**
 * A tool's mark. Tools without one get a two-letter monogram tile, so rows of logos stay even.
 * Decorative: the tool's name is always written next to it.
 */
export function BrandMark({ name, className = 'brand' }: { name: string; className?: string }) {
  const path = MARKS[name.toLowerCase()];
  if (!path) {
    return (
      <span className={`${className} brand-mono`} aria-hidden="true">
        {name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2)}
      </span>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

/** Round monochrome badge for profile links: ink mark on a soft grey disc, inverting on hover. */
export function SocialLink({ name, href }: { name: 'GitHub' | 'LinkedIn'; href: string }) {
  return (
    <a className="social" href={href} target="_blank" rel="noreferrer" aria-label={`${name} (opens in a new tab)`}>
      <BrandMark name={name} className="social-mark" />
    </a>
  );
}
