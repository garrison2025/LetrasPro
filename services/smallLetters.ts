// Unicode equivalents are deliberately explicit; unsupported graphemes are preserved.
export type SmallMode='smallcaps'|'super'|'sub';
const lower='abcdefghijklmnopqrstuvwxyz';
const maps:Record<SmallMode,Record<string,string>>={smallcaps:{},super:{},sub:{}};
Array.from('ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘꞯʀꜱᴛᴜᴠᴡxʏᴢ').forEach((c,i)=>{if(c!==lower[i])maps.smallcaps[lower[i]]=c;});
Object.assign(maps.super,{a:'ᵃ',b:'ᵇ',c:'ᶜ',d:'ᵈ',e:'ᵉ',f:'ᶠ',g:'ᵍ',h:'ʰ',i:'ⁱ',j:'ʲ',k:'ᵏ',l:'ˡ',m:'ᵐ',n:'ⁿ',o:'ᵒ',p:'ᵖ',r:'ʳ',s:'ˢ',t:'ᵗ',u:'ᵘ',v:'ᵛ',w:'ʷ',x:'ˣ',y:'ʸ',z:'ᶻ',A:'ᴬ',B:'ᴮ',D:'ᴰ',E:'ᴱ',G:'ᴳ',H:'ᴴ',I:'ᴵ',J:'ᴶ',K:'ᴷ',L:'ᴸ',M:'ᴹ',N:'ᴺ',O:'ᴼ',P:'ᴾ',R:'ᴿ',T:'ᵀ',U:'ᵁ',V:'ⱽ',W:'ᵂ','+':'⁺','-':'⁻','=':'⁼','(':'⁽',')':'⁾'});
Object.assign(maps.sub,{a:'ₐ',e:'ₑ',h:'ₕ',i:'ᵢ',j:'ⱼ',k:'ₖ',l:'ₗ',m:'ₘ',n:'ₙ',o:'ₒ',p:'ₚ',r:'ᵣ',s:'ₛ',t:'ₜ',u:'ᵤ',v:'ᵥ',x:'ₓ','+':'₊','-':'₋','=':'₌','(':'₍',')':'₎'});
Array.from('⁰¹²³⁴⁵⁶⁷⁸⁹').forEach((c,i)=>maps.super[String(i)]=c);
Array.from('₀₁₂₃₄₅₆₇₈₉').forEach((c,i)=>maps.sub[String(i)]=c);
export function convertSmall(text:string,mode:SmallMode){
 const map=maps[mode];const normalized=text.normalize('NFC');
 const unsupported=new Set<string>();let converted=0;
 const segments=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter('es',{granularity:'grapheme'}).segment(normalized),x=>x.segment):Array.from(normalized.matchAll(/\P{M}\p{M}*|\p{M}+/gu),x=>x[0]);
 const result=segments.map(char=>{const key=mode==='smallcaps'?char.toLowerCase():char;const replacement=map[key];if(replacement){converted++;return replacement;}if(/[\p{L}\p{N}]/u.test(char))unsupported.add(char);return char;}).join('');
 return {result,converted,unsupported:[...unsupported]};
}

export const CROWN_SYMBOLS=['♛','♕','♚','♔','👑'] as const;
export type Crown=typeof CROWN_SYMBOLS[number];
export type CrownPosition='before'|'after'|'both';
export function composeCrownedNick(nick:string,tag:string,crown:Crown,position:CrownPosition,smallTag:boolean,frame:boolean){
 if(!nick.trim())return {text:'',unsupported:[] as string[]};
 const tagResult=smallTag?convertSmall(tag.trim(),'super'):{result:tag.trim(),unsupported:[] as string[]};
 const center=[tagResult.result,nick.trim()].filter(Boolean).join(' ');
 const decorated=position==='before'?crown+' '+center:position==='after'?center+' '+crown:crown+' '+center+' '+crown;
 return {text:frame?'꧁ '+decorated+' ꧂':decorated,unsupported:tagResult.unsupported};
}
