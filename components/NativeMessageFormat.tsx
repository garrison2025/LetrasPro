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

export default function NativeMessageFormat({ text }: { text: string }) {
  const [selected, setSelected] = useState<(typeof FORMATS)[number]['id']>('bold');
  const { copy, toastProps } = useClipboard('¡Formato copiado!');
  const marker = FORMATS.find(item => item.id === selected)!.marker;
  let number = 0;
  const result = text.trim() ? text.split('\n').map(line => {
    if (!line.trim()) return line;
    if (selected === 'bullet' || selected === 'quote') return marker + line;
    if (selected === 'number') return `${++number}. ${line}`;
    // Keep outer whitespace and line breaks; put inline delimiters around content.
    const leading = line.match(/^\s*/)?.[0] || '';
    const trailing = line.match(/\s*$/)?.[0] || '';
    return leading + marker + line.slice(leading.length, line.length - trailing.length) + marker + trailing;
  }).join('\n') : '';
  return <section className="lp-native-format" aria-labelledby="native-format-title">
    <h3 id="native-format-title">Formato nativo de WhatsApp</h3>
    <p>Conserva las letras originales. Estos signos son instrucciones para el editor de WhatsApp, no letras Unicode decorativas.</p>
    <div role="group" aria-label="Formato nativo">{FORMATS.map(format => <button type="button" key={format.id} aria-pressed={selected === format.id} onClick={() => setSelected(format.id)}>{format.label}</button>)}</div>
    <label htmlFor="native-format-result">Texto con signos para pegar</label>
    <textarea id="native-format-result" readOnly rows={2} value={result} placeholder="Escribe un texto arriba" onFocus={event => event.target.select()} />
    <button type="button" className="lp-native-copy" disabled={!result} onClick={() => void copy(result)}>Copiar formato nativo</button>
    <p>La vista previa muestra los signos, no el mensaje ya renderizado. Conserva los espacios y saltos de línea. Si el texto ya contiene signos de formato, revisa el resultado en WhatsApp antes de enviarlo. Las opciones disponibles pueden variar según el cliente. <a href="https://faq.whatsapp.com/539178204879377/?locale=es_ES">Ayuda oficial</a>.</p>
    <Toast {...toastProps} />
  </section>;
}
