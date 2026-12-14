import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';
import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const modules = new Map();
const dataURL = source => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
function loadSource(filename) {
  if (modules.has(filename)) return modules.get(filename);
  const source = fs.readFileSync(filename, 'utf8');
  if (filename.endsWith('.json')) return dataURL(`export default ${source}`);
  let output = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.React } }).outputText;
  output = output.replace(/from ['"]([^'"]+)['"]/g, (_, name) => {
    if (name === 'react-helmet-async') return `from '${dataURL('export const Helmet = () => null;')}'`;
    if (!name.startsWith('.')) return `from '${pathToFileURL(require.resolve(name)).href}'`;
    const base = path.resolve(path.dirname(filename), name);
    return `from '${loadSource([base, `${base}.ts`, `${base}.tsx`].find(candidate => fs.existsSync(candidate)))}'`;
  });
  const url = dataURL(output);
  modules.set(filename, url);
  return url;
}
const root = fileURLToPath(new URL('..', import.meta.url));
const load = file => import(loadSource(path.join(root, file)));
const { default: GeneratorPage } = await load('pages/GeneratorPage.tsx');
const { default: ProfileWorkbench } = await load('components/ProfileWorkbench.tsx');
const { default: RepeaterPage } = await load('pages/RepeaterPage.tsx');
const { default: CurvedTextPage } = await load('pages/CurvedTextPage.tsx');
const { default: BigTextPage } = await load('pages/BigTextPage.tsx');
const { default: CommentsSection } = await load('components/CommentsSection.tsx');
const { default: FontCard } = await load('components/FontCard.tsx');
const { default: RouteNavigation } = await load('components/RouteNavigation.tsx');
const { default: Navbar } = await load('components/Navbar.tsx');
const { ThemeProvider, useTheme } = await load('context/ThemeContext.tsx');
const { PAGE_CONFIGS } = await load('constants.ts');
const { FONTS } = await load('services/fontMaps.ts');
const { TONES, matchesTone } = await load('services/fontFilters.ts');
const { truncateText } = await load('services/text.ts');
const { useFittedSvg } = await load('hooks/useFittedSvg.ts');

test('graphic fitting retains complete text, measures the selected font and path, and cleans up font events', async () => {
  const previousDocument = globalThis.document;
  let fontEvent;
  let current;
  let widthAt100 = 1200;
  let pathLength = 0;
  let probes = 0;
  globalThis.document = { fonts: {
    ready: Promise.resolve(),
    addEventListener(type, listener) { assert.equal(type, 'loadingdone'); fontEvent = listener; },
    removeEventListener(type, listener) { if (fontEvent === listener) fontEvent = undefined; },
  } };
  const rootNode = {
    querySelector(selector) {
      if (selector === 'defs path') return pathLength ? { getTotalLength: () => pathLength } : null;
      return { textContent: 'WILLIAM Ñ <&>', cloneNode() {
        let size = 100;
        return {
          setAttribute(name, value) { if (name === 'font-size') size = Number(value); },
          getComputedTextLength: () => widthAt100 * size / 100 + 12,
          getBBox: () => ({ width: widthAt100 * size / 100 + 12 }),
          remove() { probes--; },
        };
      } };
    },
    appendChild() { probes++; },
  };
  function Probe({ source }) {
    current = useFittedSvg(source, 674);
    return React.createElement('div', { ref: current.previewRef });
  }
  const source = '<svg><text font-size="100">WILLIAM Ñ &lt;&amp;&gt;</text></svg>';
  let renderer;
  try {
    await act(async () => { renderer = TestRenderer.create(React.createElement(Probe, { source }), {
      createNodeMock: () => ({ querySelector: () => rootNode }),
    }); });
    assert.ok(current.fittedSize < 100);
    assert.ok(widthAt100 * current.fittedSize / 100 + 12 <= 674);
    assert.ok(current.svg.includes('WILLIAM Ñ &lt;&amp;&gt;'), 'Keep every escaped character');
    assert.equal(probes, 0, 'Measurement nodes are removed');
    widthAt100 = 300;
    await act(async () => fontEvent());
    assert.equal(current.fittedSize, 100, 'A changed font is measured from the requested size');
    widthAt100 = 1200;
    pathLength = 900;
    await act(async () => renderer.update(React.createElement(Probe, { source: source.replace('<svg>', '<svg data-curved="true">') })));
    assert.ok(widthAt100 * current.fittedSize / 100 + 12 <= 840, 'Reserve space at both path ends');
    assert.ok(current.fittedSize > 60, 'Use the curve length rather than the straight-page budget');
    await act(async () => renderer.unmount());
    renderer = undefined;
    assert.equal(fontEvent, undefined);
  } finally {
    if (renderer) await act(async () => renderer.unmount());
    if (previousDocument === undefined) delete globalThis.document; else globalThis.document = previousDocument;
  }
});
let currentLocation;
let navigate;
function GeneratorRoute() {
  currentLocation = useLocation(); navigate = useNavigate();
  const config = Object.values(PAGE_CONFIGS).find(item => item.path === currentLocation.pathname) || PAGE_CONFIGS.home;
  return React.createElement(GeneratorPage, { config });
}
async function mount(component, options = {}) {
  let renderer;
  await act(async () => { renderer = TestRenderer.create(component, { createNodeMock: element => ({ value: element.props.value || '', getBoundingClientRect: () => ({ bottom: 200 }) }), ...options }); });
  return renderer;
}
const button = (renderer, label) => renderer.root.findAllByType('button').find(node => node.children.includes(label));
globalThis.window = { scrollTo() {}, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false }) };
globalThis.localStorage = { getItem: () => null, setItem() {} };

test('the curved text size starts on a valid slider step and preserves its displayed value', async () => {
  const renderer = await mount(React.createElement(MemoryRouter, null, React.createElement(CurvedTextPage)));
  try {
    const slider = renderer.root.findAllByType('input').find(input => input.props.id === 'curve-size');
    assert.equal(slider.props.value, 65);
    assert.equal((Number(slider.props.value) - Number(slider.props.min)) % Number(slider.props.step), 0);
    await act(async () => slider.props.onChange({ target: { value: '66' } }));
    assert.equal(slider.props.value, 66);
  } finally { await act(async () => renderer.unmount()); }
});

test('desktop and mobile navigation expose every generator and tool, and close on navigation', async () => {
  const previousDocument = globalThis.document;
  const previousWindowDocument = window.document;
  globalThis.document = { addEventListener() {}, removeEventListener() {}, querySelector: () => null, documentElement: { classList: { add() {}, remove() {} } } };
  window.document = globalThis.document;
  let go;
  let currentPath;
  function HeaderRoute() {
    go = useNavigate();
    currentPath = useLocation().pathname;
    return React.createElement(Navbar);
  }
  let renderer;
  const control = label => renderer.root.findAllByType('button').find(node => node.props['aria-label'] === label);
  const links = () => renderer.root.findAllByType('a').map(node => node.props.href);
  try {
    renderer = await mount(React.createElement(MemoryRouter, null,
      React.createElement(ThemeProvider, null, React.createElement(HeaderRoute))));
    const desktopLinks = new Set(links());
    for (const group of ['Generadores', 'Plataformas', 'Herramientas']) {
      await act(async () => control(`Abrir menú de ${group}`).props.onClick());
      links().forEach(href => desktopLinks.add(href));
      await act(async () => control(`Abrir menú de ${group}`).props.onClick());
    }
    const required = [...Object.values(PAGE_CONFIGS).map(config => config.path),
      '/repetidor-de-texto', '/texto-invisible', '/texto-glitch', '/texto-al-reves', '/letras-grandes'];
    for (const route of required) assert.ok(desktopLinks.has(route), `Desktop entry: ${route}`);
    await act(async () => control('Abrir menú de navegación').props.onClick());
    for (const route of required) assert.ok(links().includes(route), `Mobile entry: ${route}`);
    assert.equal(renderer.root.findAllByType('h3')[0].children.join(''), 'Plataformas', 'Platform entries precede the long generator list on mobile');
    assert.ok(links().indexOf('/nicks-para-free-fire') < links().indexOf('/letras-cursivas'), 'Free Fire is near the start of the mobile menu');
    const freeFire = renderer.root.findAllByType('a').find(node => node.props.href === '/nicks-para-free-fire');
    await act(async () => freeFire.props.onClick({ button: 0, preventDefault() {} }));
    assert.equal(currentPath, '/nicks-para-free-fire');
    assert.equal(control('Abrir menú de navegación').props['aria-expanded'], false, 'Choosing Free Fire closes the mobile menu');
    await act(async () => control('Abrir menú de navegación').props.onClick());
    await act(async () => go('/letras-para-tiktok'));
    assert.equal(control('Abrir menú de navegación').props['aria-expanded'], false);
    assert.ok(renderer.root.findAllByType('button').filter(node => node.props['aria-haspopup']).every(node => node.props['aria-expanded'] === false));
  } finally {
    if (renderer) await act(async () => renderer.unmount());
    globalThis.document = previousDocument;
    if (previousWindowDocument) window.document = previousWindowDocument; else delete window.document;
  }
});

test('ASCII preview supports horizontal keyboard navigation without intercepting copy-button keys', async () => {
  const renderer = await mount(React.createElement(BigTextPage));
  try {
    const preview = renderer.root.findByProps({ 'aria-label': 'Vista previa de arte ASCII' });
    const box = { scrollLeft: 0, scrollWidth: 900 };
    let prevented = 0;
    const press = (key, target = box) => preview.props.onKeyDown({ key, target, currentTarget: box, preventDefault() { prevented++; } });
    press('ArrowRight'); assert.equal(box.scrollLeft, 80);
    press('ArrowLeft'); assert.equal(box.scrollLeft, 0);
    press('End'); assert.equal(box.scrollLeft, 900);
    press('Home'); assert.equal(box.scrollLeft, 0);
    press('End', {}); press('Enter');
    assert.equal(box.scrollLeft, 0);
    assert.equal(prevented, 4);
  } finally { await act(async () => renderer.unmount()); }
});

test('navigation keeps internal focus, closes on focus exit and restores its trigger on Escape', async () => {
  const previousDocument = globalThis.document;
  const previousWindowDocument = window.document;
  globalThis.document = { addEventListener() {}, removeEventListener() {}, querySelector: () => null, documentElement: { classList: { add() {}, remove() {} } } };
  window.document = globalThis.document;
  const inside = {};
  let focusReturned = 0;
  const nav = { contains: target => target === inside, querySelector: () => ({ focus() { focusReturned++; } }) };
  let renderer;
  const control = label => renderer.root.findAllByType('button').find(node => node.props['aria-label'] === label);
  try {
    renderer = await mount(React.createElement(MemoryRouter, null, React.createElement(ThemeProvider, null, React.createElement(Navbar))), {
      createNodeMock: element => element.type === 'nav' ? nav : null,
    });
    const header = () => renderer.root.findByType('nav');
    await act(async () => control('Abrir menú de navegación').props.onClick());
    await act(async () => header().props.onBlur({ currentTarget: nav, relatedTarget: inside }));
    assert.equal(control('Cerrar menú de navegación').props['aria-expanded'], true, 'Tab within navigation keeps the menu open');
    await act(async () => header().props.onKeyDown({ key: 'Escape' }));
    assert.equal(control('Abrir menú de navegación').props['aria-expanded'], false);
    assert.equal(focusReturned, 1);
    await act(async () => control('Abrir menú de navegación').props.onClick());
    await act(async () => header().props.onBlur({ currentTarget: nav, relatedTarget: {} }));
    assert.equal(control('Abrir menú de navegación').props['aria-expanded'], false, 'Focus can leave without being covered');
    assert.equal(focusReturned, 1, 'Leaving navigation does not steal focus');
    await act(async () => control('Abrir menú de Herramientas').props.onClick());
    await act(async () => header().props.onBlur({ currentTarget: nav, relatedTarget: null }));
    assert.equal(control('Abrir menú de Herramientas').props['aria-expanded'], false, 'Focus loss also closes desktop dropdowns');
  } finally {
    if (renderer) await act(async () => renderer.unmount());
    globalThis.document = previousDocument;
    if (previousWindowDocument) window.document = previousWindowDocument; else delete window.document;
  }
});

test('PNG export uses current text and rejects oversized images without triggering a download', async () => {
  const previousDocument = globalThis.document;
  const previousWarn = console.warn;
  let downloads = 0; const rendered = []; let tooWide = false;
  let currentText = 'María 👨‍👩‍👧‍👦';
  const context = {
    measureText: text => ({ width: tooWide ? 5000 : text.length * 35 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    fillRect() {}, fillText(text) { rendered.push(text); },
  };
  globalThis.document = { createElement: tag => tag === 'canvas'
    ? { getContext: () => context, toBlob: callback => callback(new Blob(['png'], { type: 'image/png' })) }
    : { click() { downloads++; } } };
  console.warn = () => {};
  const font = FONTS[0];
  const renderer = await mount(React.createElement(FontCard, {
    font, rawText: 'Old', originalText: 'Old', displaySegments: [], isFavorite: false,
    viewMode: 'list', onToggleFavorite() {}, onCopy() {}, getCurrentText: () => currentText,
  }));
  try {
    const download = () => renderer.root.findAllByType('button').find(node => node.props['aria-label']?.startsWith('Descargar'));
    await act(async () => download().props.onClick({ stopPropagation() {} }));
    assert.equal(downloads, 1); assert.ok(rendered.includes('María 👨‍👩‍👧‍👦'));
    currentText = 'A'.repeat(108) + '👩‍💻' + 'B'.repeat(30);
    rendered.length = 0;
    await act(async () => download().props.onClick({ stopPropagation() {} }));
    assert.equal(downloads, 2);
    assert.deepEqual(rendered.slice(0, 2), ['A'.repeat(108), '👩‍💻' + 'B'.repeat(30)]);
    tooWide = true;
    await act(async () => download().props.onClick({ stopPropagation() {} }));
    assert.equal(downloads, 2);
    assert.ok(JSON.stringify(renderer.toJSON()).includes('imagen'));
    assert.equal(download().props.disabled, false);
  } finally {
    await act(async () => renderer.unmount());
    globalThis.document = previousDocument; console.warn = previousWarn;
  }
});

test('PNG export stays busy until encoding finishes, snapshots text and recovers from encoding failure', async () => {
  const previousDocument = globalThis.document;
  const previousWarn = console.warn;
  let encode; let currentText = 'María 🇪🇸'; let downloads = 0;
  const rendered = [];
  const context = {
    measureText: () => ({ width: 120 }), createLinearGradient: () => ({ addColorStop() {} }),
    fillRect() {}, fillText(text) { rendered.push(text); },
  };
  globalThis.document = {
    fonts: { load: async () => [] },
    createElement: tag => tag === 'canvas'
      ? { getContext: () => context, toBlob: callback => { encode = callback; } }
      : { click() { downloads++; } },
  };
  console.warn = () => {};
  const renderer = await mount(React.createElement(FontCard, {
    font: FONTS[0], rawText: 'Old', originalText: 'Old', displaySegments: [], isFavorite: false,
    viewMode: 'list', onToggleFavorite() {}, onCopy() {}, getCurrentText: () => currentText,
  }));
  const download = () => renderer.root.findAllByType('button').find(node => node.props['aria-label']?.startsWith('Descargar'));
  let pending;
  try {
    await act(async () => { pending = download().props.onClick({ stopPropagation() {} }); });
    assert.equal(download().props.disabled, true);
    assert.equal(download().props['aria-busy'], true);
    currentText = 'Later edit';
    await act(async () => download().props.onClick({ stopPropagation() {} }));
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 10)); });
    assert.ok(rendered.includes('María 🇪🇸'));
    assert.ok(!rendered.includes('Later edit'));
    assert.equal(downloads, 0);
    await act(async () => { encode(null); await pending; });
    assert.equal(download().props.disabled, false);
    assert.ok(renderer.root.findAllByProps({ role: 'alert' }).length);
    await act(async () => { pending = download().props.onClick({ stopPropagation() {} }); });
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 10)); });
    await act(async () => { encode(new Blob(['png'], { type: 'image/png' })); await pending; });
    assert.equal(downloads, 1);
    assert.equal(download().props.disabled, false);
    assert.equal(renderer.root.findAllByProps({ role: 'alert' }).length, 0);
  } finally {
    await act(async () => renderer.unmount());
    globalThis.document = previousDocument; console.warn = previousWarn;
  }
});

test('all homepage tones match real styles and unavailable page tones are disabled', async () => {
  for (const tone of TONES) assert.ok(FONTS.some(font => matchesTone(font, tone)), tone);
  assert.ok(FONTS.filter(font => matchesTone(font, 'Gaming')).every(PAGE_CONFIGS.freefire.filter));
  assert.ok(FONTS.filter(font => matchesTone(font, 'Tatuajes')).every(font => font.pages.includes('tatuajes')));
  const renderer = await mount(React.createElement(MemoryRouter, { initialEntries: ['/letras-cursivas'] }, React.createElement(GeneratorRoute)));
  try {
    assert.equal(button(renderer, 'Gaming').props.disabled, true);
    assert.equal(button(renderer, 'Tatuajes').props.disabled, false);
  } finally { await act(async () => renderer.unmount()); }
});

test('URL queries follow navigation, back and forward; editing preserves unrelated parameters', async () => {
  const renderer = await mount(React.createElement(MemoryRouter, { initialEntries: ['/?q=Cute&utm_source=test'] }, React.createElement(GeneratorRoute)));
  const search = () => renderer.root.findByProps({ 'aria-label': 'Buscar estilo' });
  try {
    assert.equal(search().props.value, 'Cute');
    await act(async () => navigate('/?q=Elegante&utm_source=test'));
    assert.equal(search().props.value, 'Elegante');
    assert.equal(currentLocation.search, '?q=Elegante&utm_source=test');
    await act(async () => navigate('/letras-cursivas'));
    assert.equal(search().props.value, '');
    assert.equal(currentLocation.search, '');
    await act(async () => navigate(-1));
    assert.equal(search().props.value, 'Elegante');
    await act(async () => search().props.onChange({ target: { value: 'Sans' } }));
    assert.equal(new URLSearchParams(currentLocation.search).get('utm_source'), 'test');
    await act(async () => navigate(1));
    assert.equal(search().props.value, '');
  } finally { await act(async () => renderer.unmount()); }
});

test('homepage style shortcuts preserve attribution, reset conflicting tones and toggle off', async () => {
  const renderer = await mount(React.createElement(MemoryRouter, { initialEntries: ['/?utm_source=test'] }, React.createElement(GeneratorRoute)));
  const search = () => renderer.root.findByProps({ 'aria-label': 'Buscar estilo' });
  const count = () => renderer.root.findByProps({ role: 'status' }).children.join('');
  try {
    await act(async () => button(renderer, 'Profesional').props.onClick());
    for (const [label, expected] of [['Cursivas', 64], ['Góticas', 72], ['Negritas', 13]]) {
      await act(async () => button(renderer, label).props.onClick());
      assert.equal(search().props.value, label);
      assert.equal(button(renderer, label).props['aria-pressed'], true);
      assert.equal(button(renderer, 'Todos').props['aria-pressed'], true);
      assert.equal(new URLSearchParams(currentLocation.search).get('utm_source'), 'test');
      assert.equal(new URLSearchParams(currentLocation.search).get('q'), label);
      assert.equal(count(), `${expected} estilos encontrados`);
    }
    await act(async () => button(renderer, 'Negritas').props.onClick());
    assert.equal(search().props.value, '');
    assert.equal(count(), '259 estilos encontrados');
    await act(async () => navigate('/letras-cursivas'));
    assert.equal(button(renderer, 'Cursivas'), undefined, 'Do not add homepage controls to other pages');
    assert.equal(renderer.root.findAllByProps({ 'aria-label': 'Solo favoritos' }).length, 1);
  } finally { await act(async () => renderer.unmount()); }
});

test('favorites-only combines with search, handles removing the last favorite and resets safely', async () => {
  const renderer = await mount(React.createElement(MemoryRouter, null, React.createElement(GeneratorRoute)));
  const favorites = () => renderer.root.findByProps({ 'aria-label': 'Solo favoritos' });
  const count = () => renderer.root.findByProps({ role: 'status' }).children.join('');
  const click = async label => act(async () => renderer.root.findByProps({ 'aria-label': label }).props.onClick({ stopPropagation() {} }));
  try {
    await act(async () => favorites().props.onClick());
    assert.equal(count(), '0 estilos encontrados');
    assert.ok(JSON.stringify(renderer.toJSON()).includes('Aún no tienes favoritos.'));
    await act(async () => button(renderer, 'Restablecer filtros').props.onClick());
    assert.equal(favorites().props['aria-pressed'], false);
    await click('Añadir Sans Bold a favoritos');
    await act(async () => button(renderer, 'Cargar más estilos').props.onClick());
    await click('Añadir Gothic Normal a favoritos');
    await act(async () => favorites().props.onClick());
    assert.equal(count(), '2 estilos encontrados');
    await act(async () => button(renderer, 'Negritas').props.onClick());
    assert.equal(count(), '1 estilos encontrados');
    await click('Quitar Sans Bold de favoritos');
    assert.equal(count(), '0 estilos encontrados');
    await act(async () => button(renderer, 'Negritas').props.onClick());
    assert.equal(count(), '1 estilos encontrados');
    await click('Quitar Gothic Normal de favoritos');
    assert.equal(count(), '0 estilos encontrados');
    assert.ok(JSON.stringify(renderer.toJSON()).includes('Aún no tienes favoritos.'));
    await act(async () => button(renderer, 'Restablecer filtros').props.onClick());
    assert.equal(count(), '259 estilos encontrados');
    await act(async () => favorites().props.onClick());
    await act(async () => navigate('/letras-cursivas'));
    await act(async () => navigate('/'));
    assert.equal(favorites().props['aria-pressed'], false, 'Route changes reset the temporary filter');
  } finally { await act(async () => renderer.unmount()); }
});

test('empty searches explain the result and reset without losing campaign attribution', async () => {
  const renderer = await mount(React.createElement(MemoryRouter, { initialEntries: ['/?q=__no_matching_style__&utm_source=test'] }, React.createElement(GeneratorRoute)));
  try {
    assert.ok(renderer.root.findAllByType('p').some(node => node.children.includes('No hay estilos que coincidan con esta búsqueda y filtro.')));
    await act(async () => button(renderer, 'Restablecer filtros').props.onClick());
    assert.equal(new URLSearchParams(currentLocation.search).get('q'), null);
    assert.equal(new URLSearchParams(currentLocation.search).get('utm_source'), 'test');
    assert.equal(renderer.root.findAllByType('article').filter(node => node.props.className?.includes('content-visibility-auto')).length, 12);
  } finally { await act(async () => renderer.unmount()); }
});

test('hidden sticky inputs are hidden from focus and cards contain independent native buttons', async () => {
  const renderer = await mount(React.createElement(MemoryRouter, null, React.createElement(GeneratorRoute)));
  try {
    const sticky = renderer.root.findByProps({ 'aria-label': 'Texto para convertir (barra fija)' });
    assert.equal(sticky.parent.parent.props.hidden, true);
    const cards = renderer.root.findAllByType('article').filter(node => node.props.className?.includes('content-visibility-auto'));
    assert.equal(cards.length, 12);
    for (const card of cards) {
      assert.equal(card.props.role, undefined);
      assert.equal(card.findAllByType('button').length, 3);
      assert.ok(card.findAllByType('button').every(node => node.props['aria-label']));
    }
    assert.equal(renderer.root.findByProps({ 'aria-label': 'Convertir a mayúsculas' }).props['aria-pressed'], false);
    await act(async () => button(renderer, 'Gaming').props.onClick());
    assert.equal(button(renderer, 'Gaming').props['aria-pressed'], true);
  } finally { await act(async () => renderer.unmount()); }
});

test('length protection preserves full graphemes at the boundary, including older browsers', () => {
  for (const segmenter of [Intl.Segmenter, undefined]) {
    const original = Intl.Segmenter;
    try {
      Intl.Segmenter = segmenter;
      for (const suffix of ['😀', '🇪🇸', '👨‍👩‍👧‍👦', '👍🏽']) {
        assert.equal(truncateText('a'.repeat(4999) + suffix), 'a'.repeat(4999));
        const value = truncateText('a'.repeat(5000 - suffix.length) + suffix);
        assert.ok(value.endsWith(suffix));
        assert.equal(value.length, 5000);
        assert.ok(value.isWellFormed());
      }
      assert.equal(truncateText('u\u0308', 1), 'ü');
      assert.ok(truncateText('a\ud800').isWellFormed());
    } finally { Intl.Segmenter = original; }
  }
});

test('storage failures stay usable without falsely claiming a rating was saved', async () => {
  const original = globalThis.localStorage;
  globalThis.localStorage = { getItem: () => null, setItem() { throw new Error('Full'); } };
  const renderer = await mount(React.createElement(MemoryRouter, null, React.createElement(GeneratorRoute)));
  try {
    assert.ok(JSON.stringify(renderer.toJSON()).includes('No se pudieron guardar algunos cambios'));
    await act(async () => renderer.root.findByProps({ 'aria-label': 'Calificar con 4 estrellas' }).props.onClick());
    assert.ok(JSON.stringify(renderer.toJSON()).includes('no se pudo guardar'));
    assert.ok(!JSON.stringify(renderer.toJSON()).includes('Tu valoración personal está guardada'));
  } finally { await act(async () => renderer.unmount()); globalThis.localStorage = original; }
});

const storedNote = (number, content = `Note ${number}`) => ({ id: `u-${number}`, author: 'Ana', content, date: '10/10/2026', avatarColor: 'bg-primary-600', likes: 0 });
function noteStorage(notes = []) {
  const values = new Map([['let_pro_user_comments', JSON.stringify(notes)]]);
  return {
    values,
    get length() { return values.size; },
    key: index => [...values.keys()][index] ?? null,
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}
async function saveNote(renderer, content) {
  await act(async () => renderer.root.findByProps({ id: 'note-text' }).props.onChange({ target: { value: content } }));
  await act(async () => renderer.root.findByType('form').props.onSubmit({ preventDefault() {} }));
}

test('full notes retain all old records and the draft; explicit deletion frees room', async () => {
  const original = globalThis.localStorage;
  const storage = noteStorage(Array.from({ length: 8 }, (_, index) => storedNote(index + 1)));
  globalThis.localStorage = storage;
  const legacy = storage.getItem('let_pro_user_comments');
  const renderer = await mount(React.createElement(CommentsSection));
  try {
    await saveNote(renderer, 'New draft');
    assert.equal(renderer.root.findAllByType('article').length, 8);
    assert.equal(renderer.root.findByProps({ id: 'note-text' }).props.value, 'New draft');
    assert.ok(JSON.stringify(renderer.toJSON()).includes('Elimina una antes'));
    assert.equal(storage.values.size, 1);
    await act(async () => renderer.root.findAllByType('article').find(node => node.findAllByType('p').some(paragraph => paragraph.children.includes('Note 1'))).findByType('button').props.onClick());
    assert.equal(renderer.root.findAllByType('article').length, 7);
    await saveNote(renderer, 'New draft');
    assert.equal(renderer.root.findAllByType('article').length, 8);
    assert.equal(renderer.root.findByProps({ id: 'note-text' }).props.value, '');
    assert.equal(storage.getItem('let_pro_user_comments'), legacy, 'Legacy records are never rewritten');
    assert.equal(storage.getItem('let_pro_note_u-1'), 'null');
  } finally { await act(async () => renderer.unmount()); globalThis.localStorage = original; }
});

test('independent note views preserve other saves and never resurrect deleted records', async () => {
  const original = globalThis.localStorage;
  const originalNow = Date.now;
  Date.now = () => 123456789;
  const storage = noteStorage(); globalThis.localStorage = storage;
  const first = await mount(React.createElement(CommentsSection));
  const second = await mount(React.createElement(CommentsSection));
  try {
    await saveNote(first, 'From A');
    await saveNote(second, 'From B');
    assert.equal(second.root.findAllByType('article').length, 2);
    await act(async () => button(first, 'Eliminar nota').props.onClick());
    await saveNote(second, 'From C');
    const visible = JSON.stringify(second.toJSON());
    assert.ok(!visible.includes('From A')); assert.ok(visible.includes('From B')); assert.ok(visible.includes('From C'));
    const saved = [...storage.values.entries()].filter(([key, value]) => key.startsWith('let_pro_note_') && value !== 'null');
    assert.equal(saved.length, 2);
    const restored = await mount(React.createElement(CommentsSection));
    try { assert.equal(restored.root.findAllByType('article').length, 2); } finally { await act(async () => restored.unmount()); }
  } finally {
    await act(async () => { first.unmount(); second.unmount(); });
    globalThis.localStorage = original; Date.now = originalNow;
  }
});

test('note storage events refresh other pages without replacing their unsaved draft', async () => {
  const original = globalThis.localStorage;
  const originalAdd = window.addEventListener; const originalRemove = window.removeEventListener;
  const listeners = new Set();
  window.addEventListener = (type, listener) => { if (type === 'storage') listeners.add(listener); };
  window.removeEventListener = (type, listener) => { if (type === 'storage') listeners.delete(listener); };
  const storage = noteStorage(); globalThis.localStorage = storage;
  const renderer = await mount(React.createElement(CommentsSection));
  try {
    await act(async () => renderer.root.findByProps({ id: 'note-text' }).props.onChange({ target: { value: 'Unsent draft' } }));
    const key = 'let_pro_note_u-42'; storage.setItem(key, JSON.stringify(storedNote(42)));
    await act(async () => { for (const listener of listeners) listener({ key }); });
    assert.equal(renderer.root.findAllByType('article').length, 1);
    assert.equal(renderer.root.findByProps({ id: 'note-text' }).props.value, 'Unsent draft');
    storage.setItem(key, 'null');
    await act(async () => { for (const listener of listeners) listener({ key }); });
    assert.equal(renderer.root.findAllByType('article').length, 0);
  } finally {
    await act(async () => renderer.unmount()); assert.equal(listeners.size, 0);
    globalThis.localStorage = original; window.addEventListener = originalAdd; window.removeEventListener = originalRemove;
  }
});

test('failed note writes retain the draft and failed deletions retain the saved record', async () => {
  const original = globalThis.localStorage;
  globalThis.localStorage = noteStorage([storedNote(1)]);
  const renderer = await mount(React.createElement(CommentsSection));
  try {
    globalThis.localStorage.setItem = () => { throw new Error('Full'); };
    await saveNote(renderer, 'Keep this draft');
    assert.equal(renderer.root.findByProps({ id: 'note-text' }).props.value, 'Keep this draft');
    assert.equal(renderer.root.findAllByType('article').length, 1);
    await act(async () => button(renderer, 'Eliminar nota').props.onClick());
    assert.equal(renderer.root.findAllByType('article').length, 1);
    assert.ok(JSON.stringify(renderer.toJSON()).includes('Sigue guardada'));
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get: () => { throw new Error('Blocked'); } });
    await saveNote(renderer, 'Still here');
    assert.equal(renderer.root.findByProps({ id: 'note-text' }).props.value, 'Still here');
    assert.equal(renderer.root.findAllByType('article').length, 1);
  } finally { await act(async () => renderer.unmount()); Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: original }); }
});

test('damaged individual note records do not hide valid legacy or new notes', async () => {
  const original = globalThis.localStorage;
  const storage = noteStorage([storedNote(1)]); globalThis.localStorage = storage;
  storage.setItem('let_pro_note_u-2', '{broken');
  storage.setItem('let_pro_note_u-3', JSON.stringify(storedNote(4)));
  storage.setItem('let_pro_note_u-5', JSON.stringify(storedNote(5)));
  const renderer = await mount(React.createElement(CommentsSection));
  try {
    assert.equal(renderer.root.findAllByType('article').length, 2);
    await saveNote(renderer, 'Another');
    assert.equal(renderer.root.findAllByType('article').length, 3);
  } finally { await act(async () => renderer.unmount()); globalThis.localStorage = original; }
});

test('overlapping saves near capacity preserve both records rather than trimming one', async () => {
  const original = globalThis.localStorage;
  const storage = noteStorage(Array.from({ length: 7 }, (_, index) => storedNote(index + 1)));
  const write = storage.setItem;
  storage.setItem = (key, value) => {
    write('let_pro_note_u-999', JSON.stringify(storedNote(999, 'Concurrent note')));
    write(key, value);
  };
  globalThis.localStorage = storage;
  const renderer = await mount(React.createElement(CommentsSection));
  try {
    await saveNote(renderer, 'Other concurrent note');
    assert.equal(renderer.root.findAllByType('article').length, 9);
    await saveNote(renderer, 'Retained draft');
    assert.equal(renderer.root.findAllByType('article').length, 9);
    assert.equal(renderer.root.findByProps({ id: 'note-text' }).props.value, 'Retained draft');
  } finally { await act(async () => renderer.unmount()); globalThis.localStorage = original; }
});

test('repeater flags stale results and requires regeneration before copying', async () => {
  const renderer = await mount(React.createElement(RepeaterPage));
  try {
    const input = () => renderer.root.findByProps({ id: 'repeat-text' });
    const copy = () => button(renderer, ' Copiar');
    await act(async () => input().props.onChange({ target: { value: 'Hola' } }));
    await act(async () => button(renderer, ' Generar Texto').props.onClick());
    assert.equal(copy().props.disabled, false);
    await act(async () => input().props.onChange({ target: { value: 'Adiós' } }));
    assert.equal(copy().props.disabled, true);
    assert.ok(JSON.stringify(renderer.toJSON()).includes('Genera de nuevo'));
    await act(async () => button(renderer, ' Generar Texto').props.onClick());
    assert.equal(copy().props.disabled, false);
    assert.ok(renderer.root.findByProps({ 'aria-label': 'Resultado del texto repetido' }).props.value.startsWith('Adiós'));
    await act(async () => input().props.onChange({ target: { value: 'Hola' } }));
    await act(async () => renderer.root.findByProps({ id: 'repeat-count' }).props.onChange({ target: { value: '3' } }));
    await act(async () => button(renderer, 'Coma').props.onClick());
    assert.equal(copy().props.disabled, true, 'Changing the separator requires regeneration');
    await act(async () => button(renderer, ' Generar Texto').props.onClick());
    assert.equal(renderer.root.findByProps({ 'aria-label': 'Resultado del texto repetido' }).props.value, 'Hola, Hola, Hola');
    assert.equal(button(renderer, 'Coma').props['aria-pressed'], true);
  } finally { await act(async () => renderer.unmount()); }
});

test('theme toggles update both the document theme and browser theme color', async () => {
  let mode = 'light'; let color;
  window.document = { documentElement: { classList: { remove() {}, add(value) { mode = value; } } }, querySelector: () => ({ setAttribute: (_, value) => { color = value; } }) };
  function Toggle() { const { toggleTheme } = useTheme(); return React.createElement('button', { onClick: toggleTheme }, 'Toggle'); }
  const renderer = await mount(React.createElement(ThemeProvider, null, React.createElement(Toggle)));
  try {
    await act(async () => button(renderer, 'Toggle').props.onClick());
    assert.equal(mode, 'dark'); assert.equal(color, '#211d20');
    await act(async () => button(renderer, 'Toggle').props.onClick());
    assert.equal(mode, 'light'); assert.equal(color, '#f6f2ea');
  } finally { await act(async () => renderer.unmount()); delete window.document; }
});

test('page navigation scrolls and focuses content while search changes and history do not reset it', async () => {
  let scrolls = 0; let focuses = 0;
  window.scrollTo = () => { scrolls++; };
  globalThis.document = { getElementById: () => ({ focus: () => { focuses++; } }) };
  function Probe() { navigate = useNavigate(); return React.createElement(RouteNavigation); }
  const renderer = await mount(React.createElement(MemoryRouter, null, React.createElement(Probe)));
  try {
    assert.equal(scrolls, 0);
    await act(async () => navigate('/texto-invisible'));
    assert.equal(scrolls, 1); assert.equal(focuses, 1);
    await act(async () => navigate('/texto-invisible?q=test'));
    assert.equal(scrolls, 1);
    await act(async () => navigate(-1));
    assert.equal(scrolls, 1);
  } finally { await act(async () => renderer.unmount()); delete globalThis.document; window.scrollTo = () => {}; }
});


test('editorial platform previews and decoration remain scoped to the current route', async () => {
  const renderer = await mount(React.createElement(MemoryRouter, { initialEntries: ['/nicks-para-free-fire'] }, React.createElement(GeneratorRoute)));
  try {
    const select = () => renderer.root.findByProps({ id: 'lp-decoration' });
    assert.equal(select().props.value, 'none');
    assert.ok(JSON.stringify(renderer.toJSON()).includes('Vista de nick'));
    await act(async () => select().props.onChange({ target: { value: 'stars' } }));
    assert.equal(select().props.value, 'stars');
    await act(async () => navigate('/letras-para-instagram'));
    assert.equal(select().props.value, 'none');
    assert.ok(JSON.stringify(renderer.toJSON()).includes('Vista de biografía'));
    await act(async () => navigate('/'));
    assert.equal(select().props.value, 'none');
    assert.ok(!JSON.stringify(renderer.toJSON()).includes('Vista de biografía'));
  } finally { await act(async () => renderer.unmount()); }
});


test('result text contains no hidden tooltip text and card background does not copy', async () => {
  const renderer = await mount(React.createElement(FontCard, { font:FONTS[0], rawText:'Café', originalText:'Café', displaySegments:[{content:'Café',isCombined:true,isFallback:false}],isFavorite:false,viewMode:'list',onToggleFavorite(){},getCurrentText:()=> 'Café',onCopy(){ assert.fail('Unexpected copy'); } }));
  try { const card=renderer.root.findByType('article'); assert.equal(card.props.onClick,undefined); const sample=renderer.root.findByProps({role:'img','aria-label':'Café'}); assert.equal(sample.findAllByType('span')[0].children.join(''),'Café'); assert.ok(JSON.stringify(renderer.toJSON()).includes('unidades UTF-16')); } finally { await act(async()=>renderer.unmount()); }
});


test('WhatsApp native formatting uses original text and stays off other generator routes', async () => {
  const renderer = await mount(React.createElement(MemoryRouter,{initialEntries:['/letras-para-whatsapp']},React.createElement(GeneratorRoute)));
  try {
    const input=()=>renderer.root.findByProps({'aria-label':'Texto para convertir'});
    const output=()=>renderer.root.findByProps({id:'native-format-result'});
    await act(async()=>input().props.onChange({target:{value:'Hola ñ'}}));
    assert.equal(output().props.value,'*Hola ñ*');
    await act(async()=>button(renderer,'Cursiva').props.onClick());
    assert.equal(output().props.value,'_Hola ñ_');
    await act(async()=>input().props.onChange({target:{value:'  Hola ñ  \n\n Mundo '}}));
    assert.equal(output().props.value,'  _Hola ñ_  \n\n _Mundo_ ');
    await act(async()=>button(renderer,'Monoespaciado').props.onClick());
    assert.equal(output().props.value,'  ```Hola ñ```  \n\n ```Mundo``` ');
    await act(async()=>button(renderer,'Numeración').props.onClick());
    assert.equal(output().props.value,'1.   Hola ñ  \n\n2.  Mundo ');
    await act(async()=>navigate('/nicks-para-free-fire'));
    assert.equal(renderer.root.findAllByProps({id:'native-format-result'}).length,0);
    await act(async()=>renderer.root.findByProps({'aria-label':'Estrellas'}).props.onClick());
    assert.equal(renderer.root.findByProps({id:'lp-decoration'}).props.value,'stars');
  } finally { await act(async()=>renderer.unmount()); }
});


test('profile workbench styles only name, preserves contact and scopes nickname variants', async()=>{
  const renderer=await mount(React.createElement(ProfileWorkbench,{route:'/letras-para-instagram',input:'No se añade solo',styles:FONTS}));
  const set=async(id,value)=>act(async()=>renderer.root.findByProps({id}).props.onChange({target:{value}}));
  try{
    assert.equal(renderer.root.findByProps({id:'profile-workbench-result'}).props.value,'');
    await set('profile-workbench-name','Luna');await set('profile-workbench-extra','Diseño');await set('profile-workbench-contact','contacto@example.com');
    await set('profile-workbench-style',FONTS.find(f=>f.name==='Sans Bold').id);await set('profile-workbench-separator','star');
    assert.equal(renderer.root.findByProps({id:'profile-workbench-result'}).props.value,'𝗟𝘂𝗻𝗮\n✦ Diseño\n✦ contacto@example.com');
    await set('profile-workbench-name','');
    assert.equal(renderer.root.findByProps({id:'profile-workbench-result'}).props.value,'✦ Diseño\n✦ contacto@example.com');
  }finally{await act(async()=>renderer.unmount());}
  const nick=await mount(React.createElement(ProfileWorkbench,{route:'/nicks-para-free-fire',input:'',styles:FONTS.filter(PAGE_CONFIGS.freefire.filter)}));
  try{await act(async()=>nick.root.findByProps({id:'profile-workbench-name'}).props.onChange({target:{value:'Luna'}}));await act(async()=>nick.root.findByProps({id:'profile-workbench-extra'}).props.onChange({target:{value:'SOL'}}));const results=nick.root.findAll(node=>node.type==='p'&&node.props['data-nick-result']===true).map(node=>node.children.join(''));assert.ok(results.includes('SOL · Luna'));assert.equal(new Set(results.map(value=>value.normalize('NFC'))).size,results.length);assert.ok(results.length>=3);await act(async()=>nick.root.findByProps({id:'profile-workbench-position'}).props.onChange({target:{value:'after'}}));assert.ok(nick.root.findAll(node=>node.type==='p'&&node.props['data-nick-result']===true).some(node=>node.children.join('')==='Luna · SOL'));}finally{await act(async()=>nick.unmount());}
});


test('Discord native Markdown uses its own delimiters and preserves original text',async()=>{
  const renderer=await mount(React.createElement(MemoryRouter,{initialEntries:['/letras-para-discord']},React.createElement(GeneratorRoute)));
  try{const output=()=>renderer.root.findByProps({id:'native-format-result'});await act(async()=>renderer.root.findByProps({'aria-label':'Texto para convertir'}).props.onChange({target:{value:'  Hola ñ  \nLuna'}}));assert.equal(output().props.value,'  **Hola ñ**  \n**Luna**');await act(async()=>button(renderer,'Spoiler').props.onClick());assert.equal(output().props.value,'  ||Hola ñ||  \n||Luna||');await act(async()=>button(renderer,'Bloque de código').props.onClick());assert.equal(output().props.value,'```\n  Hola ñ  \nLuna\n```');await act(async()=>navigate('/letras-para-whatsapp'));assert.equal(output().props.value,'  *Hola ñ*  \n*Luna*');}finally{await act(async()=>renderer.unmount());}
});


test('Free Fire ready ideas are scoped, themed and contain exact visible values', async()=>{
 const props={input:'',styles:FONTS};
 const nick=await mount(React.createElement(ProfileWorkbench,{...props,route:'/nicks-para-free-fire'}));
 const ig=await mount(React.createElement(ProfileWorkbench,{...props,route:'/letras-para-instagram'}));
 const rows=()=>nick.root.findAll(node=>node.type==='p'&&typeof node.props['data-ready-nick']==='string');
 try{
  assert.equal(rows().length,6);
  assert.equal(ig.root.findAll(node=>node.props['data-nick-ideas']===true||node.props['data-nick-ideas']==='true').length,0);
  await act(async()=>nick.root.findByProps({id:'nick-idea-theme'}).props.onChange({target:{value:'dark'}}));
  assert.deepEqual(rows().map(row=>row.props['data-ready-nick']),['Niebla','Cuervo','Umbral','Eclipse']);
  assert.equal(rows()[0].children.join(''),'༺ Niebla ༻');
  await act(async()=>nick.root.findByProps({id:'nick-idea-theme'}).props.onChange({target:{value:'minimal'}}));
  assert.deepEqual(rows().map(row=>row.children.join('')),['Nexo','Aura','Vértice','Pulso']);
 }finally{await act(async()=>nick.unmount());await act(async()=>ig.unmount());}
});


test('new specialist tools preserve separate workflows and exact composition',async()=>{
 const {decorateText,boldText,styleText}=await load('services/specialtyText.ts');
 assert.equal(decorateText('Luna','Sol','plain','sans-bold','\n','[',']',true).result,'[Luna]\n[𝗦𝗼𝗹]');
 assert.equal(decorateText('','', 'plain','plain',' ','[',']',false).result,'');
 assert.equal(boldText('Antes: ','Luna',' 2026','sans-bold'),'Antes: 𝗟𝘂𝗻𝗮 2026');
 assert.equal(styleText('0123456789','fraktur'),'0123456789');
 for(const [file,marker,count] of [['CholasPage','data-alphabet-glyph',64],['BoldPage','data-bold-result',4]]){
  const {default:Page}=await load('pages/'+file+'.tsx');
  const renderer=await mount(React.createElement(MemoryRouter,null,React.createElement(Page)));
  try{assert.equal(renderer.root.findAll(node=>typeof node.props[marker]==='string').length,count);}finally{await act(async()=>renderer.unmount());}
 }
});
