import { readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

globalThis.document = {
  documentElement: { classList: { contains: () => false, toggle: () => false } },
  querySelector: () => null,
};

const { loadSeed, render } = await import(path.join(ssrDir, 'entry-server.js'));
const seed = await loadSeed();
globalThis.__INCOME_SEED__ = seed;
const indexPath = path.join(dist, 'index.html');
let html = await readFile(indexPath, 'utf8');

const appHtml = render();
if (!html.includes('<div id="root"></div>')) throw new Error('root container not found in index.html');
html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
const seedJson = JSON.stringify(seed).replace(/</g, '\\u003c');
html = html.replace('</head>', () => `<script>window.__INCOME_SEED__=${seedJson}</script></head>`);

const stylesheets = [...html.matchAll(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/g)];
for (const [tag, href] of stylesheets) {
  const css = await readFile(path.join(dist, href), 'utf8');
  html = html.replace(tag, () => `<style>${css}</style>`);
}

const entryScript = html.match(/<script type="module" crossorigin src="(\/assets\/[^"]+\.js)"><\/script>/);
if (!entryScript) throw new Error('entry script not found in index.html');
html = html.replace(
  entryScript[0],
  () => `<script type="module">requestAnimationFrame(() => setTimeout(() => import('${entryScript[1]}')));</script>`,
);

await writeFile(indexPath, html);
await rm(ssrDir, { recursive: true, force: true });
console.log(`prerendered ${appHtml.length} chars, seeded ${Object.keys(seed).join(', ') || 'nothing'}, inlined ${stylesheets.length} stylesheet(s)`);
