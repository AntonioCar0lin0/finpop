import { ARCHETYPES, AXES, CHARACTERS, vector, type ArchetypeId, type FinancialScores, type Motivation, type Media } from "@/data/archetypes-v2";
import type { ProfileId } from "./types";
export const AGE_RANGES = ["13–17","18–24","25–34","35–44","45–59","60+","Prefiro não informar"] as const;
export interface Preferences { ageRange: string; universes: string[]; media: Media[] }
export const EMPTY_PREFERENCES: Preferences = {ageRange:"Prefiro não informar",universes:[],media:[]};
export interface Diagnostic {
 version: 2; scores: FinancialScores; motivations: Partial<Record<Motivation,number>>;
 preferences: Preferences; archetypes: {id:ArchetypeId; affinity:number; share:number; representativeId:string|null}[];
 matches: {id:string; compatibility:number; behavior:number}[];
}
type Option = {text:string; motivation:Motivation; weights:Partial<FinancialScores>};
const option=(text:string,motivation:Motivation,weights:Partial<FinancialScores>):Option=>({text,motivation,weights});
export const MOTIVATION_QUESTIONS = [
 {question:"Se sobrasse dinheiro depois das contas, o que mais te animaria?", options:[
 option("Comprar algo que combina com meu estilo","status",{impulse:70,spendingAversion:20}),
 option("Me presentear depois de uma semana difícil","reward",{impulse:90,spendingAversion:15}),
 option("Viajar, comer fora ou viver algo especial","experiences",{impulse:60,spendingAversion:20}),
 option("Ver minha reserva crescer","security",{strategy:85,spendingAversion:80}),
 option("Investir em uma ideia de negócio","business",{riskAppetite:65,strategy:75})]},
 {question:"O que costuma pesar mais nas suas decisões?",options:[
 option("Fazer o dinheiro durar, porque a margem é pequena","necessity",{strategy:65,spendingAversion:65}),
 option("Encontrar o melhor preço possível","saving",{spendingAversion:90,impulse:20}),
 option("Cuidar de quem depende de mim","family",{strategy:70}),
 option("Realizar uma meta importante","goals",{strategy:90,impulse:20}),
 option("Ter liberdade sem acumular coisas","simplicity",{impulse:20,spendingAversion:60})]},
 {question:"Quando aparece uma despesa ou oportunidade inesperada, como você reage?",options:[
 option("Comparo cenários e planejo antes","planning",{strategy:95,pixChaos:10}),
 option("Ajusto o orçamento para manter lazer e segurança","balance",{strategy:85,pixChaos:20}),
 option("Deixo para resolver mais tarde","avoidance",{pixChaos:90,strategy:20}),
 option("Busco um retorno rápido, mesmo com muita incerteza","quickReturn",{riskAppetite:95,impulse:85}),
 option("Procuro uma oportunidade de crescer profissionalmente","growth",{strategy:80,riskAppetite:60})]},
 {question:"Você compraria algo caro se ninguém pudesse ver que você tem?",options:[
 option("Sim, se me trouxesse alegria","reward",{impulse:70}),
 option("Depende: gosto de expressar meu estilo","status",{impulse:55}),
 option("Só se estivesse no orçamento","planning",{strategy:90}),
 option("Preferiria uma experiência","experiences",{spendingAversion:20}),
 option("Preferiria guardar para uma meta","goals",{strategy:85,spendingAversion:65})]},
 {question:"Quando a semana acaba, como está seu controle dos gastos?",options:[
 option("Sei onde cada real foi parar","planning",{pixChaos:5,strategy:95}),
 option("Sei o essencial e deixo espaço para lazer","balance",{pixChaos:25,strategy:80}),
 option("Vários Pix pequenos me surpreendem","avoidance",{pixChaos:90}),
 option("Faço malabarismo para pagar o essencial","necessity",{pixChaos:40}),
 option("Evito gastar até com o que posso pagar","saving",{spendingAversion:95})]},
] as const;
const legacy: Record<ProfileId,number[]> = {regina:[90,65,25,10,25],peter:[40,85,25,35,30],jordan:[75,60,95,15,20],julius:[10,15,10,95,75],hermione:[15,10,35,45,95]};
const similarity=(a:FinancialScores,b:FinancialScores)=>100-AXES.reduce((s,k)=>s+Math.abs(a[k]-b[k]),0)/AXES.length;
const ageScore=(range:string,age:[number,number])=>{
 const nums=range.match(/\d+/g)?.map(Number); if(!nums?.length)return 50;
 const min=nums[0],max=nums[1]??(min===60?120:min);
 return min<=age[1]&&max>=age[0]?100:25;
};
export function createDiagnostic(answers:ProfileId[], selections:number[],preferences:Preferences):Diagnostic {
 const sums=vector([0,0,0,0,0]), counts=vector([0,0,0,0,0]);
 const motivations:Partial<Record<Motivation,number>>={};
 for(const a of answers) for(const [i,k] of AXES.entries()){sums[k]+=legacy[a][i];counts[k]++;}
 selections.forEach((s,i)=>{const o=MOTIVATION_QUESTIONS[i]?.options[s];if(!o)return;motivations[o.motivation]=(motivations[o.motivation]??0)+1;for(const k of AXES){const v=o.weights[k];if(v!==undefined){sums[k]+=v;counts[k]++;}}});
 const scores=vector(AXES.map(k=>Math.round(counts[k]?sums[k]/counts[k]:50)));
 const highest=Math.max(1,...Object.values(motivations));
 const motive=(m:Motivation)=>selections.length?100*(motivations[m]??0)/highest:50;
 const archetypes=ARCHETYPES.map(a=>({id:a[0],affinity:Math.round(.75*similarity(scores,vector(a[3]))+.25*motive(a[2]))})).sort((a,b)=>b.affinity-a.affinity);
 const byId=new Map(archetypes.map(a=>[a.id,a.affinity]));
 const scored=CHARACTERS.filter(c=>!(preferences.ageRange==="13–17"&&c.archetype==="gambler")).map(c=>{
 const behavior=similarity(scores,c.traits);
 const culture=preferences.universes.length||preferences.media.length?(preferences.universes.includes(c.universe)?100:preferences.media.includes(c.media)?50:0):50;
 const motivation=Math.max(byId.get(c.archetype)??0,...c.secondary.map(id=>(byId.get(id)??0)*.9));
 return {id:c.id,behavior:Math.round(behavior),compatibility:Math.round(.55*behavior+.2*motivation+.2*culture+.05*ageScore(preferences.ageRange,c.age))};
 }).sort((a,b)=>b.compatibility-a.compatibility||a.id.localeCompare(b.id));
 const filtered=scored.filter(c=>c.behavior>=60);
 const matches=filtered.length>0?filtered:scored;
 const top=archetypes.slice(0,4), total=top.reduce((s,a)=>s+a.affinity,0)||1;
 let remaining=100;
 return {version:2,scores,motivations,preferences,matches:matches.slice(0,10),archetypes:top.map((a,i)=>{
 const share=i===top.length-1?remaining:Math.floor(a.affinity/total*100);remaining-=share;
 const representativeId=matches.find(m=>CHARACTERS.find(c=>c.id===m.id)?.archetype===a.id)?.id??null;
 return {...a,share,representativeId};
 })};
}

/** Simulação explícita de qualquer personagem, sem limitar a cinco opções. */
export function demoDiagnostic(characterId:string): {diagnostic:Diagnostic; educationalProfile:ProfileId}|null {
 const c=CHARACTERS.find(x=>x.id===characterId); if(!c)return null;
 const mapping:Record<ArchetypeId,ProfileId>={luxurious:"regina",emotional:"regina",hedonist:"regina",chaotic:"peter",survivor:"peter",frugal:"julius",accumulator:"julius",gambler:"jordan",entrepreneur:"hermione",strategist:"hermione",balanced:"hermione",provider:"peter",dreamer:"hermione",detached:"julius",ambitious:"hermione"};
 const educationalProfile=mapping[c.archetype];
 const ids=[c.archetype,...c.secondary,...ARCHETYPES.map(a=>a[0]).filter(id=>id!==c.archetype&&!c.secondary.includes(id))].slice(0,4);
 const weights=[55,25,15,5];
 const diagnostic:Diagnostic={version:2,scores:c.traits,motivations:{},preferences:{...EMPTY_PREFERENCES,universes:[c.universe],media:[c.media]},archetypes:ids.map((id,i)=>({id,affinity:weights[i],share:weights[i],representativeId:i===0?c.id:CHARACTERS.find(x=>x.archetype===id)?.id??null})),matches:[{id:c.id,behavior:100,compatibility:100},...CHARACTERS.filter(x=>x.id!==c.id).map(x=>({id:x.id,behavior:Math.round(similarity(c.traits,x.traits)),compatibility:Math.round(similarity(c.traits,x.traits))})).sort((a,b)=>b.compatibility-a.compatibility).slice(0,4)]};
 return {diagnostic,educationalProfile};
}
