import { FONTS,convertText } from './fontMaps';
// Only plain Unicode mappings, not generated decorations or font files.
export const BOLD_STYLES=[['sans-bold','Negrita sin serif'],['serif-bold','Negrita con serif'],['sans-bold-italic','Negrita cursiva sin serif'],['serif-bold-italic','Negrita cursiva con serif']] as const;
export const TEXT_STYLES=[['plain','Original'],['script-fine','Cursiva'],['sans-bold','Negrita'],['fraktur','Gótica'],['double-struck','Doble trazo'],['wide','Ancho completo']] as const;
export function styleText(text:string,id:string){const font=FONTS.find(f=>f.id==='pro-'+id);return font?convertText(text,font.map):text;}
export function decorateText(first:string,second:string,firstStyle:string,secondStyle:string,separator:string,left:string,right:string,eachLine:boolean){
 const source=[first,second].filter(value=>value.length>0).join(separator);
 const styled=[styleText(first,firstStyle),styleText(second,secondStyle)].filter(value=>value.length>0).join(separator);
 if(!source.trim())return {source,result:''};
 return {source,result:eachLine?styled.split('\n').map(line=>line.trim()?left+line+right:line).join('\n'):left+styled+right};
}
export function boldText(before:string,text:string,after:string,id:string){return before+styleText(text,id)+after;}
