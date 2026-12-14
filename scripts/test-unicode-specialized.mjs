import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import ts from 'typescript';
const load=async file=>import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText).toString('base64'));
const {convertSmall,composeCrownedNick}=await load('services/smallLetters.ts');
const {SYMBOLS,findSymbols,symbolCode}=await load('data/symbolCatalog.ts');
test('exact Unicode small letter mappings retain missing graphemes',()=>{assert.equal(convertSmall('Luna 123 ñ','smallcaps').result,'ʟᴜɴᴀ 123 ñ');assert.equal(convertSmall('Luna 123 ñ','super').result,'ᴸᵘⁿᵃ ¹²³ ñ');assert.equal(convertSmall('Luna 123 ñ','sub').result,'Lᵤₙₐ ₁₂₃ ñ');assert.equal(convertSmall('n\u0303 👩‍💻','super').result,'ñ 👩‍💻');assert.ok(convertSmall('q ñ','super').unsupported.includes('q'));});
test('curated unique symbols and category/code search',()=>{assert.equal(new Set(SYMBOLS.map(x=>x.value)).size,SYMBOLS.length);assert.ok(findSymbols('corazon','corazones').some(x=>x.value==='♡'));assert.ok(findSymbols('U+2661').some(x=>x.value==='♡'));assert.equal(symbolCode('❤️'),'U+2764 U+FE0F');assert.equal(findSymbols('corona','flechas').length,0);});

test('crown nick composition preserves text and reports missing superscript',()=>{assert.equal(composeCrownedNick('Luna','Sol','♛','both',false,false).text,'♛ Sol Luna ♛');assert.equal(composeCrownedNick('Luna','ab','♕','after',true,true).text,'꧁ ᵃᵇ Luna ♕ ꧂');assert.equal(composeCrownedNick('','ab','♛','both',true,false).text,'');assert.ok(composeCrownedNick('Luna','q','♛','before',true,false).unsupported.includes('q'));});


test('aesthetic themes filter existing unique symbols and intersect category search',async()=>{
 const {SYMBOLS,SYMBOL_THEMES,findSymbols,frameSymbolText}=await load('data/symbolCatalog.ts');
 for(const theme of SYMBOL_THEMES){assert.ok(theme.values.every(value=>SYMBOLS.some(s=>s.value===value)));assert.deepEqual(new Set(findSymbols('', 'all',theme.id).map(s=>s.value)),new Set(theme.values));}
 assert.ok(findSymbols('símbolos aesthetic').some(s=>s.value==='♡'));
 assert.ok(findSymbols('simbolos bonitos').length>0);
 assert.deepEqual(findSymbols('U+2661','corazones','coquette').map(s=>s.value),['♡']);
 assert.equal(findSymbols('U+2661','flechas','coquette').length,0);
 assert.equal(frameSymbolText('Luna','♡ ',' ♡'),'♡ Luna ♡');assert.equal(frameSymbolText('','♡ ',' ♡'),'');
});
