import {FONTS,convertText} from './fontMaps';
export type Theme='coquette'|'minimal'|'retro'|'dark'|'elegant';
const presets:Record<Theme,{label:string;id:string;prefix:string;suffix:string}[]>={
 coquette:[{label:'Corazones suaves',id:'script-bold',prefix:'♡ ',suffix:' ♡'},{label:'Flores delicadas',id:'script-fine',prefix:'✿ ',suffix:' ✿'},{label:'Lazo y brillo',id:'sans-italic',prefix:'୨୧ ',suffix:' ୨୧'}],
 minimal:[{label:'Línea limpia',id:'sans',prefix:'',suffix:''},{label:'Minimal con estrella',id:'sans-italic',prefix:'✦ ',suffix:''},{label:'Espacio editorial',id:'wide',prefix:'',suffix:''}],
 retro:[{label:'Máquina de escribir',id:'monospace',prefix:'[ ',suffix:' ]'},{label:'Vaporwave',id:'wide',prefix:'✧ ',suffix:' ✧'},{label:'Doble trazo',id:'double-struck',prefix:'☆ ',suffix:' ☆'}],
 dark:[{label:'Nocturno',id:'serif-bold',prefix:'☾ ',suffix:' ☽'},{label:'Estrella negra',id:'sans-bold',prefix:'★ ',suffix:' ★'},{label:'Contraste',id:'monospace',prefix:'† ',suffix:' †'}],
 elegant:[{label:'Caligrafía fina',id:'script-fine',prefix:'',suffix:''},{label:'Caligrafía intensa',id:'script-bold',prefix:'',suffix:''},{label:'Serif clásica',id:'serif-bold',prefix:'',suffix:''},{label:'Serif inclinada',id:'serif-bold-italic',prefix:'',suffix:''},{label:'Minimal editorial',id:'sans-italic',prefix:'',suffix:''}]
};
export function composeStyles(text:string,detail:string,theme:Theme,decorate=true){
 if(!text.trim())return [];
 const seen=new Set<string>();
 return presets[theme].flatMap(preset=>{
   const font=FONTS.find(item=>item.id==='pro-'+preset.id);
   if(!font)return [];
   const heading=convertText(text,font.map,font.category==='vaporwave');
   const result=(decorate?preset.prefix:'')+heading+(decorate?preset.suffix:'')+(detail.trim()?'\n'+detail:'');
   if(seen.has(result.normalize('NFC')))return [];
   seen.add(result.normalize('NFC'));
   return [{label:preset.label,id:preset.id,result}];
 });
}
