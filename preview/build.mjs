import { build } from 'esbuild';
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

mkdirSync('preview/dist', { recursive: true });
const out = await build({
  entryPoints: ['preview/entry.jsx'], bundle: true, minify: true, write: false, jsx: 'automatic', format: 'iife',
  define: { 'process.env.NODE_ENV': '"production"' },
  alias: { 'next/link': './preview/shims/link.jsx', 'next/navigation': './preview/shims/navigation.js' },
});
execSync('npx tailwindcss -i app/globals.css -o preview/dist/style.css --minify', { stdio: 'ignore' });
const assets = Object.fromEntries(['emblem.png', 'logo-full.jpg'].map((f) => [f, `data:image/${f.endsWith('png') ? 'png' : 'jpeg'};base64,` + readFileSync('public/brand/' + f).toString('base64')]));
const js = out.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
writeFileSync('preview/dist/sehat-mantra-preview.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sehat Mantra Demo</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Mukta:wght@400;600;700&family=Noto+Serif:wght@700&family=Noto+Serif+Devanagari:wght@700&display=swap">
<style>${readFileSync('preview/dist/style.css', 'utf8')}</style></head><body><div id="root"></div>
<script>window.__ASSETS__=${JSON.stringify(assets)}</script><script>${js}</script></body></html>`);
