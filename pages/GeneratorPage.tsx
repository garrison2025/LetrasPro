import React, { useState, useEffect, useMemo, useRef, useCallback, useDeferredValue } from 'react';
import { useLocation, Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { PageConfig, TextCase, FontStyle } from '../types';
import { FONTS, convertText, getDisplaySegments } from '../services/fontMaps';
import { applyDecoration, DECORATORS } from '../services/decorators';
import { BIO_TEMPLATES } from '../data/bioTemplates';
import { USAGE_GUIDES } from '../data/usageGuides';
import { TOOL_DIRECTORY } from '../data/toolDirectory';
import { GENERATOR_ANSWERS } from '../data/generatorAnswers';
import { EDITORIAL_ID, EDITORIAL_NAME, ORGANIZATION_ID, UNICODE_FONT_FAQ, WEBSITE_ID } from '../data/siteIdentity';
import FontCard, { FontCardIcons, ViewMode } from '../components/FontCard';
import HistoryBar from '../components/HistoryBar';
import CommentsSection from '../components/CommentsSection';
import Toast from '../components/Toast';
import NativeMessageFormat from '../components/NativeMessageFormat';
import ProfileWorkbench from '../components/ProfileWorkbench';
import CrownNickBuilder from '../components/CrownNickBuilder';
import NameDesignBuilder from '../components/NameDesignBuilder';
import OutlineStudio from '../components/OutlineStudio';
import GlyphAlphabet from '../components/GlyphAlphabet';
import { DESIGN_ROUTES } from '../data/designFonts';
import { Trash2, Search, LayoutList, Instagram, Wand2, Star, ShieldCheck, AlertCircle, Info, Hash, Type, MessageCircle, Zap, Palette, Smartphone, Check, ChevronDown, Eye, PenTool, Moon, Gamepad2, List, TrendingUp, Bold, Layers, Home, ChevronRight, ArrowUp, Skull, Crosshair, CheckCircle, MessageSquare, User, DownloadCloud, Users, Sparkles, ExternalLink, ArrowRight } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';
import contentDates from '../data/contentDates.json';
import { MAX_INPUT_LENGTH, splitCharacters, truncateText } from '../services/text';
import { TONES, matchesTone, filterFontsBySearch } from '../services/fontFilters';
import { readStorage, readStoredArray, writeStorage } from '../services/storage';

interface GeneratorPageProps {
  config: PageConfig;
}

const INITIAL_STYLE_COUNT = 12;
const ITEMS_PER_PAGE = 24;
const INSTAGRAM_BIO_LIMIT = 150;
const RELATED_ARTICLES: Record<string, { slug: string; label: string }> = {
  '/letras-para-instagram': { slug: 'guia-definitiva-conversor-letras-bonitas-instagram-facebook', label: 'cómo preparar letras para una biografía de Instagram' },
  '/letras-tatuajes': { slug: 'letras-para-tatuajes-guia-estilos-goticos-cursivos', label: 'cómo elegir letras góticas, cursivas o chicanas para un tatuaje' },
  '/nicks-para-free-fire': { slug: 'mejores-nicks-free-fire-pubg-graffiti', label: 'cómo preparar un nick de Free Fire con símbolos y letras graffiti' },
};
const PLATFORM_WORKFLOWS: Record<string, { label: string; hint: string; example: string }> = {
  '/nicks-para-free-fire': { label: 'Vista de nick', hint: 'Comprueba el nombre en el juego antes de confirmar. Esta muestra no verifica disponibilidad ni aceptación.', example: 'Luna' },
  '/letras-para-instagram': { label: 'Vista de biografía', hint: 'Referencia de 150 caracteres para la biografía. Comprueba el resultado convertido en Instagram; no es el nombre de usuario.', example: 'María · Diseño' },
  '/letras-para-tiktok': { label: 'Vista de nombre visible', hint: 'El identificador tiene reglas distintas. Prueba el texto en el perfil real.', example: 'Luna · Arte' },
  '/letras-para-whatsapp': { label: 'Vista de mensaje', hint: 'Los caracteres Unicode no equivalen al formato nativo de WhatsApp.', example: '¡Hola, Ana!' },
  '/letras-para-discord': { label: 'Vista de apodo', hint: 'Revisa las reglas del servidor y la legibilidad en el chat.', example: 'Luna · Equipo' },
  '/letras-facebook': { label: 'Vista de publicación', hint: 'Conserva los datos importantes en texto normal y revisa el borrador.', example: 'Hola, comunidad' },
};
const TATTOO_SEPARATORS = [' · ', ' / ', ' — '];

const QUICK_SYMBOLS = ['★', '✨', '⚡', '꧁', '꧂', '❤', '☠', '⚔', '✿', '❣', 'ღ', '♕', '➳', '➤', '•', '░', '【', '】'];

// Keep each font's conversion when the list is reordered or extended.
const FontPreview = React.memo(({ font, originalText, decoratorId, ...props }: Omit<React.ComponentProps<typeof FontCard>, 'rawText' | 'displaySegments'> & { decoratorId: string }) => {
  const preview = useMemo(() => {
    const rawText = applyDecoration(convertText(originalText, font.map, font.category === 'vaporwave'), decoratorId);
    return { rawText, displaySegments: getDisplaySegments(rawText, font.map) };
  }, [font, originalText, decoratorId]);
  return <FontCard font={font} originalText={originalText} {...preview} {...props} />;
});

const GeneratorPage: React.FC<GeneratorPageProps> = ({ config }) => {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const lastModified = contentDates.pageUpdated[config.path as keyof typeof contentDates.pageUpdated] || contentDates.generatorUpdated;
  const relatedArticle = RELATED_ARTICLES[config.path];
  
  const [inputText, setInputText] = useState('');
  const [textCase, setTextCase] = useState<TextCase>('original');
  
  // UX: Initialize search query from URL if present (SEO friendly search results)
  const [searchQuery, setSearchQuery] = useState('');
  
  const [activeTone, setActiveTone] = useState('Todos');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showBioTemplates, setShowBioTemplates] = useState(false);
  const [showAllSymbols, setShowAllSymbols] = useState(false);
  const [advancedEditor, setAdvancedEditor] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  
  // Rating State
  const [userRating, setUserRating] = useState<number>(0);
  const [hasRated, setHasRated] = useState(false);
  const [ratingSaved, setRatingSaved] = useState(true);
  const [storageFailures, setStorageFailures] = useState<Record<string, boolean>>({});

  const [favorites, setFavorites] = useState<string[]>([]);
  const [history, setHistory] = useState<{fontName: string, text: string, timestamp: number}[]>([]);
  const [browserReady, setBrowserReady] = useState(false);

  useEffect(() => {
    setInputText(truncateText(readStorage('let_pro_input') || ''));
    setFavorites(readStoredArray('let_pro_favs', (value): value is string => typeof value === 'string')
      .filter(id => FONTS.some(font => font.id === id)).slice(0, FONTS.length));
    setHistory(readStoredArray('let_pro_history', (value): value is {fontName: string, text: string, timestamp: number} => {
      if (typeof value !== 'object' || value === null) return false;
      const item = value as Record<string, unknown>;
      return typeof item.fontName === 'string' && typeof item.text === 'string' && item.text.length <= MAX_INPUT_LENGTH * 30
        && typeof item.timestamp === 'number' && Number.isFinite(item.timestamp);
    }).slice(0, 10));
    setBrowserReady(true);
  }, []);

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [decoration, setDecoration] = useState({ path: config.path, id: 'none' });
  const activeDecorator = decoration.path === config.path ? decoration.id : 'none';
  const [visibleCount, setVisibleCount] = useState(INITIAL_STYLE_COUNT);
  const [showToast, setShowToast] = useState(false);
  
  // UX: Sticky Input State
  const [isStickyVisible, setIsStickyVisible] = useState(false);
  const inputContainerRef = useRef<HTMLDivElement>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const latestInputText = useRef(inputText);
  latestInputText.current = inputText;
  const debouncedText = useDebounce(inputText, 300);
  const characterCount = useMemo(() => splitCharacters(inputText).length, [inputText]);

  // SEO & Meta Tag Logic
  const baseUrl = 'https://conversordeletrasbonitas.org';
  const canonicalUrl = config.path === '/' ? `${baseUrl}/` : `${baseUrl}${config.path}`;
  const ogImage = `${baseUrl}/og-image.png`;
  const isTattooPhrase = config.path === '/letras-tatuajes';
  const isTattooInitials = config.path === '/letras-tattoo';
  const usageGuide = USAGE_GUIDES[config.path];
  const answer = GENERATOR_ANSWERS[config.path];
  const exampleFont = useMemo(() => FONTS.find(font => config.filter(font)
    && font.map.A && font.map.A !== 'A' && /\p{L}/u.test(font.map.A)) || FONTS.find(config.filter), [config.filter]);

  const availableStyles = useMemo(() => FONTS.filter(config.filter), [config.filter]);
  // Three actual distinct outputs, using this route's own available styles.
  // Keep this evidence independent of user input, favorites and search filters.
  const comparisonExamples = useMemo(() => {
    const input = usageGuide?.example;
    if (!input) return [];
    const rows: {id:string; name:string; output:string; graphemes:number; units:number}[] = [];
    const seen = new Set<string>([input.normalize('NFC')]);
    const seenCategories = new Set<string>();
    const candidates = exampleFont ? [exampleFont, ...availableStyles] : availableStyles;
    for (const distinctCategory of [true, false]) {
      for (const font of candidates) {
        if (distinctCategory && seenCategories.has(font.category)) continue;
        const output = convertText(input, font.map, font.category === 'vaporwave');
        const normalized = output.normalize('NFC');
        if (seen.has(normalized)) continue;
        seen.add(normalized); seenCategories.add(font.category);
        rows.push({id:font.id,name:font.name,output,graphemes:splitCharacters(output).length,units:output.length});
        if (rows.length === 3) return rows;
      }
    }
    return rows;
  }, [usageGuide, exampleFont, availableStyles]);
  const visibleReviewDate = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeZone: 'UTC' })
    .format(new Date(`${lastModified}T00:00:00Z`));
  const pageTitle = config.title;
  const description = config.description;

  // WebApplication Structured Data (JSON-LD)
  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${canonicalUrl}#application`,
    "name": config.heading,
    "url": canonicalUrl,
    "description": description,
    "inLanguage": "es",
    "publisher": { "@id": ORGANIZATION_ID },
    "mainEntityOfPage": { "@id": `${canonicalUrl}#webpage` },
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "Any",
    "dateModified": lastModified,
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "featureList": ["Convertir texto Unicode", "Comparar estilos", "Copiar texto", "Descargar una imagen PNG", ...(DESIGN_ROUTES[config.path] ? ["Diseñar con tipografías locales","Exportar contornos vectoriales SVG y PNG"] : []), ...( ({
      "/": ["Combinar nombre, apellido e iniciales"],
      "/letras-para-instagram": ["Editar biografía por líneas", "Decorar el nombre visible sin cambiar el contacto"],
      "/letras-para-tiktok": ["Editar biografía por líneas", "Decorar el nombre visible"],
      "/nicks-para-free-fire": ["Combinar nick y clan", "Comparar marcos de símbolos", "Diseñar nicks con corona y clan en superíndice"],
      "/letras-para-whatsapp": ["Preparar ocho formatos nativos de mensajes"],
      "/letras-para-discord": ["Preparar formato Markdown para mensajes"],
    } as Record<string,string[]>)[config.path] || [])]
  };

  // Breadcrumb Structured Data (JSON-LD)
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Inicio",
        "item": `${baseUrl}/`
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": config.heading,
        "item": canonicalUrl
      }
    ]
  };

  // FAQ Structured Data (JSON-LD)
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": config.faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  // HowTo Structured Data (JSON-LD)
  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": `Cómo usar el ${config.heading}`,
    "description": `Guía paso a paso para usar el ${config.heading.toLowerCase()} y copiar fuentes personalizadas.`,
    "step": config.howToSteps.map((step, index) => ({
      "@type": "HowToStep",
      "position": index + 1,
      "name": `Paso ${index + 1}`,
      "text": step
    }))
  };
  
  useEffect(() => {
    setVisibleCount(INITIAL_STYLE_COUNT);
    setActiveTone('Todos');
    setShowFavoritesOnly(false);
    setDecoration({ path: config.path, id: 'none' });
    setViewMode('list');
    setAdvancedEditor(false);
    setShowBioTemplates(false);
    setRatingSaved(true);
    const storedRating = Number(readStorage(`rating_${config.path}`));
    if (Number.isInteger(storedRating) && storedRating >= 1 && storedRating <= 5) {
      setUserRating(storedRating);
      setHasRated(true);
    } else {
      setUserRating(0);
      setHasRated(false);
    }
  }, [config.path, location.pathname]);

  // The URL is the source of search state, including back/forward navigation.
  useEffect(() => {
    setSearchQuery(truncateText(searchParams.get('q') || '', 100));
    setVisibleCount(INITIAL_STYLE_COUNT);
  }, [searchParams]);

  const updateSearchQuery = (value: string) => {
    const query = truncateText(value, 100);
    setSearchQuery(query);
    setVisibleCount(INITIAL_STYLE_COUNT);
    const next = new URLSearchParams(searchParams);
    if (query) next.set('q', query); else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const recordStorage = (key: string, saved: boolean) => {
    setStorageFailures(previous => previous[key] === !saved ? previous : { ...previous, [key]: !saved });
  };

  useEffect(() => {
    if (!browserReady || inputText !== debouncedText) return;
    recordStorage('input', writeStorage('let_pro_input', debouncedText));
  }, [browserReady, inputText, debouncedText]);

  useEffect(() => {
    if (!browserReady) return;
    const saveInput = () => writeStorage('let_pro_input', latestInputText.current);
    const flushInput = () => recordStorage('input', saveInput());
    const document = window.document;
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') flushInput();
    };
    window.addEventListener('pagehide', flushInput);
    document?.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      // Preserve the last keystroke when navigating away before the timer fires.
      saveInput();
      window.removeEventListener('pagehide', flushInput);
      document?.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [browserReady]);

  useEffect(() => {
    if (!browserReady) return;
    recordStorage('favorites', writeStorage('let_pro_favs', JSON.stringify(favorites)));
  }, [browserReady, favorites]);

  useEffect(() => {
    if (!browserReady) return;
    recordStorage('history', writeStorage('let_pro_history', JSON.stringify(history)));
  }, [browserReady, history]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'function' && inputContainerRef.current) {
      let observer: IntersectionObserver;
      const observeInput = () => {
        observer?.disconnect();
        const threshold = window.innerWidth < 1024 ? 64 : 80;
        observer = new IntersectionObserver(([entry]) => {
          if (entry) setIsStickyVisible(entry.boundingClientRect.bottom <= threshold);
        }, { rootMargin: `-${threshold}px 0px 0px 0px` });
        observer.observe(inputContainerRef.current!);
        setIsStickyVisible(inputContainerRef.current!.getBoundingClientRect().bottom <= threshold);
      };
      observeInput();
      window.addEventListener('resize', observeInput);
      return () => { observer.disconnect(); window.removeEventListener('resize', observeInput); };
    }
    const handleScroll = () => {
      if (inputContainerRef.current) {
        const rect = inputContainerRef.current.getBoundingClientRect();
        const threshold = window.innerWidth < 1024 ? 64 : 80;
        setIsStickyVisible(rect.bottom < threshold); 
      }
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleRate = (stars: number) => {
    setUserRating(stars);
    setHasRated(true);
    setRatingSaved(writeStorage(`rating_${config.path}`, String(stars)));
  };

  const toggleFavorite = useCallback((fontId: string) => {
    setFavorites(prev => prev.includes(fontId) ? prev.filter(id => id !== fontId) : [...prev, fontId]);
  }, []);

  const addToHistory = useCallback((fontName: string, text: string) => {
    setHistory(prev => [{ fontName, text, timestamp: Date.now() }, ...prev.filter(item => item.text !== text)].slice(0, 10));
    setShowToast(true);
  }, []);

  const insertSymbol = (symbol: string) => {
    const start = textareaRef.current?.selectionStart || 0;
    const end = textareaRef.current?.selectionEnd || 0;
    const newText = inputText.substring(0, start) + symbol + inputText.substring(end);
    setInputText(truncateText(newText));
    setTimeout(() => {
      textareaRef.current?.focus();
      textareaRef.current?.setSelectionRange(start + symbol.length, start + symbol.length);
    }, 0);
  };

  const phraseBreak = isTattooPhrase && !inputText.includes('\n')
    ? [...inputText.matchAll(/(?<=\S)[^\S\n]+(?=\S)/gu)].reduce<RegExpMatchArray | undefined>((nearest, space) =>
      !nearest || Math.abs((space.index ?? 0) - inputText.length / 2) < Math.abs((nearest.index ?? 0) - inputText.length / 2)
        ? space : nearest, undefined)
    : undefined;

  const splitTattooPhrase = () => {
    if (phraseBreak?.index === undefined) return;
    const { index } = phraseBreak;
    setInputText(inputText.slice(0, index) + '\n' + inputText.slice(index + phraseBreak[0].length));
  };

  const applyBioTemplate = (layout: string) => {
    const text = inputText || '';
    const filled = layout.replace('{text}', () => text);
    setInputText(truncateText(filled));
    setShowBioTemplates(false);
  };

  const transformText = (text: string, mode: TextCase): string => {
    if (!text) return '';
    switch (mode) {
      case 'upper': return text.toUpperCase();
      case 'lower': return text.toLowerCase();
      case 'title': return text.replace(/(^|[^\p{L}\p{M}])(\p{L})/gu, (_, prefix, letter) => prefix + letter.toUpperCase());
      default: return text;
    }
  };

  // Read the committed input on click, even while the preview is still debouncing.
  const getCurrentText = useCallback((font: FontStyle) => applyDecoration(
    convertText(transformText(textareaRef.current?.value || 'Vista Previa', textCase), font.map, font.category === 'vaporwave'),
    activeDecorator
  ), [textCase, activeDecorator]);

  const filteredFonts = useMemo(() => {
    let result = filterFontsBySearch(availableStyles, searchQuery);
    
    if (showFavoritesOnly) result = result.filter(font => favorites.includes(font.id));
    
    if (activeTone !== 'Todos') {
      result = result.filter(f => matchesTone(f, activeTone));
    }

    return [...result].sort((a, b) => {
      const aFav = favorites.includes(a.id);
      const bFav = favorites.includes(b.id);
      if (aFav && !bFav) return -1;
      if (!aFav && bFav) return 1;
      return 0;
    });
  }, [availableStyles, config.path, favorites, searchQuery, activeTone, showFavoritesOnly]);

  const availableTones = useMemo(() => TONES.filter(tone => FONTS.some(font => config.filter(font) && matchesTone(font, tone))), [config.filter]);

  const visibleFonts = useMemo(() => filteredFonts.slice(0, visibleCount), [filteredFonts, visibleCount]);
  const transformedPreview = useMemo(() => transformText(debouncedText || 'Vista Previa', textCase), [debouncedText, textCase]);
  // Each memoized preview can yield to typing while React renders the new text.
  const previewText = useDeferredValue(transformedPreview);
  const hasMore = visibleCount < filteredFonts.length;
  const platform = PLATFORM_WORKFLOWS[config.path];
  const sampleOutput = useMemo(() => inputText ? applyDecoration(transformText(inputText, textCase), activeDecorator) : '', [inputText, textCase, activeDecorator]);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'zap': return <Zap size={24} />;
      case 'palette': return <Palette size={24} />;
      case 'smartphone': return <Smartphone size={24} />;
      case 'shield': return <ShieldCheck size={24} />;
      case 'star': return <Star size={24} />;
      case 'heart': return <Star size={24} />;
      case 'eye': return <Eye size={24} />;
      case 'pen-tool': return <PenTool size={24} />;
      case 'moon': return <Moon size={24} />;
      case 'gamepad': return <Gamepad2 size={24} />;
      case 'list': return <List size={24} />;
      case 'trending-up': return <TrendingUp size={24} />;
      case 'bold': return <Bold size={24} />;
      case 'layers': return <Layers size={24} />;
      case 'message-circle': return <MessageCircle size={24} />;
      case 'skull': return <Skull size={24} />;
      case 'crosshair': return <Crosshair size={24} />;
      case 'check-circle': return <CheckCircle size={24} />;
      case 'message-square': return <MessageSquare size={24} />;
      case 'user': return <User size={24} />;
      case 'download-cloud': return <DownloadCloud size={24} />;
      case 'sparkles': return <Sparkles size={24} />;
      case 'users': return <Users size={24} />;
      default: return <Check size={24} />;
    }
  };

  return (
    <div className="flex flex-col pb-20 dark:bg-slate-900 transition-colors duration-300">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={config.path === '/' ? pageTitle : config.title} />
        <meta property="og:locale" content="es_ES" />
        <meta name="author" content={EDITORIAL_NAME} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={canonicalUrl} />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={ogImage} />
        
        {/* JSON-LD Schemas */}
        <script type="application/ld+json">
          {JSON.stringify([
            {
              '@context': 'https://schema.org', '@type': 'WebPage',
              '@id': `${canonicalUrl}#webpage`, url: canonicalUrl,
              name: pageTitle, description: description, inLanguage: 'es',
              isPartOf: { '@id': WEBSITE_ID }, publisher: { '@id': ORGANIZATION_ID },
              author: { '@id': EDITORIAL_ID }, dateModified: lastModified,
              citation: UNICODE_FONT_FAQ,
              mainEntity: { '@id': `${canonicalUrl}#application` },
            },
            webAppSchema, 
            ...(config.path === '/' ? [] : [breadcrumbSchema]), 
            faqSchema, 
            howToSchema
          ].filter(Boolean))}
        </script>
      </Helmet>
      
      {/* Sticky Input Header */}
      <div hidden={!isStickyVisible} className={`fixed top-[64px] lg:top-[80px] left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 shadow-lg transition-all duration-300 transform ${isStickyVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'}`}>
        <div className="max-w-6xl mx-auto px-4 py-2 flex gap-2 items-center">
          <input 
            type="text" 
            aria-label="Texto para convertir (barra fija)"

            value={inputText}
            onChange={(e) => setInputText(truncateText(e.target.value))}
            placeholder="Escribe aquí..."
            className="flex-grow bg-slate-100 dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-slate-900 dark:text-white font-bold focus:ring-2 focus:ring-primary-500 outline-none shadow-inner text-base"
          />
          <button 
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setTimeout(() => textareaRef.current?.focus(), 500);
            }}
            className="p-3 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-300 rounded-xl hover:bg-primary-100 transition-colors"
            aria-label="Volver arriba"
          >
            <ArrowUp size={20} />
          </button>
        </div>
      </div>

      <div className="lp-generator-hero google-anno-skip pt-6 md:pt-12 pb-8 md:pb-20 px-4 text-center">
        <nav className="flex justify-center items-center gap-2 text-xs md:text-sm text-slate-600 dark:text-slate-300 mb-3 md:mb-6" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary-600 transition-colors flex items-center gap-1 font-medium">
            <Home size={12} /> Inicio
          </Link>
          <ChevronRight size={12} className="opacity-40" />
          <span className="font-semibold text-slate-800 dark:text-slate-300 truncate max-w-[150px] sm:max-w-none">
            {config.heading}
          </span>
        </nav>

        <h1 className="text-3xl sm:text-7xl font-black text-slate-900 dark:text-white mb-3 tracking-tighter leading-tight">
          {config.heading}
        </h1>
        <p id="respuesta-rapida" className="max-w-2xl mx-auto text-base sm:text-lg text-slate-700 dark:text-slate-400 font-medium leading-snug">
          {answer?.answer || config.description}
        </p>
      </div>

      <div className="lp-generator-shell max-w-6xl mx-auto w-full px-4 -mt-4 md:-mt-10 relative z-20">
        <div className="lp-workspace" data-tool={config.path}>
          <div className="lp-editor-column">
        
        <div ref={inputContainerRef} className="lp-editor google-anno-skip bg-white dark:bg-slate-800 rounded-[2rem] md:rounded-[2.5rem] shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden mb-6 md:mb-8">
          <div className="lp-editor-inner p-5 md:p-8">
            <div className="lp-editor-kicker">ESTUDIO DE LETRAS <span>● En directo</span></div>
            <div className="lp-editor-heading">Tu texto, tu estilo.</div>
            <div className="flex flex-wrap justify-between items-center mb-4 md:mb-6 gap-3">
              <div className="hidden sm:flex gap-2 items-center text-[10px] font-black text-slate-600 dark:text-slate-300 uppercase tracking-widest bg-slate-50 dark:bg-slate-900/50 px-3 py-1.5 rounded-full">
                <Type size={14} /> Panel
              </div>
              <div className="flex gap-1.5 md:gap-2 w-full sm:w-auto justify-between sm:justify-end">
                <div className="flex gap-1.5 md:gap-2">
                  {(['upper', 'lower', 'title'] as TextCase[]).map(mode => (
                    <button
                      key={mode}
                      onClick={() => setTextCase(textCase === mode ? 'original' : mode)}
                      className={`flex-1 sm:flex-none px-3 py-2 md:py-1.5 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-tighter transition-all ${textCase === mode ? 'bg-primary-600 text-white shadow-lg' : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'}`}
                      aria-label={`Convertir a ${mode === 'upper' ? 'mayúsculas' : mode === 'lower' ? 'minúsculas' : 'iniciales mayúsculas'}`}
                      aria-pressed={textCase === mode}
                    >
                      {mode === 'upper' ? 'AB' : mode === 'lower' ? 'ab' : 'Ab'}
                    </button>
                  ))}
                </div>
                <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1 hidden sm:block"></div>
                <button 
                  onClick={() => setShowBioTemplates(!showBioTemplates)}
                  aria-label="Plantillas"
                  aria-expanded={showBioTemplates}
                  className="flex items-center gap-2 px-4 py-2 md:py-1.5 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-300 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-tighter hover:bg-primary-100 transition-colors"
                >
                  <Wand2 size={14} /> <span className="hidden sm:inline">Plantillas</span>
                </button>
              </div>
            </div>

            {showBioTemplates && (
              <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-fade-in">
                {BIO_TEMPLATES.filter(bt => config.path === '/letras-para-instagram' ? bt.category === 'instagram' : config.path === '/letras-para-tiktok' ? bt.category === 'tiktok' : config.path === '/nicks-para-free-fire' ? bt.category === 'gaming' : true).map(bt => (
                  <button
                    key={bt.id}
                    onClick={() => applyBioTemplate(bt.layout)}
                    className="p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl text-left hover:border-primary-400 hover:shadow-lg transition-all group"
                  >
                    <div className="text-[10px] font-black text-primary-500 uppercase mb-1">{bt.category}</div>
                    <div className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">{bt.name}</div>
                  </button>
                ))}
              </div>
            )}

            <textarea
              ref={textareaRef} aria-label="Texto para convertir" data-browser-ready={browserReady ? 'true' : 'false'}
              value={inputText}
              onChange={(e) => setInputText(truncateText(e.target.value))}
              placeholder="Escribe aquí..."
              // Keep the placeholder readable in both themes.
              className="lp-text-entry w-full text-3xl sm:text-5xl font-black bg-transparent border-none focus:ring-0 placeholder:text-slate-600 dark:placeholder:text-slate-400 dark:text-white min-h-[100px] md:min-h-[140px] resize-none leading-tight py-2"
            />
            {platform && <div className="lp-platform-preview" data-platform={config.path}>
              <div className="lp-platform-meta"><span>{platform.label}</span><button type="button" onClick={() => setInputText(platform.example)}>Probar ejemplo</button></div>
              <div className="lp-platform-sample" aria-label="Composición de muestra">{inputText ? sampleOutput : platform.example}</div>
              <p className="lp-platform-count">{inputText ? splitCharacters(sampleOutput).length : 0} caracteres visibles en la composición base</p>
              <p>{platform.hint} Los estilos convertidos pueden tener otra longitud.</p>
            </div>}
            {['/letras-para-instagram','/letras-para-tiktok','/nicks-para-free-fire'].includes(config.path) && <ProfileWorkbench key={config.path} route={config.path} input={inputText} styles={availableStyles} />}
            {config.path==='/'&&<NameDesignBuilder input={inputText}/>}
            {config.path==='/nicks-para-free-fire'&&<CrownNickBuilder input={inputText}/>}
            {config.path==='/letras-cursivas'&&<GlyphAlphabet choices={[['script-fine','Cursiva fina'],['script-bold','Cursiva gruesa'],['serif-italic','Serif inclinada']]} title="Abecedario de letras cursivas" />}
            {DESIGN_ROUTES[config.path] && <OutlineStudio key={config.path} route={config.path} input={inputText}/>}
            {config.path === '/letras-para-whatsapp' && <NativeMessageFormat key="whatsapp" text={inputText} />}
            {config.path === '/letras-para-discord' && <details className="lp-profile-workbench"><summary>Editor Markdown para Discord</summary><NativeMessageFormat key="discord" platform="Discord" text={inputText}/></details>}
            {config.path === '/nicks-para-free-fire' && <div className="lp-nick-frames" role="group" aria-label="Marcos rápidos para nick">
              <span>Marcos rápidos para tu nick</span>
              {['none','wings-1','stars','sword'].map(id => {
                const frame = DECORATORS.find(item => item.id === id)!;
                return <button type="button" key={id} aria-pressed={activeDecorator === id} aria-label={frame.name} onClick={() => setDecoration({path:config.path,id})}>{frame.prefix}Aa{frame.suffix}</button>;
              })}
            </div>}
            <div className="lp-decoration-panel">
              <label htmlFor="lp-decoration">Marco de símbolos</label>
              <select id="lp-decoration" value={activeDecorator} onChange={event => setDecoration({ path: config.path, id: event.target.value })}>
                {DECORATORS.map(item => <option key={item.id} value={item.id}>{item.name}{item.id === 'none' ? '' : ` · ${item.prefix}Aa${item.suffix}`}</option>)}
              </select>
              <p>El marco se aplica a la vista previa, al texto copiado y a la imagen descargada.</p>
            </div>
            {isTattooPhrase && <div className="mt-3 flex flex-wrap items-center gap-2">
              <button type="button" onClick={splitTattooPhrase} disabled={!phraseBreak}
                className="rounded-lg bg-primary-50 px-3 py-2 text-sm font-semibold text-primary-700 disabled:opacity-60 dark:bg-slate-900 dark:text-primary-300">
                Dividir frase en dos líneas
              </button>
              <span className="text-sm text-slate-600 dark:text-slate-300">También puedes insertar tus propios saltos de línea.</span>
            </div>}
            {isTattooInitials && <div role="group" aria-label="Separadores para iniciales y fechas" className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-sm text-slate-600 dark:text-slate-300">Separar iniciales y fechas</span>
              {TATTOO_SEPARATORS.map(separator => <button key={separator} type="button"
                aria-label={`Insertar separador ${separator.trim()}`} onClick={() => insertSymbol(separator)}
                className="min-w-10 rounded-lg bg-primary-50 px-3 py-2 text-sm font-semibold text-primary-700 dark:bg-slate-900 dark:text-primary-300">
                {separator.trim()}
              </button>)}
            </div>}
            {usageGuide && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              <a href="#ejemplo-conversion" className="text-primary-700 dark:text-primary-300 underline underline-offset-4">Ver ejemplo y límites de uso</a>
            </p>}
            <button type="button" className="lp-advanced-toggle" aria-expanded={advancedEditor} onClick={() => setAdvancedEditor(v => !v)}>{advancedEditor ? 'Ocultar símbolos' : 'Mostrar símbolos'}</button>
            <div className="lp-editor-actions flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 sm:gap-6 mt-4 md:mt-8 pt-4 md:pt-8 border-t border-slate-50 dark:border-slate-700/50">
               <div className={`lp-symbol-controls flex flex-wrap gap-2 justify-center sm:justify-start ${advancedEditor ? 'lp-symbol-open' : ''}`}>
                 {QUICK_SYMBOLS.map((s, index) => (
                   <button 
                    key={s} 
                    onClick={() => insertSymbol(s)} 
                    aria-label={`Insertar símbolo ${s}`}
                    // INCREASED CONTRAST: text-slate-600 instead of default/500
                    className={`${index >= 7 && !showAllSymbols ? 'hidden sm:flex' : 'flex'} w-9 h-9 md:w-10 md:h-10 items-center justify-center bg-slate-50 dark:bg-slate-900 rounded-xl md:rounded-2xl hover:bg-primary-50 dark:hover:bg-primary-900/30 text-slate-600 dark:text-slate-400 hover:text-primary-600 transition-all text-sm md:text-base font-bold border border-transparent hover:border-primary-100`}
                   >
                     {s}
                   </button>
                 ))}
                 <button type="button" aria-expanded={showAllSymbols} onClick={() => setShowAllSymbols(value => !value)} className="sm:hidden px-3 py-2 rounded-xl text-sm font-bold text-primary-600 dark:text-primary-300">{showAllSymbols ? 'Menos símbolos' : 'Más símbolos'}</button>
               </div>
               <div className="flex items-center justify-between sm:justify-end gap-4 md:gap-6">
                 <div className="flex flex-col items-start sm:items-end">
                   <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 mb-1">
                     <Type size={12} /> Caracteres visibles
                   </div>
                   <div className="flex items-baseline gap-1" title="El límite de entrada es de 5000 unidades; un emoji puede ocupar varias. Comprueba el resultado en la aplicación de destino.">
                     <span className={`text-xl md:text-2xl font-black ${inputText.length >= MAX_INPUT_LENGTH ? 'text-red-600' : 'text-slate-900 dark:text-white'}`}>
                       {characterCount}
                     </span>
                     {/* INCREASED CONTRAST: text-slate-500 instead of 300 */}
                     <span className="text-slate-500 dark:text-slate-400 font-bold text-xs">{inputText.length} / {MAX_INPUT_LENGTH} unidades</span>
                   </div>
                 </div>
                 {config.path === '/letras-para-instagram' && <p className="text-xs text-slate-500 dark:text-slate-400">Referencia para la biografía: {INSTAGRAM_BIO_LIMIT}. Verifica el texto final en Instagram.</p>}
                 {inputText && (
                   <button onClick={() => setInputText('')} aria-label="Borrar texto" className="p-3 md:p-4 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-2xl md:rounded-3xl hover:bg-red-100 transition-all active:scale-90">
                     <Trash2 size={20} />
                   </button>
                 )}
               </div>
            </div>
          </div>
          

        </div>

        {Object.values(storageFailures).some(Boolean) && <p role="status" className="mb-4 text-sm text-amber-700 dark:text-amber-300">No se pudieron guardar algunos cambios. Están disponibles solo durante esta sesión.</p>}
        <details className="mb-6 text-sm text-slate-600 dark:text-slate-300">
          <summary className="cursor-pointer font-bold">Datos guardados en este navegador</summary>
          <p className="my-3">El texto, los favoritos y el historial se guardan en este dispositivo si el navegador lo permite. No se envían al sitio.</p>
          <button type="button" onClick={() => setInputText('')} className="mr-4 underline">Borrar texto guardado</button>
          <button type="button" onClick={() => setFavorites([])} className="mr-4 underline">Borrar favoritos</button>
          <button type="button" onClick={() => { setHasRated(false); setUserRating(0); setRatingSaved(writeStorage(`rating_${config.path}`, '')); }} className="underline">Borrar valoración de esta página</button>
        </details>
        <HistoryBar history={history} onClear={() => setHistory([])} />
          </div>
          <div className="lp-gallery">
          <div className="lp-gallery-kicker">CATÁLOGO DE ESTILOS · LETRASPRO</div>
          <div className="lp-gallery-heading">Encuentra tu próxima letra.</div>
          <div className="lp-filterbar bg-slate-50/50 dark:bg-slate-900/30 p-4 md:p-5 border-t border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row gap-3 md:gap-4 items-stretch sm:items-center">
             <div className="relative flex-grow">
                {/* INCREASED CONTRAST: text-slate-500 */}
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Buscar estilo..." aria-label="Buscar estilo" maxLength={100}
                  value={searchQuery}
                  onChange={(e) => updateSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:ring-2 focus:ring-primary-500 outline-none transition-all shadow-sm text-slate-700 dark:text-white placeholder:text-slate-600 dark:placeholder:text-slate-400"
                />
             </div>
             
             <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                {TONES.map(t => (
                  <button
                    key={t}
                    onClick={() => { setActiveTone(t); setVisibleCount(INITIAL_STYLE_COUNT); }}
                    aria-pressed={activeTone === t}
                    disabled={!availableTones.includes(t)}
                    className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-tighter transition-all whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${activeTone === t ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xl' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-primary-200 active:scale-95'}`}
                  >
                    {t}
                  </button>
                ))}
             </div>

             {config.path === '/' && <p className="sm:hidden text-xs text-slate-600 dark:text-slate-300">Desliza las categorías para ver más →</p>}

             <div className="flex items-center gap-2 justify-end">
                <div className="flex bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                   <button onClick={() => setViewMode('list')} aria-pressed={viewMode === 'list'} aria-label="Vista de Lista" className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-primary-50 dark:bg-primary-900/40 text-primary-600' : 'text-slate-400 hover:text-slate-600'}`}><LayoutList size={18}/></button>
                   <button onClick={() => setViewMode('instagram')} aria-pressed={viewMode === 'instagram'} aria-label="Vista Previa Instagram" className={`p-2 rounded-lg transition-all ${viewMode === 'instagram' ? 'bg-primary-50 dark:bg-primary-900/40 text-primary-600' : 'text-slate-400 hover:text-slate-600'}`}><Instagram size={18}/></button>
                   <button onClick={() => setViewMode('whatsapp')} aria-pressed={viewMode === 'whatsapp'} aria-label="Vista Previa WhatsApp" className={`p-2 rounded-lg transition-all ${viewMode === 'whatsapp' ? 'bg-primary-50 dark:bg-primary-900/40 text-primary-600' : 'text-slate-400 hover:text-slate-600'}`}><MessageCircle size={18}/></button>
                </div>
             </div>
          </div>
          {<div className="lp-quick-filters border-t border-slate-100 dark:border-slate-700 px-4 py-3 md:px-5 flex flex-wrap items-center gap-2">
            {config.path === '/' && <div role="group" aria-label="Estilos rápidos" className="flex flex-wrap gap-2">
              {['Cursivas', 'Góticas', 'Negritas'].map(style => {
                const selected = searchQuery.trim().toLowerCase() === style.toLowerCase();
                return <button key={style} type="button" aria-pressed={selected}
                  onClick={() => { updateSearchQuery(selected ? '' : style); setActiveTone('Todos'); }}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors ${selected ? 'bg-primary-600 text-white' : 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-900/50'}`}>
                  {style}
                </button>;
              })}
            </div>}
            <button type="button" aria-label="Solo favoritos" aria-pressed={showFavoritesOnly}
              onClick={() => { setShowFavoritesOnly(value => !value); setVisibleCount(INITIAL_STYLE_COUNT); }}
              className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${showFavoritesOnly ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'}`}>
              <Star size={14} aria-hidden="true" /> Solo favoritos
            </button>
          </div>}
        <div className="google-anno-skip lp-results min-h-[600px]">
          <FontCardIcons />
          {/* ACCESSIBILITY FIX: Hidden H2 to fix heading hierarchy structure (H1 -> H2 -> H3) */}
          <h2 className="sr-only">Resultados de estilos</h2>
          
          <p role="status" className="text-sm text-slate-500 dark:text-slate-400 mb-4">{filteredFonts.length} estilos encontrados</p>
          {filteredFonts.length === 0 && <div className="text-center py-12 rounded-3xl bg-white dark:bg-slate-800">
            <p className="text-slate-700 dark:text-slate-200 mb-4">{showFavoritesOnly && !availableStyles.some(font => favorites.includes(font.id)) ? 'Aún no tienes favoritos. Pulsa la estrella de un estilo para guardarlo en este navegador.' : 'No hay estilos que coincidan con esta búsqueda y filtro.'}</p>
            <button type="button" onClick={() => { updateSearchQuery(''); setActiveTone('Todos'); setShowFavoritesOnly(false); }} className="px-5 py-3 rounded-xl bg-primary-600 text-white font-bold">Restablecer filtros</button>
          </div>}
          <div className="lp-font-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
            {visibleFonts.map(font => {
              return (
                <FontPreview
                  key={font.id}
                  font={font}
                  originalText={previewText} // Pass readable text for accessibility
                  decoratorId={activeDecorator}
                  platformPath={config.path}
                  isFavorite={favorites.includes(font.id)}
                  viewMode={viewMode}
                  onToggleFavorite={toggleFavorite}
                  getCurrentText={getCurrentText}
                  onCopy={addToHistory}
                />
              );
            })}
          </div>
        </div>

        {hasMore && (
          <div className="mt-12 text-center">
            <button 
              onClick={() => setVisibleCount(v => v + ITEMS_PER_PAGE)}
              className="px-10 py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black rounded-3xl hover:scale-105 transition-all shadow-xl shadow-slate-900/10 active:scale-95 text-base uppercase tracking-widest"
            >
              Cargar más estilos
            </button>
          </div>
        )}

          </div>
        </div>

        {config.path === '/' && <section className="lp-tool-directory" aria-labelledby="tool-directory-title" data-tool-directory="true">
          <h2 id="tool-directory-title">Encuentra la herramienta para tu idea</h2>
          <p>Elige según el resultado que necesitas: texto para copiar, una composición gráfica o un archivo para imprimir.</p>
          <div className="lp-directory-grid">{TOOL_DIRECTORY.map(group => <section key={group.title}>
            <h3>{group.title}</h3>
            <ul>{group.items.map(item => <li key={item.path}><Link to={item.path}><span>{item.label}</span><small>{item.description}</small><ArrowRight size={14} aria-hidden="true" /></Link></li>)}</ul>
          </section>)}</div>
          <Link className="lp-directory-blog" to="/blog">Guías y ejemplos del blog <ArrowRight size={15} aria-hidden="true" /></Link>
        </section>}

        {/* SEO & UX: Internal Linking Mesh & Interactive Rating */}
        <div className="mt-24 space-y-20 animate-fade-in">
          
          {/* Why Features */}
          <section>
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white mb-3">¿Por qué usar este Conversor?</h2>
              <div className="w-16 h-1.5 bg-primary-600 mx-auto rounded-full"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {config.whyFeatures.map((f, i) => (
                <div key={i} className="bg-white dark:bg-slate-800 p-6 md:p-8 rounded-[2rem] shadow-xl border border-slate-100 dark:border-slate-700 hover:scale-105 transition-transform">
                  <div className="w-12 h-12 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-300 rounded-2xl flex items-center justify-center mb-5">
                    {getIcon(f.icon)}
                  </div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">{f.title}</h3>
                  <p className="text-slate-600 dark:text-slate-400 font-medium leading-relaxed text-sm">{f.description}</p>
                </div>
              ))}
            </div>
          </section>

          {usageGuide && <section id="ejemplo-conversion" className="rounded-3xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-6 md:p-8">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Ejemplos y límites de uso</h2>
            {answer && <>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{answer.question}</h3>
              <p className="text-slate-700 dark:text-slate-200 mb-4">{answer.summary}</p>
            </>}
            <p className="text-slate-700 dark:text-slate-200 mb-4">
              Esta página ofrece <strong>{availableStyles.length} estilos</strong> antes de aplicar filtros y admite hasta <strong>{MAX_INPUT_LENGTH.toLocaleString('es-ES')} unidades de texto</strong> por entrada. La cifra de entrada se mide en UTF-16; un emoji puede ocupar varias unidades.
            </p>
            <div className="overflow-x-auto mb-4">
              <table className="w-full text-left text-sm text-slate-700 dark:text-slate-200">
                <caption className="text-left font-bold mb-2">Texto decorativo, formato y fuentes: diferencias</caption>
                <thead><tr><th scope="col" className="p-2">Método</th><th scope="col" className="p-2">Qué obtienes</th><th scope="col" className="p-2">Qué comprobar</th></tr></thead>
                <tbody>
                  <tr><th scope="row" className="p-2">Conversor Unicode</th><td className="p-2">Caracteres decorativos que puedes copiar.</td><td className="p-2">Lectura y aceptación en el campo de destino.</td></tr>
                  <tr><th scope="row" className="p-2">Formato de la aplicación</th><td className="p-2">Formato aplicado por el propio editor, si lo ofrece.</td><td className="p-2">Opciones disponibles en esa aplicación.</td></tr>
                  <tr><th scope="row" className="p-2">Archivo de fuente</th><td className="p-2">Una tipografía para un editor compatible; este conversor no entrega TTF u OTF.</td><td className="p-2">Compatibilidad del editor y licencia de la fuente.</td></tr>
                </tbody>
              </table>
            </div>
            {config.path === '/letras-para-whatsapp' && <p className="text-slate-700 dark:text-slate-200 mb-4">Para negrita nativa, WhatsApp documenta el uso de asteriscos: <code>*Hola*</code>. Ese método mantiene las letras originales y es distinto de copiar caracteres decorativos. Consulta <a className="underline text-primary-700 dark:text-primary-300" href="https://faq.whatsapp.com/539178204879377/?locale=es_ES">cómo dar formato a los mensajes en la ayuda oficial de WhatsApp</a>; esta referencia explica el formato nativo, no certifica los estilos del conversor.</p>}
            <p className="text-slate-700 dark:text-slate-200 mb-3">Ejemplo para probar: <span className="font-bold">{usageGuide.example}</span></p>
            {exampleFont && <dl className="bg-slate-50 dark:bg-slate-900 rounded-xl p-4 mb-4">
              <dt className="text-sm font-semibold text-slate-600 dark:text-slate-300">Resultado con {exampleFont.name}</dt>
              <dd data-conversion-example className="text-lg text-slate-900 dark:text-white break-words mt-2">{convertText(usageGuide.example, exampleFont.map, exampleFont.category === 'vaporwave')}</dd>
            </dl>}
            {comparisonExamples.length > 0 && <div className="mb-4" data-generated-comparison={comparisonExamples.length}>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Compara resultados del mismo texto</h3>
              <p className="text-sm text-slate-700 dark:text-slate-200 mb-3">Texto original: <strong>{usageGuide.example}</strong>. Las siguientes muestras las calcula el conversor de esta página, sin marcos añadidos desde el editor. Las unidades UTF-16 no son necesariamente el límite que aplica otra plataforma.</p>
              <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Comparación de conversiones">
                <table className="w-full text-left text-sm text-slate-700 dark:text-slate-200">
                  <caption className="text-left font-semibold mb-2">Resultados Unicode, grupos visibles y unidades UTF-16</caption>
                  <thead><tr><th scope="col" className="p-2">Estilo</th><th scope="col" className="p-2">Resultado</th><th scope="col" className="p-2">Grupos</th><th scope="col" className="p-2">UTF-16</th></tr></thead>
                  <tbody>{comparisonExamples.map(row => <tr key={row.id} data-comparison-row={row.id}><th scope="row" className="p-2">{row.name}</th><td className="p-2 break-all">{row.output}</td><td className="p-2 tabular-nums">{row.graphemes}</td><td className="p-2 tabular-nums">{row.units}</td></tr>)}</tbody>
                </table>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-3">Un carácter de apariencia decorativa puede tener más de una unidad de almacenamiento. Algunos alfabetos empleados en estos estilos se codificaron para notación matemática, no como fuentes de uso general. Para información importante, accesibilidad o búsqueda, conserva una versión normal. Consulta las <a href="https://www.unicode.org/faq/ligature_digraph.html" className="underline text-primary-700 dark:text-primary-300">recomendaciones del Consorcio Unicode sobre formas de presentación</a>.</p>
            </div>}
            {config.path === '/letras-para-whatsapp' && <p className="text-sm text-slate-700 dark:text-slate-200 mb-4">El nombre «Letras Azules» identifica un estilo de símbolos indicadores regionales; no cambia el color del mensaje. Dos indicadores pueden formar una bandera. Consulta <a href="https://www.unicode.org/reports/tr51/" className="underline text-primary-700 dark:text-primary-300">Unicode Emoji (UTS #51)</a>.</p>}
            {config.path === '/letras-para-discord' && <p className="text-sm text-slate-700 dark:text-slate-200 mb-4">Si quieres aplicar formato a un mensaje sin sustituir sus letras, consulta la <a href="https://support.discord.com/hc/en-us/articles/210298617-Markdown-Text-101-Chat-Formatting-Bold-Italic-Underline" className="underline text-primary-700 dark:text-primary-300">guía oficial de Markdown de Discord</a>. Las muestras del conversor son caracteres copiados, no instrucciones Markdown.</p>}
            <p className="text-slate-600 dark:text-slate-300">{usageGuide.guidance}</p>
            {relatedArticle && <p className="mt-3 text-slate-700 dark:text-slate-200">
              En nuestra guía explicamos <Link to={`/blog/${relatedArticle.slug}`} className="font-semibold underline underline-offset-4">{relatedArticle.label}</Link>.
            </p>}
            {usageGuide.workflow && <div className="mt-6 text-slate-700 dark:text-slate-200">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">{usageGuide.workflow.title}</h3>
              <ol className="list-decimal pl-5 space-y-2">{usageGuide.workflow.steps.map(step => <li key={step}>{step}</li>)}</ol>
              <h4 className="font-bold mt-4 mb-2">Qué revisar antes de usar el resultado</h4>
              <ul className="list-disc pl-5 space-y-2">{usageGuide.workflow.checks.map(check => <li key={check}>{check}</li>)}</ul>
            </div>}
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-4">
              <strong>Fuente técnica:</strong> el Consorcio Unicode explica la diferencia entre un carácter y su representación en una fuente en{' '}
              <cite><a href={UNICODE_FONT_FAQ} className="underline text-primary-700 dark:text-primary-300">Fonts and Keyboards</a></cite>.
              LetrasPro genera el ejemplo anterior con el mismo conversor que usa el campo de texto.
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-3">
              Preparado por <Link to="/sobre-nosotros#equipo-editorial" rel="author" className="underline text-primary-700 dark:text-primary-300">{EDITORIAL_NAME}</Link>.
              {' '}Actualizado el <time dateTime={lastModified}>{visibleReviewDate}</time>.
            </p>
          </section>}

          {/* Local notes and practical usage tips */}
          <CommentsSection showGeneralTips={config.path === '/'} />

          {/* Related Tools (Internal Linking Mesh) */}
          {config.recommendations && config.recommendations.length > 0 && (
            <section className="max-w-5xl mx-auto">
               <div className="text-center mb-10">
                 <span className="inline-flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-slate-300 mb-4">
                   <Sparkles size={14} /> Podría interesarte
                 </span>
                 <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white">Explora otras Herramientas</h2>
               </div>
               
               <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                 {config.recommendations.map((rec, i) => (
                   <Link 
                     key={i} 
                     to={rec.path}
                     className="group relative overflow-hidden rounded-3xl p-6 hover:-translate-y-2 transition-transform duration-300 shadow-lg hover:shadow-2xl"
                   >
                     <div className={`absolute inset-0 bg-gradient-to-br ${rec.color} opacity-10 group-hover:opacity-20 transition-opacity`}></div>
                     <div className="relative z-10 flex flex-col h-full">
                       <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors flex items-center gap-2">
                         {rec.title} <ExternalLink size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                       </h3>
                       <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-4 flex-grow">
                         {rec.description}
                       </p>
                       <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${rec.color} flex items-center justify-center text-white self-end shadow-md`}>
                         <ArrowRight size={18} />
                       </div>
                     </div>
                   </Link>
                 ))}
               </div>
            </section>
          )}

          {/* How To Steps */}
          <section className="bg-slate-900 text-white rounded-[2.5rem] p-8 sm:p-16 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/20 rounded-full blur-3xl -mr-20 -mt-20"></div>
             <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
                <div>
                   <h2 className="text-3xl sm:text-5xl font-black mb-6 leading-tight">Guía Rápida <br/><span className="text-primary-400">Paso a Paso</span></h2>
                   <p className="text-slate-400 text-base font-medium mb-8">{config.content}</p>
                </div>
                <div className="space-y-4">
                   {config.howToSteps.map((step, i) => (
                     <div key={i} className="flex gap-4 items-start">
                        <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white font-black flex-shrink-0 text-sm">{i + 1}</div>
                        <p className="text-base text-slate-200 font-bold">{step}</p>
                     </div>
                   ))}
                </div>
             </div>
          </section>

          {/* FAQ Section */}
          <section className="max-w-4xl mx-auto">
             <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white mb-3">Preguntas Frecuentes</h2>
              <p className="text-slate-600 dark:text-slate-400 font-medium">Todo sobre el {config.heading}.</p>
            </div>
            <div className="space-y-3">
               {config.faqs.map((faq, i) => (
                 <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden transition-all">
                    <button 
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="w-full px-6 py-5 flex justify-between items-center text-left hover:bg-slate-50 dark:hover:bg-slate-700/50"
                      aria-expanded={openFaq === i}
                      aria-controls={`faq-answer-${i}`}
                    >
                      <span className="text-base font-black text-slate-800 dark:text-white pr-4">{faq.question}</span>
                      <ChevronDown className={`text-primary-600 transition-transform flex-shrink-0 ${openFaq === i ? 'rotate-180' : ''}`} />
                    </button>
                    <div id={`faq-answer-${i}`} hidden={openFaq !== i} className="px-6 pb-6 animate-fade-in">
                      <p className="text-slate-600 dark:text-slate-400 font-medium leading-relaxed text-sm">{faq.answer}</p>
                    </div>
                 </div>
               ))}
            </div>
          </section>

          {/* Personal rating saved locally */}
          <section className="max-w-xl mx-auto bg-white dark:bg-slate-800 rounded-3xl p-8 text-center border border-slate-100 dark:border-slate-700 shadow-lg">
             <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">¿Te ha sido útil?</h3>
             <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 font-medium">Tu valoración se guarda solo en este navegador; no se envía ni se suma a votos públicos.</p>
             
             <div className="flex justify-center gap-2 mb-4">
               {[1, 2, 3, 4, 5].map((star) => (
                 <button
                   key={star}
                   onClick={() => handleRate(star)}
                   onMouseEnter={() => !hasRated && setUserRating(star)}
                   onMouseLeave={() => !hasRated && setUserRating(0)}
                   className="transition-transform hover:scale-110 focus:outline-none"
                   aria-label={`Calificar con ${star} estrellas`}
                   aria-pressed={hasRated && star === userRating}
                 >
                   <Star 
                     size={32} 
                     className={`transition-colors ${
                       star <= userRating 
                         ? 'fill-yellow-400 text-yellow-400' 
                         : 'fill-slate-100 dark:fill-slate-700 text-slate-300 dark:text-slate-600'
                     }`} 
                   />
                 </button>
               ))}
             </div>
             
             {hasRated ? (
               <div className="animate-fade-in text-green-600 dark:text-green-400 font-bold text-sm bg-green-50 dark:bg-green-900/20 py-2 px-4 rounded-full inline-block">
                 {ratingSaved ? 'Tu valoración personal está guardada en este navegador.' : 'Tu valoración está disponible solo en esta sesión; no se pudo guardar.'}
               </div>
             ) : (
               <p className="text-xs text-slate-600 dark:text-slate-300 font-bold uppercase tracking-widest">
                 Sin valoración personal
               </p>
             )}
          </section>

        </div>
      </div>

      <Toast message="¡Texto copiado al portapapeles!" isVisible={showToast} onClose={() => setShowToast(false)} />
    </div>
  );
};

export default GeneratorPage;
