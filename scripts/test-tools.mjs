import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const textURL = moduleURL('../services/text.ts');
function moduleURL(file) {
  let { outputText } = ts.transpileModule(fs.readFileSync(new URL(file, import.meta.url), 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }
  });
  if (file !== '../services/text.ts') outputText = outputText.replace(/from ['"]\.\/text['"]/g, `from '${textURL}'`);
  return `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`;
}
const { splitCharacters, truncateText, MAX_OUTPUT_LENGTH } = await import(textURL);
const { flipText } = await import(moduleURL('../services/flipMaps.ts'));
const { generateBigText } = await import(moduleURL('../services/bigFonts.ts'));
const { generateZalgo, cleanZalgo } = await import(moduleURL('../services/zalgo.ts'));
const { repeatText } = await import(moduleURL('../services/repeater.ts'));
const { copyText } = await import(moduleURL('../services/clipboard.ts'));

test('Latin fast path and Unicode segmentation match browser grapheme boundaries', () => {
  const segmenter = new Intl.Segmenter('es', { granularity: 'grapheme' });
  const reference = value => Array.from(segmenter.segment(value.normalize('NFC')), part => part.segment);
  const latin = Array.from({ length: 224 }, (_, i) => String.fromCharCode(i + 32)).join('');
  const styled = [[0x2100, 0x214f], [0x2460, 0x24ff], [0x2580, 0x259f], [0xff01, 0xff60], [0x1d400, 0x1d7ff]]
    .map(([start, end]) => Array.from({ length: end - start + 1 }, (_, i) => String.fromCodePoint(start + i)).join('')).join('');
  const samples = ['', latin, styled, styled + '\u0301', '\u0600' + styled, styled + '\u200d👩', '¡Hola!\tÁÉÍÓÚ ñü\n'.repeat(300), 'a\r\nb', '\u0600a', 'a\u0301\u0323', '👨‍👩‍👧‍👦🇪🇸👍🏽', 'क्‍ष ಕನ್ನಡ', '\r\n\t\0', '𝓐𝓫𝓬'.repeat(1000)];
  let seed = 17;
  const pieces = ['a', 'ñ', 'ü', '\r', '\n', '\t', '\u0301', '\u0323', '\u0600', '🇪', '🇸', '👩', '\u200d', '👍', '🏽', '漢', 'क', '्'];
  for (let i = 0; i < 300; i++) {
    let sample = '';
    for (let j = 0; j < 30; j++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      sample += pieces[seed % pieces.length];
    }
    samples.push(sample);
  }
  for (const sample of samples) assert.deepEqual(splitCharacters(sample), reference(sample));
});

test('short input and truncation retain NFC, repair lone surrogates and never cut emoji', () => {
  const segmenter = new Intl.Segmenter('es', { granularity: 'grapheme' });
  for (const sample of ['', '¡Niño u\u0308!', '\uD800x\uDFFF', 'A👨‍👩‍👧‍👦🇪🇸👍🏽B', 'á'.repeat(5001), 'a'.repeat(4999) + '👩‍💻', '\r\nA']) {
    const normalized = sample.replace(/[\uD800-\uDFFF]/gu, '\uFFFD').normalize('NFC');
    for (const limit of [0, 1, 2, 5, 12, 5000]) {
      let expected = '';
      for (const { segment } of segmenter.segment(normalized)) {
        if (expected.length + segment.length > limit) break;
        expected += segment;
      }
      assert.equal(truncateText(sample, limit), expected);
    }
  }
});

test('reverse text preserves emoji, flags, joined families and Spanish combining accents', () => {
  assert.equal(flipText('A😊B', 'reverse'), 'B😊A');
  assert.equal(flipText('A👨‍👩‍👧‍👦🇪🇸B', 'reverse'), 'B🇪🇸👨‍👩‍👧‍👦A');
  assert.equal(flipText('u\u0308', 'reverse'), 'ü');
  assert.equal(flipText('😊', 'upside-down'), '😊');
  assert.equal(flipText('', 'reverse'), '');
});

test('large pasted text stops segmentation as soon as the input budget is reached', () => {
  const OriginalSegmenter = Intl.Segmenter;
  let visited = 0;
  try {
    Intl.Segmenter = class {
      segment(value) {
        const segments = new OriginalSegmenter('es', { granularity: 'grapheme' }).segment(value);
        return (function* () { for (const part of segments) { visited++; yield part; } })();
      }
    };
    assert.equal(truncateText('👩‍💻'.repeat(20000), 10), '👩‍💻👩‍💻');
    assert.equal(visited, 3, 'Do not iterate the remaining 19,997 emoji');
  } finally { Intl.Segmenter = OriginalSegmenter; }
});

test('older browsers also keep graphemes intact without Intl.Segmenter', () => {
  const segmenter = Intl.Segmenter;
  try {
    Intl.Segmenter = undefined;
    assert.deepEqual(splitCharacters('ñu\u0308👨‍👩‍👧‍👦🇪🇸👍🏽'), ['ñ','ü','👨‍👩‍👧‍👦','🇪🇸','👍🏽']);
  } finally { Intl.Segmenter = segmenter; }
});

test('big letters keep numbers, Spanish accents and unsupported symbols visible', () => {
  assert.equal(generateBigText(''), '');
  assert.ok(generateBigText('0123456789').trim());
  assert.ok(generateBigText('ÑÁÜ').split('\n')[0].includes('~~~'));
  assert.ok(generateBigText('ÑÁÜ').split('\n')[0].includes('. .'));
  assert.notEqual(generateBigText('R'), generateBigText('G'));
  assert.ok(generateBigText('😊').includes('😊'));
  const lines = generateBigText('M4ÑR').split('\n');
  assert.equal(new Set(lines.map(line => line.length)).size, 1);
});

test('repeater validates count and output size before allocating the result', () => {
  assert.equal(repeatText('hola', 3, ', '), 'hola, hola, hola');
  assert.equal(repeatText('a', 1000, ''), 'a'.repeat(1000));
  assert.equal(repeatText('a'.repeat(100), 1000, '').length, MAX_OUTPUT_LENGTH);
  for (const count of [0, -1, 1001, NaN, Infinity, 1.5]) assert.throws(() => repeatText('a', count, ''));
  assert.throws(() => repeatText('a'.repeat(101), 1000, ''));
  assert.throws(() => repeatText('a', 1000, '-'.repeat(100)));
});

test('glitch zero levels preserve the full input, including joined emoji', () => {
  assert.equal(generateZalgo('¡Hola ñ ü 👨‍👩‍👧‍👦!', 0, 0, 0), '¡Hola ñ ü 👨‍👩‍👧‍👦!');
  assert.equal(generateZalgo('', 10, 10, 10), '');
});

test('copy waits for completion and safely reports rejected or unavailable clipboard', async () => {
  const navigatorDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  try {
    let finish;
    let completed = false;
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { clipboard: { writeText: () => new Promise(resolve => { finish = resolve; }) } } });
    const pending = copyText('hola').then(result => { completed = true; return result; });
    await Promise.resolve();
    assert.equal(completed, false);
    finish();
    assert.equal(await pending, true);
    navigator.clipboard.writeText = async () => { throw new Error('Permission denied'); };
    assert.equal(await copyText('hola'), false);
    delete navigator.clipboard;
    assert.equal(await copyText('hola'), false);
  } finally {
    if (navigatorDescriptor) Object.defineProperty(globalThis, 'navigator', navigatorDescriptor);
    else delete globalThis.navigator;
  }
});


test('Zalgo cleanup preserves composed Spanish letters, emoji and original line breaks',()=>{
  assert.equal(cleanZalgo('H\u0338o\u0352la ñ á ü 👩‍💻\nFin\u0334'),'Hola ñ á ü 👩‍💻\nFin');
  assert.equal(cleanZalgo('n\u0303 u\u0308'),'ñ ü');
  assert.equal(cleanZalgo(''),'');
  assert.equal(cleanZalgo('❤️ 🇪🇸'),'❤️ 🇪🇸');
});


test('pixel alphabet is distinct, rectangular, supports Spanish and gap settings',()=>{
  for(const style of ['pixel','solid']){
    const result=generateBigText('AÑO 42',style,1);
    const rows=result.split('\n');assert.equal(rows.length,8);assert.equal(new Set(rows.map(row=>row.length)).size,1);assert.ok(rows[0].includes('~~~'));assert.ok(result.includes(style==='pixel'?'#':'█'));assert.ok(generateBigText('AÑO 42',style,4).split('\n')[0].length>rows[0].length);assert.notEqual(generateBigText('A',style),generateBigText('B',style));
    assert.equal(generateBigText('',style),'');assert.ok(generateBigText('😊',style).includes('😊'));
  }
  assert.notEqual(generateBigText('HOLA','outline'),generateBigText('HOLA','pixel'));
});
