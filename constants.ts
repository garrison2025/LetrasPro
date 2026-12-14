
import { PageConfig, NavLink } from './types';

export const PAGE_CONFIGS: Record<string, PageConfig> = {
  home: {
    path: '/',
    title: 'Conversor de Letras Bonitas y Chidas - Copiar y Pegar',
    heading: 'Conversor de Letras Bonitas',
    description: 'Convierte tu texto en letras bonitas y chidas para copiar y pegar. Compara cursivas, góticas y negritas para Instagram, TikTok, WhatsApp y Free Fire.',
    content: 'Con el conversor de letras bonitas y chidas puedes comparar caracteres Unicode decorativos para copiar y pegar en nombres, biografías y mensajes. Escribe tu texto, elige un estilo y comprueba cómo quedan las tildes, la ñ y los símbolos. Para Instagram, Free Fire o WhatsApp, conserva una versión normal y prueba el resultado en el campo de destino. El conversor no instala fuentes ni valida los nombres de otras aplicaciones.',
    filter: (f) => f.pages.includes('home'),
    whyFeatures: [
      { title: 'Letras Chidas y Bonitas', description: 'Una colección de fuentes estéticas, cursivas y símbolos para comparar y copiar.', icon: 'star' },
      { title: 'Optimizado para Nicks', description: 'Prueba nuestras letras en Free Fire, PUBG, Fortnite y perfiles de Instagram; la compatibilidad puede variar.', icon: 'zap' },
      { title: 'Conversor 100% Gratuito', description: 'Sin registros. Copia y pega letras perronas para tus estados y biografías al instante.', icon: 'check' }
    ],
    howToSteps: [
      'Escribe tu frase o nick en la caja superior.',
      'Explora cientos de estilos de letras chidas que se generan automáticamente.',
      'Elige el estilo que más te guste (cursiva, gótica, aesthetic...).',
      'Toca la tarjeta para copiar y pégalo en Instagram, WhatsApp o tu juego favorito.'
    ],
    faqs: [
      { question: '¿Qué es un conversor de letras chidas?', answer: 'Es una herramienta que transforma texto normal en símbolos Unicode que parecen fuentes tipográficas únicas y estéticas.' },
      { question: '¿Sirve para Nicks de Free Fire?', answer: 'Puedes preparar nicks veteranos y perrones con letras góticas y símbolos. Comprueba la aceptación en la vista previa del juego antes de confirmar el cambio.' },
      { question: '¿Puedo usar estas letras en Instagram?', answer: 'Puedes probarlas en tu biografía (bio), historias, comentarios y captions. La aceptación y el aspecto varían según el campo, la aplicación y el dispositivo.' }
    ],
    recommendations: [
      { title: 'Letras para Instagram', path: '/letras-para-instagram', description: 'Decora tu biografía y stories.', color: 'from-pink-500 to-purple-500' },
      { title: 'Nicks Free Fire', path: '/nicks-para-free-fire', description: 'Nombres insanos y veteranos.', color: 'from-orange-500 to-red-600' },
      { title: 'Letras Cursivas', path: '/letras-cursivas', description: 'Escritura elegante y manuscrita.', color: 'from-blue-400 to-indigo-500' },
    ]
  },
  instagram: {
    path: '/letras-para-instagram',
    title: 'Letras para Instagram - Conversor de Fuentes para Bio y Stories',
    heading: 'Letras para Instagram',
    description: 'Generador de letras bonitas para Instagram. Copia y pega fuentes aesthetic, cursivas y símbolos en tu biografía, fotos y comentarios.',
    filter: (f) => f.tags?.includes('Instagram') || f.category === 'aesthetic' || f.category === 'script' || f.category === 'serif' || f.category === 'decorative',
    content: 'Usa el generador de letras para Instagram para comparar estilos aesthetic, cursivas y negritas en el nombre visible, la biografía y las descripciones. Convierte solo una frase breve y conserva los datos importantes en texto normal. La vista previa no valida la biografía ni cambia la fuente del editor de Stories. Pega el resultado en un borrador y revisa cómo se ve antes de guardar.',
    whyFeatures: [
      { title: 'Biografías Aesthetic', description: 'Compara un nombre decorativo con una biografía legible y datos de contacto en texto normal.', icon: 'star' },
      { title: 'Comentarios Destacados', description: 'Prueba negritas Unicode o estilos burbuja en una frase corta; comprueba su lectura.', icon: 'message-circle' },
      { title: 'Stories Originales', description: 'Compara texto decorativo copiable con las opciones del editor de Stories.', icon: 'smartphone' }
    ],
    howToSteps: [
      'Escribe tu nombre o la frase para tu biografía.',
      'Filtra por estilos "Aesthetic", "Cursiva" o "Negrita".',
      'Copia tu favorito y ve a "Editar Perfil" en Instagram.',
      'Pega el texto en el campo de Nombre o Biografía y guarda.'
    ],
    faqs: [
      { question: '¿Me pueden banear de Instagram por usar esto?', answer: 'El conversor genera caracteres Unicode, pero no controla la moderación de Instagram. Respeta sus reglas y prueba una muestra antes de guardar la biografía o publicar comentarios.' },
      { question: '¿Cómo poner negritas en Instagram?', answer: 'Usa nuestro estilo "Sans Bold" o "Serif Bold", cópialo y pégalo en tu descripción.' }
    ],
    recommendations: [
      { title: 'Letras Cursivas', path: '/letras-cursivas', description: 'Perfectas para nombres de perfil.', color: 'from-pink-400 to-rose-500' },
      { title: 'Espacios Invisibles', path: '/texto-invisible', description: 'Crea espacios en tu biografía.', color: 'from-slate-400 to-slate-600' },
      { title: 'Repetidor de Texto', path: '/repetidor-de-texto', description: 'Patrones y muestras de texto.', color: 'from-green-400 to-emerald-600' },
    ]
  },
  freefire: {
    path: '/nicks-para-free-fire',
    title: 'Generador de Nicks para Free Fire - Letras y Símbolos Veteranos',
    heading: 'Nicks para Free Fire',
    description: 'Crea nicks para Free Fire que den miedo. Generador de letras insanas, símbolos de armas, coronas y estilos veteranos para tu nombre.',
    filter: (f) => f.tags?.includes('Free Fire') || f.category === 'gothic' || f.category === 'gaming' || f.tags?.includes('Miedo') || f.category === 'graffiti',
    content: 'Prepara nicks para Free Fire con letras insanas, góticas, veteranas y marcos de símbolos. Compara el mismo nombre con y sin decoración para detectar caracteres difíciles de leer. El generador no está conectado al juego ni consulta la disponibilidad del nick. Revisa el nombre completo en la vista previa de Free Fire antes de confirmar un cambio.',
    whyFeatures: [
      { title: 'Estilos Insanos', description: 'Fuentes agresivas y góticas ideales para clanes competitivos.', icon: 'skull' },
      { title: 'Símbolos de Armas', description: 'Complementa tu nick con símbolos de rifles, espadas y escudos.', icon: 'crosshair' },
      { title: 'Compatibilidad orientativa', description: 'Prueba el nick antes de confirmarlo; Free Fire puede rechazar caracteres o mostrarlos de otra forma.', icon: 'check-circle' }
    ],
    howToSteps: [
      'Escribe tu apodo o tag de clan.',
      'Elige una fuente gótica o con símbolos especiales.',
      'Agrega decoración extra como alas ꧁ ꧂ o armas.',
      'Usa tu tarjeta de cambio de nombre en Free Fire y pégalo.'
    ],
    faqs: [
      { question: '¿Cómo hacer un nick invisible?', answer: 'Usa nuestra herramienta de "Texto Invisible" en el menú para copiar el espacio en blanco (U+3164).' },
      { question: '¿Qué símbolos permite Free Fire?', answer: 'No existe una lista de símbolos certificados por LetrasPro. Prueba primero una versión breve del nick; si el juego la rechaza, elimina el marco o cambia los caracteres.' }
    ],
    recommendations: [
      { title: 'Nick Invisible', path: '/texto-invisible', description: 'Compara espacios Unicode antes de probarlos.', color: 'from-gray-700 to-black' },
      { title: 'Texto Glitch', path: '/texto-glitch', description: 'Nicks de terror y malditos.', color: 'from-red-600 to-red-900' },
      { title: 'Letras Góticas', path: '/letras-goticas', description: 'Estilo clásico veterano.', color: 'from-purple-600 to-indigo-900' },
    ]
  },
  whatsapp: {
    path: '/letras-para-whatsapp',
    title: 'Letras para WhatsApp - Cambiar Tipo de Letra y Fuentes',
    heading: 'Letras para WhatsApp',
    description: 'Cambia la letra de WhatsApp en tus chats y estados. Escribe en negrita, cursiva, tachado o con estilo de máquina de escribir.',
    filter: (f) => f.tags?.includes('WhatsApp') || f.compatibility === 'high' || f.category === 'sans' || f.category === 'serif' || f.category === 'monospace',
    content: '¿Cansado de la misma letra de siempre en tus chats? Con este conversor de letras para WhatsApp puedes ir más allá de las opciones básicas de la app. Sorprende a tus contactos enviando mensajes en fuentes góticas, letras azules, estilo máquina de escribir o caracteres invertidos. Es perfecto para felicitar cumpleaños de forma original, destacar anuncios en grupos o simplemente hacer bromas. También puedes probarlo en tu "Info" de perfil; revisa el resultado antes de guardar.',
    whyFeatures: [
      { title: 'Más que Negritas', description: 'Accede a estilos que WhatsApp no tiene nativamente, como gótico o burbujas.', icon: 'message-square' },
      { title: 'Estados Únicos', description: 'Haz que tu Info de perfil destaque en la lista de contactos.', icon: 'user' },
      { title: 'Sin Instalar Apps', description: 'Funciona online sin necesidad de descargar teclados extraños.', icon: 'download-cloud' }
    ],
    howToSteps: [
      'Escribe tu mensaje en el cuadro de texto.',
      'Selecciona un estilo legible como "Monospace" o "Negrita Serif".',
      'Copia el resultado.',
      'Pégalo directamente en tu chat de WhatsApp o Estado.'
    ],
    faqs: [
      { question: '¿El destinatario necesita instalar algo?', answer: 'No necesita instalar una fuente adicional. El aspecto de los caracteres Unicode puede variar según su teléfono y aplicación; algunos símbolos pueden no mostrarse.' },
      { question: '¿Cómo escribir en azul en WhatsApp?', answer: 'El estilo Letras Azules usa símbolos indicadores regionales de Unicode, no un control de color de WhatsApp. Pueden verse como letras, banderas u otros glifos según el dispositivo. No garantiza texto azul.' }
    ],
    recommendations: [
      { title: 'Repetidor de Texto', path: '/repetidor-de-texto', description: 'Haz bromas infinitas.', color: 'from-green-500 to-teal-600' },
      { title: 'Texto al Revés', path: '/texto-al-reves', description: 'Confunde a tus grupos.', color: 'from-blue-500 to-cyan-500' },
      { title: 'Letras Grandes', path: '/letras-grandes', description: 'Arte ASCII para chats.', color: 'from-orange-400 to-amber-500' },
    ]
  },
  tiktok: {
    path: '/letras-para-tiktok',
    title: 'Letras para TikTok - Fuentes Bonitas para Nombres y Perfiles',
    heading: 'Letras para TikTok',
    description: 'Personaliza tu nombre de TikTok con letras bonitas y aesthetic. Destaca en los comentarios y en tu descripción con fuentes únicas.',
    filter: (f) => f.category === 'aesthetic' || f.category === 'script' || f.tags?.includes('Cute') || f.category === 'decorative' || f.category === 'vaporwave',
    content: 'TikTok es una plataforma visual, y tu perfil no debe ser la excepción. Usar letras bonitas para TikTok en tu nombre de usuario (Nick) y descripción te ayuda a construir una marca personal sólida. Compara los estilos "Aesthetic", "Vaporwave" y "Manuscrito" para preparar un nombre reconocible. Mantén las descripciones largas en texto normal y revisa cada campo antes de guardar; ninguna fuente garantiza seguidores, likes ni una posición destacada.',
    whyFeatures: [
      { title: 'Nombres Aesthetic', description: 'Fuentes suaves y decorativas que encajan con la estética "Clean Girl" o "Dark".', icon: 'sparkles' },
      { title: 'Destaca en Comentarios', description: 'Usa fuentes en negrita o mayúsculas separadas para llamar la atención del creador.', icon: 'trending-up' },
      { title: 'Bios Organizadas', description: 'Usa distintos tipos de letra para separar secciones en tu biografía.', icon: 'list' }
    ],
    howToSteps: [
      'Ingresa tu nuevo nombre de usuario o descripción.',
      'Busca estilos "Aesthetic" o "Small Caps".',
      'Copia el texto.',
      'Ve a "Editar perfil" en TikTok y pega tu nuevo diseño.'
    ],
    faqs: [
      { question: '¿TikTok permite cambiar la fuente del nombre?', answer: 'Puedes probar caracteres decorativos en el nombre visible y la descripción. El nombre de usuario @ tiene reglas distintas; el conversor no comprueba la aceptación de ninguno de esos campos.' },
      { question: '¿Qué estilo es el más viral?', answer: 'Puedes comparar "Small Caps" (Minúsculas pequeñas) y "Serif Italic", pero ninguna fuente garantiza viralidad. Elige según la legibilidad del nombre.' }
    ],
    recommendations: [
      { title: 'Texto Aesthetic', path: '/letras-amino', description: 'Fuentes soft y vaporwave.', color: 'from-purple-400 to-pink-400' },
      { title: 'Texto Invisible', path: '/texto-invisible', description: 'Compara caracteres en blanco.', color: 'from-slate-500 to-slate-700' },
      { title: 'Letras Cursivas', path: '/letras-cursivas', description: 'Estilos coquette.', color: 'from-pink-300 to-rose-400' },
    ]
  },
  discord: {
    path: '/letras-para-discord',
    title: 'Fuentes para Discord - Letras para Nicks y Chat',
    heading: 'Fuentes para Discord',
    description: 'Generador de letras para Discord. Personaliza tu nick del servidor, roles y mensajes con fuentes góticas, glitch y raras.',
    filter: (f) => f.category === 'gothic' || f.category === 'block' || f.tags?.includes('Glitch') || f.category === 'vaporwave' || f.category === 'gaming',
    content: 'Discord ofrece formato nativo mediante Markdown, incluidos encabezados, listas y bloques de código. Este generador prepara caracteres Unicode de aspecto gótico, glitch y vaporwave, que no equivalen a ese formato. Distingue entre mensajes, nombres de usuario, apodos, roles y canales; comprueba las reglas y permisos del campo de destino.',
    whyFeatures: [
      { title: 'Nicks por Servidor', description: 'Ponte un nombre diferente y estilizado en cada comunidad.', icon: 'users' },
      { title: 'Nombres de Roles', description: 'Admin, Mods y VIPs lucen mejor con fuentes decoradas y símbolos.', icon: 'shield' },
      { title: 'Texto Glitch', description: 'Perfecto para servidores de temática oscura, terror o gaming.', icon: 'zap' }
    ],
    howToSteps: [
      'Escribe tu nick o mensaje.',
      'Elige un estilo agresivo, gótico o glitch.',
      'Copia el resultado.',
      'En Discord, ve a "Editar perfil del servidor" o pégalo en el chat.'
    ],
    faqs: [
      { question: '¿Funciona en los canales de texto?', answer: 'Prueba una muestra en el campo de destino. Los mensajes, los nombres de canal y los apodos tienen reglas distintas; la aceptación depende también de los permisos y las reglas del servidor.' },
      { question: '¿Puedo usarlo para nombres de canales?', answer: 'Puedes preparar una propuesta de nombre, pero el campo de canal puede restringir o transformar caracteres. Comprueba el resultado con los permisos correspondientes.' }
    ],
    recommendations: [
      { title: 'Texto Zalgo/Glitch', path: '/texto-glitch', description: 'Para servidores dark.', color: 'from-red-600 to-black' },
      { title: 'Letras Grandes', path: '/letras-grandes', description: 'Arte ASCII para chat.', color: 'from-indigo-500 to-blue-600' },
      { title: 'Letras Góticas', path: '/letras-goticas', description: 'Nicks de rol medieval.', color: 'from-slate-700 to-black' },
    ]
  },
  cursivas: {
    path: '/letras-cursivas',
    title: 'Conversor de Letras Cursivas - Generador de Escritura Elegante',
    heading: 'Conversor de Letras Cursivas',
    description: 'Transforma textos a manuscrita con el mejor conversor de letras cursivas. Ideal para nombres, tatuajes y biografías elegantes.',
    filter: (f) => f.pages.includes('cursivas') || f.category === 'script',
    content: 'El conversor de letras cursivas ofrece caracteres Unicode de aspecto manuscrito, fino, negrita y coquette para comparar nombres y frases. Comprueba María, José y la ñ antes de copiar. No reproduce trazos de una persona ni crea archivos de fuentes. Para invitaciones o una composición de tatuaje, conserva el texto original y revisa el diseño final.',
    whyFeatures: [
      { title: 'Estilos de aspecto manuscrito', description: 'Compara caracteres de aspecto fino y grueso, sin simular una firma personal.', icon: 'palette' },
      { title: 'Ideal para Nombres', description: 'Crea diseños de nombres hermosos para perfiles o bocetos de tatuajes.', icon: 'eye' },
      { title: 'Variedad Coquette', description: 'Incluimos estilos con lazos y decoraciones tiernas muy en tendencia.', icon: 'pen-tool' }
    ],
    howToSteps: [
      'Escribe tu nombre o frase en el conversor.',
      'Busca entre las opciones "Script", "Handwriting" y "Cursiva".',
      'Selecciona tu estilo favorito (negrita o fina).',
      'Copia el texto cursivo y pégalo donde quieras decorar.'
    ],
    faqs: [
      { question: '¿Funcionan las letras cursivas en Instagram?', answer: 'Puedes probarlas en la biografía y captions de Instagram, así como en TikTok. La aceptación y el aspecto dependen de cada aplicación.' },
      { question: '¿Tienen tildes estas letras?', answer: 'Nuestro conversor avanzado soporta la mayoría de caracteres acentuados y la letra ñ.' }
    ],
    recommendations: [
      { title: 'Letras para Instagram', path: '/letras-para-instagram', description: 'Úsalas en tu bio.', color: 'from-pink-500 to-purple-500' },
      { title: 'Letras Tatuajes', path: '/letras-tatuajes', description: 'Diseña tu próximo tattoo.', color: 'from-slate-600 to-black' },
      { title: 'Letras Bonitas', path: '/', description: 'Ver todos los estilos.', color: 'from-indigo-500 to-purple-600' },
    ]
  },
  tatuajes: {
    path: '/letras-tatuajes',
    title: 'Letras para Tatuajes: Frases y Nombres en Dos Líneas',
    heading: 'Letras para Tatuajes',
    description: 'Prueba letras para tatuajes en frases y nombres. Divide el texto en dos líneas, compara estilos góticos, cursivos y chicanos y descarga una referencia.',
    filter: (f) => f.pages.includes('tatuajes'),
    content: 'Escribe un nombre o una frase completa y compara su composición en estilos góticos, cursivos y chicanos. Prueba el texto en una línea y luego en dos para revisar dónde queda el corte. La imagen sirve como referencia para que el tatuador ajuste la escala y la separación de las letras.',
    whyFeatures: [
      { title: 'Previsualización de Tatuajes', description: 'Compara referencias antes de pedir un boceto al artista; la vista previa no reproduce la piel ni la escala final.', icon: 'shield' },
      { title: 'Estilos Exclusivos', description: 'Incluimos fuentes Chicanas, Gángster y de Caligrafía Fina.', icon: 'star' },
      { title: 'Frases en dos líneas', description: 'Prueba dónde cortar una frase sin cambiar el orden ni perder palabras.', icon: 'heart' }
    ],
    howToSteps: [
      'Escribe el nombre o la frase completa y revisa las tildes.',
      'Prueba Dividir frase en dos líneas o ajusta el salto manualmente.',
      'Filtra por estilos góticos, chicanos o manuscritos.',
      'Haz una captura de tu opción favorita o descarga la imagen.',
      'Muestra el diseño a tu tatuador como referencia.'
    ],
    faqs: [
      { question: '¿Son precisas estas fuentes para tatuar?', answer: 'Son referencias visuales, no plantillas a escala. El tatuador debe revisar cada letra, tamaño y espaciado antes de dibujar la plantilla.' },
      { question: '¿Qué estilos de tatuaje tienen?', answer: 'Tenemos Chicano, Blackwork, Minimalista, Tradicional y Gótico.' }
    ],
    recommendations: [
      { title: 'Letras Góticas', path: '/letras-goticas', description: 'Estilo Blackwork y Old English.', color: 'from-slate-800 to-black' },
      { title: 'Letras Cursivas', path: '/letras-cursivas', description: 'Estilo Fine Line y Script.', color: 'from-pink-400 to-rose-500' },
      { title: 'Letras Tattoo', path: '/letras-tattoo', description: 'Compara iniciales y fechas con separadores.', color: 'from-zinc-500 to-zinc-700' },
    ]
  },
  goticas: {
    path: '/letras-goticas',
    title: 'Conversor de Letras Góticas - Nicks para Free Fire y Dark',
    heading: 'Conversor de Letras Góticas',
    description: 'Crea nicks oscuros y perrones. Estilos Fraktur, Medieval y Blackletter ideales para Free Fire y perfiles Dark.',
    filter: (f) => f.pages.includes('goticas') || f.category === 'gothic',
    content: 'Compara letras góticas y estilos Blackletter, Fraktur y variantes decoradas para nombres, nicks de Free Fire o referencias de tatuajes. Revisa las letras de formas parecidas y el resultado en el campo de destino. No hay una clasificación certificada de los estilos más usados por jugadores profesionales, ni una garantía de compatibilidad con los juegos.',
    whyFeatures: [
      { title: 'Nicks para Free Fire', description: 'Crea nombres veteranos que imponen respeto en el juego.', icon: 'zap' },
      { title: 'Estilos Dark y Únicos', description: 'Fuentes medievales, vampíricas y oscuras para perfiles alternativos.', icon: 'moon' },
      { title: 'Comprobar en el juego', description: 'Pega una muestra en el campo real antes de confirmar el nombre.', icon: 'gamepad' }
    ],
    howToSteps: [
      'Ingresa tu Nick o Tag de Clan en el conversor.',
      'Elige entre gótica suave, intensa o decorada.',
      'Copia el resultado y pégalo en tu perfil de juego.',
      'Combínalo con símbolos para un efecto más "Pro".'
    ],
    faqs: [
      { question: '¿Sirven estas letras para Free Fire?', answer: 'Puedes comparar estilos góticos para nicks de Free Fire. La herramienta no mide qué estilos usan otros jugadores ni comprueba qué caracteres acepta el juego.' },
      { question: '¿Qué es el estilo Fraktur?', answer: 'Es un tipo de letra gótica alemana muy popular por su estética densa y antigua.' }
    ],
    recommendations: [
      { title: 'Texto Glitch', path: '/texto-glitch', description: 'Combina gótico con terror.', color: 'from-red-700 to-black' },
      { title: 'Nicks Free Fire', path: '/nicks-para-free-fire', description: 'Herramienta especializada.', color: 'from-orange-500 to-red-600' },
      { title: 'Letras Tatuajes', path: '/letras-tatuajes', description: 'Inspiración Blackletter.', color: 'from-slate-600 to-gray-800' },
    ]
  },
  graffiti: {
    path: '/letras-graffiti',
    title: 'Conversor de Letras Graffiti - Texto Urbano y Burbujas',
    heading: 'Conversor de Letras Graffiti',
    description: 'Estilo callejero y urbano. Genera letras de burbujas, tags y spray para tus textos digitales y nicks.',
    filter: (f) => f.pages.includes('graffiti'),
    content: 'Lleva el arte de la calle a tu pantalla. Este conversor de letras graffiti captura la esencia del hip-hop y el arte urbano. Crea textos estilo burbuja, tags callejeros y bloques cuadrados. Es perfecto para destacar con un estilo rebelde, juvenil y "de barrio". A diferencia de fuentes rígidas, aquí encontrarás formas redondeadas y dinámicas. Úsalo para títulos de YouTube, comentarios destacados o biografías con mucho flow.',
    whyFeatures: [
      { title: 'Flow Urbano', description: 'Auténticos estilos de burbuja, tags y bloques callejeros.', icon: 'star' },
      { title: 'Alta Visibilidad', description: 'Las letras burbuja destacan mucho en comentarios y chats.', icon: 'check' },
      { title: 'Creatividad Total', description: 'Mezcla estilos para crear tu propio tag digital único.', icon: 'palette' }
    ],
    howToSteps: [
      'Teclea tu texto o nick urbano.',
      'Busca los estilos de burbuja (bubbles) o cuadrados.',
      'Selecciona y copia tu diseño favorito.',
      'Pégalo en comentarios o estados para llamar la atención.'
    ],
    faqs: [
      { question: '¿Se leen bien estas letras?', answer: 'Depende del tamaño, el contraste y la fuente del dispositivo. Prueba una palabra corta en el fondo donde quieras mostrarla y conserva el original si cuesta leerla.' },
      { question: '¿Es gratis usar estos estilos?', answer: 'Totalmente, disfruta de todos los estilos urbanos sin costo.' }
    ],
    recommendations: [
      { title: 'Letras Grandes', path: '/letras-grandes', description: 'Para impactar más.', color: 'from-indigo-500 to-purple-600' },
      { title: 'Letras Facebook', path: '/letras-facebook', description: 'Destaca tus posts.', color: 'from-blue-600 to-blue-800' },
      { title: 'Nicks Free Fire', path: '/nicks-para-free-fire', description: 'Estilo urbano gamer.', color: 'from-orange-500 to-red-600' },
    ]
  },
  amino: {
    path: '/letras-amino',
    title: 'Conversor de Letras Amino - Fuentes Aesthetic para Wikis',
    heading: 'Conversor de Letras Amino',
    description: 'Decora tus blogs y wikis con letras aesthetic. Compara estilos para la app Amino y perfiles soft; revisa su apariencia al pegarlos.',
    filter: (f) => f.pages.includes('amino'),
    content: 'La comunidad de Amino ama la estética. Nuestro conversor de letras Amino está diseñado específicamente para crear blogs, wikis y biografías hermosas y ordenadas. Hemos filtrado las fuentes para facilitar la elección; prueba el resultado porque la compatibilidad puede variar. Crea títulos "aesthetic", separadores y decoraciones soft. Desde estilos "small caps" (letras pequeñas) hasta decoraciones vaporwave, aquí tienes todo para que tu perfil se vea profesional y curado.',
    whyFeatures: [
      { title: 'Compatibilidad con Amino', description: 'Prueba el texto en la app. La visualización depende del dispositivo y de las fuentes disponibles.', icon: 'smartphone' },
      { title: 'Estética Aesthetic / Soft', description: 'Fuentes suaves y minimalistas ideales para decorar blogs.', icon: 'heart' },
      { title: 'Organización Visual', description: 'Usa distintos estilos para jerarquizar títulos en tus wikis.', icon: 'list' }
    ],
    howToSteps: [
      'Escribe el título de tu blog o wiki.',
      'Elige una fuente aesthetic o small caps.',
      'Copia el texto decorado.',
      'Pégalo en un borrador de tu Wiki o Bio de Amino y revisa la lectura antes de publicar.'
    ],
    faqs: [
      { question: '¿Por qué usar letras diferentes en Amino?', answer: 'Ayuda a que tus publicaciones destaquen en el feed y sean más fáciles de leer.' },
      { question: '¿Funciona en Android e iOS?', answer: 'El conversor se ejecuta en el navegador. La visualización en Android e iOS depende de las fuentes y de la aplicación; revisa el texto en el dispositivo de destino.' }
    ],
    recommendations: [
      { title: 'Texto Invisible', path: '/texto-invisible', description: 'Espacios para maquetar.', color: 'from-slate-400 to-slate-600' },
      { title: 'Letras TikTok', path: '/letras-para-tiktok', description: 'Estética similar.', color: 'from-pink-500 to-cyan-400' },
      { title: 'Letras Cursivas', path: '/letras-cursivas', description: 'Toque elegante.', color: 'from-purple-400 to-pink-500' },
    ]
  },
  facebook: {
    path: '/letras-facebook',
    title: 'Conversor de Letras para Facebook - Negritas y Listas',
    heading: 'Letras para Facebook',
    description: 'Cambia la fuente de tus posts en Facebook. Negritas, itálicas y formatos para publicaciones, comentarios y anuncios.',
    content: 'Las opciones de formato dependen del campo de Facebook. Nuestro conversor de letras para Facebook genera caracteres Unicode con aspecto de negrita para que puedas probar títulos, listas y frases destacadas. No modifica las opciones nativas ni predice la distribución de una publicación. Esta herramienta es vital para Community Managers, vendedores y grupos que quieren destacar sus anuncios y estados. Usa estilos legibles y profesionales.',
    filter: (f) => f.pages.includes('facebook'),
    whyFeatures: [
      { title: 'Títulos fáciles de leer', description: 'Compara títulos breves y legibles; el estilo por sí solo no garantiza más alcance ni clics.', icon: 'trending-up' },
      { title: 'Negritas Unicode', description: 'Compara letras de aspecto negrita, distintas del formato nativo.', icon: 'bold' },
      { title: 'Uso Responsable', description: 'Prueba el texto antes de publicar y respeta las reglas del perfil o grupo.', icon: 'shield' }
    ],
    howToSteps: [
      'Redacta tu estado o anuncio de venta.',
      'Selecciona el estilo negrita (sans o serif).',
      'Copia el texto formateado.',
      'Revisa el borrador en tu muro o grupo y publica solo si se lee correctamente.'
    ],
    faqs: [
      { question: '¿Me pueden banear por usar esto?', answer: 'El conversor genera texto Unicode, pero no controla la moderación de Facebook. Respeta las reglas de la plataforma y del grupo; ninguna letra evita los filtros de spam ni garantiza la aceptación de un nombre.' },
      { question: '¿Se ve en celulares?', answer: 'El aspecto depende de las fuentes de cada dispositivo y de la aplicación. Revisa el texto en móvil y escritorio; algunos caracteres pueden no mostrarse.' }
    ],
    recommendations: [
      { title: 'Letras Grandes', path: '/letras-grandes', description: 'Carteles para comentarios.', color: 'from-blue-600 to-blue-800' },
      { title: 'Texto al Revés', path: '/texto-al-reves', description: 'Bromas para amigos.', color: 'from-indigo-500 to-purple-600' },
      { title: 'Repetidor de Texto', path: '/repetidor-de-texto', description: 'Patrones para pruebas de diseño.', color: 'from-green-500 to-emerald-600' },
    ]
  },
  tattoo: {
    path: '/letras-tattoo',
    title: 'Letras Tattoo para Iniciales y Fechas | LetrasPro',
    heading: 'Conversor de Letras Tattoo',
    description: 'Combina iniciales y fechas para tu tattoo. Prueba separadores y estilos Unicode, compara cómo se leen las letras y números y guarda una referencia visual.',
    filter: (f) => f.pages.includes('tattoo'),
    content: 'Compara iniciales y fechas antes de preparar un boceto. Prueba M · J · 2026 y cambia los separadores para elegir cuánto espacio dejar entre cada elemento. Revisa que cada cifra se distinga bien y guarda el resultado como referencia para tu tatuador.',
    whyFeatures: [
      { title: 'Diseño Profesional', description: 'Referencias de lettering para preparar una conversación con el artista.', icon: 'pen-tool' },
      { title: 'Separadores para iniciales y fechas', description: 'Compara el punto medio, la barra y la raya en la misma composición.', icon: 'eye' },
      { title: 'Estilos Variados', description: 'Encuentra desde minimalismo hasta barroco y gótico.', icon: 'layers' }
    ],
    howToSteps: [
      'Escribe las iniciales o la fecha en el orden que quieres conservar.',
      'Inserta un separador y compara cómo se leen los números y las letras en varios estilos.',
      'Guarda tus favoritas o descarga la imagen.',
      'Consulta con tu tatuador mostrando el resultado.'
    ],
    faqs: [
      { question: '¿Es útil para tatuadores?', answer: 'Puede servir como referencia visual. No sustituye el dibujo profesional, la plantilla ni la revisión del artista.' },
      { question: '¿Qué estilos incluye?', answer: 'Chicano, Blackwork, Minimalista, Tradicional y Manuscrito.' }
    ],
    recommendations: [
      { title: 'Letras Tatuajes', path: '/letras-tatuajes', description: 'Divide nombres y frases completas en dos líneas.', color: 'from-slate-700 to-black' },
      { title: 'Letras Góticas', path: '/letras-goticas', description: 'Estilo Blackletter clásico.', color: 'from-stone-700 to-stone-900' },
      { title: 'Letras Cursivas', path: '/letras-cursivas', description: 'Nombres y fechas.', color: 'from-pink-400 to-purple-500' },
    ]
  }
};

export const NAVIGATION_LINKS: NavLink[] = [
  { label: 'Inicio', path: '/' },
  { label: 'Cursivas', path: '/letras-cursivas', group: 'generators' },
  { label: 'Góticas', path: '/letras-goticas', group: 'generators' },
  { label: 'Graffiti', path: '/letras-graffiti', group: 'generators' },
  { label: 'Tatuajes', path: '/letras-tatuajes', group: 'generators' },
  { label: 'Tattoo', path: '/letras-tattoo', group: 'generators' },
  { label: 'Facebook', path: '/letras-facebook', group: 'generators' },
  { label: 'Amino', path: '/letras-amino', group: 'generators' },
  { label: 'Letras para Instagram', path: '/letras-para-instagram', group: 'platforms' },
  { label: 'Nicks para Free Fire', path: '/nicks-para-free-fire', group: 'platforms' },
  { label: 'Letras para WhatsApp', path: '/letras-para-whatsapp', group: 'platforms' },
  { label: 'Letras para TikTok', path: '/letras-para-tiktok', group: 'platforms' },
  { label: 'Fuentes para Discord', path: '/letras-para-discord', group: 'platforms' },
  { label: 'Repetidor', path: '/repetidor-de-texto', group: 'tools' },
  { label: 'Invisible', path: '/texto-invisible', group: 'tools' },
  { label: 'Glitch', path: '/texto-glitch', group: 'tools' },
  { label: 'Al Revés', path: '/texto-al-reves', group: 'tools' },
  { label: 'Grandes', path: '/letras-grandes', group: 'tools' },
  { label: 'Moldes para Imprimir', path: '/moldes-de-letras-para-imprimir', group: 'tools' },
  { label: 'Firmas Bonitas', path: '/generador-de-firmas-bonitas', group: 'tools' },
  { label: 'Texto Curvo', path: '/generador-de-texto-curvo', group: 'tools' },
  { label: 'Letras pequeñas', path: '/letras-pequenas', group: 'tools' },
  { label: 'Símbolos', path: '/simbolos', group: 'tools' },
  { label: 'Corazones', path: '/simbolos/corazones', group: 'tools' },
  { label: 'Coronas para nicks', path: '/simbolos/coronas', group: 'tools' },
  { label: 'Letras aesthetic', path: '/letras-aesthetic', group: 'generators' },
  { label: 'Letras elegantes', path: '/letras-elegantes', group: 'generators' },
  { label: 'Letras raras', path: '/letras-raras', group: 'generators' },
  { label: 'Letras cholas', path: '/letras-cholas', group: 'generators' },
  { label: 'Letras decoradas', path: '/letras-decoradas', group: 'generators' },
  { label: 'Letras negritas', path: '/letras-negritas', group: 'generators' },
  { label: 'Blog', path: '/blog' },
];
