import React,{useState} from 'react';
import SpecializedLayout from '../components/SpecializedLayout';
import {convertSmall,type SmallMode} from '../services/smallLetters';
import {truncateText,splitCharacters} from '../services/text';
import {useClipboard} from '../hooks/useClipboard';
import Toast from '../components/Toast';
const modes:{id:SmallMode;label:string}[]=[{id:'smallcaps',label:'Mayúsculas pequeñas'},{id:'super',label:'Superíndice (arriba)'},{id:'sub',label:'Subíndice (abajo)'}];
export default function SmallLettersPage(){
 const [input,setInput]=useState('Luna 123'),{copy,toastProps}=useClipboard('¡Texto copiado!');
 return <SpecializedLayout route="/letras-pequenas" title="Letras Pequeñas para Copiar y Pegar | Mayúsculas y Superíndices" heading="Letras Pequeñas para Copiar y Pegar" description="Convierte texto en mayúsculas pequeñas, superíndices y subíndices Unicode. Compara resultados, conserva caracteres sin equivalente y copia tus letras pequeñas.">
 <section className="lp-profile-workbench google-anno-skip"><label htmlFor="small-text">Texto para convertir</label><textarea id="small-text" rows={3} value={input} onChange={e=>setInput(truncateText(e.target.value,1000))}/>
 <p>Las mayúsculas pequeñas no cambian el tamaño de fuente del dispositivo. Los superíndices y subíndices tienen alfabetos Unicode incompletos.</p>
 {modes.map(mode=>{const value=convertSmall(input,mode.id);return <section key={mode.id} className="lp-small-result" data-small-mode={mode.id}><h2 className="font-bold">{mode.label}</h2><textarea aria-label={'Resultado '+mode.label} readOnly rows={2} value={value.result} onFocus={e=>e.target.select()}/><p>{value.converted} conversiones · {splitCharacters(value.result).length} grupos visibles</p>{value.unsupported.length>0&&<p>Sin equivalente, conservados: {value.unsupported.join(' · ')}</p>}<button type="button" disabled={!value.result} onClick={()=>void copy(value.result)}>Copiar {mode.label}</button></section>;})}</section>
 <section className="lp-profile-workbench"><h2 className="font-bold">Ejemplos de letras pequeñas para copiar</h2><p>Nombre: <strong>Luna</strong> → <span>{convertSmall('Luna','smallcaps').result}</span>. Exponente: 2 → {convertSmall('2','super').result}. Índice: 2 → {convertSmall('2','sub').result}.</p><p>Para un nick con letras arriba, usa la fila superíndice. No se eliminan tildes ni símbolos que no tienen equivalencia. Revisa el texto final antes de guardarlo en el juego.</p></section><Toast {...toastProps}/>
 </SpecializedLayout>;
}