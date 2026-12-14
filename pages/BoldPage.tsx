import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import SpecializedLayout from '../components/SpecializedLayout';
import {BOLD_STYLES,boldText} from '../services/specialtyText';
import {truncateText} from '../services/text';
import {useClipboard} from '../hooks/useClipboard';
import Toast from '../components/Toast';
export default function BoldPage(){
 const [text,setText]=useState('Luna'),[before,setBefore]=useState(''),[after,setAfter]=useState(''),[partial,setPartial]=useState(false);
 const prefix=partial?before:'',suffix=partial?after:'';
 const {copy,toastProps}=useClipboard('¡Texto copiado!');
 return <SpecializedLayout route="/letras-negritas" title="Letras Negritas para Copiar y Pegar | Texto en Negrita" heading="Letras Negritas para Copiar y Pegar" description="Convierte texto a negrita Unicode con o sin serif y en cursiva. Resalta solo una parte del mensaje, compara cuatro estilos y conserva el original.">
 <section className="lp-profile-workbench google-anno-skip"><label className="lp-symbol-check"><input type="checkbox" checked={partial} onChange={e=>setPartial(e.target.checked)}/> Resaltar solo un fragmento</label>{partial&&<><label htmlFor="bold-before">Texto anterior sin convertir</label><textarea id="bold-before" rows={2} value={before} onChange={e=>setBefore(truncateText(e.target.value,300))}/></>}<label htmlFor="bold-text">{partial?'Fragmento en negrita':'Texto para convertir en negrita'}</label><textarea id="bold-text" rows={3} value={text} onChange={e=>setText(truncateText(e.target.value,500))}/>{partial&&<><label htmlFor="bold-after">Texto posterior sin convertir</label><textarea id="bold-after" rows={2} value={after} onChange={e=>setAfter(truncateText(e.target.value,300))}/></>}
 <button type="button" disabled={!(prefix+text+suffix).trim()} onClick={()=>void copy(prefix+text+suffix)}>Copiar original</button>{BOLD_STYLES.map(([id,label])=>{const result=boldText(prefix,text,suffix,id);return <section className="lp-small-result" key={id}><h2 className="font-bold">{label}</h2><textarea data-bold-result={id} readOnly rows={3} aria-label={'Resultado '+label} value={result} onFocus={e=>e.target.select()}/><button type="button" disabled={!result.trim()} aria-label={'Copiar '+label} onClick={()=>void copy(result)}>Copiar</button></section>;})}</section>
 <section className="lp-profile-workbench"><h2 className="font-bold">Negrita Unicode o formato nativo</h2><p>Para destacar una sola palabra en una publicación, activa Resaltar solo un fragmento. Por ejemplo, deja Oferta: en texto anterior, escribe Luna en el fragmento y añade la fecha en texto posterior. Solo se sustituyen los caracteres del fragmento. Los alfabetos matemáticos Unicode no son etiquetas HTML ni garantizan que todos los lectores de pantalla pronuncien el texto correctamente.</p><p>Para publicaciones de <Link to="/letras-facebook">Facebook</Link>, comprueba el campo real. En <Link to="/letras-para-whatsapp">WhatsApp</Link> y <Link to="/letras-para-discord">Discord</Link> puedes utilizar sus editores de formato nativo para mensajes sin sustituir las letras.</p></section><Toast {...toastProps}/>
 </SpecializedLayout>;
}
