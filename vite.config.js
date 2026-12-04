import { defineConfig } from 'vite';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const BASE = '/kestrel/';
const r = (p) => resolve(import.meta.dirname, p);

// Every index.html in the tree (plus 404.html) is a page: hand-built ones and those rendered by tools/gen_cms.py.
function pages(dir = '') {
  const skip = new Set(['node_modules', 'dist', 'public', 'src', 'partials', 'tools', 'cms', 'lh', 'deliverables', '.git']);
  const out = [];
  for (const name of readdirSync(r(dir || '.'))) {
    const rel = dir ? `${dir}/${name}` : name;
    if (skip.has(name)) continue;
    if (statSync(r(rel)).isDirectory()) out.push(...pages(rel));
    else if (name === 'index.html' || rel === '404.html') out.push(rel);
  }
  return out;
}

// Webflow-style "symbols": shared nav/footer partials injected at build time.
// <!-- @include nav --> pulls partials/nav.html; %BASE% becomes the site base path.
// data-current="pricing" on <body> marks the active nav link.
function partials() {
  return {
    name: 'kestrel-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const current = (html.match(/data-current="([^"]+)"/) || [])[1] || '';
        return html
          .replace(/<!--\s*@include (\w[\w-]*)\s*-->/g, (_, name) => readFileSync(r(`partials/${name}.html`), 'utf8'))
          .replace(/data-nav="([^"]+)"/g, (m, key) => (key === current ? `${m} aria-current="page"` : m))
          .replaceAll('%BASE%', BASE);
      },
    },
  };
}

// Inline the (single, ~11 KB gzip) stylesheet into every page: no render-blocking CSS request.
function inlineCss() {
  return {
    name: 'kestrel-inline-css',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        return html.replace(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/g, (m, href) => {
          const file = href.replace(BASE, '');
          const asset = ctx.bundle[file];
          return asset ? `<style>${asset.source}</style>` : m;
        });
      },
    },
  };
}

export default defineConfig({
  base: BASE,
  plugins: [partials(), inlineCss()],
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    rollupOptions: {
      input: Object.fromEntries(pages().map((f) => [f.replace(/\/?index\.html$|\.html$/, '').replaceAll('/', '-') || 'home', r(f)])),

    },
  },
});
