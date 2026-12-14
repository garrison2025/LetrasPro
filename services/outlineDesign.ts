import type {OutlineFont} from '../vendor/opentype.module.js';
import {DESIGN_FONTS,type DesignFontId} from '../data/designFonts';
import {escapeSvg} from './visualExport';
const cache=new Map<DesignFontId,Promise<OutlineFont>>();
export function loadDesignFont(id:DesignFontId):Promise<OutlineFont>{
  const previous=cache.get(id);if(previous)return previous;
  const meta=DESIGN_FONTS.find(f=>f.id===id);if(!meta)return Promise.reject(new Error('Tipografía desconocida.'));
  const pending=Promise.all([import('../vendor/opentype.module.js'),fetch(meta.src)]).then(async ([parser,response])=>{
    if(!response.ok)throw new Error('No se pudo cargar la tipografía local.');
    const bytes=await response.arrayBuffer();if(bytes.byteLength>1024*1024||bytes.byteLength<1024)throw new Error('Archivo de tipografía inesperado.');
    return parser.parse(bytes);
  }).catch(error=>{cache.delete(id);throw error;});
  cache.set(id,pending);return pending;
}
export const STUDIO_WIDTH=1200,STUDIO_HEIGHT=600;
export interface DesignOptions {text:string;ink:string;outline:string;stroke:number;background:string;transparent:boolean;spacing:number;lineGap:number;}
const hex=(value:string,fallback:string)=>/^#[0-9a-f]{6}$/i.test(value)?value:fallback;
const clamp=(value:number,min:number,max:number,fallback:number)=>Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback;
const round=(value:number)=>Number(value.toFixed(3));
export function buildOutlineDesign(font:OutlineFont,options:DesignOptions):string{
  const text=options.text.normalize('NFC').replace(/\r\n?/g,'\n');
  if(!text.trim()||text.length>120||text.split('\n').length>3)throw new Error('Escribe entre 1 y 120 unidades UTF-16 en hasta tres líneas.');
  const missing=[...new Set(Array.from(text).filter(char=>char!=='\n'&&font.charToGlyphIndex(char)===0))];
  if(missing.length)throw new Error('Esta tipografía no incluye: '+missing.map(char=>'U+'+char.codePointAt(0)!.toString(16).toUpperCase()).join(', ')+'. Elige otra o edita el texto.');
  const stroke=clamp(options.stroke,0,10,0),gap=clamp(options.lineGap,12,80,24),spacing=clamp(options.spacing,0,12,0)/100;
  const lines=text.split('\n').map(line=>{const path=font.getPath(line,0,0,100,{kerning:true,letterSpacing:spacing});const d=path.toPathData(3);const box=d?path.getBoundingBox():{x1:0,x2:0,y1:0,y2:0};return {d,box,width:Math.max(0,box.x2-box.x1),height:Math.max(0,box.y2-box.y1)};});
  if(!lines.some(line=>line.d))throw new Error('No hay contornos visibles en este texto.');
  const maxWidth=Math.max(1,...lines.map(line=>line.width)),heights=lines.map(line=>Math.max(35,line.height)),totalHeight=heights.reduce((sum,height)=>sum+height,0)+gap*(lines.length-1);
  const scale=Math.min(4,(STUDIO_WIDTH-120-2*stroke)/maxWidth,(STUDIO_HEIGHT-100-2*stroke)/totalHeight);
  let y=(STUDIO_HEIGHT-totalHeight*scale)/2;
  const paths=lines.map((line,i)=>{const x=(STUDIO_WIDTH-line.width*scale)/2-line.box.x1*scale;const baseline=y+(heights[i]-line.height)*scale/2-line.box.y1*scale;y+=(heights[i]+gap)*scale;return line.d?'<path d="'+line.d+'" transform="translate('+round(x)+' '+round(baseline)+') scale('+round(scale)+')" vector-effect="non-scaling-stroke" />':'';}).join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600" viewBox="0 0 1200 600" role="img"><title>'+escapeSvg(text)+'</title>'+(options.transparent?'':'<rect width="1200" height="600" fill="'+hex(options.background,'#f6f2ea')+'"/>')+'<g fill="'+hex(options.ink,'#783447')+'" stroke="'+hex(options.outline,'#24201d')+'" stroke-width="'+stroke+'" paint-order="stroke fill" stroke-linejoin="round">'+paths+'</g></svg>';
}