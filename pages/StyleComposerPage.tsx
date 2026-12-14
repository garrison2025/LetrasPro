import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import SpecializedLayout from '../components/SpecializedLayout';
import OutlineStudio from '../components/OutlineStudio';
import {composeStyles,type Theme} from '../services/styleComposer';
import {truncateText,splitCharacters} from '../services/text';
import {useClipboard} from '../hooks/useClipboard';
import Toast from '../components/Toast';
const aesthetic={"route":"/letras-aesthetic","title":"Letras Aesthetic para Copiar y Pegar | Diseños y Símbolos","h1":"Letras Aesthetic para Copiar y Pegar","description":"Crea nombres y textos aesthetic con estilos coquette, minimalistas, retro y oscuros. Combina letras y símbolos, compara diseños y copia el resultado."};
const formal={"route":"/letras-elegantes","title":"Letras Elegantes para Copiar y Pegar | Nombres y Diseños","h1":"Letras Elegantes para Copiar y Pegar","description":"Prepara títulos, nombres e invitaciones con letras elegantes. Compara estilos Unicode o diseña con tipografías reales y descarga SVG y PNG."};
const themes:{id:Theme;label:string}[]=[{id:'coquette',label:'Coquette'},{id:'minimal',label:'Minimalista'},{id:'retro',label:'Retro'},{id:'dark',label:'Oscuro'}];
export default function StyleComposerPage({elegant=false}:{elegant?:boolean}){
 const meta=elegant?formal:aesthetic;
 const [text,setText]=useState(elegant?'María Luna':'Luna'),[detail,setDetail]=useState(''),[theme,setTheme]=useState<Theme>(elegant?'elegant':'coquette'),[decorate,setDecorate]=useState(true);
 const {copy,toastProps}=useClipboard('¡Composición copiada!');
 const rows=composeStyles(text,detail,theme,decorate);
 return <SpecializedLayout route={meta.route} title={meta.title} heading={meta.h1} description={meta.description}>
 <section className="lp-profile-workbench google-anno-skip"><label htmlFor="style-title">{elegant?'Nombre o título de la invitación':'Nombre o frase aesthetic'}</label><input id="style-title" value={text} onChange={e=>setText(truncateText(e.target.value,100))}/>
 <label htmlFor="style-detail">{elegant?'Fecha, lugar o texto secundario (opcional)':'Bio o frase secundaria (opcional)'}</label><textarea id="style-detail" rows={2} value={detail} onChange={e=>setDetail(truncateText(e.target.value,120))}/>
 {!elegant&&<><label htmlFor="style-theme">Estética</label><select id="style-theme" value={theme} onChange={e=>setTheme(e.target.value as Theme)}>{themes.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}</select><label className="lp-symbol-check"><input type="checkbox" checked={decorate} onChange={e=>setDecorate(e.target.checked)}/> Añadir decoración alrededor del nombre</label></>}
 <p>La segunda línea conserva el texto normal para mejorar la lectura. Los caracteres Unicode no cambian la fuente instalada ni garantizan la aceptación de un nombre.</p>
 {rows.map(row=><section key={row.id} className="lp-small-result"><h2 className="font-bold">{row.label}</h2><textarea readOnly data-style-result={row.id} aria-label={'Resultado '+row.label} rows={3} value={row.result} onFocus={e=>e.target.select()}/><p>{splitCharacters(row.result).length} grupos · {row.result.length} UTF-16</p><button type="button" aria-label={'Copiar '+row.label} onClick={()=>void copy(row.result)}>Copiar</button></section>)}
 {!rows.length&&<p>Escribe un nombre o título para ver las variantes.</p>}</section>
 {elegant?<><OutlineStudio key={meta.route} route={meta.route} input={[text,detail].filter(Boolean).join('\n')}/><section className="lp-profile-workbench"><h2 className="font-bold">Letras elegantes para invitaciones y títulos</h2><p>Escribe un nombre y una fecha. Compara caligrafía y serif; copia la versión Unicode si quieres pegar texto. Para una tarjeta o invitación impresa, abre el estudio gráfico, pulsa Usar texto del conversor y ajusta la tipografía, el color y el fondo. El SVG contiene trazados reales.</p><p>Para practicar escritura a mano, consulta las <Link to="/letras-cursivas">letras cursivas</Link>. Para una firma artística, prueba <Link to="/generador-de-firmas-bonitas">firmas bonitas</Link>.</p></section></>:<section className="lp-profile-workbench"><h2 className="font-bold">Cómo elegir una estética</h2><p>Coquette combina corazones y flores; minimalista mantiene el nombre más limpio; retro usa caracteres monoespaciados o de ancho completo; oscuro utiliza símbolos nocturnos. Cambia la estética y desactiva los adornos para comparar solo las letras. Por ejemplo, ♡ Luna ♡ es un marco que puedes completar en el <Link to="/simbolos">combinador de símbolos</Link>.</p><p>Para una biografía de Instagram con información de contacto, usa el <Link to="/letras-para-instagram">editor por líneas</Link>. Para texto formal e imágenes, prueba <Link to="/letras-elegantes">letras elegantes</Link>.</p></section>}
 <Toast {...toastProps}/></SpecializedLayout>;
}