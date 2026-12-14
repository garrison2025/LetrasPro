import React, { useState } from 'react';
import { useClipboard } from '../hooks/useClipboard';
import Toast from './Toast';

const FORMATS = [
  { id: 'bold', label: 'Negrita', marker: '*' },
  { id: 'italic', label: 'Cursiva', marker: '_' },
  { id: 'strike', label: 'Tachado', marker: '~' }
] as const;

export default function NativeMessageFormat({ text }: { text: string }) {
  const [selected, setSelected] = useState<(typeof FORMATS)[number]['id']>('bold');
  const { copy, toastProps } = useClipboard('¡Formato copiado!');
  const marker = FORMATS.find(item => item.id === selected)!.marker;
  const trimmed = text.trim();
  const result = trimmed ? trimmed.split('\n').map(line => line.trim() ? marker + line.trim() + marker : '').join('\n') : '';
  return <section className="lp-native-format" aria-labelledby="native-format-title">
    <h3 id="native-format-title">Formato nativo de WhatsApp</h3>
    <p>Conserva las letras originales. Estos signos son instrucciones para el editor de WhatsApp, no letras Unicode decorativas.</p>
    <div role="group" aria-label="Formato nativo">{FORMATS.map(format => <button type="button" key={format.id} aria-pressed={selected === format.id} onClick={() => setSelected(format.id)}>{format.label}</button>)}</div>
    <label htmlFor="native-format-result">Texto con signos para pegar</label>
    <textarea id="native-format-result" readOnly rows={2} value={result} placeholder="Escribe un texto arriba" onFocus={event => event.target.select()} />
    <button type="button" className="lp-native-copy" disabled={!result} onClick={() => void copy(result)}>Copiar formato nativo</button>
    <p>La vista previa muestra los signos, no el mensaje ya renderizado. Si el texto contiene signos de formato, revisa el resultado en WhatsApp antes de enviarlo. <a href="https://faq.whatsapp.com/539178204879377/?locale=es_ES">Ayuda oficial</a>.</p>
    <Toast {...toastProps} />
  </section>;
}
