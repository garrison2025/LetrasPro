import React, { useMemo, useState } from 'react';
import { FontStyle } from '../types';
import { convertText } from '../services/fontMaps';
import { applyDecoration, DECORATORS } from '../services/decorators';
import { splitCharacters, truncateText } from '../services/text';
import { useClipboard } from '../hooks/useClipboard';
import Toast from './Toast';
import { NICK_THEMES } from '../data/nickIdeas';

export default function ProfileWorkbench({ route, input, styles }: { route:string; input:string; styles:FontStyle[] }) {
  const gaming=route==='/nicks-para-free-fire';
  const [name,setName]=useState('');
  const [extra,setExtra]=useState('');
  const [contact,setContact]=useState('');
  const [separator,setSeparator]=useState('none');
  const [styleId,setStyleId]=useState('');
  const [clanPosition,setClanPosition]=useState('before');
  const [nickTheme,setNickTheme]=useState('all');
  const {copy,toastProps}=useClipboard('¡Composición copiada!');
  const original=truncateText(name.trim(),80);
  const available=useMemo(()=> {
    const names=['Normal Sans','Sans Bold','Cursive Fine','Cursive Bold','Gothic Normal','Gothic Bold','Small Caps','Typewriter','Bubble'];
    const chosen=styles.filter(font=>names.includes(font.name));
    return chosen.length?chosen:styles.slice(0,8);
  },[styles]);
  const style=available.find(font=>font.id===styleId);
  const converted=style?convertText(original,style.map,style.category==='vaporwave'):original;
  const mark=separator==='star'?'✦ ':separator==='heart'?'♡ ':'';
  const result=original||extra.trim()||contact.trim()?[converted,extra.trim()?mark+extra.trim():'',contact.trim()?mark+contact.trim():''].filter(Boolean).join('\n'):'';
  const variants=useMemo(()=>{
    if(!gaming||!original)return [];
    const source=extra.trim()?(clanPosition==='before'?extra.trim()+' · '+original:original+' · '+extra.trim()):original;
    const candidates=[{id:'plain',name:'Original',text:source},...available.slice(0,5).map(font=>({id:font.id,name:font.name,text:convertText(source,font.map,font.category==='vaporwave')}))];
    const seen=new Set<string>(),rows:{id:string;label:string;text:string}[]=[];
    for(const frameId of ['none','stars','wings-1']){
      for(const item of candidates){
        const text=applyDecoration(item.text,frameId);
        if(seen.has(text.normalize('NFC')))continue;
        seen.add(text.normalize('NFC'));
        rows.push({id:item.id+'-'+frameId,label:item.name+' · '+DECORATORS.find(frame=>frame.id===frameId)?.name,text});
      }
    }
    return rows.slice(0,18);
  },[gaming,original,extra,clanPosition,available]);
  const ideas=nickTheme==='all'?NICK_THEMES.map(theme=>({theme,base:theme.names[0]})):NICK_THEMES.filter(theme=>theme.id===nickTheme).flatMap(theme=>theme.names.map(base=>({theme,base})));
  return <><details className="lp-profile-workbench">
    <summary>{gaming?'Diseñador de nicks y clanes':'Editor de biografía por líneas'}</summary>
    <p>{gaming?'Combina tu nombre con un clan opcional y compara estilos y marcos. No consulta disponibilidad ni valida caracteres en el juego.':'Decora solo el nombre y deja la actividad y el contacto en texto normal. Ningún dato de ejemplo se añade automáticamente.'}</p>
    <label htmlFor="profile-workbench-name">{gaming?'Nick':'Nombre visible'}</label>
    <input id="profile-workbench-name" value={name} maxLength={80} onChange={event=>setName(truncateText(event.target.value,80))} placeholder="Tu nombre" />
    <button type="button" disabled={!input.trim()} onClick={()=>setName(truncateText(input.split('\n')[0],80))}>Usar texto del conversor</button>
    <label htmlFor="profile-workbench-extra">{gaming?'Clan (opcional)':'Actividad o interés (opcional)'}</label>
    <input id="profile-workbench-extra" value={extra} maxLength={100} onChange={event=>setExtra(truncateText(event.target.value,100))} />
    {gaming?<><label htmlFor="profile-workbench-position">Posición del clan</label><select id="profile-workbench-position" value={clanPosition} onChange={event=>setClanPosition(event.target.value)}><option value="before">Antes del nick</option><option value="after">Después del nick</option></select>
      <div className="lp-profile-variants">{variants.map(row=><div key={row.id} className="lp-profile-variant"><div><small>{row.label}</small><p data-nick-result>{row.text}</p><small>{splitCharacters(row.text).length} grupos · {row.text.length} UTF-16</small></div><button type="button" aria-label={'Copiar nick '+row.label} onClick={()=>void copy(row.text)}>Copiar</button></div>)}</div>
    </>:<>
      <label htmlFor="profile-workbench-contact">Contacto o enlace (opcional)</label><input id="profile-workbench-contact" value={contact} maxLength={100} onChange={event=>setContact(truncateText(event.target.value,100))} />
      <label htmlFor="profile-workbench-style">Estilo del nombre</label><select id="profile-workbench-style" value={styleId} onChange={event=>setStyleId(event.target.value)}><option value="">Original</option>{available.map(font=><option key={font.id} value={font.id}>{font.name}</option>)}</select>
      <label htmlFor="profile-workbench-separator">Separador</label><select id="profile-workbench-separator" value={separator} onChange={event=>setSeparator(event.target.value)}><option value="none">Sin símbolo</option><option value="star">✦ Estrella</option><option value="heart">♡ Corazón</option></select>
      <label htmlFor="profile-workbench-result">Biografía preparada</label><textarea id="profile-workbench-result" readOnly rows={3} value={result} onFocus={event=>event.target.select()}/>
      <p>{splitCharacters(result).length} grupos visibles · {result.length} unidades UTF-16.{route==='/letras-para-instagram'?' Referencia: 150 para la biografía.':''} Comprueba el texto guardado en la aplicación.</p>
      <button type="button" disabled={!result} onClick={()=>void copy(result)}>Copiar biografía</button>
    </>}
  </details>
  {gaming&&<details className="lp-profile-workbench" open data-nick-ideas="true">
    <summary>Nombres para Free Fire listos para copiar</summary>
    <p>Elige una idea original por tema o úsala como base de tu composición. No comprobamos si el nick está disponible ni si el juego admite todos los símbolos.</p>
    <label htmlFor="nick-idea-theme">Tema del nombre</label>
    <select id="nick-idea-theme" value={nickTheme} onChange={event=>setNickTheme(event.target.value)}><option value="all">Todos · una idea por tema</option>{NICK_THEMES.map(theme=><option key={theme.id} value={theme.id}>{theme.label}</option>)}</select>
    <div className="lp-profile-variants">{ideas.map(({theme,base})=>{const value=applyDecoration(base,theme.frame);return <div key={theme.id+base} className="lp-profile-variant"><div><small>{theme.label}</small><p data-ready-nick={base}>{value}</p><small>{splitCharacters(value).length} grupos · {value.length} UTF-16</small></div><div><button type="button" aria-label={'Copiar nombre '+base} onClick={()=>void copy(value)}>Copiar</button><button type="button" aria-label={'Editar nombre '+base} onClick={()=>{setName(base);const field=document.getElementById('profile-workbench-name');const details=field?.closest('details');if(details)details.open=true;field?.focus();}}>Editar</button></div></div>;})}</div>
  </details>}
    <Toast {...toastProps}/>
  </>;
}
