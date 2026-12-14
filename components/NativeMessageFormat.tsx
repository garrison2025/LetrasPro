import React, { useState } from 'react';
import { useClipboard } from '../hooks/useClipboard';
import Toast from './Toast';

const FORMATS = [
  { id: 'bold', label: 'Negrita', marker: '*' },
  { id: 'italic', label: 'Cursiva', marker: '_' },
  { id: 'strike', label: 'Tachado', marker: '~' },
  { id: 'mono', label: 'Monoespaciado', marker: '```' },
  { id: 'bullet', label: 'Viñetas', marker: '- ' },
  { id: 'number', label: 'Numeración', marker: '' },
  { id: 'quote', label: 'Cita', marker: '> ' },
  { id: 'inline', label: 'Código en línea', marker: '`' }
] as const;

const DISCORD_FORMATS = [
  {id:'bold',label:'Negrita',marker:'**'}, {id:'italic',label:'Cursiva',marker:'*'},
  {id:'bolditalic',label:'Negrita cursiva',marker:'***'}, {id:'underline',label:'Subrayado',marker:'__'},
  {id:'strike',label:'Tachado',marker:'~~'}, {id:'spoiler',label:'Spoiler',marker:'||'},
  {id:'inline',label:'Código en línea',marker:'`'}, {id:'mono',label:'Bloque de código',marker:'```'},
  {id:'heading',label:'Encabezado',marker:'# '}, {id:'bullet',label:'Viñetas',marker:'- '},
  {id:'number',label:'Numeración',marker:''}, {id:'quote',label:'Cita',marker:'> '},
] as const;

export default function NativeMessageFormat({ text, platform='WhatsApp' }: { text: string; platform?: 'WhatsApp'|'Discord' }) {
  const discord=platform==='Discord';
  const formats=discord?DISCORD_FORMATS:FORMATS;
  const [selected, setSelected] = useState<string>('bold');
  const { copy, toastProps } = useClipboard('¡Formato copiado!');
  const marker = (formats.find(item => item.id === selected) || formats[0]).marker;
  let number = 0;
  const result = discord && selected==='mono' && text.trim() ? '```\n'+text+'\n```' : text.trim() ? text.split('\n').map(line => {
    if (!line.trim()) return line;
    if (selected === 'bullet' || selected === 'quote' || selected === 'heading') return marker + line;
    if (selected === 'number') return `${++number}. ${line}`;
    // Keep outer whitespace and line breaks; put inline delimiters around content.
    const leading = line.match(/^\s*/)?.[0] || '';
    const trailing = line.match(/\s*$/)?.[0] || '';
    return leading + marker + line.slice(leading.length, line.length - trailing.length) + marker + trailing;
  }).join('\n') : '';
  return <section className="lp-native-format" aria-labelledby="native-format-title">
    <h3 id="native-format-title">Formato nativo de {platform}</h3>
    <p>Conserva las letras originales. Estos signos son instrucciones para el editor de {platform}, no letras Unicode decorativas.</p>
    <div role="group" aria-label="Formato nativo">{formats.map(format => <button type="button" key={format.id} aria-pressed={selected === format.id} onClick={() => setSelected(format.id)}>{format.label}</button>)}</div>
    <label htmlFor="native-format-result">Texto con signos para pegar</label>
    <textarea id="native-format-result" readOnly rows={2} value={result} placeholder="Escribe un texto arriba" onFocus={event => event.target.select()} />
    <button type="button" className="lp-native-copy" disabled={!result} onClick={() => void copy(result)}>Copiar formato nativo</button>
    <p>La vista previa muestra los signos, no el mensaje ya renderizado. Conserva los espacios y saltos de línea. Si el texto ya contiene signos de formato, revisa el resultado en {platform} antes de enviarlo. Las opciones disponibles pueden variar según el cliente. <a href={discord?'https://support.discord.com/hc/en-us/articles/210298617-Markdown-Text-101-Chat-Formatting-Bold-Italic-Underline':'https://faq.whatsapp.com/539178204879377/?locale=es_ES'}>Ayuda oficial</a>.</p>
    <Toast {...toastProps} />
  </section>;
}
