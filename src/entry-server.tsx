// Build-time only: renders the page to HTML so visitors (and search engines) get real content
// before any JavaScript runs. Used by scripts/prerender.mjs.
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';

export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
