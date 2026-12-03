// Shared settings for the project preview loops. Used by the Remotion Studio/CLI entry
// (Root.tsx) and by the site's lazy-loaded player (src/components/PreviewPlayer.tsx).

export const PREVIEW = {
  width: 1120,
  height: 700,
  fps: 30,
  durationInFrames: 210, // 7 seconds, loops seamlessly
} as const;

export type PreviewProps = {
  /** Image URL. The site passes "/projects/…"; Root.tsx wraps the same path in staticFile(). */
  src: string;
  /** "scroll" pans down a tall full-page screenshot and back; "zoom" eases in on a single cover. */
  mode: 'scroll' | 'zoom';
  /** Height of the image once scaled to the composition width (PREVIEW.width). */
  imageHeight: number;
};

/** One preview per pinned project, keyed by lower-case repo name. Paths are under /public. */
export const PREVIEWS: Record<string, PreviewProps> = {
  handoff: { src: 'projects/handoff/cover.webp', mode: 'zoom', imageHeight: 700 },
  'usuba-matcha-market': { src: 'projects/usuba-matcha-market/scroll.webp', mode: 'scroll', imageHeight: 2100 },
  kape: { src: 'projects/kape/scroll.webp', mode: 'scroll', imageHeight: 2100 },
  'auf-enrollment-assistance': { src: 'projects/auf-enrollment-assistance/scroll.webp', mode: 'scroll', imageHeight: 2100 },
};
