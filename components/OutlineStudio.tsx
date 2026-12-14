import React,{useEffect,useMemo,useState} from 'react';
import type {OutlineFont} from '../vendor/opentype.module.js';
import {DESIGN_FONTS,DESIGN_ROUTES,tattooFontGroups,TATTOO_FONT_NOTES,type DesignFontId} from '../data/designFonts';
import {buildOutlineDesign,loadDesignFont,STUDIO_WIDTH,STUDIO_HEIGHT} from '../services/outlineDesign';
import {downloadPng,downloadSvg} from '../services/visualExport';
import {truncateText} from '../services/text';
export default function OutlineStudio({route,input}:{route:string;input:string}){
 const choices=DESIGN_ROUTES[route]||[];
 const tattoo=route==='/letras-tatuajes'||route==='/letras-tattoo';
 const [open,setOpen]=useState(false),[id,setId]=useState<DesignFontId>(choices[0]||'alex-brush'),[text,setText]=useState('María Luna');
 const [ink,setInk]=useState('#783447'),[outline,setOutline]=useState('#24201d'),[stroke,setStroke]=useState(0),[background,setBackground]=useState('#f6f2ea'),[transparent,setTransparent]=useState(true),[spacing,setSpacing]=useState(0),[lineGap,setLineGap]=useState(24);
 const [loaded,setLoaded]=useState<{id:DesignFontId;font:OutlineFont}|null>(null),[error,setError]=useState(''),[attempt,setAttempt]=useState(0),[busy,setBusy]=useState(false);
 useEffect(()=>{if(!open)return;let active=true;setError('');loadDesignFont(id).then(font=>{if(active)setLoaded({id,font});}).catch(e=>{if(active)setError(e instanceof Error?e.message:'No se pudo cargar la tipografía.');});return ()=>{active=false;};},[open,id,attempt]);
 const result=useMemo(()=>{if(!open||loaded?.id!==id)return {svg:'',error:''};try{return {svg:buildOutlineDesign(loaded.font,{text,ink,outline,stroke,background,transparent,spacing,lineGap}),error:''};}catch(e){return {svg:'',error:e instanceof Error?e.message:'No se pudo preparar el diseño.'};}},[open,loaded,id,text,ink,outline,stroke,background,transparent,spacing,lineGap]);
 const selected=DESIGN_FONTS.find(font=>font.id===id)!;
 const save=async()=>{if(!result.svg)return;setBusy(true);setError('');try{await downloadPng(result.svg,'diseno-'+text,STUDIO_WIDTH,STUDIO_HEIGHT);}catch(e){setError(e instanceof Error?e.message:'No se pudo descargar PNG.');}finally{setBusy(false);}};
 return <details className="lp-profile-workbench lp-outline-studio" onToggle={e=>setOpen(e.currentTarget.open)}>
 <summary>Estudio gráfico · tipografías reales</summary>
 <p>Diseña con fuentes locales y descarga contornos vectoriales en SVG o una imagen PNG de 2400 × 1200. A diferencia de las letras Unicode, este diseño no se copia como texto de chat.</p>
 {open&&<>
 <label htmlFor="outline-studio-text">Texto del diseño · hasta tres líneas</label><textarea id="outline-studio-text" rows={3} value={text} onChange={e=>setText(truncateText(e.target.value,120).split('\n').slice(0,3).join('\n'))}/>
 <button type="button" disabled={!input.trim()} onClick={()=>setText(truncateText(input,120).split('\n').slice(0,3).join('\n'))}>Usar texto del conversor</button>
 <label htmlFor="outline-studio-font">Tipografía</label><select id="outline-studio-font" value={id} onChange={e=>setId(e.target.value as DesignFontId)}>{tattoo?tattooFontGroups(choices).map(group=><optgroup key={group.label} label={group.label}>{group.ids.map(choice=><option key={choice} value={choice}>{DESIGN_FONTS.find(f=>f.id===choice)!.name}</option>)}</optgroup>):choices.map(choice=><option key={choice} value={choice}>{DESIGN_FONTS.find(f=>f.id===choice)!.name}</option>)}</select>
 {tattoo&&<p data-tattoo-font-note>{TATTOO_FONT_NOTES[id]} No es una predicción del resultado sobre la piel.</p>}
 <p>Fuente: {selected.name} · <a href={selected.license}>SIL OFL 1.1</a> · <a href={selected.source}>Origen</a></p>
 <div className="lp-outline-colors"><div><label htmlFor="outline-studio-ink">Color de letras</label><input id="outline-studio-ink" type="color" value={ink} onChange={e=>setInk(e.target.value)}/></div><div><label htmlFor="outline-studio-outline">Color de contorno</label><input id="outline-studio-outline" type="color" value={outline} onChange={e=>setOutline(e.target.value)}/></div><div><label htmlFor="outline-studio-bg">Fondo</label><input id="outline-studio-bg" type="color" value={background} disabled={transparent} onChange={e=>setBackground(e.target.value)}/></div></div>
 <label className="lp-outline-check"><input type="checkbox" checked={transparent} onChange={e=>setTransparent(e.target.checked)}/> Fondo transparente</label>
 <label htmlFor="outline-studio-stroke">Contorno: {stroke}px</label><input id="outline-studio-stroke" type="range" min="0" max="10" value={stroke} onChange={e=>setStroke(Number(e.target.value))}/>
 <label htmlFor="outline-studio-spacing">Espaciado: {spacing}%</label><input id="outline-studio-spacing" type="range" min="0" max="12" value={spacing} onChange={e=>setSpacing(Number(e.target.value))}/>
 <label htmlFor="outline-studio-line-gap">Separación de líneas: {lineGap}</label><input id="outline-studio-line-gap" type="range" min="12" max="80" value={lineGap} onChange={e=>setLineGap(Number(e.target.value))}/>
 {!result.svg&&!error&&!result.error&&<p role="status">Cargando tipografía local…</p>}{(error||result.error)&&<p role="alert">{result.error||error}</p>}{error&&loaded?.id!==id&&<button type="button" onClick={()=>setAttempt(n=>n+1)}>Reintentar</button>}
 <div className="lp-outline-preview" aria-label="Vista previa vectorial" dangerouslySetInnerHTML={{__html:result.svg}}/>
 <div className="lp-outline-actions"><button type="button" disabled={!result.svg||busy} onClick={()=>void save()}>{busy?'Exportando…':'Descargar diseño PNG'}</button><button type="button" disabled={!result.svg} onClick={()=>downloadSvg(result.svg,'diseno-'+text)}>Descargar diseño SVG</button></div>
 <p>El SVG contiene trazados, no depende de tener la fuente instalada. Los símbolos sin glifo disponible se indican antes de exportar. Para tatuajes, usa el diseño solo como referencia del artista.</p>
 </>}
 </details>;
}