// Runs after both Vite builds: renders the app to HTML with the server bundle, writes it into
// dist/index.html with font preloads, then removes the temporary server bundle.
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const htmlPath = `${root}dist/index.html`;
const marker = '<div id="root"></div>';

const { render } = await import(pathToFileURL(`${root}dist-ssr/entry-server.js`).href);
const template = readFileSync(htmlPath, 'utf8');
if (!template.includes(marker)) throw new Error('prerender: root marker not found in dist/index.html');

// Preload the fonts used above the fold so the headline does not shift when they arrive.
const assets = readdirSync(`${root}dist/assets`);
const preloads = ['bricolage-grotesque-latin-wght-normal', 'gloock-latin-400-normal', 'hanken-grotesk-latin-wght-normal']
  .map((prefix) => assets.find((f) => f.startsWith(prefix) && f.endsWith('.woff2')))
  .filter(Boolean)
  .map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`)
  .join('\n    ');

const html = template
  .replace(marker, `<div id="root">${render()}</div>`)
  .replace('</title>', `</title>\n    ${preloads}`);
writeFileSync(htmlPath, html);
rmSync(`${root}dist-ssr`, { recursive: true, force: true });
console.log('prerender: wrote dist/index.html');
