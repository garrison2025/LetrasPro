export const DESIGN_FONTS=[
  {
    "id": "alex-brush",
    "name": "Alex Brush",
    "sha": "8b36aaac645aa1691f0efbf128799d1de86cd943",
    "src": "/design-fonts/AlexBrush-Regular.ttf",
    "license": "/licenses/alex-brush-OFL.txt",
    "source": "https://github.com/google/fonts/tree/main/ofl/alexbrush"
  },
  {
    "id": "pirata-one",
    "name": "Pirata One",
    "sha": "fadd34f3634d524a4f1ec6295c3ca273ed1db7d5",
    "src": "/design-fonts/PirataOne-Regular.ttf",
    "license": "/licenses/pirata-one-OFL.txt",
    "source": "https://github.com/google/fonts/tree/main/ofl/pirataone"
  },
  {
    "id": "sedgwick-ave-display",
    "name": "Sedgwick Ave Display",
    "sha": "5fd7b9dca36672fd96bbda28ddfc5d43a5280573",
    "src": "/design-fonts/SedgwickAveDisplay-Regular.ttf",
    "license": "/licenses/sedgwick-ave-display-OFL.txt",
    "source": "https://github.com/google/fonts/tree/main/ofl/sedgwickavedisplay"
  },
  {
    "id": "nosifer",
    "name": "Nosifer",
    "sha": "9a8b085109abe4b4b835c3c5ec50af0207712d58",
    "src": "/design-fonts/Nosifer-Regular.ttf",
    "license": "/licenses/nosifer-OFL.txt",
    "source": "https://github.com/google/fonts/tree/main/ofl/nosifer"
  },
  {
    "id": "cinzel-decorative",
    "name": "Cinzel Decorative",
    "sha": "2308d3465b2363164b4a7ee58b1a107fa7a90ff2",
    "src": "/design-fonts/CinzelDecorative-Regular.ttf",
    "license": "/licenses/cinzel-decorative-OFL.txt",
    "source": "https://github.com/google/fonts/tree/main/ofl/cinzeldecorative"
  }
] as const;
export type DesignFontId=typeof DESIGN_FONTS[number]['id'];
export const DESIGN_ROUTES:Record<string,readonly DesignFontId[]>={'/letras-cholas':['pirata-one','alex-brush','sedgwick-ave-display','cinzel-decorative'],'/letras-elegantes':['cinzel-decorative','alex-brush','pirata-one'],'/letras-tatuajes':['pirata-one','alex-brush','cinzel-decorative','nosifer'],'/letras-tattoo':['alex-brush','pirata-one','cinzel-decorative'],'/letras-cursivas':['alex-brush','cinzel-decorative','sedgwick-ave-display'],'/letras-graffiti':['sedgwick-ave-display','nosifer','pirata-one'],'/letras-goticas':['pirata-one','nosifer','cinzel-decorative']};
export const TATTOO_FONT_GROUPS:readonly {label:string;ids:readonly DesignFontId[]}[]=[{label:'Caligrafía fina',ids:['alex-brush']},{label:'Gótica y contrastada',ids:['pirata-one']},{label:'Serif clásica',ids:['cinzel-decorative']},{label:'Decorativa experimental',ids:['nosifer']}];
export const TATTOO_FONT_NOTES:Partial<Record<DesignFontId,string>>={'alex-brush':'Trazo cursivo y enlaces entre letras: compara el nombre o la frase completa.','pirata-one':'Formas góticas de contraste marcado: compara iniciales que se parezcan.','cinzel-decorative':'Mayúsculas ornamentales: revisa fechas y espaciado.','nosifer':'Contornos experimentales: revisa detalles finos a tamaño real.'};
export function tattooFontGroups(choices:readonly DesignFontId[]){return TATTOO_FONT_GROUPS.map(group=>({label:group.label,ids:group.ids.filter(id=>choices.includes(id))})).filter(group=>group.ids.length>0);}
