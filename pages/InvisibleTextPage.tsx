import React, { useState } from 'react';
import { PageMetadata as Helmet } from '../components/PageMetadata';
import { Copy, EyeOff, Info } from 'lucide-react';
import Toast from '../components/Toast';
import { useClipboard } from '../hooks/useClipboard';

const InvisibleTextPage: React.FC = () => {
  const [manualCharacter, setManualCharacter] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const { copy, toastProps } = useClipboard("¡Copiado al portapapeles!");

  // U+3164 is the Hangul Filler, most popular for games
  // U+200B is Zero Width Space
  // U+2800 is Braille Pattern Blank (works in some games)

  const handleCopy = (char: string) => {
    const output = char.repeat(quantity);
    setManualCharacter(char);
    void copy(output);
  };

  return (
    <div className="lp-tool lp-tool-invisible pt-20 pb-20 px-4 sm:px-6 lg:px-8 dark:bg-slate-900 min-h-screen">
      <Helmet>
        <title>Texto Invisible para Copiar (WhatsApp y Free Fire) - LetrasPro</title>
        <meta name="description" content="Generador de texto invisible y caracteres en blanco. Copia y pega espacios vacíos para WhatsApp, Free Fire, Instagram y Among Us." />
        <link rel="canonical" href="https://conversordeletrasbonitas.org/texto-invisible" />
      </Helmet>

      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wide mb-6">
            <EyeOff size={16} /> Carácter Oculto
          </div>
          <div className="lp-section-index">LABORATORIO / 03 · LETRASPRO</div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white mb-6">
            Texto Invisible
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Copia caracteres en blanco para probar espacios en WhatsApp o nicks de Free Fire. La aceptación depende de cada aplicación y campo.
          </p>
        </div>

        <div className="lp-quantity-control"><label htmlFor="invisible-quantity">Cantidad de caracteres</label><input id="invisible-quantity" type="number" min={1} max={100} value={quantity} onChange={event => setQuantity(Math.max(1, Math.min(100, Math.floor(Number(event.target.value) || 1))))} /><p>Se copiarán {quantity} {quantity === 1 ? "carácter" : "caracteres"}. Comprueba si el campo de destino los acepta.</p></div>
        <div className="google-anno-skip lp-tool-workbench grid md:grid-cols-2 gap-8">
          
          {/* Main Card */}
          <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-xl text-center">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Espacio Invisible (Recomendado)</h3>
            
            <div className="bg-slate-100 dark:bg-slate-900 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-8 mb-6 relative group">
               <span className="text-slate-400 italic select-none">
                 ( El texto invisible está aquí )
               </span>
               <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-white/50 dark:bg-black/50 backdrop-blur-sm rounded-xl">
                 <span className="font-bold text-slate-900 dark:text-white">U+3164</span>
               </div>
            </div>

            <button 
              onClick={() => handleCopy('\u3164')}
              className="w-full py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-primary-600/20 flex items-center justify-center gap-2"
            >
              <Copy size={20} /> Copiar Carácter
            </button>
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">Prueba antes de guardar: Free Fire, WhatsApp y Facebook pueden rechazarlo.</p>
          </div>

          {/* Other Options */}
          <div className="space-y-4">
            {[
              { label: 'Espacio Pequeño (Zero Width)', char: '\u200B', desc: 'Carácter sin ancho visible; no equivale a un espacio normal' },
              { label: 'Espacio Braille (Pattern Blank)', char: '\u2800', desc: 'Alternativa si el primero no funciona' },
              { label: 'Espacio Largo', char: '\u3000', desc: 'Espacio ideográfico japonés' }
            ].map((item, i) => (
              <div key={i} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between shadow-sm hover:shadow-md transition-all">
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-white">{item.label}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{item.desc}</p>
                </div>
                <button 
                  aria-label={`Copiar ${item.label}`} onClick={() => handleCopy(item.char)}
                  className="p-3 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-primary-100 hover:text-primary-600 dark:hover:bg-primary-900 dark:hover:text-primary-300 rounded-xl transition-colors"
                >
                  <Copy size={20} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {manualCharacter !== null && <div className="mt-8 text-sm text-slate-700 dark:text-slate-200">
          <label htmlFor="manual-invisible">Último tipo elegido, con la cantidad actual. Selecciona este campo para copiar manualmente:</label>
          <input id="manual-invisible" aria-label="Carácter invisible para copiar manualmente" readOnly value={manualCharacter.repeat(quantity)} onFocus={event => event.target.select()} className="block mt-2 p-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800" />
        </div>}
        <div className="mt-16 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 p-6 rounded-2xl flex gap-4">
           <Info className="flex-shrink-0 text-blue-600 dark:text-blue-400" />
           <div className="text-sm text-blue-800 dark:text-blue-200">
             <p className="font-bold mb-1">¿Cómo usar en Free Fire?</p>
             <p>Copia U+3164 y prueba a pegarlo entre Juan y Pro en la vista previa del nombre. No confirmes un cambio de pago hasta comprobar el resultado. El juego puede rechazar o eliminar el carácter.</p>
           </div>
        </div>
        <section className="mt-12 prose prose-slate dark:prose-invert max-w-none" aria-labelledby="invisible-guide">
          <h2 id="invisible-guide">Qué carácter invisible estás copiando</h2>
          <p>Estos botones copian caracteres distintos, no una cadena vacía. La apariencia depende de la fuente y del lugar donde se peguen. Usa esta comparación para identificar la opción, en lugar de suponer que todos los espacios son iguales.</p>
          <dl data-tool-example>
            <dt>U+3164 · Hangul Filler</dt><dd>Carácter de relleno hangul; no es el espacio común del teclado.</dd>
            <dt>U+200B · Zero Width Space</dt><dd>No tiene ancho visible y puede intervenir en los puntos de corte de una línea.</dd>
            <dt>U+2800 · Braille Pattern Blank</dt><dd>Patrón braille sin puntos; puede ocupar un espacio visible según la fuente.</dd>
            <dt>U+3000 · Ideographic Space</dt><dd>Espacio ideográfico, normalmente más ancho que un espacio latino.</dd>
          </dl>
          <h3>Cómo comprobar la copia</h3>
          <p>Pega el carácter entre dos letras, como A y B, en un borrador. Comprueba si se conserva al guardar. Si no puedes copiar automáticamente, selecciona el campo de copia manual. Si la aplicación elimina el carácter, utiliza un espacio normal o un separador visible: esta herramienta no puede cambiar sus reglas.</p>
          <p>No uses caracteres ocultos para suplantar nombres, ocultar destinos de enlaces ni dificultar la lectura de información importante. Para un nombre reconocible, prueba <a href="/nicks-para-free-fire">nicks para Free Fire</a> con letras visibles.</p>
        </section>
      </div>
      <Toast {...toastProps} />
    </div>
  );
};

export default InvisibleTextPage;
