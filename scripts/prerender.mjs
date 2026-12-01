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

const { render } = await import(path.join(ssrDir, 'entry-server.js'));
const indexPath = path.join(dist, 'index.html');
let html = await readFile(indexPath, 'utf8');

const appHtml = render();
if (!html.includes('<div id="root"></div>')) throw new Error('root container not found in index.html');
html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

const stylesheets = [...html.matchAll(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/g)];
for (const [tag, href] of stylesheets) {
  const css = await readFile(path.join(dist, href), 'utf8');
  html = html.replace(tag, () => `<style>${css}</style>`);
}

await writeFile(indexPath, html);
await rm(ssrDir, { recursive: true, force: true });
console.log(`prerendered ${appHtml.length} chars, inlined ${stylesheets.length} stylesheet(s)`);
