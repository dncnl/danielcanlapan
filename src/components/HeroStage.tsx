import { useEffect, useRef, useState } from 'react';

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * The 3D character beside the headline. The server-rendered markup is a flat CSS stand-in of the
 * same character, so the layout is complete before any JavaScript runs and stays that way if
 * WebGL is unavailable. three.js loads in its own chunk once the page is up.
 */
export function HeroStage() {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !hasWebGL()) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    import('../three/blobStage')
      .then(({ createBlobStage }) => {
        if (cancelled) return;
        dispose = createBlobStage(el, { reducedMotion, onReady: () => setReady(true) }).dispose;
      })
      .catch(() => {
        /* the CSS stand-in stays */
      });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  return (
    <div className={`hero-stage${ready ? ' is-ready' : ''}`} ref={ref} aria-hidden="true">
      <div className="stage-standin">
        <span className="standin-body" />
        <span className="standin-shadow" />
      </div>
      <p className="label stage-caption">Fig. 01 · click to say hi</p>
    </div>
  );
}
