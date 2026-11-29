"use client";
import { useState } from "react";
import { ARCHETYPES, AXES, CHARACTERS, type Media } from "@/data/archetypes-v2";
import { AGE_RANGES, EMPTY_PREFERENCES, MOTIVATION_QUESTIONS, type Diagnostic, type Preferences } from "@/lib/diagnostic-v2";
import { characterTheme } from "@/lib/character-theme";
import { Button } from "@/components/ui/button";

const MEDIA: [Media,string][]=[["series","Séries"],["films","Filmes"],["anime","Animes"],["animation","Animações"],["books","Livros"],["br","Brasil"],["internet","Memes"],["people","Figuras públicas"]];
const axesLabels=["Impulso","Caos no Pix","Apetite a risco","Aversão a gastar","Estratégia"];
export function MultiverseQuestions({onFinish,onBack}:{onFinish:(choices:number[],preferences:Preferences)=>void;onBack:()=>void}){
 const [idx,setIdx]=useState(0);
 const [choices,setChoices]=useState<number[]>([]);
 const [preferences,setPreferences]=useState<Preferences>(EMPTY_PREFERENCES);
 const [query,setQuery]=useState("");
 const q=MOTIVATION_QUESTIONS[idx];
 const range=preferences.ageRange.match(/\d+/g)?.map(Number);
 const universes=[...new Set(CHARACTERS.filter(c=>!preferences.media.length||preferences.media.includes(c.media)).filter(c=>c.universe.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>{
 const rank=(c:typeof a)=>range?.length&&range[0]<=c.age[1]&&(range[1]??120)>=c.age[0]?1:0;return rank(b)-rank(a);
 }).map(c=>c.universe))];
 return <section className="flex flex-1 flex-col py-8 gap-5">
 <button className="self-start text-sm font-bold text-muted" onClick={()=>idx===0?onBack():setIdx(idx-1)}>← Voltar</button>
 {q ? <>
 <p className="eyebrow">Motivações · {idx+1}/{MOTIVATION_QUESTIONS.length}</p>
 <h2 className="text-2xl font-extrabold">{q.question}</h2>
 {q.options.map((o,i)=><button key={i} className={`card p-4 text-left font-bold ${choices[idx]===i?"border-violet-500":""}`} onClick={()=>{setChoices(old=>{const next=[...old];next[idx]=i;return next;});setIdx(idx+1);}}>{o.text}</button>)}
 </>:<>
 <p className="eyebrow">Seu universo cultural</p><h2 className="text-2xl font-extrabold">Quais histórias fazem parte da sua vida?</h2>
 <label className="font-bold">Faixa etária <select className="ml-2 rounded-lg bg-surface border border-line p-2" value={preferences.ageRange} onChange={e=>setPreferences(p=>({...p,ageRange:e.target.value}))}>{AGE_RANGES.map(a=><option key={a}>{a}</option>)}</select></label>
 <div className="flex flex-wrap gap-2">{MEDIA.map(([id,label])=><button key={id} aria-pressed={preferences.media.includes(id)} className={`rounded-xl border p-2 font-bold ${preferences.media.includes(id)?"border-violet-500 bg-violet-500/10":"border-line"}`} onClick={()=>setPreferences(p=>({...p,media:p.media.includes(id)?p.media.filter(x=>x!==id):[...p.media,id]}))}>{label}</button>)}</div>
 <label className="font-bold">Buscar universos<input className="block w-full rounded-xl border border-line bg-surface p-3 mt-1" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Harry Potter, Friends, One Piece..."/></label>
 <div className="flex flex-wrap gap-2 max-h-64 overflow-auto">{universes.map(u=><button key={u} aria-pressed={preferences.universes.includes(u)} className={`rounded-xl border p-2 text-sm ${preferences.universes.includes(u)?"border-violet-500 bg-violet-500/10":"border-line"}`} onClick={()=>setPreferences(p=>({...p,universes:p.universes.includes(u)?p.universes.filter(x=>x!==u):[...p.universes,u]}))}>{u}</button>)}</div>
 <p className="text-sm text-muted">{preferences.universes.length} selecionados. A etapa cultural é opcional.</p>
 <Button variant="violet" onClick={()=>onFinish(choices,preferences)}>Descobrir meu multiverso</Button>
 </>}
 </section>;
}
export function MultiverseResult({diagnostic}:{diagnostic:Diagnostic}){
 const top=diagnostic.matches[0];const primary=CHARACTERS.find(c=>c.id===top?.id);
 return <section className="card w-full p-5 text-left space-y-5">
 <p className="eyebrow">Seu multiverso financeiro</p>
 {primary&&<div className="rounded-2xl p-5 text-white" style={{background:`linear-gradient(145deg,${characterTheme(primary).color},${characterTheme(primary).secondary})`}}><CharacterMark character={primary}/><h2 className="text-3xl font-extrabold">{primary.name}</h2><p className="text-sm text-white/90">{primary.universe} · {top.compatibility}% de compatibilidade</p><p className="mt-3 font-bold italic">{primary.tagline}</p><p className="mt-2 text-sm">{primary.behavior}</p></div>}
 <div className="space-y-3"><h3 className="font-extrabold">Suas personalidades</h3>{diagnostic.archetypes.map(a=>{const info=ARCHETYPES.find(x=>x[0]===a.id);const c=CHARACTERS.find(x=>x.id===a.representativeId);return <div key={a.id}><div className="flex justify-between gap-2 text-sm font-bold"><span>{info?.[1]}{c?" · "+c.name:""}</span><span>{a.share}%</span></div><div className="h-2 rounded-full bg-surface-2"><div className="h-full rounded-full bg-violet-500" style={{width:a.share+"%"}}/></div></div>;})}</div>
 <div className="space-y-2"><h3 className="font-extrabold">Seus cinco eixos</h3>{AXES.map((a,i)=><div key={a} className="flex items-center gap-2 text-sm"><span className="w-32">{axesLabels[i]}</span><div className="h-2 flex-1 rounded-full bg-surface-2"><div className="h-full rounded-full bg-emerald-500" style={{width:diagnostic.scores[a]+"%"}}/></div><span>{diagnostic.scores[a]}/100</span></div>)}</div>
 <div className="space-y-2"><h3 className="font-extrabold">Top matches</h3>{diagnostic.matches.slice(0,5).map(m=>{const c=CHARACTERS.find(x=>x.id===m.id);return <div key={m.id} className="flex justify-between gap-3 text-sm"><span>{c?.name} <span className="text-muted">· {c?.universe}</span></span><b>{m.compatibility}%</b></div>;})}</div>
 <p className="text-xs text-muted">Resultado lúdico, não avaliação psicológica. As porcentagens de personalidade são afinidades relativas entre os quatro arquétipos exibidos. Figuras públicas representam apenas suas atividades públicas. Catálogo editorial em revisão.</p>
 </section>;
}

export function CharacterPicker({onSelect}:{onSelect:(id:string)=>void}){
 const [query,setQuery]=useState("");
 const [archetype,setArchetype]=useState("");
 const results=CHARACTERS.filter(c=>(!archetype||c.archetype===archetype)&&[c.name,c.universe].some(s=>s.toLowerCase().includes(query.toLowerCase())));
 return <div className="space-y-3 w-full sm:col-span-2">
 <p className="text-sm text-muted">{CHARACTERS.length} personagens · 15 arquétipos. Escolher um personagem ativa o modo simulação.</p>
 <input aria-label="Buscar personagem" placeholder="Buscar personagem ou universo" className="w-full rounded-xl border border-line bg-surface p-3" value={query} onChange={e=>setQuery(e.target.value)}/>
 <select aria-label="Filtrar por arquétipo" className="w-full rounded-xl border border-line bg-surface p-3" value={archetype} onChange={e=>setArchetype(e.target.value)}><option value="">Todos os arquétipos</option>{ARCHETYPES.map(a=><option key={a[0]} value={a[0]}>{a[1]}</option>)}</select>
 <div className="grid gap-2 sm:grid-cols-2 max-h-96 overflow-auto">{results.map(c=><button key={c.id} onClick={()=>onSelect(c.id)} className="card p-3 text-left hover:bg-surface-2"><CharacterMark character={c} size={32}/><span className="block font-extrabold">{c.name}</span><span className="block text-xs text-violet-400">{ARCHETYPES.find(a=>a[0]===c.archetype)?.[1]}</span><span className="block text-xs text-muted">{c.universe}</span></button>)}</div>
 {!results.length&&<p className="text-sm text-muted">Nenhum personagem encontrado.</p>}
 </div>;
}

export function CharacterMark({character,size=64}:{character:typeof CHARACTERS[number];size?:number}){const t=characterTheme(character);return <span aria-hidden className="inline-flex items-center justify-center rounded-2xl font-extrabold text-white shrink-0" style={{width:size,height:size,fontSize:size*.32,background:`linear-gradient(${t.pattern*45+100}deg,${t.color},${t.secondary})`,boxShadow:`0 3px 0 ${t.secondary}`}}>{t.initials}</span>}
