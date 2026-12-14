import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

// Read-only browser audit against the local production build. A route pass
// means its named workflow passed, not every possible option or real app acceptance.
export async function auditTools(browser, origin, out) {
  const generators=['/','/letras-cursivas','/letras-tatuajes','/letras-goticas','/letras-graffiti','/letras-amino','/letras-facebook','/letras-tattoo','/letras-para-instagram','/nicks-para-free-fire','/letras-para-whatsapp','/letras-para-tiktok','/letras-para-discord'];
  const checks=[];
  const context=await browser.newContext({viewport:{width:390,height:844},permissions:['clipboard-read','clipboard-write'],acceptDownloads:true,serviceWorkers:'block'});
  await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  const page=await context.newPage();
  page.setDefaultTimeout(8000);
  let errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const copy=async(button,expected)=>{
    await page.evaluate(()=>navigator.clipboard.writeText('QA_SENTINEL'));
    await button.click();
    await page.waitForFunction(async()=>await navigator.clipboard.readText()!=='QA_SENTINEL');
    const actual=await page.evaluate(()=>navigator.clipboard.readText());
    assert.equal(actual.normalize('NFC'),expected.normalize('NFC'));
    return actual.length;
  };
  const run=async(route,workflow,fn)=>{
    const item={route,workflow}; errors=[];
    try {
      const response=await page.goto(origin+route,{waitUntil:'load',timeout:20000});
      assert.equal(response.status(),200);
      await page.waitForTimeout(200);
      item.evidence=await fn();
      item.errors=[...errors];assert.equal(errors.length,0);
      item.pass=true;
    }catch(e){
      item.pass=false;item.error=String(e);
      await page.screenshot({path:path.join(out,'tool-failure-'+(route==='/'?'home':route.slice(1))+'.png'),animations:'disabled'}).catch(()=>{});
    }
    checks.push(item);
  };
  try{
    for(const route of generators){
      await run(route,'Edit accented input, compare visible result and real clipboard; favorite toggles',async()=>{
        const input=page.locator('[aria-label="Texto para convertir"][data-browser-ready="true"]');
        await input.waitFor({state:'visible'});
        const card=page.locator('.lp-font-card').first();
        const sample=card.locator('.lp-font-sample');
        await input.fill('Prueba Ñ 42');
        await page.waitForTimeout(450);
        const before=await sample.textContent();
        await input.fill('Luna ñ 73');
        await page.waitForTimeout(450);
        const output=await sample.textContent();
        assert.ok(output&&before!==output,'Preview updates after editing');
        const units=await copy(card.getByRole('button',{name:/^Copiar estilo de letra/}),output);
        const favorite=card.getByRole('button',{name:/favoritos$/});
        const previous=await favorite.getAttribute('aria-pressed');
        await favorite.click();
        assert.equal(await favorite.getAttribute('aria-pressed'),previous==='true'?'false':'true');
        await favorite.click();
        if(['/letras-tatuajes','/letras-tattoo','/letras-cursivas','/letras-graffiti','/letras-goticas'].includes(route)){
          const panel=page.locator('.lp-outline-studio');assert.equal(await panel.getAttribute('open'),null);await panel.locator('summary').click();
          await panel.locator('#outline-studio-text').fill('Luna');await panel.locator('.lp-outline-preview svg path').first().waitFor({timeout:15000});
          const preview=panel.locator('.lp-outline-preview svg');assert.equal(await preview.locator('text').count(),0);assert.ok(await preview.locator('path').count()>0);
          const pending=page.waitForEvent('download',{timeout:15000});await panel.getByRole('button',{name:'Descargar diseño SVG',exact:true}).click();const file=path.join(out,'outline-'+route.slice(1)+'.svg');await (await pending).saveAs(file);const vector=await fs.readFile(file,'utf8');assert.ok(vector.includes('<path d=')&&!vector.includes('<text')&&!vector.includes('font-family')&&vector.includes('<title>Luna</title>'));
          if(route==='/letras-tatuajes'){const pngPending=page.waitForEvent('download',{timeout:15000});await panel.getByRole('button',{name:'Descargar diseño PNG',exact:true}).click();const pngFile=path.join(out,'outline-tattoo.png');await(await pngPending).saveAs(pngFile);const bytes=await fs.readFile(pngFile);assert.equal(bytes.readUInt32BE(16),2400);assert.equal(bytes.readUInt32BE(20),1200);await panel.locator('#outline-studio-text').fill('Luna 👩‍💻');await panel.getByRole('alert').waitFor();assert.equal(await panel.getByRole('button',{name:'Descargar diseño SVG',exact:true}).isDisabled(),true);}
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await panel.locator('summary').click();
        }
        if(route==='/letras-para-discord'){
          await page.locator('details').filter({has:page.getByText('Editor Markdown para Discord',{exact:true})}).locator('summary').click();
          await input.fill('Hola ñ\nLuna');
          await page.locator('.lp-native-format').getByRole('button',{name:'Spoiler',exact:true}).click();
          await copy(page.getByRole('button',{name:'Copiar formato nativo',exact:true}),'||Hola ñ||\n||Luna||');
          await page.locator('.lp-native-format').getByRole('button',{name:'Bloque de código',exact:true}).click();
          assert.equal(await page.locator('#native-format-result').inputValue(),'```\nHola ñ\nLuna\n```');
        }
        if(route==='/letras-para-whatsapp'){
          await input.fill('  Hola ñ  \n\n Mundo ');
          await page.locator('.lp-native-format').getByRole('button',{name:'Numeración',exact:true}).click();
          assert.equal(await page.locator('#native-format-result').inputValue(),'1.   Hola ñ  \n\n2.  Mundo ');
          await copy(page.getByRole('button',{name:'Copiar formato nativo',exact:true}),'1.   Hola ñ  \n\n2.  Mundo ');
        }
        if(['/letras-para-instagram','/letras-para-tiktok','/nicks-para-free-fire'].includes(route)){
          const panel=page.locator('details.lp-profile-workbench').filter({has:page.locator('#profile-workbench-name')});
          assert.equal(await panel.getAttribute('open'),null);
          await panel.locator('summary').click();
          await panel.locator('#profile-workbench-name').fill('Luna');
          await panel.locator('#profile-workbench-extra').fill(route==='/nicks-para-free-fire'?'SOL':'Diseño');
          if(route==='/nicks-para-free-fire'){
            const first=panel.locator('[data-nick-result]').first();
            assert.equal(await first.textContent(),'SOL · Luna');
            await panel.locator('#profile-workbench-position').selectOption('after');
            assert.equal(await first.textContent(),'Luna · SOL');
            await copy(panel.getByRole('button',{name:/^Copiar nick /}).first(),'Luna · SOL');
            const variants=await panel.locator('[data-nick-result]').allTextContents();assert.ok(variants.length>=3);assert.equal(new Set(variants.map(v=>v.normalize('NFC'))).size,variants.length);
          }else{
            await panel.locator('#profile-workbench-contact').fill('correo@example.com');
            await panel.locator('#profile-workbench-separator').selectOption('star');
            const result=panel.locator('#profile-workbench-result');
            assert.equal(await result.inputValue(),'Luna\n✦ Diseño\n✦ correo@example.com');
            await copy(panel.getByRole('button',{name:'Copiar biografía',exact:true}),await result.inputValue());
          }
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Expanded workbench must not overflow mobile viewport');
          await page.screenshot({path:path.join(out,'workbench-'+route.slice(1)+'.png'),animations:'disabled'});
          await panel.locator('summary').click();
        }
        if(route==='/'){
          const names=page.locator('.lp-name-design');await names.locator('summary').click();
          await names.locator('#name-design-first').fill('María');await names.locator('#name-design-last').fill('Luna Sol');
          await names.locator('#name-design-format').selectOption('initials');
          assert.equal(await names.locator('[data-name-result="sans"]').inputValue(),'MLS');
          await names.locator('#name-design-decoration').selectOption('stars');
          await copy(names.getByRole('button',{name:'Copiar nombre Original',exact:true}),'★ MLS ★');
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
          await names.locator('summary').click();
        }
        if(route==='/nicks-para-free-fire'){
          const crownPanel=page.locator('details.lp-profile-workbench').filter({has:page.locator('#crown-nick')});
          await crownPanel.locator('summary').click();
          await crownPanel.getByRole('button',{name:'Usar texto del conversor',exact:true}).click();
          assert.equal(await crownPanel.locator('#crown-nick').inputValue(),'Luna ñ 73');
          await crownPanel.locator('#crown-clan').fill('ab');
          await crownPanel.getByLabel('Clan en superíndice').check();
          await copy(crownPanel.getByRole('button',{name:'Copiar nick con corona',exact:true}),'♛ ᵃᵇ Luna ñ 73 ♛');
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
          await crownPanel.locator('summary').click();
          await page.getByRole('button',{name:'Estrellas',exact:true}).click();
          assert.equal(await page.locator('#lp-decoration').inputValue(),'stars');
        }
        return {clipboardUnits:units,previewChanged:true,favoriteToggled:true};
      });
    }
    await run('/repetidor-de-texto','Repeat three times with comma, copy, invalidate stale result',async()=>{
      await page.locator('#repeat-text').fill('Hola');
      await page.locator('#repeat-count').fill('3');
      await page.getByRole('button',{name:'Coma',exact:true}).click();
      await page.getByRole('button',{name:'Generar Texto',exact:true}).click();
      const result=page.getByLabel('Resultado del texto repetido');
      assert.equal(await result.inputValue(),'Hola, Hola, Hola');
      const button=page.getByRole('button',{name:'Copiar',exact:true});
      await copy(button,await result.inputValue());
      await page.locator('#repeat-count').fill('4');
      assert.equal(await button.isDisabled(),true);
      return {result:'Hola, Hola, Hola',staleCopyBlocked:true};
    });
    await run('/texto-invisible','Copy U+3164 three times; alternate character and manual selection',async()=>{
      await page.locator('#invisible-quantity').fill('3');
      await copy(page.getByRole('button',{name:'Copiar Carácter',exact:true}),'\u3164'.repeat(3));
      await copy(page.getByRole('button',{name:/Copiar Espacio Pequeño/}),'\u200b'.repeat(3));
      await page.locator('#invisible-quantity').fill('5');
      assert.equal(await page.locator('#manual-invisible').inputValue(),'\u200b'.repeat(5));
      return {initialUnits:3,manualUnits:5,codePoint:'U+200B'};
    });
    await run('/texto-glitch','Zero all sliders and copy the unchanged input',async()=>{
      await page.getByLabel('Texto para efecto glitch').fill('Noche ñ');
      for(const name of ['Caos superior','Caos medio','Caos inferior']){
        const slider=page.getByRole('slider',{name,exact:true});
        await slider.focus();await slider.press('Home');
      }
      await page.waitForTimeout(250);
      await copy(page.getByRole('button',{name:'Copiar Texto Maldito',exact:true}),'Noche ñ');
      await page.locator('#clean-zalgo-input').fill('H\u0338o\u0352la ñ 👩‍💻');
      assert.equal(await page.locator('#clean-zalgo-result').inputValue(),'Hola ñ 👩‍💻');
      await copy(page.getByRole('button',{name:'Copiar texto limpio',exact:true}),'Hola ñ 👩‍💻');
      return {zeroLevelsPreserveText:true,cleanupCopied:true};
    });
    await run('/texto-al-reves','Reverse accents and emoji, copy exact output',async()=>{
      await page.getByLabel('Texto a invertir').fill('A😊ñ');
      await page.getByRole('button',{name:'Espejo / Invertir',exact:true}).click();
      assert.equal(await page.getByLabel('Texto convertido').inputValue(),'ñ😊A');
      await copy(page.getByRole('button',{name:'Copiar',exact:true}),'ñ😊A');
      return {result:'ñ😊A'};
    });
    await run('/letras-grandes','Generate ASCII and copy exact visible multiline art',async()=>{
      await page.locator('#big-text-input').fill('AÑO');
      const result=await page.getByRole('region',{name:'Vista previa de arte ASCII'}).locator('pre').textContent();
      assert.ok(result&&result.split('\n').length>=3);
      await copy(page.getByRole('button',{name:'Copiar arte ASCII'}),result);
      await page.locator('#big-text-style').selectOption('pixel');
      const pixel=await page.getByRole('region',{name:'Vista previa de arte ASCII'}).locator('pre').textContent();assert.ok(pixel.includes('#')&&pixel!==result);
      await page.locator('#big-text-gap').focus();await page.locator('#big-text-gap').press('End');
      const spaced=await page.getByRole('region',{name:'Vista previa de arte ASCII'}).locator('pre').textContent();assert.ok(spaced.split('\n')[0].length>pixel.split('\n')[0].length);
      await copy(page.getByRole('button',{name:'Copiar arte ASCII'}),spaced);
      await page.locator('#big-text-style').selectOption('solid');
      const solid=await page.getByRole('region',{name:'Vista previa de arte ASCII'}).locator('pre').textContent();assert.ok(solid.includes('█'));
      await copy(page.getByRole('button',{name:'Copiar arte ASCII'}),solid);
      return {lines:result.split('\n').length,stylesChecked:3,spacingChecked:true};
    });
    for(const [route,edit,expected,w,h] of [
      ['/moldes-de-letras-para-imprimir',async()=>{await page.locator('#molde-mode').selectOption('word');await page.locator('#molde-word').fill('LUNA');await page.locator('#molde-font').selectOption('serif');await page.locator('#molde-stroke').focus();await page.locator('#molde-stroke').press('End');},'LUNA',794,1123],
      ['/generador-de-firmas-bonitas',async()=>{await page.locator('#firma-name').fill('Ana Luna');await page.locator('#firma-spacing').focus();await page.locator('#firma-spacing').press('End');},'Ana Luna',900,400],
      ['/generador-de-texto-curvo',async()=>{await page.locator('#curve-text').fill('LUNA');await page.getByRole('button',{name:'Arco inferior'}).click();await page.locator('#curve-font').selectOption('serif');await page.locator('#curve-spacing').focus();await page.locator('#curve-spacing').press('End');},'LUNA',900,500]
    ]){
      await run(route,'Edit graphic, download and inspect SVG and PNG bytes',async()=>{
        await edit();await page.waitForTimeout(300);
        const download=async(label,ext)=>{
          const pending=page.waitForEvent('download',{timeout:15000});
          await page.getByRole('button',{name:label,exact:true}).click();
          const file=path.join(out,route.slice(1)+'.'+ext);
          await (await pending).saveAs(file);
          return fs.readFile(file);
        };
        const svg=(await download('Descargar SVG','svg')).toString('utf8');
        assert.ok(svg.includes('<svg')&&svg.includes(expected),'SVG includes edited input');
        if(route==='/moldes-de-letras-para-imprimir'){assert.ok(svg.includes('font-family="Georgia, serif"'));assert.ok(svg.includes('stroke-width="6"'));}
        if(route==='/generador-de-firmas-bonitas')assert.ok(svg.includes('letter-spacing="8"'));
        if(route==='/generador-de-texto-curvo'){assert.ok(svg.includes('font-family="Georgia, serif"'));assert.ok(svg.includes('letter-spacing="8"'));}
        const png=await download('Descargar PNG','png');
        assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
        // The production exporter intentionally rasterizes at 2x, capped at 3200 × 4200.
        const pngWidth=png.readUInt32BE(16),pngHeight=png.readUInt32BE(20);
        assert.equal(pngWidth,Math.min(3200,w*2));
        assert.equal(pngHeight,Math.min(4200,h*2));
        assert.ok(svg.includes(`width="${w}"`)&&svg.includes(`height="${h}"`),'SVG retains logical dimensions');
        const evidence={svgText:expected,svgWidth:w,svgHeight:h,pngWidth,pngHeight};
        if(route==='/moldes-de-letras-para-imprimir'){
          await page.locator('#molde-mode').selectOption('batch');
          await page.locator('#molde-batch').selectOption('numbers');
          await page.getByRole('button',{name:'Hoja siguiente'}).click();
          assert.equal(await page.locator('.graphic-preview svg text').textContent(),'1');
          const pending=context.waitForEvent('page',{timeout:10000});
          await page.getByRole('button',{name:'Imprimir todas las hojas / PDF',exact:true}).click();
          const popup=await pending;
          try{await popup.locator('.print-sheet').first().waitFor();assert.equal(await popup.locator('.print-sheet').count(),10);assert.deepEqual(await popup.locator('.print-sheet svg text').allTextContents(),Array.from({length:10},(_,i)=>String(i)));await popup.emulateMedia({media:'print'});const pdf=await popup.pdf({preferCSSPageSize:true,printBackground:true});assert.equal(pdf.subarray(0,5).toString(),'%PDF-');const pageCount=(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;assert.equal(pageCount,10,'Ten distinct PDF pages');await fs.writeFile(path.join(out,'numbers-a4.pdf'),pdf);evidence.batchSheets=10;evidence.pdfPages=pageCount;}finally{await popup.close();}
        }
        if(route==='/generador-de-texto-curvo'){
          await page.getByRole('button',{name:'Círculo completo',exact:true}).click();
          await page.locator('#curve-radius').focus();await page.locator('#curve-radius').press('Home');
          await page.waitForTimeout(200);
          const circle=(await download('Descargar SVG','circle.svg')).toString('utf8');
          assert.ok(circle.includes('A 110 110 0 1 1')&&circle.includes('LUNA'));
          const extent=await page.locator('.graphic-preview svg textPath').evaluate(el=>({width:el.getComputedTextLength(),path:el.ownerSVGElement.querySelector('defs path').getTotalLength()}));assert.ok(extent.width<=extent.path);evidence.circleRadius=110;
        }
        return evidence;
      });
    }
    await run('/letras-pequenas','Compare small caps, superscript and subscript; copy exact results',async()=>{
      await page.locator('#small-text').fill('Luna 123 ñ');
      assert.equal(await page.locator('[data-small-mode="smallcaps"] textarea').inputValue(),'ʟᴜɴᴀ 123 ñ');
      await copy(page.getByRole('button',{name:'Copiar Superíndice (arriba)',exact:true}),'ᴸᵘⁿᵃ ¹²³ ñ');
      await copy(page.getByRole('button',{name:'Copiar Subíndice (abajo)',exact:true}),'Lᵤₙₐ ₁₂₃ ñ');
      await copy(page.getByRole('button',{name:'Copiar Mayúsculas pequeñas',exact:true}),'ʟᴜɴᴀ 123 ñ');
      await page.locator('#small-text').fill('');
      assert.equal(await page.locator('[data-small-mode="super"] textarea').inputValue(),'');
      assert.equal(await page.getByRole('button',{name:'Copiar Superíndice (arriba)',exact:true}).isDisabled(),true);
      return {modes:3,emptyInputChecked:true};
    });
    for(const route of ['/simbolos','/simbolos/corazones']){
      await run(route,'Search Unicode, add and copy, persist favorite',async()=>{
        await page.locator('#symbol-query').fill('U+2661');
        const glyph=page.locator('[data-symbol="♡"]');await glyph.waitFor();
        await copy(page.getByRole('button',{name:'Copiar Corazón vacío',exact:true}),'♡');
        await page.locator('#symbol-composition').fill('Luna');await page.getByRole('button',{name:'Añadir Corazón vacío',exact:true}).click();
        await copy(page.getByRole('button',{name:'Copiar composición',exact:true}),'Luna♡');
        const fav=page.getByRole('button',{name:'Favorito Corazón vacío',exact:true});if(await fav.getAttribute('aria-pressed')!=='true')await fav.click();
        await page.reload({waitUntil:'load'});await page.locator('#symbol-query').fill('U+2661');await page.getByRole('button',{name:'Favorito Corazón vacío',exact:true}).waitFor();assert.equal(await page.getByRole('button',{name:'Favorito Corazón vacío',exact:true}).getAttribute('aria-pressed'),'true');
        await page.locator('#symbol-query').fill('corazon');
        assert.ok(await page.locator('[data-symbol="♡"]').count());
        if(route==='/simbolos'){
          await page.locator('#symbol-query').fill('');
          await page.locator('#symbol-category').selectOption('coronas');
          assert.equal(await page.locator('[data-symbol="♡"]').count(),0);
          assert.ok(await page.locator('[data-symbol="♛"]').count());
        }
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Mobile symbol grid must fit');
        return {searched:'U+2661',composition:'Luna♡',favoritePersisted:true,accentSearch:true};
      });
    }
    await run('/letras-aesthetic','Compare themes, remove decoration, copy composed text',async()=>{
      await page.locator('#style-title').fill('Luna');
      await page.locator('#style-detail').fill('Arte');
      const first=page.locator('[data-style-result]').first();
      const decorated=await first.inputValue();assert.ok(decorated.startsWith('♡ ')&&decorated.endsWith('\nArte'));
      await copy(page.getByRole('button',{name:'Copiar Corazones suaves',exact:true}),decorated);
      await page.getByLabel('Añadir decoración alrededor del nombre').uncheck();
      assert.ok(!(await first.inputValue()).includes('♡'));
      await page.locator('#style-theme').selectOption('minimal');
      assert.ok(await page.locator('[data-style-result="sans"]').count());
      await page.locator('#style-theme').selectOption('retro');
      assert.ok(await page.locator('[data-style-result="monospace"]').count());
      await page.locator('#style-theme').selectOption('dark');
      assert.ok(await page.locator('[data-style-result="serif-bold"]').count());
      await page.locator('#style-title').fill('');assert.equal(await page.locator('[data-style-result]').count(),0);
      return {themesChecked:4,copy:true,emptyInput:true};
    });
    await run('/letras-elegantes','Compare formal compositions and export vector design',async()=>{
      await page.locator('#style-title').fill('Luna');await page.locator('#style-detail').fill('2026');
      const result=await page.locator('[data-style-result="script-fine"]').inputValue();assert.ok(result.endsWith('\n2026'));
      await copy(page.getByRole('button',{name:'Copiar Caligrafía fina',exact:true}),result);
      const panel=page.locator('.lp-outline-studio');await panel.locator('summary').click();
      await panel.getByRole('button',{name:'Usar texto del conversor',exact:true}).click();assert.equal(await panel.locator('#outline-studio-text').inputValue(),'Luna\n2026');
      await panel.locator('.lp-outline-preview svg path').first().waitFor({timeout:15000});
      const pending=page.waitForEvent('download',{timeout:15000});await panel.getByRole('button',{name:'Descargar diseño SVG',exact:true}).click();
      const file=path.join(out,'elegant-design.svg');await(await pending).saveAs(file);const svg=await fs.readFile(file,'utf8');assert.ok(svg.includes('<path d=')&&!svg.includes('<text'));
      return {copy:true,vectorExport:true};
    });
    await run('/simbolos/coronas','Compose crown nick with superscript clan, position and frame',async()=>{
      await page.locator('#crown-nick').fill('Luna');await page.locator('#crown-clan').fill('ab');
      await page.getByLabel('Clan en superíndice').check();await page.locator('#crown-symbol').selectOption('♕');
      await page.locator('#crown-position').selectOption('after');await page.getByLabel('Marco ꧁ ꧂').check();
      assert.equal(await page.locator('#crown-result').inputValue(),'꧁ ᵃᵇ Luna ♕ ꧂');
      await copy(page.getByRole('button',{name:'Copiar nick con corona',exact:true}),'꧁ ᵃᵇ Luna ♕ ꧂');
      await page.locator('#symbol-query').fill('U+265B');assert.ok(await page.locator('[data-symbol="♛"]').count());await copy(page.getByRole('button',{name:'Copiar Reina negra de ajedrez',exact:true}),'♛');
      await page.locator('#crown-nick').fill('');assert.equal(await page.getByRole('button',{name:'Copiar nick con corona',exact:true}).isDisabled(),true);
      return {clanSuperscript:true,position:true,frame:true,copy:true};
    });
    await run('/letras-raras','Compare unusual letters and inspect exact Unicode points',async()=>{
      await page.locator('#rare-text').fill('Luna');
      const actual=await page.locator('[data-rare-result="bubble"]').inputValue();assert.equal(actual,'Ⓛⓤⓝⓐ');
      await copy(page.getByRole('button',{name:'Copiar Burbujas',exact:true}),actual);
      await page.getByRole('button',{name:'Inspeccionar Doble trazo',exact:true}).click();
      const selected=await page.locator('[data-rare-result="double-struck"]').inputValue();
      const expected=Array.from(selected,c=>'U+'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')).join(' ');
      assert.equal(await page.locator('#rare-codes').inputValue(),expected);
      await copy(page.getByRole('button',{name:'Copiar códigos Unicode',exact:true}),expected);
      await page.locator('#rare-text').fill('');assert.equal(await page.getByRole('button',{name:'Copiar códigos Unicode',exact:true}).isDisabled(),true);
      return {exactCopy:true,unicodeInspection:true,emptyInput:true};
    });
    await run('/nicks-para-free-fire','Ready name themes and editing',async()=>{
      const ideas=page.locator('[data-nick-ideas]');assert.equal(await ideas.locator('[data-ready-nick]').count(),6);
      await ideas.locator('#nick-idea-theme').selectOption('dark');assert.equal(await ideas.locator('[data-ready-nick]').count(),4);
      await copy(ideas.getByRole('button',{name:'Copiar nombre Niebla',exact:true}),'༺ Niebla ༻');
      await ideas.getByRole('button',{name:'Editar nombre Niebla',exact:true}).click();assert.equal(await page.locator('#profile-workbench-name').inputValue(),'Niebla');
      return {copy:true,edit:true};
    });
    await run('/letras-cursivas','Spanish alphabet copy and script selection',async()=>{
      assert.equal(await page.locator('[data-alphabet-glyph]').count(),64);
      const glyph=page.locator('[data-alphabet-glyph="Ñ"]');await copy(glyph,await glyph.textContent());
      const before=await page.locator('[data-alphabet-glyph="A"]').textContent();
      await page.getByLabel('Estilo del abecedario').selectOption('script-bold');
      assert.notEqual(await page.locator('[data-alphabet-glyph="A"]').textContent(),before);
      return {alphabet:64,copy:true,styleChanged:true};
    });
    await run('/letras-cholas','Name copy, alphabet and licensed vector export',async()=>{
      await page.locator('#cholas-text').fill('Luna 1998');const value=await page.locator('[data-cholas-result="fraktur"]').inputValue();
      await copy(page.getByRole('button',{name:'Copiar Gótica',exact:true}),value);
      assert.equal(await page.locator('[data-alphabet-glyph]').count(),64);
      const glyph=page.locator('[data-alphabet-glyph="9"]');await copy(glyph,await glyph.textContent());
      const panel=page.locator('.lp-outline-studio');await panel.locator('summary').click();await panel.getByRole('button',{name:'Usar texto del conversor',exact:true}).click();
      await panel.locator('.lp-outline-preview svg path').first().waitFor({timeout:15000});
      const pending=page.waitForEvent('download',{timeout:15000});await panel.getByRole('button',{name:'Descargar diseño SVG',exact:true}).click();
      const file=path.join(out,'cholas.svg');await(await pending).saveAs(file);const svg=await fs.readFile(file,'utf8');assert.ok(svg.includes('<path d=')&&!svg.includes('<text'));
      const pngPending=page.waitForEvent('download',{timeout:15000});await panel.getByRole('button',{name:'Descargar diseño PNG',exact:true}).click();const pngFile=path.join(out,'cholas.png');await(await pngPending).saveAs(pngFile);const png=await fs.readFile(pngFile);assert.equal(png.readUInt32BE(16),2400);assert.equal(png.readUInt32BE(20),1200);
      return {alphabet:64,copy:true,svg:true,png:true};
    });
    await run('/letras-decoradas','Editable frames and line composition',async()=>{
      await page.locator('#decorated-first').fill('Luna');await page.locator('#decorated-second').fill('Sol');await page.locator('#decorated-first-style').selectOption('plain');await page.locator('#decorated-second-style').selectOption('sans-bold');
      await page.locator('#decorated-separator').selectOption('\n');await page.locator('#decorated-left').fill('[');await page.locator('#decorated-right').fill(']');await page.getByLabel('Decorar cada línea por separado').check();
      const expected='[Luna]\n[𝗦𝗼𝗹]';assert.equal(await page.locator('#decorated-result').inputValue(),expected);await copy(page.getByRole('button',{name:'Copiar decoración',exact:true}),expected);await copy(page.getByRole('button',{name:'Copiar original',exact:true}),'Luna\nSol');
      return {styles:true,frames:true,lineMode:true,copy:true};
    });
    await run('/letras-negritas','Partial bold with original clipboard',async()=>{
      assert.equal(await page.locator('[data-bold-result]').count(),4);await page.getByLabel('Resaltar solo un fragmento').check();await page.locator('#bold-before').fill('Oferta: ');await page.locator('#bold-text').fill('Luna');await page.locator('#bold-after').fill(' 2026');
      const expected='Oferta: 𝗟𝘂𝗻𝗮 2026';assert.equal(await page.locator('[data-bold-result="sans-bold"]').inputValue(),expected);await copy(page.getByRole('button',{name:'Copiar Negrita sin serif',exact:true}),expected);await copy(page.getByRole('button',{name:'Copiar original',exact:true}),'Oferta: Luna 2026');
      return {styles:4,partial:true,copy:true};
    });
    await run('/simbolos','Aesthetic filters and editable symbol frames',async()=>{
      await page.locator('#symbol-query').fill('símbolos aesthetic');
      assert.ok(await page.locator('[data-symbol="♡"]').count());
      await page.locator('#symbol-theme').selectOption('coquette');
      assert.equal(await page.locator('[data-symbol]').count(),7);
      await page.locator('#symbol-category').selectOption('corazones');
      assert.ok(await page.locator('[data-symbol="♡"]').count());
      assert.equal(await page.locator('[data-symbol="✿"]').count(),0);
      await page.locator('#symbol-composition').fill('Luna');
      await page.getByRole('button',{name:'Aplicar marco Coquette',exact:true}).click();
      assert.equal(await page.locator('#symbol-composition').inputValue(),'♡ Luna ♡');
      await copy(page.getByRole('button',{name:'Copiar composición',exact:true}),'♡ Luna ♡');
      await page.getByRole('button',{name:'Restablecer filtros',exact:true}).click();
      assert.equal(await page.locator('#symbol-theme').inputValue(),'all');
      assert.equal(await page.locator('#symbol-composition').inputValue(),'♡ Luna ♡');
      return {theme:true,category:true,frame:true,copy:true,reset:true};
    });
    for(const route of ['/letras-tatuajes','/letras-tattoo']){
      await run(route,'Grouped tattoo font options and selected design guidance',async()=>{
        const panel=page.locator('.lp-outline-studio');await panel.locator('summary').click();
        const select=panel.locator('#outline-studio-font');
        await select.waitFor({state:'visible',timeout:8000});
        assert.equal(await select.locator('optgroup').count(),route==='/letras-tatuajes'?4:3);
        await select.selectOption('alex-brush');
        await panel.locator('#outline-studio-text').fill('Luna');
        assert.ok((await panel.locator('[data-tattoo-font-note]').textContent()).includes('Trazo cursivo'));
        const preview=panel.locator('.lp-outline-preview svg');
        await preview.locator('path').first().waitFor({timeout:15000});
        const first=await preview.locator('path').first().getAttribute('d');
        assert.ok(first);
        await select.selectOption('cinzel-decorative');
        assert.ok((await panel.locator('[data-tattoo-font-note]').textContent()).includes('Mayúsculas ornamentales'));
        await page.waitForFunction(previous=>{const path=document.querySelector('.lp-outline-studio .lp-outline-preview svg path');return !!path&&path.getAttribute('d')!==previous;},first,{timeout:15000});
        return {grouped:true,styleGuidance:true,vectorPreviewChanged:true};
      });
    }
  }finally{await context.close();}
  assert.equal(checks.length,36);
  return checks;
}
