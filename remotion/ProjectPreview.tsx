import { AbsoluteFill, Easing, Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import type { PreviewProps } from './config';

const ease = Easing.inOut(Easing.cubic);

/**
 * A silent, seamless loop built from a project's screenshot.
 * - scroll: hold, glide down the page, hold, glide back to the top.
 * - zoom: ease in slightly and back out.
 * The first and last frames are identical, so the loop has no visible seam.
 */
export function ProjectPreview({ src, mode, imageHeight }: PreviewProps) {
  const frame = useCurrentFrame();
  const { height, durationInFrames: d } = useVideoConfig();

  let transform: string;
  if (mode === 'scroll') {
    const travel = Math.max(0, imageHeight - height);
    const y = interpolate(frame, [0, d * 0.08, d * 0.55, d * 0.65, d - 1], [0, 0, travel, travel, 0], {
      easing: ease,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    transform = `translateY(${-y}px)`;
  } else {
    const scale = interpolate(frame, [0, d / 2, d - 1], [1, 1.1, 1], { easing: ease });
    transform = `scale(${scale})`;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#dededa', overflow: 'hidden' }}>
      <Img
        src={src}
        style={{ width: '100%', height: mode === 'scroll' ? imageHeight : '100%', objectFit: 'cover', objectPosition: 'top', transform, transformOrigin: 'center' }}
      />
    </AbsoluteFill>
  );
}
