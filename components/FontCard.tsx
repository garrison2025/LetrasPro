import React, { useRef, useState } from 'react';
import { ShieldCheck, AlertCircle, AlertTriangle } from 'lucide-react';
import { FontStyle, TextSegment } from '../types';
import { copyText } from '../services/clipboard';
import { splitCharacters } from '../services/text';

type CardActionIconName = 'copy' | 'check' | 'star' | 'download';

export function FontCardIcons() {
  return <svg aria-hidden="true" width="0" height="0" className="absolute pointer-events-none">
    <defs>
      <symbol id="font-card-copy" viewBox="0 0 24 24">
        <rect x="8" y="8" width="14" height="14" rx="2" />
        <path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2" />
      </symbol>
      <symbol id="font-card-check" viewBox="0 0 24 24">
        <path d="m20 6-11 11-5-5" />
      </symbol>
      <symbol id="font-card-star" viewBox="0 0 24 24">
        <path d="m12 3 2.8 5.7 6.3.9-4.5 4.5 1 6.3-5.6-3-5.6 3 1-6.3L2.9 9.6l6.3-.9L12 3Z" />
      </symbol>
      <symbol id="font-card-download" viewBox="0 0 24 24">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
      </symbol>
    </defs>
  </svg>;
}

function CardActionIcon({ name, active, className }: { name: CardActionIconName; active?: boolean; className?: string }) {
  return <svg aria-hidden="true" className={className} viewBox="0 0 24 24" width="18" height="18"
    fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={name === 'check' ? 4 : 2}
    strokeLinecap="round" strokeLinejoin="round">
    <use href={`#font-card-${name}`} />
  </svg>;
}

export type ViewMode = 'list' | 'instagram' | 'whatsapp';

interface FontCardProps {
  font: FontStyle;
  rawText: string;
  originalText: string; // New prop for accessibility
  displaySegments: TextSegment[];
  isFavorite: boolean;
  viewMode: ViewMode;
  onToggleFavorite: (fontId: string) => void;
  getCurrentText: (font: FontStyle) => string;
  onCopy: (fontName: string, text: string) => void;
}

const FontCard: React.FC<FontCardProps> = ({ 
  font, 
  rawText,
  originalText, 
  displaySegments, 
  isFavorite, 
  viewMode,
  onToggleFavorite, 
  onCopy,
  getCurrentText
}) => {
  const [justCopied, setJustCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [isGeneratingImg, setIsGeneratingImg] = useState(false);
  const imageGenerationRef = useRef(false);
  const [imageError, setImageError] = useState('');

  const handleCopy = async () => {

    // Haptic Feedback for Mobile
    if (navigator.vibrate) {
      navigator.vibrate(20);
    }

    try {
      const text = getCurrentText(font);
      if (!await copyText(text)) throw new Error('Clipboard unavailable');
      setCopyError(false);
      setJustCopied(true);
      onCopy(font.name, text);
      setTimeout(() => setJustCopied(false), 800); 
    } catch {
      setCopyError(true);
    }
  };

  const handleDownloadImage = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (imageGenerationRef.current) return;
    imageGenerationRef.current = true;
    setIsGeneratingImg(true);
    setImageError('');
    let imageUrl: string | undefined;
    
    try {
      // Capture this click's text before yielding so later edits cannot change the export.
      const text = getCurrentText(font);
      const fontSize = 54;
      const canvasFont = `900 ${fontSize}px Inter, sans-serif`;
      await new Promise<void>(resolve => setTimeout(resolve, 0));
      await document.fonts?.load(canvasFont, text).catch(() => undefined);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      const maxDimension = 4096;
      const horizontalPadding = 160;
      const maxLineWidth = maxDimension - horizontalPadding;
      const measure = (line: string) => ctx.measureText(line).width;
      const lines: string[] = [];
      ctx.font = canvasFont;

      for (const paragraph of text.split('\n')) {
        if (measure(paragraph) <= maxLineWidth) {
          lines.push(paragraph);
          continue;
        }

        let line = '';
        for (const character of splitCharacters(paragraph)) {
          if (line && measure(line + character) > maxLineWidth) {
            lines.push(line);
            line = '';
          }
          line += character;
        }
        lines.push(line);
      }

      const width = Math.max(480, Math.ceil(Math.max(...lines.map(measure)) + horizontalPadding));
      const height = Math.ceil(lines.length * fontSize * 1.6 + 120);
      if (width > maxDimension || height > maxDimension || width * height > 8000000) {
        setImageError('El texto supera el tamaño máximo de la imagen PNG. Descarga el texto en varios fragmentos.');
        return;
      }
      canvas.width = width;
      canvas.height = height;

      // Fondo Gradiente
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#f8fafc');
      grad.addColorStop(1, '#f1f5f9');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Texto
      ctx.fillStyle = '#0f172a'; // Slate 900
      ctx.font = canvasFont;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      lines.forEach((line, i) => {
        ctx.fillText(line, canvas.width / 2, (canvas.height / 2) - ((lines.length - 1) * fontSize * 0.8) + (i * fontSize * 1.6));
      });

      // Branding
      ctx.fillStyle = '#8b5cf6';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('conversordeletrasbonitas.org', canvas.width / 2, canvas.height - 40);

      const link = document.createElement('a');
      link.download = `letras-pro-${font.id}.png`;
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Image encoding unavailable');
      imageUrl = URL.createObjectURL(blob);
      link.href = imageUrl;
      link.click();
    } catch {
      console.warn('LetrasPro: image export unavailable');
      setImageError('No se pudo crear la imagen. Vuelve a intentar la descarga.');
    } finally {
      if (imageUrl) {
        const completedUrl = imageUrl;
        setTimeout(() => URL.revokeObjectURL(completedUrl), 1000);
      }
      imageGenerationRef.current = false;
      setIsGeneratingImg(false);
    }
  };

  const renderTextContent = () => (
    displaySegments.length > 0 ? (
      displaySegments.map((seg, i) => (
        <span 
          key={i} 
          title={seg.isFallback ? 'Carácter conservado sin transformar' : seg.isCombined ? 'Combinación Unicode con acento' : undefined}
          className={`${seg.isFallback ? 'fallback-char' : ''} ${seg.isCombined ? 'text-primary-600 dark:text-primary-400 font-black' : ''} relative group/seg`}
        >
          {seg.content}
          {seg.isCombined && (
            <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] px-2 py-1.5 rounded-xl opacity-0 group-hover/seg:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-2xl pointer-events-none font-bold">
              Combinación Unicode con acento
            </span>
          )}
        </span>
      ))
    ) : (
      <span className="opacity-20 italic font-light">Escribe algo...</span>
    )
  );

  const renderInstagramView = () => (
    <div className="bg-slate-50 dark:bg-black/20 rounded-[2rem] p-7 border border-slate-100 dark:border-slate-700/50 mt-4 w-full animate-fade-in shadow-inner">
       <div className="flex items-center gap-5 mb-6">
         <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 p-[3px] shadow-xl">
           <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 p-[3px]">
             <div className="w-full h-full rounded-full bg-slate-200 dark:bg-slate-700"></div>
           </div>
         </div>
         <div className="flex-1 flex justify-between text-slate-900 dark:text-white px-2">
           <div className="text-center"><div className="font-black text-lg tracking-tighter">142</div><div className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Posts</div></div>
           <div className="text-center"><div className="font-black text-lg tracking-tighter">12k</div><div className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Fans</div></div>
           <div className="text-center"><div className="font-black text-lg tracking-tighter">450</div><div className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Follow</div></div>
         </div>
       </div>
       <div className="space-y-1">
         <div className="font-black text-sm text-slate-900 dark:text-white">Perfil Profesional</div>
         <div className="text-slate-500 dark:text-slate-400 text-[11px] mb-3 font-bold">Digital Creator / Influencer</div>
         {/* Accessibility: Hide visual text, expose readable text via aria-label */}
         <div 
           role="img"
           aria-label={`Biografía con estilo: ${originalText}`}
           className="text-slate-800 dark:text-slate-200 text-sm whitespace-pre-wrap break-words leading-tight font-bold tracking-tight"
         >
           {renderTextContent()}
         </div>
       </div>
    </div>
  );

  const renderWhatsAppView = () => (
    <div className="bg-[#e5ddd5] dark:bg-slate-900 rounded-[2rem] p-6 mt-4 w-full animate-fade-in relative overflow-hidden shadow-inner border border-slate-200 dark:border-slate-800">
       <div className="absolute inset-0 opacity-10 pointer-events-none pattern-bg"></div>
       <div className="relative z-10 flex flex-col gap-3">
         <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-tl-none shadow-md max-w-[85%] relative border border-slate-100 dark:border-slate-700">
            {/* Accessibility: Hide visual text, expose readable text via aria-label */}
            <div 
              role="img"
              aria-label={`Mensaje estilo WhatsApp: ${originalText}`}
              className="text-slate-800 dark:text-slate-200 text-sm font-bold leading-relaxed break-words"
            >
              {renderTextContent()}
            </div>
            <div className="text-[9px] text-slate-400 text-right mt-1 font-black">12:45 PM ✓✓</div>
         </div>
       </div>
    </div>
  );

  return (
    <article 
      className={`lp-font-card group relative bg-white dark:bg-slate-800 rounded-[2.5rem] border transition-all duration-300 cursor-pointer overflow-hidden content-visibility-auto contain-content ${
        justCopied
          ? 'border-green-500 ring-4 ring-green-100 dark:ring-green-900/40 shadow-xl scale-[1.02] bg-green-50/10' 
          : isFavorite 
            ? 'border-primary-200 dark:border-primary-700 shadow-xl ring-2 ring-primary-100 dark:ring-primary-900/20' 
            : 'border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-xl hover:-translate-y-1'
      }`}
      onClick={event => { if (!(event.target as HTMLElement).closest('button')) void handleCopy(); }}
    >
      {/* Visual Feedback Overlay */}
      <div className={`absolute inset-0 bg-green-400/10 transition-opacity duration-300 pointer-events-none ${justCopied ? 'opacity-100' : 'opacity-0'}`}></div>

      {/* Semantic Heading for SEO Structure - Visually Hidden */}
      <h3 className="sr-only">Estilo {font.name}</h3>

      <div className="lp-font-card-inner p-6 md:p-8 relative z-10">
        <div className="lp-font-card-head flex justify-between items-start mb-4 md:mb-6">
           <div className="flex flex-wrap items-center gap-2">
             <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 uppercase tracking-[0.2em] shadow-sm">
               {font.name}
             </span>
             {font.compatibility === 'high' ? (
               <div className="flex items-center gap-1 px-2 py-1 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-full text-[9px] font-black uppercase" title="Orientativo: el aspecto varía según la aplicación y el dispositivo.">
                 <ShieldCheck size={12} /> Unicode común
               </div>
             ) : font.compatibility === 'medium' ? (
               <div className="flex items-center gap-1 px-2 py-1 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-full text-[9px] font-black uppercase" title="Orientativo: el aspecto varía según la aplicación y el dispositivo.">
                 <AlertCircle size={12} /> Unicode especial
               </div>
             ) : (
               <div className="flex items-center gap-1 px-2 py-1 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-full text-[9px] font-black uppercase" title="Orientativo: el aspecto varía según la aplicación y el dispositivo.">
                 <AlertTriangle size={12} /> Experimental
               </div>
             )}
           </div>
           
           <div className="flex items-center gap-2 z-10">
             <button
                onClick={handleDownloadImage}
                disabled={isGeneratingImg}
                aria-busy={isGeneratingImg}
                className="p-2 md:p-3 text-slate-500 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl md:rounded-2xl transition-all active:scale-90 shadow-sm"
                title="Descargar PNG Pro"
                aria-label={`Descargar imagen de estilo ${font.name}`}
             >
                <CardActionIcon name="download" className={isGeneratingImg ? 'animate-pulse' : undefined} />
             </button>
             <button
                className={`p-2 md:p-3 rounded-xl md:rounded-2xl transition-all active:scale-90 shadow-sm ${
                  isFavorite ? 'text-yellow-700 bg-yellow-50 dark:text-yellow-400 dark:bg-yellow-900/20' : 'text-slate-600 dark:text-slate-300 hover:text-yellow-700 dark:hover:text-yellow-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
                onClick={(e) => { e.stopPropagation(); onToggleFavorite(font.id); }}
                aria-pressed={isFavorite}
                aria-label={isFavorite ? `Quitar ${font.name} de favoritos` : `Añadir ${font.name} a favoritos`}
             >
                <CardActionIcon name="star" active={isFavorite} />
             </button>
             <button type="button" onClick={event => { event.stopPropagation(); void handleCopy(); }}
               aria-label={`Copiar estilo de letra ${font.name}`}
               className={`lp-copy-button p-2 md:p-3 rounded-xl md:rounded-2xl transition-all ${justCopied ? 'text-green-700 bg-green-50 dark:text-green-400 dark:bg-green-900/30 scale-125 shadow-xl' : 'text-slate-600 dark:text-slate-300'}`}
             >
               <CardActionIcon name={justCopied ? 'check' : 'copy'} /><span>{justCopied ? 'Copiado' : 'Copiar'}</span>
             </button>
           </div>
        </div>

        {imageError && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{imageError}</p>}
        <div className="min-h-[4rem] flex items-center">
           <div role="region" aria-label={`Vista previa de ${font.name}`} tabIndex={0}
             onKeyDown={event => {
               if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
               const region = event.currentTarget;
               if (region.scrollHeight <= region.clientHeight) return;
               if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                 event.preventDefault();
                 region.scrollTop += event.key === 'ArrowDown' ? 80 : -80;
               } else if (event.key === 'PageDown' || event.key === 'PageUp') {
                 event.preventDefault();
                 region.scrollTop += event.key === 'PageDown' ? region.clientHeight : -region.clientHeight;
               } else if (event.key === 'Home' || event.key === 'End') {
                 event.preventDefault();
                 region.scrollTop = event.key === 'Home' ? 0 : region.scrollHeight;
               }
             }} className="w-full max-h-72 overflow-auto">
             {viewMode === 'list' && (
               /* Accessibility: Critical Fix for Unicode */
               <p 
                 role="img" 
                 aria-label={originalText}
                 className="lp-font-sample text-2xl sm:text-4xl text-slate-900 dark:text-slate-100 break-words font-black leading-tight tracking-tighter"
               >
                 {renderTextContent()}
               </p>
             )}
             {viewMode === 'instagram' && renderInstagramView()}
             {viewMode === 'whatsapp' && renderWhatsAppView()}
           </div>
        </div>
        
        <div className="mt-4 md:mt-6 flex flex-wrap gap-1 items-center">
          {font.tags?.map(t => (
            <span key={t} className="text-[10px] font-black text-slate-600 dark:text-slate-300 uppercase tracking-widest px-2 py-0.5 border border-slate-100 dark:border-slate-700 rounded-md">#{t}</span>
          ))}
        </div>
        {copyError && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">No se pudo copiar. Selecciona el texto y cópialo manualmente.</p>}
      </div>
    </article>
  );
};

export default React.memo(FontCard);
