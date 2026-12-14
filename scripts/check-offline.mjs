import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import { navigationPolicy, OFFLINE_QUERY } from './navigation-policy.mjs';
const dataURL = source => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const transpile = file => ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
const removeParams = dataURL(transpile('node_modules/workbox-precaching/src/utils/removeIgnoredSearchParams.ts').replace(/import ['"][^'"]+['"];?/g, ''));
const variations = transpile('node_modules/workbox-precaching/src/utils/generateURLVariations.ts').replace(/from ['"]\.\/removeIgnoredSearchParams.js['"]/g, `from '${removeParams}'`).replace(/import ['"][^'"]+['"];?/g, '');
const { generateURLVariations } = await import(dataURL(variations));
const { workboxOptions } = await import(dataURL(transpile('pwa.config.ts')));
globalThis.location = { href: 'https://conversordeletrasbonitas.org/sw.js' };
try {
  const sw = fs.readFileSync('dist/sw.js', 'utf8');
  assert.match(sw, /ignoreURLParametersMatching:/, 'Final worker must use the configured parameter matching');
  const manifest = JSON.parse(sw.match(/precacheAndRoute\((\[[\s\S]*?\]),/)[1].replace(/\b(url|revision):/g, '"$1":'));
  const cached = new Set(manifest.map(entry => new URL(entry.url, location.href).href));
  const matches = route => [...generateURLVariations(new URL(route, location.href).href, workboxOptions)].some(url => cached.has(url));
  const pages = JSON.parse(fs.readFileSync('scripts/fixtures/seo-baseline.json', 'utf8'));
  const policy = navigationPolicy(pages.map(page => page.route));
  for (const page of pages) {
    const alias = page.route + OFFLINE_QUERY;
    assert.ok(matches(alias), `Offline snapshot ${page.route}`);
    assert.ok(!matches(page.route), `Online navigation must not be cache-first: ${page.route}`);
    assert.ok(!matches(`${page.route}?q=Elegante&utm_source=test`), `Online query must not be cache-first: ${page.route}`);
    const rule = policy.runtimeCaching.find(item => item.options.precacheFallback.fallbackURL === alias);
    assert.equal(rule.handler, 'NetworkOnly');
    assert.ok(rule.urlPattern.test(new URL(page.route + '?q=Elegante', location.href).href));
    assert.ok(!rule.urlPattern.test('https://unrelated.example' + page.route));
    assert.ok(sw.includes(JSON.stringify(alias)), `Generated worker fallback ${alias}`);
  }
  for (const route of ['/favicon.ico?v=2', '/logo.svg?v=5', '/apple-touch-icon.png?v=2']) assert.ok(matches(route), route);
  for (const file of fs.readdirSync('dist/assets').filter(file => file.endsWith('.woff2'))) assert.ok(matches(`/assets/${file}`), `Offline font ${file}`);
  assert.ok(!matches('/__missing_page__'), 'Do not turn unknown URLs into the homepage');
  assert.equal(workboxOptions.navigateFallback, undefined);
  console.log(`Verified separate offline snapshots and network navigation rules for ${pages.length} pages and versioned icons.`);
} finally { delete globalThis.location; }
