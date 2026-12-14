export interface OutlinePath {getBoundingBox():{x1:number;y1:number;x2:number;y2:number};toPathData(decimalPlaces?:number):string;}
export interface OutlineFont {charToGlyphIndex(char:string):number;getPath(text:string,x:number,y:number,size:number,options?:{kerning?:boolean;letterSpacing?:number}):OutlinePath;}
export function parse(buffer:ArrayBuffer):OutlineFont;