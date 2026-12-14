import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import {FONTS,convertText} from '../services/fontMaps';
import {splitCharacters,truncateText} from '../services/text';
import {applyDecoration,DECORATORS} from '../services/decorators';
import {useClipboard} from '../hooks/useClipboard';
import Toast from './Toast';

const options=[['sans','Original'],['script-fine','Cursiva fina'],['serif-bold','Serif'],['double-struck','Doble trazo'],['fraktur','Gótica']];
const initials=(text:string)=>text.trim().split(/\s+/u).filter(Boolean).map(word=>splitCharacters(word)[0]||'').join('');
export default function NameDesignBuilder({input}:{input:string}){
 const [first,setFirst]=useState(''),[last,setLast]=useState(''),[format,setFormat]=useState('full'),[decoration,setDecoration]=useState('none');
 const {copy,toastProps}=useClipboard('¡Nombre copiado!');
 const full=[first.trim(),last.trim()].filter(Boolean).join(' ');
 const base=format==='initials'?initials(full):format==='short'?[first.trim(),last.trim()?initials(last)+'.':''].filter(Boolean).join(' '):full;
 const seen=new Set<string>();
 const rows=base?options.flatMap(([id,label])=>{const font=FONTS.find(f=>f.id==='pro-'+id);if(!font)return [];const value=applyDecoration(convertText(base,font.map),decoration);if(seen.has(value.normalize('NFC')))return [];seen.add(value.normalize('NFC'));return [{id,label,value}];}):[];
 return <details className="lp-profile-workbench lp-name-design"><summary>Nombres personalizados para copiar y pegar</summary>
 <p>Combina tu nombre y apellido, prepara iniciales o un nombre abreviado y compara estilos sin escribir datos de ejemplo en tu perfil. Por ejemplo, María Luna Sol puede abreviarse como María LS. o convertirse en MLS.</p>
 <label htmlFor="name-design-first">Nombre</label><input id="name-design-first" value={first} onChange={e=>setFirst(truncateText(e.target.value,80))}/>
 <button type="button" disabled={!input.trim()} onClick={()=>setFirst(truncateText(input.split('\n')[0],80))}>Usar texto del conversor</button>
 <label htmlFor="name-design-last">Apellido (opcional)</label><input id="name-design-last" value={last} onChange={e=>setLast(truncateText(e.target.value,80))}/>
 <label htmlFor="name-design-format">Composición</label><select id="name-design-format" value={format} onChange={e=>setFormat(e.target.value)}><option value="full">Nombre completo</option><option value="short">Nombre y letras iniciales del apellido</option><option value="initials">Iniciales de todas las palabras</option></select>
 <label htmlFor="name-design-decoration">Decoración</label><select id="name-design-decoration" value={decoration} onChange={e=>setDecoration(e.target.value)}>{DECORATORS.filter(d=>['none','stars','hearts','wings-1'].includes(d.id)).map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select>
 {rows.map(row=><section key={row.id} className="lp-small-result"><h3 className="font-bold">{row.label}</h3><textarea rows={2} readOnly aria-label={'Nombre '+row.label} data-name-result={row.id} value={row.value} onFocus={e=>e.target.select()}/><p>{splitCharacters(row.value).length} grupos · {row.value.length} UTF-16</p><button type="button" aria-label={'Copiar nombre '+row.label} onClick={()=>void copy(row.value)}>Copiar</button></section>)}
 {!rows.length&&<p>Escribe un nombre para preparar las combinaciones.</p>}
 <p>Si buscas letras poco comunes, compara <Link to="/letras-raras">letras raras y sus códigos Unicode</Link>. Para una biografía completa utiliza <Link to="/letras-para-instagram">el editor para Instagram</Link>; para títulos e invitaciones, <Link to="/letras-elegantes">letras elegantes</Link>; para nombres de juego, <Link to="/nicks-para-free-fire">nicks para Free Fire</Link>. Los estilos Unicode no garantizan la disponibilidad ni aceptación del nombre.</p><Toast {...toastProps}/></details>;
}
