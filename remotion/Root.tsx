import { Composition, staticFile } from 'remotion';
import { ProjectPreview } from './ProjectPreview';
import { PREVIEW, PREVIEWS } from './config';

/** Registers one composition per pinned project for Remotion Studio and the CLI renderer. */
export function RemotionRoot() {
  return (
    <>
      {Object.entries(PREVIEWS).map(([repo, props]) => (
        <Composition
          key={repo}
          id={`preview-${repo}`}
          component={ProjectPreview}
          width={PREVIEW.width}
          height={PREVIEW.height}
          fps={PREVIEW.fps}
          durationInFrames={PREVIEW.durationInFrames}
          defaultProps={{ ...props, src: staticFile(props.src) }}
        />
      ))}
    </>
  );
}
