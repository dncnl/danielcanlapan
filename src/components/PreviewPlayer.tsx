// Loaded on demand (dynamic import) the first time a pinned project is hovered or focused,
// so Remotion never affects the initial page load.
import { Player } from '@remotion/player';
import { ProjectPreview } from '../../remotion/ProjectPreview';
import { PREVIEW, type PreviewProps } from '../../remotion/config';

export default function PreviewPlayer({ preview }: { preview: PreviewProps }) {
  return (
    <Player
      component={ProjectPreview}
      inputProps={{ ...preview, src: `/${preview.src}` }}
      compositionWidth={PREVIEW.width}
      compositionHeight={PREVIEW.height}
      fps={PREVIEW.fps}
      durationInFrames={PREVIEW.durationInFrames}
      autoPlay
      loop
      initiallyMuted
      acknowledgeRemotionLicense
      controls={false}
      clickToPlay={false}
      doubleClickToFullscreen={false}
      spaceKeyToPlayOrPause={false}
      style={{ width: '100%', height: '100%' }}
    />
  );
}
