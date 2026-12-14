import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { pathToFileURL } from 'node:url';

const out = 'qa-browser';
await fs.mkdir(out, { recursive: true });
const report = { routes: [], interactions: [], domains: [], notes: [
  'Local built site, not production; third-party ad and analytics requests blocked for deterministic app checks.',
  'Clipboard uses Chromium browser permission on localhost. Platform acceptance is not tested.',
  'Domain checks are read-only and advisory; preview hosts need not redirect.'
] };
const sitemap = await fs.readFile('dist/sitemap.xml', 'utf8');
const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
const browserModule = process.env.LP_PLAYWRIGHT_MODULE;
assert.ok(browserModule, 'Set LP_PLAYWRIGHT_MODULE to the temporary Playwright installation');
const { chromium } = await import(pathToFileURL(browserModule).href);
const server = spawn(process.execPath, ['scripts/preview-pages.mjs','--port','0'], { stdio: ['ignore','pipe','inherit'] });
let browser;
const screenshotRoutes = new Set(['/', '/nicks-para-free-fire','/letras-para-instagram','/generador-de-firmas-bonitas','/texto-glitch','/texto-invisible','/blog']);
const origin = await Promise.race([
  once(server.stdout,'data').then(([chunk]) => chunk.toString().match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]),
  once(server,'exit').then(() => { throw Error('Preview exited'); }),
  new Promise((_,reject) => { const t=setTimeout(()=>reject(Error('Preview timeout')),10000); t.unref(); })
]);
try {
  browser = await chromium.launch({ headless: true });
  for (const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:740}]) {
    const context=await browser.newContext({viewport,permissions:['clipboard-read','clipboard-write'],serviceWorkers:'block'});
    await context.route('**/*', r => new URL(r.request().url()).origin === origin ? r.continue() : r.abort());
    const page=await context.newPage();
    let errors=[];
    page.on('pageerror', e=>errors.push(String(e)));
    page.on('console', m=>{if(m.text().includes('React recovery'))errors.push(m.text());});
    for(const route of routes) {
      errors=[];
      const item={route,width:viewport.width};
      try {
        const response=await page.goto(origin+route,{waitUntil:'load',timeout:20000});
        await page.locator('h1').waitFor({state:'visible'});
        await page.evaluate(async()=>{await document.fonts.ready;});
        await page.waitForTimeout(150);
        item.status=response.status();
        item.h1=await page.locator('h1').count();
        item.overflow=await page.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth));
        item.errors=[...errors];
        if(item.overflow>1) item.overflowElements=await page.evaluate(()=>Array.from(document.querySelectorAll('body *')).filter(el=>{const r=el.getBoundingClientRect();return r.right>innerWidth+2&&r.width>0&&!el.closest('.lp-article-table,.overflow-x-auto,[role=region]');}).slice(0,12).map(el=>({tag:el.tagName,className:typeof el.className==='string'?el.className.slice(0,120):'',right:Math.round(el.getBoundingClientRect().right)})));
        item.logoDecoded=await page.locator('.lp-brand-logo').first().evaluate(img=>img.complete&&img.naturalWidth>0);
        item.firstResultTop=await page.evaluate(()=>{const el=document.querySelector('.lp-font-card');return el?Math.round(el.getBoundingClientRect().top):null;});
        item.pass=item.status===200&&item.h1===1&&item.overflow<=1&&!item.errors.length&&item.logoDecoded;
        if((screenshotRoutes.has(route)&&viewport.width!==320)||!item.pass) {
          const filename=(route==='/'?'home':route.slice(1).replaceAll('/','-'))+'-'+viewport.width+'.png';
          await page.screenshot({path:path.join(out,filename),animations:'disabled'});
        }
      }catch(e){item.pass=false;item.error=String(e);}
      report.routes.push(item);
    }
    if(viewport.width!==320){
      const check={width:viewport.width,name:'Current input, decorated output, clipboard and rendered preview'};
      try{
        await page.goto(origin+'/',{waitUntil:'load'});
        const input=page.getByLabel('Texto para convertir',{exact:true});
        await input.fill('Luna ñ');
        await page.locator('#lp-decoration').selectOption('stars');
        const card=page.locator('.lp-font-card').filter({has:page.getByRole('button',{name:'Copiar estilo de letra Normal Sans',exact:true})});
        await card.getByRole('button',{name:'Copiar estilo de letra Normal Sans',exact:true}).click();
        check.copied=await page.evaluate(()=>navigator.clipboard.readText());
        assert.equal(check.copied.normalize('NFC'),'★ Luna ñ ★');
        await page.waitForTimeout(400);
        check.preview=await card.locator('.lp-font-sample').textContent();
        assert.equal(check.preview.normalize('NFC'),check.copied.normalize('NFC'));
        check.pass=true;
      }catch(e){check.pass=false;check.error=String(e);}
      report.interactions.push(check);
    }
    await context.close();
  }
}finally{await browser?.close();server.kill();}
for(const url of [
  'https://conversordeletrasbonitas.org/',
  'https://www.conversordeletrasbonitas.org/',
  'https://letraspro.pages.dev/',
  'https://40627ca6.letraspro.pages.dev/'
]){
  const result={url,chain:[]};
  try{
    let current=url;
    for(let i=0;i<6;i++){
      const r=await fetch(current,{redirect:'manual',signal:AbortSignal.timeout(15000)});
      const location=r.headers.get('location');
      result.chain.push({url:current,status:r.status,location,robots:r.headers.get('x-robots-tag'),mitigated:r.headers.get('cf-mitigated'),server:r.headers.get('server'),cfRay:r.headers.get('cf-ray')});
      if(r.status>=300&&r.status<400&&location){current=new URL(location,current).href;await r.body?.cancel();continue;}
      const html=await r.text();
      result.canonical=html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)?.[1]||null;
      result.final=current; result.responseTitle=html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.slice(0,150)||null; result.brand=html.includes('/logo.svg?v=5'); result.editorial=html.includes('lp-workspace');
      if(r.status===200 && ['conversordeletrasbonitas.org','letraspro.pages.dev'].includes(new URL(current).hostname)){try{const v=await fetch(new URL('/app-version.json',current),{cache:'no-store',signal:AbortSignal.timeout(10000)});result.release=await v.json();}catch(e){result.releaseError=String(e);}} break;
    }
  }catch(e){result.error=String(e);}
  report.domains.push(result);
}
await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({routes:report.routes.length,failed:report.routes.filter(r=>!r.pass),interactions:report.interactions,domains:report.domains},null,2));
