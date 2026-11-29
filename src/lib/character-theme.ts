import type { Character } from "@/data/archetypes-v2";
const palettes:Record<string,[string,string]>={"hanna-marin":["#DB2777","#9333EA"],"blair-waldorf":["#991B1B","#D97706"],"regina-george":["#EC4899","#BE185D"],"julius-rock":["#047857","#166534"],"tiana":["#15803D","#CA8A04"],"hermione-granger":["#991B1B","#B45309"],"jake-peralta":["#2563EB","#0F766E"],"nami":["#EA580C","#0891B2"],"luffy":["#DC2626","#D97706"],"tony-stark":["#B91C1C","#CA8A04"],"shrek":["#4D7C0F","#854D0E"]};
function hash(s:string){return Array.from(s).reduce((h,c)=>(Math.imul(h,31)+c.charCodeAt(0))>>>0,17);}
export function characterTheme(c:Character){
 const h=hash(c.id);const hue=h%360;
 const [color,secondary]=palettes[c.id]??[`hsl(${hue} 65% 40%)`,`hsl(${(hue+35+(h>>>8)%70)%360} 65% 35%)`];
 return {color,secondary,initials:c.name.split(/\s+/).filter(Boolean).slice(0,2).map(s=>s[0]).join("").toUpperCase(),pattern:h%3,signature:c.universe};
}
