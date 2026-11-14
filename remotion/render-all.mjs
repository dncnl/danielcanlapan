// Optional: export every project preview as an MP4 into ./out (for sharing or social posts).
// The site itself does not need these files; it plays the compositions live with
// @remotion/player. Usage: npm run remotion:render
import { spawnSync } from 'node:child_process';

const ids = ['handoff', 'usuba-matcha-market', 'kape', 'auf-enrollment-assistance'];

for (const id of ids) {
  const args = ['remotion', 'render', 'remotion/index.ts', `preview-${id}`, `out/preview-${id}.mp4`, '--muted'];
  const result = spawnSync('npx', args, { stdio: 'inherit', shell: true });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
