import { characterTheme } from "./character-theme";
import { ARCHETYPES, CHARACTERS, type ArchetypeId } from "@/data/archetypes-v2";
import { PROFILES } from "@/data/profiles";
import type { Diagnostic } from "./diagnostic-v2";
import type { ProfileId } from "./types";

type Strategy = {color:string;emoji:string;focus:string;mission:string;simulator:"impulso"|"tempo";levels:[string,string,string];strength:string;warning:string};
const strategies:Record<ArchetypeId,Strategy>=Object.fromEntries(([
["luxurious","#EC4899","👑","Consumo consciente e status","Compare uma compra desejada com sua meta antes de decidir.","impulso",["Rei do Carrinho","Consumidor Seletivo","Luxo Consciente"],"Reconhece seus desejos","Pressão social sobre compras"],
["emotional","#DB2777","💗","Gatilhos emocionais de consumo","Identifique um gatilho de compra e experimente uma pausa de 24 horas.","impulso",["Caçador de Mimos","Mestre da Pausa","Equilíbrio Emocional"],"Reconhece recompensas","Compras como alívio automático"],
["hedonist","#EA580C","🎉","Lazer com orçamento","Planeje uma experiência dentro do limite disponível.","impulso",["Rei do Rolê","Planejador de Experiências","Liberdade Planejada"],"Valoriza experiências","Gastos imediatos sem planejamento"],
["chaotic","#2563EB","🔎","Organização de despesas","Investigue os pequenos gastos das últimas 24 horas.","impulso",["Detetive dos Boletos","Mestre do Orçamento","Controlador do Caixa"],"Flexibilidade","Despesas esquecidas"],
["survivor","#0891B2","🧰","Estabilidade e recursos essenciais","Liste despesas essenciais e identifique uma opção de apoio ou economia realista.","tempo",["Mestre do Improviso","Construtor de Reservas","Arquiteto da Estabilidade"],"Criatividade com recursos limitados","Margem pequena para imprevistos"],
["frugal","#059669","🧮","Equilíbrio entre poupar e gastar","Planeje um pequeno lazer que caiba no orçamento, sem culpa.","tempo",["Guardião do Cofrinho","Domador da Selic","Magnata Equilibrado"],"Disciplina","Restrições excessivas"],
["accumulator","#0F766E","💰","Reserva, inflação e objetivos","Dê uma finalidade a uma parte da reserva e confira sua liquidez.","tempo",["Colecionador de Centavos","Gestor do Patrimônio","Mestre da Prosperidade"],"Constância","Acumular sem definir objetivos"],
["gambler","#D97706","🛡️","Prevenção de golpes e gestão de risco","Identifique três sinais de uma promessa de retorno irreal.","tempo",["Caçador de Oportunidades","Detector de Armadilhas","Estrategista de Risco"],"Interesse em oportunidades","Confundir investimento com aposta"],
["entrepreneur","#16A34A","🚀","Metas, renda e fluxo de caixa","Estime custos e receita de uma ideia sem comprometer sua reserva.","tempo",["Inventor de Ideias","Gestor de Negócios","Construtor de Projetos"],"Iniciativa","Misturar caixa pessoal e empresarial"],
["strategist","#7C3AED","📚","Planejamento e diversificação","Revise uma meta e programe um próximo passo realista.","tempo",["Aprendiz do Planejamento","Mestre dos Aportes","Arquiteto da Liberdade"],"Organização","Excesso de análise"],
["balanced","#0284C7","⚖️","Equilíbrio de metas e lazer","Confira se seu orçamento contempla necessidades, lazer e futuro.","tempo",["Organizador do Presente","Mestre do Equilíbrio","Gestor da Liberdade"],"Equilíbrio","Negligenciar mudanças de rotina"],
["provider","#9333EA","🤝","Proteção financeira familiar","Liste compromissos familiares e reserve espaço para suas próprias necessidades.","tempo",["Guardião da Família","Protetor do Orçamento","Construtor de Legados"],"Responsabilidade","Esquecer as próprias metas"],
["dreamer","#CA8A04","🌟","Metas concretas e poupança","Escolha uma meta e calcule o valor mensal necessário.","tempo",["Colecionador de Sonhos","Construtor de Metas","Realizador de Projetos"],"Motivação","Metas sem prazo"],
["detached","#64748B","🌿","Autonomia e segurança","Confira se sua simplicidade inclui uma reserva para imprevistos.","tempo",["Espírito Livre","Minimalista Consciente","Mestre da Autonomia"],"Simplicidade","Ignorar necessidades futuras"],
["ambitious","#4F46E5","🎯","Crescimento sustentável","Defina uma meta de crescimento e um limite de risco aceitável.","tempo",["Caçador de Metas","Estrategista do Crescimento","Arquiteto do Futuro"],"Ambição","Crescimento sem limites de risco"]
] as const).map(([id,color,emoji,focus,mission,simulator,levels,strength,warning])=>[id,{color,emoji,focus,mission,simulator,levels:[...levels],strength,warning}])) as Record<ArchetypeId,Strategy>;
const fallback:Record<ProfileId,ArchetypeId>={regina:"luxurious",peter:"chaotic",jordan:"gambler",julius:"frugal",hermione:"strategist"};
export function personalize(profile:ProfileId, diagnostic?:Diagnostic|null, xp=0){
 const legacy=PROFILES[profile]??PROFILES.regina;
 const character=CHARACTERS.find(c=>c.id===diagnostic?.matches?.[0]?.id);
 const id=character?.archetype??diagnostic?.archetypes?.[0]?.id??fallback[legacy.id];
 const strategy=strategies[id]??strategies[fallback[legacy.id]];
 const archetype=ARCHETYPES.find(a=>a[0]===id)?.[1]??legacy.archetype;
 const secondary=(diagnostic?.archetypes??[]).filter(a=>a.id!==id&&strategies[a.id]).map(a=>({name:ARCHETYPES.find(x=>x[0]===a.id)?.[1]??a.id,focus:strategies[a.id].focus}));
 const level=xp>=600?2:xp>=250?1:0;
 const evolution=strategy.levels.map((title,i)=>({title,level:i+1,minXp:[0,250,600][i]}));
 const mission=strategy.mission;
 const name=character?.name??legacy.character;
 return {...strategy,theme:character?characterTheme(character):{color:strategy.color,secondary:strategy.color,initials:legacy.character.slice(0,2),pattern:0,signature:legacy.source},color:character?characterTheme(character).color:strategy.color,id,name,archetype,character,secondary,mission,evolution,current:evolution[level],next:evolution[level+1]??null,progress:level===2?100:Math.min(100,Math.max(0,(xp-evolution[level].minXp)/(evolution[level+1].minXp-evolution[level].minXp)*100)),suggestions:[`Como melhorar meu foco em ${strategy.focus.toLowerCase()}?`, "Como transformar meu perfil em hábitos financeiros melhores?", "Como cumprir minha missão prática?", ...(secondary[0]?[`Como trabalhar ${secondary[0].focus.toLowerCase()}?`]:[])]};
}
