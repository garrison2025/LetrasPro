import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import SpecializedLayout from '../components/SpecializedLayout';
import GlyphAlphabet from '../components/GlyphAlphabet';
import OutlineStudio from '../components/OutlineStudio';
import {styleText} from '../services/specialtyText';
import {truncateText} from '../services/text';
import {useClipboard} from '../hooks/useClipboard';
import Toast from '../components/Toast';
const styles=[['fraktur','Gótica'],['fraktur-bold','Gótica gruesa'],['script-bold','Caligrafía decorativa'],['script-fine','Cursiva fina']] as const;
export default function CholasPage(){
 const [text,setText]=useState('Luna 1998');
 const {copy,toastProps}=useClipboard('¡Texto copiado!');
 return <SpecializedLayout route="/letras-cholas" title="Letras Cholas para Copiar y Pegar | Abecedario y Números" heading="Letras Cholas para Copiar y Pegar" description="Compara letras de inspiración chola y gótica, consulta el abecedario y los números, copia variantes Unicode y prepara diseños gráficos en PNG o SVG.">
 <section className="lp-profile-workbench google-anno-skip"><label htmlFor="cholas-text">Nombre, iniciales o números</label><textarea id="cholas-text" rows={2} value={text} onChange={e=>setText(truncateText(e.target.value,120))}/><p>Las muestras Unicode se inspiran en el contraste de la caligrafía gótica y cursiva; no reproducen una tipografía chicana concreta. Para un diseño gráfico, compara las fuentes locales del estudio.</p>{styles.map(([id,label])=>{const value=styleText(text,id);return <div className="lp-small-result" key={id}><h2 className="font-bold">{label}</h2><textarea data-cholas-result={id} readOnly aria-label={'Resultado '+label} rows={2} value={value}/><button type="button" disabled={!text.trim()} aria-label={'Copiar '+label} onClick={()=>void copy(value)}>Copiar</button></div>;})}</section>
 <GlyphAlphabet choices={styles} title="Abecedario de letras cholas y números"/>
 <OutlineStudio route="/letras-cholas" input={text}/>
 <section className="lp-profile-workbench"><h2 className="font-bold">Diseñar letras cholas para nombres y fechas</h2><p>Prueba un nombre con una fecha, compara mayúsculas y números y revisa el espaciado. Pirata One, Alex Brush, Sedgwick Ave Display y Cinzel Decorative son opciones gráficas de estilos afines con licencias visibles; no se presentan como fuentes chicanas auténticas. El SVG del estudio usa trazados de las fuentes, no caracteres Unicode disfrazados.</p><p>Para burbujas y tags, usa <Link to="/letras-graffiti">letras graffiti</Link>; para frases que servirán de referencia al tatuador, usa <Link to="/letras-tatuajes">letras para tatuajes</Link>. Ninguna vista previa es una plantilla de tatuaje a escala.</p></section><Toast {...toastProps}/>
 </SpecializedLayout>;
}
