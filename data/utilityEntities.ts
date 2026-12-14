// Only existing, locally implemented tool capabilities. No compatibility or rating claims.
export const UTILITY_ENTITIES: Record<string, {name:string; features:string[]}> = {
  '/letras-raras': {name:'Letras Raras',features:['Comparar ocho estilos Unicode','Inspeccionar puntos de código de cada resultado','Copiar resultado o códigos','Mantener texto original']},
  '/simbolos/coronas': {name:'Símbolos de Corona',features:['Copiar coronas y piezas de ajedrez','Elegir posición de la corona','Combinar nick, clan y letras pequeñas','Copiar composición y consultar códigos Unicode']},
  '/letras-aesthetic': {name:'Letras Aesthetic',features:['Combinar texto y símbolos por estética','Comparar composiciones','Copiar texto Unicode','Contadores de texto']},
  '/letras-elegantes': {name:'Letras Elegantes',features:['Comparar títulos e invitaciones','Componer texto con varias líneas','Diseñar con tipografías reales','Exportar PNG y SVG']},
  '/letras-pequenas': {name:'Letras Pequeñas para Copiar y Pegar',features:["Mayúsculas pequeñas","Superíndice y subíndice Unicode","Conservar caracteres sin equivalente","Copiar resultados"]},
  '/simbolos': {name:'Símbolos para Copiar y Pegar',features:["Buscar símbolos por nombre y código","Filtrar por categoría","Combinar símbolos y texto","Guardar favoritos y copiar"]},
  '/simbolos/corazones': {name:'Corazones para Copiar y Pegar',features:["Comparar corazones de texto y emoji","Combinar corazones y nombres","Copiar símbolos o composición"]},
  '/repetidor-de-texto': {name:'Repetidor de texto',features:['Repetir texto','Separador personalizado','Copiar el resultado']},
  '/texto-glitch': {name:'Generador de texto glitch',features:['Marcas combinantes','Ajustar intensidad superior, media e inferior','Limpiar marcas glitch de forma aproximada','Copiar el resultado']},
  '/texto-invisible': {name:'Texto invisible',features:['Cuatro caracteres Unicode diferentes','Cantidad de 1 a 100','Copia manual']},
  '/texto-al-reves': {name:'Texto al revés',features:['Invertir el texto','Voltear caracteres','Copiar el resultado']},
  '/letras-grandes': {name:'Letras grandes',features:['Contorno ASCII y píxeles','Bloques Unicode','Ajustar separación','Copiar el resultado']},
  '/moldes-de-letras-para-imprimir': {name:'Moldes de letras para imprimir',features:['Vista previa A4','Elegir tipografía y grosor de contorno','Exportar PNG y SVG','Imprimir abecedario y números en varias hojas']},
  '/generador-de-firmas-bonitas': {name:'Generador de firmas bonitas',features:['Editar firma artística','Ajustar tamaño y espaciado','Exportar PNG y SVG']},
  '/generador-de-texto-curvo': {name:'Generador de texto curvo',features:['Ajustar curvatura y radio circular','Elegir tipografía y espaciado','Vista previa','Exportar PNG y SVG']},
};
