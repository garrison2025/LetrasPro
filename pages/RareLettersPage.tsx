import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import SpecializedLayout from '../components/SpecializedLayout';
import {FONTS,convertText} from '../services/fontMaps';
import {splitCharacters,truncateText} from '../services/text';
import {symbolCode} from '../data/symbolCatalog';
import {useClipboard} from '../hooks/useClipboard';
import Toast from '../components/Toast';

const choices=[['bubble','Burbujas'],['bubble-black','Burbujas rellenas'],['square','Cuadros'],['square-black','Cuadros rellenos'],['double-struck','Doble trazo'],['fraktur','Fraktur'],['wide','Ancho completo'],['handwriting','Mezcla decorativa']];
export default function RareLettersPage(){
 const [text,setText]=useState('Luna'),[selected,setSelected]=useState('bubble');
 const {copy,toastProps}=useClipboard('¡Copiado!');
 const seen=new Set<string>();
 const results=text.trim()?choices.flatMap(([id,label])=>{
   const font=FONTS.find(f=>f.id==='pro-'+id);
   if(!font)return [];
   const value=convertText(text,font.map,font.category==='vaporwave');
   if(seen.has(value.normalize('NFC')))return [];
   seen.add(value.normalize('NFC'));return [{id,label,value}];
 }):[];
 const inspected=results.find(r=>r.id===selected)||results[0];
 const code=inspected?symbolCode(inspected.value):'';
 return <SpecializedLayout route="/letras-raras" title="Letras Raras para Copiar y Pegar | Caracteres y Estilos" heading="Letras Raras para Copiar y Pegar" description="Compara letras raras, burbujas, cuadros y alfabetos decorativos. Consulta los códigos Unicode de cada resultado, conserva el original y copia el estilo que prefieras.">
 <section className="lp-profile-workbench google-anno-skip"><label htmlFor="rare-text">Texto original</label><textarea id="rare-text" rows={2} value={text} onChange={e=>setText(truncateText(e.target.value,160))}/>
 <p>Estas variantes sustituyen caracteres; no son archivos de fuente. Algunos estilos mezclan caracteres de diferentes sistemas de escritura y pueden resultar difíciles de leer. Conserva una versión normal del texto.</p>
 {results.map(r=><section className="lp-small-result" key={r.id}><h2 className="font-bold">{r.label}</h2><textarea data-rare-result={r.id} aria-label={'Resultado '+r.label} rows={2} readOnly value={r.value} onFocus={e=>e.target.select()}/><p>{splitCharacters(r.value).length} grupos · {r.value.length} UTF-16</p><div className="lp-symbol-actions"><button type="button" onClick={()=>void copy(r.value)} aria-label={'Copiar '+r.label}>Copiar</button><button type="button" aria-pressed={inspected?.id===r.id} onClick={()=>setSelected(r.id)} aria-label={'Inspeccionar '+r.label}>Ver códigos</button></div></section>)}
 {!results.length&&<p>Escribe un texto para comparar las variantes.</p>}
 <h2 className="font-bold mt-4">Inspector Unicode{inspected?' · '+inspected.label:''}</h2><label htmlFor="rare-codes">Puntos de código del resultado</label><textarea id="rare-codes" readOnly rows={3} value={code} onFocus={e=>e.target.select()}/><button type="button" disabled={!code} onClick={()=>void copy(code)}>Copiar códigos Unicode</button><p>Un grupo visible puede contener varios puntos de código. El inspector incluye espacios y marcas combinantes; no garantiza que otro dispositivo muestre el mismo glifo.</p></section>
 <section className="lp-profile-workbench"><h2 className="font-bold">Letras raras para nicks y nombres</h2><p>Compara, por ejemplo, Ⓛⓤⓝⓐ y 𝕃𝕦𝕟𝕒. Los estilos inusuales pueden afectar la búsqueda y los lectores de pantalla. Para un efecto de distorsión usa <Link to="/texto-glitch">texto glitch</Link>, para invertir el orden usa <Link to="/texto-al-reves">texto al revés</Link>, y para añadir símbolos sin cambiar las letras utiliza <Link to="/simbolos">el combinador de símbolos</Link>.</p></section><Toast {...toastProps}/>
 </SpecializedLayout>;
}
