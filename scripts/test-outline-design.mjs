import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import ts from 'typescript';
import {createHash} from 'node:crypto';
import {parse} from '../vendor/opentype.module.js';
const root=new URL('../',import.meta.url),source=file=>fs.readFileSync(new URL(file,root),'utf8'),moduleUrl=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
const transpile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const metaUrl=moduleUrl(transpile(source('data/designFonts.ts'))),exportUrl=moduleUrl(transpile(source('services/visualExport.ts')));
const {DESIGN_FONTS}=await import(metaUrl);
const {buildOutlineDesign}=await import(moduleUrl(transpile(source('services/outlineDesign.ts')).replace(/from ['"]..\/data\/designFonts['"]/,"from '"+metaUrl+"'").replace(/from ['"].\/visualExport['"]/,"from '"+exportUrl+"'")));
const opts={text:'Luna',ink:'#783447',outline:'#24201d',stroke:2,background:'#ffffff',transparent:true,spacing:2,lineGap:24};
for(const meta of DESIGN_FONTS)test('Pinned real outlines: '+meta.name,()=>{
 const bytes=fs.readFileSync(new URL('public'+meta.src,root));assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),meta.sha);
 assert.match(source('public'+meta.license),/SIL OPEN FONT LICENSE Version 1.1/);const font=parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
 const missing=Array.from('áéíóúüñÁÉÍÓÚÜÑ¿¡').filter(char=>font.charToGlyphIndex(char)===0);
 const svg=buildOutlineDesign(font,opts);assert.match(svg,/<path d="M/);assert.ok(!svg.includes('<text')&&!svg.includes('font-family'));assert.match(svg,/width="1200" height="600"/);
 if(!missing.length)assert.ok(buildOutlineDesign(font,{...opts,text:'María Ñ\nLuna'}).includes('<path'));else assert.throws(()=>buildOutlineDesign(font,{...opts,text:missing[0]}),/no incluye/);
 assert.throws(()=>buildOutlineDesign(font,{...opts,text:'Luna 👩‍💻'}),/no incluye/);assert.throws(()=>buildOutlineDesign(font,{...opts,text:'A\nB\nC\nD'}),/tres líneas/);
 assert.notEqual(svg,buildOutlineDesign(font,{...opts,text:'Sol'}));assert.ok(buildOutlineDesign(font,{...opts,transparent:false}).includes('<rect'));
});

test('Tattoo font categories cover the existing licensed choices exactly',async()=>{const {DESIGN_ROUTES,tattooFontGroups,TATTOO_FONT_NOTES}=await import(metaUrl);for(const route of ['/letras-tatuajes','/letras-tattoo']){const choices=DESIGN_ROUTES[route],grouped=tattooFontGroups(choices).flatMap(group=>group.ids);assert.deepEqual([...grouped].sort(),[...choices].sort());assert.ok(grouped.every(id=>TATTOO_FONT_NOTES[id]));}});
