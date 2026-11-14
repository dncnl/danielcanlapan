# Project previews (Remotion)

Short, silent, looping previews for the four pinned projects. Each is a Remotion composition
written in code and built from that project's screenshot.

On the site they play only when a visitor hovers or keyboard-focuses a pinned project on a
desktop device. Phones, tablets and anyone with "reduce motion" switched on see the still cover
image instead. Nothing from Remotion is downloaded until that first hover.

## Files

| File | Purpose |
|---|---|
| `config.ts` | Size, frame rate, length, and the list of previews (image, mode) per project |
| `ProjectPreview.tsx` | The composition: `scroll` pans a tall screenshot, `zoom` eases in on a cover |
| `Root.tsx`, `index.ts` | Registers the compositions for Remotion Studio and the CLI |
| `render-all.mjs` | Optional MP4 export of every preview |

The site-side player lives in `src/components/PreviewPlayer.tsx`.

## Edit a preview

```
npm run remotion:studio
```

This opens Remotion Studio with one composition per project (`preview-kape`, and so on).
Changes to `ProjectPreview.tsx` or `config.ts` show immediately, and the site picks up the same
code on its next build, so there is nothing to re-render for the website.

## Change or add a screenshot

1. Save the new image under `public/projects/<repo-name>/`. For a `scroll` preview use a tall
   full-page screenshot; for `zoom` a single 16:10 cover is enough.
2. Update that project's entry in `config.ts`. `imageHeight` is the image's height after scaling
   it to 1120px wide (for a 1120 x 2100 image, that is 2100).
3. To give another project a preview, add an entry keyed by its lower-case repo name.

## Export MP4 files (optional)

```
npm run remotion:render
```

Writes `out/preview-<project>.mp4`. The first run downloads a headless browser. The `out`
folder is ignored by Git.

## Limits kept on purpose

- 7 seconds per loop (the brief allows up to 8), no audio track.
- Used in one place only: the pinned project frames.
