import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import {CROWN_SYMBOLS,composeCrownedNick,type Crown,type CrownPosition} from '../services/smallLetters';
import {splitCharacters,truncateText} from '../services/text';
import {useClipboard} from '../hooks/useClipboard';
import Toast from './Toast';

export default function CrownNickBuilder({input='',standalone=false}:{input?:string;standalone?:boolean}){
 const [nick,setNick]=useState(standalone?'Luna':''),[tag,setTag]=useState(''),[crown,setCrown]=useState<Crown>('♛'),[position,setPosition]=useState<CrownPosition>('both'),[smallTag,setSmallTag]=useState(false),[frame,setFrame]=useState(false);
 const {copy,toastProps}=useClipboard('¡Nick copiado!');
 const result=composeCrownedNick(nick,tag,crown,position,smallTag,frame);
 const editor=<>
 <p>Combina símbolos de corona con tu nick y un clan opcional. ♛, ♕, ♚ y ♔ son piezas de ajedrez; 👑 es un emoji de corona. No son insignias oficiales del juego ni garantizan que un nombre sea aceptado.</p>
 <label htmlFor="crown-nick">Nick</label><input id="crown-nick" value={nick} onChange={e=>setNick(truncateText(e.target.value,80))}/>
 {!standalone&&<button type="button" disabled={!input.trim()} onClick={()=>setNick(truncateText(input.split('\n')[0],80))}>Usar texto del conversor</button>}
 <label htmlFor="crown-clan">Clan (opcional)</label><input id="crown-clan" value={tag} onChange={e=>setTag(truncateText(e.target.value,20))}/>
 <label htmlFor="crown-symbol">Corona</label><select id="crown-symbol" value={crown} onChange={e=>setCrown(e.target.value as Crown)}>{CROWN_SYMBOLS.map(symbol=><option value={symbol} key={symbol}>{symbol}</option>)}</select>
 <label htmlFor="crown-position">Posición de la corona</label><select id="crown-position" value={position} onChange={e=>setPosition(e.target.value as CrownPosition)}><option value="before">Antes</option><option value="after">Después</option><option value="both">Ambos lados</option></select>
 <label className="lp-symbol-check"><input type="checkbox" checked={smallTag} onChange={e=>setSmallTag(e.target.checked)}/> Clan en superíndice</label>
 <label className="lp-symbol-check"><input type="checkbox" checked={frame} onChange={e=>setFrame(e.target.checked)}/> Marco ꧁ ꧂</label>
 <label htmlFor="crown-result">Nick con corona</label><textarea id="crown-result" value={result.text} readOnly rows={2} onFocus={e=>e.target.select()}/>
 <p>{splitCharacters(result.text).length} grupos · {result.text.length} UTF-16</p>
 {result.unsupported.length>0&&<p>Sin superíndice equivalente, conservados: {result.unsupported.join(' · ')}</p>}
 <button type="button" disabled={!result.text} onClick={()=>void copy(result.text)}>Copiar nick con corona</button>
 <p>Comprueba la longitud y la aceptación de los caracteres en el juego. {standalone?<Link to="/nicks-para-free-fire">Más diseños de nicks y clanes</Link>:<Link to="/simbolos/coronas">Colección de coronas y códigos Unicode</Link>}.</p>
 <Toast {...toastProps}/></>;
 return standalone?<section className="lp-profile-workbench google-anno-skip"><h2 className="font-bold">Diseñador de nicks con corona</h2>{editor}</section>:<details className="lp-profile-workbench"><summary>Coronas y letras pequeñas para nicks</summary>{editor}</details>;
}
