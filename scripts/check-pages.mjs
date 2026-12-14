import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { criticalCSS } from './critical-css.mjs';

const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const sitemapDates = new Map([...sitemap.matchAll(/<url>([^]*?)<\/url>/g)].map(match => [new URL(match[1].match(/<loc>([^<]+)<\/loc>/)[1]).pathname, match[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]]));
const visualExamples = new Map([["/moldes-de-letras-para-imprimir","A"],["/generador-de-firmas-bonitas","Sofía Morales"],["/generador-de-texto-curvo","MI TEXTO CURVO"]]);
const titles = new Set();
const crawlLinks = new Map();
const manifest = JSON.parse(fs.readFileSync('dist/.vite/manifest.json', 'utf8'));
const fontCSS = fs.readFileSync('fonts.css', 'utf8');
const fontFaces = [...fontCSS.matchAll(/@font-face\s*\{([^}]+)\}/g)].map(match => match[1]);
assert.equal(fontFaces.length, 34, 'Preserve all original Google Fonts subsets and weights');
for (const face of fontFaces) {
  assert.match(face, /font-display: swap/);
  assert.match(face, /src: url\((?:https:\/\/fonts\.gstatic\.com\/[^)]+|\/assets\/(?:inter|outfit)-(?:latin|latin-ext|cyrillic)-[a-f0-9]{12})\.woff2\)/);
  assert.match(face, /unicode-range:/);
}
for (const [family, hash] of [
  ['inter', '3100e775e8616cd2611beecfa23a4263d7037586789b43f035236a2e6fbd4c62'],
  ['outfit', '6c18d579fd87c3776be068b762cbc83fde3acb543d49eabd3ade842eb987e887'],
]) {
  const file = `/assets/${family}-latin-${hash.slice(0, 12)}.woff2`;
  const bytes = fs.readFileSync(`dist${file}`);
  assert.equal(bytes.toString('ascii', 0, 4), 'wOF2', `Valid local ${family} font`);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), hash, `Unmodified original ${family} font`);
  assert.ok(fontCSS.includes(file), `Use local ${family} font`);
  assert.match(fs.readFileSync(`dist/licenses/${family}-OFL.txt`, 'utf8'), /SIL OPEN FONT LICENSE Version 1.1/);
}
for (const [subset, hash] of [
  ['cyrillic', '71d5ee93cc1e9f1d520a3a8b66456de18c7879d8df09d57fcd2eaff75fef0075'],
  ['latin-ext', '5c66f9e07e90c6d4ac4922cc68d60de26c17b1858e677fb5e603fce3952b3ff2'],
]) {
  const file = `/assets/inter-${subset}-${hash.slice(0, 12)}.woff2`;
  assert.equal(createHash('sha256').update(fs.readFileSync(`dist${file}`)).digest('hex'), hash, `Original Inter ${subset} font`);
  assert.ok(fontCSS.includes(file));
}
for (const url of urls) {
  const route = new URL(url).pathname;
  const html = fs.readFileSync(path.join('dist', route === '/' ? 'index.html' : `${route}.html`), 'utf8');
  assert.ok(!/[\u0000\uFFFD]/u.test(html), `No corrupt Unicode in prerendered page: ${route}`);
  assert.doesNotMatch(html, /5gvci\.com|effectivecpmnetwork\.com|monetag|adsterra/i, `No removed advertising providers: ${route}`);
  assert.equal((html.match(/adsbygoogle\.js\?client=ca-pub-1528586776567779/g) || []).length, 1, `Preserve one AdSense loader: ${route}`);
  assert.match(html.match(/<head>([^]*?)<\/head>/)?.[1] || '', /<script async src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-1528586776567779"\s+crossorigin="anonymous"><\/script>/, `AdSense remains in the head: ${route}`);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `H1: ${route}`);
  const title = html.match(/<title[^>]*>([^]*?)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title), `Unique title: ${route}`);
  titles.add(title);
  const canonical = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/);
  assert.equal(canonical?.[1], url.replace(/\/$/, '') + (route === '/' ? '/' : ''), `Canonical: ${route}`);
  assert.match(html, /name="description"[^>]+content="[^\"]+"/, `Description: ${route}`);
  assert.ok(html.includes('property="og:image"'), `Share image: ${route}`);
  assert.ok(html.includes('data-prerendered="true"'), `Initial content: ${route}`);
  assert.ok(!html.includes('fonts.googleapis.com'), `No render-blocking font stylesheet: ${route}`);
  assert.ok(!/<link[^>]+rel="stylesheet"/.test(html.replace(/<noscript>[^]*?<\/noscript>/g, '')), `No blocking stylesheet before first paint: ${route}`);
  const styleStart = html.indexOf('<style data-critical-styles>');
  const entryStart = html.search(/<script\b[^>]*type="module"[^>]*src="\/assets\//);
  const adsStart = html.indexOf('<script async src="https://pagead2.googlesyndication.com/');
  assert.ok(styleStart >= 0 && styleStart < entryStart && entryStart < adsStart, `Critical styles and app before ads: ${route}`);
  assert.ok(html.indexOf('rel="modulepreload"') < adsStart, `Route modules discoverable before ads: ${route}`);
  const inlineCSS = html.match(/<style data-critical-styles>([^]*?)<\/style>/)?.[1];
  assert.match(inlineCSS, /\.site-ambient-background/, `Decorative background styles are available at first paint: ${route}`);
  assert.doesNotMatch(html, /class="[^"]*\banimate-blob\b/, `No animated background layers at first paint: ${route}`);
  if (['/moldes-de-letras-para-imprimir', '/generador-de-firmas-bonitas', '/generador-de-texto-curvo'].includes(route)) {
    assert.match(inlineCSS, /\.graphic-preview\s*>\s*svg/, `Responsive preview styles available before hydration: ${route}`);
  }
  const builtCSS = manifest['index.html'].css.map(file => fs.readFileSync(path.join('dist', file), 'utf8')).join('');
  const initialContent = html.slice(html.indexOf('<div id="root"'), html.lastIndexOf('</div>') + 6);
  assert.equal(inlineCSS, criticalCSS(builtCSS, initialContent), `Initial styles match compiled rules: ${route}`);
  for (const file of manifest['index.html'].css) {
    assert.ok(html.includes(`rel="preload" as="style" href="/${file}" fetchpriority="low" onload="this.onload=null;this.rel='stylesheet'"`), `Complete stylesheet loads asynchronously: ${route}`);
    assert.ok(html.includes(`<noscript><link rel="stylesheet" href="/${file}"></noscript>`), `Styles without JavaScript: ${route}`);
  }
  const fontPreloads = [...html.matchAll(/<link[^>]+rel="preload"[^>]+as="font"[^>]+href="([^"]+)"[^>]+crossorigin/g)].map(match => match[1]);
  assert.equal(fontPreloads.length, 2, `Preload only this page's first-screen font subsets: ${route}`);
  for (const font of fontPreloads) assert.ok(inlineCSS.includes(font), `Preload matches the existing font: ${route}`);
  const preloads = [...html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="([^"]+)"/g)].map(match => match[1]);
  const routeChunks = preloads.filter(file => Object.entries(manifest).some(([key, entry]) => key.startsWith('pages/') && `/${entry.file}` === file));
  assert.equal(routeChunks.length, 1, `Preload only the current page module: ${route}`);
  const pageName = applicationPageName(route);
  if (pageName === 'GeneratorPage') {
    assert.equal((html.match(/aria-label="Copiar estilo de letra /g) || []).length, 12, `Only the first 12 style cards are prerendered: ${route}`);
    for (const icon of ['copy', 'star', 'download']) {
      assert.equal(html.split(`id="font-card-${icon}"`).length - 1, 1, `Single sprite symbol for ${icon}: ${route}`);
      assert.equal(html.split(`href="#font-card-${icon}"`).length - 1, 12, `Each prerendered card uses the ${icon} symbol: ${route}`);
    }
  }
  assert.equal(routeChunks[0], `/${manifest[`pages/${pageName}.tsx`].file}`, `Correct page module: ${route}`);
  assert.ok(!html.includes('aggregateRating'), `No simulated rating: ${route}`);
  assert.ok(!html.includes('basado en 2450'), `No simulated votes: ${route}`);
  const entities = [];
  const references = [];
  const inspectSchema = value => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) return value.forEach(inspectSchema);
    if (value['@id']) {
      if (value['@type']) entities.push(value);
      else references.push(value['@id']);
    }
    Object.values(value).forEach(inspectSchema);
  };
  for (const script of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)) inspectSchema(JSON.parse(script[1]));
  const siteUrl = 'https://conversordeletrasbonitas.org';
  const website = entities.filter(entity => entity['@type'] === 'WebSite');
  assert.equal(website.length, 1, `Single website identity: ${route}`);
  assert.equal(website[0]['@id'], `${siteUrl}/#website`);
  assert.equal(website[0].inLanguage, 'es');
  assert.equal(website[0].publisher['@id'], `${siteUrl}/#organization`);
  const organization = entities.find(entity => entity['@id'] === `${siteUrl}/#organization`);
  assert.equal(organization?.name, 'LetrasPro', `Publisher: ${route}`);
  assert.equal(website[0].name, organization.name, `Consistent brand identity: ${route}`);
  assert.match(html, /<meta\b(?=[^>]*\bproperty="og:site_name")(?=[^>]*\bcontent="LetrasPro")[^>]*>/, `Social brand identity: ${route}`);
  assert.deepEqual(organization.sameAs, ['https://github.com/garrison2025/LetrasPro']);
  for (const trustRoute of ['/sobre-nosotros', '/contacto', '/politica-de-privacidad', '/terminos-y-condiciones']) {
    assert.ok(html.includes(`href="${trustRoute}"`), `Public information link ${trustRoute}: ${route}`);
  }
  assert.ok(fs.existsSync(path.join('dist', new URL(organization.logo.url).pathname)), `Publisher logo: ${route}`);
  const webpage = entities.find(entity => entity['@id'] === `${canonical[1]}#webpage`);
  assert.equal(webpage?.url, canonical[1], `Page identity matches canonical: ${route}`);
  assert.equal(webpage.inLanguage, 'es');
  assert.equal(webpage.isPartOf['@id'], website[0]['@id']);
  for (const reference of references) assert.ok(entities.some(entity => entity['@id'] === reference), `Resolved schema reference ${reference}: ${route}`);
  const visualExample = visualExamples.get(route);
  if (visualExample) {
    const exampleSection = html.match(/id="ejemplo-exportacion"[\s\S]*?<\/section>/)?.[0];
    const preview = html.match(/class="graphic-preview[^"]*"[^>]*>\s*<svg[\s\S]*?<\/svg>/)?.[0];
    assert.ok(exampleSection?.includes(`<strong>${visualExample}</strong>`), `Initial-HTML export example: ${route}`);
    assert.ok(preview?.includes(`>${visualExample}</`), `Export example matches the initial SVG preview: ${route}`);
  }
  const application = entities.find(entity => entity['@type'] === 'WebApplication');
  if (application) {
    assert.equal(application.url, canonical[1], `Application canonical: ${route}`);
    assert.equal(application.mainEntityOfPage['@id'], webpage['@id']);
    assert.equal(webpage.mainEntity['@id'], application['@id']);
    assert.equal(application.publisher['@id'], organization['@id']);
    assert.equal(application.offers.price, '0');
    assert.ok(application.featureList?.length, `Real application capabilities: ${route}`);
  }
  if (pageName === 'GeneratorPage') {
    assert.ok(application, `Generator application entity: ${route}`);
    assert.match(html, /data-generated-comparison="[1-3]"/, `Real generated comparison: ${route}`);
    assert.equal(html.includes('data-general-usage-tips="true"'), route === '/', `General tips are homepage-only: ${route}`);
    assert.match(html, /id="note-text"/, `Local notes remain available: ${route}`);
    assert.equal(html.includes('data-nick-ideas="true"'), route === '/nicks-para-free-fire', `Ready nick ideas scoped to Free Fire: ${route}`);
    if (route === '/nicks-para-free-fire') assert.equal((html.match(/data-ready-nick=/g)||[]).length,6,'Six real initial nick ideas');
    assert.ok((html.match(/data-comparison-row=/g) || []).length >= 1, `Visible conversion rows: ${route}`);
    assert.ok(html.includes('href="https://www.unicode.org/faq/ligature_digraph.html"'), `Unicode presentation guidance: ${route}`);
    if (application.dateModified) assert.equal(application.dateModified, sitemapDates.get(route), `WebApplication date matches sitemap: ${route}`);
    assert.equal(application.publisher['@id'], organization['@id']);
    assert.equal(webpage.author?.['@id'], `${siteUrl}/sobre-nosotros#equipo-editorial`);
    assert.equal(webpage.dateModified, sitemapDates.get(route), `Review date matches sitemap: ${route}`);
    assert.equal(webpage.citation, 'https://www.unicode.org/faq/font_keyboard.html');
    assert.match(html, /<h1[\s\S]*?<\/h1>\s*<p\b[^>]*\bid="respuesta-rapida"/, `Direct answer after H1: ${route}`);
    assert.ok(html.toLowerCase().includes(`datetime="${webpage.dateModified}"`), `Visible review date: ${route}`);
    assert.equal(webpage.mainEntity['@id'], application['@id']);
    assert.match(html, /id="ejemplo-conversion"/, `Visible usage explanation: ${route}`);
    const faq = entities.find(entity => entity['@type'] === 'FAQPage');
    if (faq) {
      for (const [index] of faq.mainEntity.entries()) {
        assert.match(html, new RegExp(`id="faq-answer-${index}"[^>]*>\\s*<p[^>]*>[^<]+`), `Initial-HTML FAQ answer ${index + 1}: ${route}`);
      }
    }
    assert.match(html, /data-conversion-example[^>]*>[^<]+<\/dd>/, `Real initial-HTML conversion: ${route}`);
    assert.ok(html.includes('href="https://www.unicode.org/faq/font_keyboard.html"'), `Primary technical source: ${route}`);
    assert.ok(html.includes('href="/sobre-nosotros#equipo-editorial"'), `Editorial attribution: ${route}`);
  }
  if (['RepeaterPage','GlitchPage','InvisibleTextPage','FlipTextPage','BigTextPage','PrintableLettersPage','SignaturePage','CurvedTextPage','SmallLettersPage','SymbolsPage','StyleComposerPage','RareLettersPage','CholasPage','DecoratedPage','BoldPage'].includes(pageName)) assert.ok(application, `Utility application entity: ${route}`);
  if (route === '/letras-cholas') {assert.equal((html.match(/data-alphabet-glyph=/g)||[]).length,64,'Complete Spanish upper/lower alphabet and digits');assert.match(html,/data-cholas-result/);}
  if (route === '/letras-cursivas') assert.equal((html.match(/data-alphabet-glyph=/g)||[]).length,64,'Complete cursive alphabet and digits');
  if (route === '/letras-decoradas') assert.match(html,/id="decorated-result"/);
  if (route === '/letras-negritas') assert.equal((html.match(/data-bold-result=/g)||[]).length,4,'Four actual bold results');
  const article = entities.find(entity => entity['@type'] === 'BlogPosting');
  if (article) {
    assert.match(html, /data-article-summary[^>]*>[^<]+<\/p>/, `Crawlable article summary: ${route}`);
    assert.equal(article.author['@id'], `${siteUrl}/sobre-nosotros#equipo-editorial`);
    assert.equal(article.publisher['@id'], organization['@id']);
    assert.equal(webpage.mainEntity['@id'], article['@id']);
    assert.equal(sitemapDates.get(route), article.dateModified, `Sitemap matches the article review date: ${route}`);
    const reviewDate = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
      .format(new Date(`${article.dateModified}T00:00:00Z`));
    assert.ok(html.replace(/<!--[^]*?-->/g, '').includes(`Actualización de contenido: ${reviewDate}`), `Visible review date: ${route}`);
    assert.ok([...html.matchAll(/<a\s[^>]*>/g)].some(([anchor]) => anchor.includes('href="/sobre-nosotros#equipo-editorial"') && anchor.includes('rel="author"')), `Visible author link: ${route}`);
  }
  for (const link of html.matchAll(/href="(\/[^"?#]*)/g)) {
    const target = link[1];
    if (target.startsWith('//')) continue;
    assert.ok(fs.existsSync(path.join('dist', target)) || fs.existsSync(path.join('dist', `${target}.html`)), `Local link ${target} from ${route}`);
  }
  crawlLinks.set(route, [...html.matchAll(/<a[^>]+href="(\/[^"?#]*)/g)].map(match => match[1]));
}
assert.equal(urls.length, 42);
const homeHtml = fs.readFileSync('dist/index.html', 'utf8');
assert.match(homeHtml, /data-tool-directory="true"/, 'Homepage exposes the tool directory in initial HTML');
assert.match(homeHtml, /Nombres personalizados para copiar y pegar/, 'Homepage exposes the name-design intent in initial HTML');
assert.match(homeHtml, /María LS\./, 'Homepage explains abbreviated-name output');
for (const route of urls.map(url => new URL(url).pathname).filter(route => route !== '/' && !route.startsWith('/blog') && !['/sobre-nosotros','/contacto','/politica-de-privacidad','/terminos-y-condiciones'].includes(route))) {
  assert.ok(crawlLinks.get('/').includes(route), `Direct homepage tool link: ${route}`);
}
const reached = new Set();
const pending = ['/'];
while (pending.length) {
  const route = pending.pop();
  if (reached.has(route)) continue;
  reached.add(route);
  pending.push(...(crawlLinks.get(route) || []).filter(target => crawlLinks.has(target)));
}
for (const route of crawlLinks.keys()) assert.ok(reached.has(route), `Reachable from homepage: ${route}`);
assert.ok(fs.readFileSync('dist/sobre-nosotros.html', 'utf8').includes('id="equipo-editorial"'), 'Author destination exists');
const notFound = fs.readFileSync('dist/404.html','utf8');
assert.doesNotMatch(notFound, /5gvci\.com|effectivecpmnetwork\.com|monetag|adsterra/i, 'No removed advertising providers on 404');
assert.equal(fs.readFileSync('dist/ads.txt', 'utf8').trim(), 'google.com, pub-1528586776567779, DIRECT, f08c47fec0942fa0', 'Preserve AdSense authorization');
assert.match(notFound, /name="robots"[^>]+content="noindex, follow"/);
assert.ok(!notFound.includes('rel="canonical"'));
assert.ok(fs.readFileSync('dist/logo.svg','utf8').includes('<svg'));
assert.equal(fs.readFileSync('dist/og-image.png').subarray(1,4).toString(), 'PNG');
const sw = fs.readFileSync('dist/sw.js','utf8');
const functionRoutes = JSON.parse(fs.readFileSync('dist/_routes.json', 'utf8'));
assert.deepEqual(functionRoutes, { version: 1, include: ['/api/diagnostics'], exclude: [] });
assert.ok(!fs.readFileSync('index.tsx', 'utf8').includes('confirm('), 'Updates must not interrupt editing with a native dialog');
assert.doesNotMatch(sw, /5gvci\.com|effectivecpmnetwork\.com|monetag|adsterra/i, 'No advertising imports in the application worker');
assert.ok(sw.indexOf('precacheAndRoute') < sw.indexOf('const activateApplicationUpdate ='), 'Preserve Workbox and explicit application updates');
assert.match(JSON.parse(fs.readFileSync('dist/app-version.json', 'utf8')).release, /^(?:[a-f0-9]{12}|quality-20261010)$/);
assert.match(fs.readFileSync('dist/_headers', 'utf8'), /\/app-version\.json\s+Cache-Control: no-store/);
console.log('Verified all 42 pages, metadata, internal links, structured data, assets and 404.');

function applicationPageName(route) {
  if (route.startsWith('/blog/')) return 'BlogPostPage';
  return {
    '/letras-pequenas': 'SmallLettersPage',
    '/simbolos': 'SymbolsPage',
    '/simbolos/corazones': 'SymbolsPage',
    '/simbolos/coronas': 'SymbolsPage',
    '/letras-raras': 'RareLettersPage',
    '/letras-cholas': 'CholasPage',
    '/letras-decoradas': 'DecoratedPage',
    '/letras-negritas': 'BoldPage',
    '/letras-aesthetic': 'StyleComposerPage', '/letras-elegantes': 'StyleComposerPage',
    '/repetidor-de-texto': 'RepeaterPage', '/texto-glitch': 'GlitchPage',
    '/texto-invisible': 'InvisibleTextPage', '/texto-al-reves': 'FlipTextPage',
    '/letras-grandes': 'BigTextPage', '/blog': 'BlogIndexPage',
    '/moldes-de-letras-para-imprimir': 'PrintableLettersPage',
    '/generador-de-firmas-bonitas': 'SignaturePage',
    '/generador-de-texto-curvo': 'CurvedTextPage',
    '/sobre-nosotros': 'AboutPage', '/contacto': 'ContactPage',
    '/politica-de-privacidad': 'PrivacyPage', '/terminos-y-condiciones': 'TermsPage',
  }[route] || 'GeneratorPage';
}
