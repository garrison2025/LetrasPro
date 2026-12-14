import React,{useState} from 'react';
import {styleText} from '../services/specialtyText';
import {useClipboard} from '../hooks/useClipboard';
import Toast from './Toast';
const groups=[['Mayúsculas','ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'],['Minúsculas','abcdefghijklmnñopqrstuvwxyz'],['Números','0123456789']] as const;
export default function GlyphAlphabet({choices,title}:{choices:readonly (readonly [string,string])[];title:string}){
 const [style,setStyle]=useState(choices[0][0]);
 const {copy,toastProps}=useClipboard('¡Carácter copiado!');
 return <section className="lp-profile-workbench"><h2 className="font-bold">{title}</h2><p>Selecciona un estilo y pulsa una letra o cifra para copiarla. Los caracteres sin equivalente pueden conservar su forma original; algunas tildes se componen con marcas Unicode.</p><label>Estilo del abecedario<select value={style} onChange={e=>setStyle(e.target.value)}>{choices.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>{groups.map(([label,letters])=><section key={label}><h3 className="font-semibold mt-3">{label}</h3><div className="flex flex-wrap gap-2 mt-2">{Array.from(letters,letter=>{const glyph=styleText(letter,style);return <button className="min-w-10 break-all" type="button" key={letter} data-alphabet-glyph={letter} aria-label={'Copiar carácter '+letter+' ('+label+')'} onClick={()=>void copy(glyph)}>{glyph}</button>;})}</div><button type="button" className="mt-2" onClick={()=>void copy(styleText(letters,style))}>Copiar {label.toLowerCase()}</button></section>)}<Toast {...toastProps}/></section>;
}
