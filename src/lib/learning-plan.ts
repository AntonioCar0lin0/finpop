import { CURRICULUM } from "@/data/curriculum";
import type { ArchetypeId } from "@/data/archetypes-v2";
import type { Diagnostic } from "./diagnostic-v2";
import type { LessonResult, PhaseId, Scores } from "./types";
const priorities:Record<ArchetypeId,PhaseId[]> = {
 luxurious:["fase-1","fase-2"],emotional:["fase-1","fase-2"],hedonist:["fase-2","fase-1"],chaotic:["fase-2","fase-1"],survivor:["fase-2","fase-3"],frugal:["fase-3","fase-2"],accumulator:["fase-3","fase-4"],gambler:["fase-2-5","fase-2"],entrepreneur:["fase-2","fase-3","fase-4"],strategist:["fase-4","fase-3"],balanced:["fase-3","fase-2"],provider:["fase-2","fase-3"],dreamer:["fase-2","fase-3"],detached:["fase-3","fase-2"],ambitious:["fase-4","fase-3","fase-2-5"]
};
export function learningPlan(diagnostic:Diagnostic,completed:Record<string,LessonResult>,scores:Scores){
 const priority=new Map<PhaseId,number>(CURRICULUM.map(p=>[p.id,0]));
 diagnostic.archetypes.forEach(a=>priorities[a.id]?.forEach((p,i)=>priority.set(p,(priority.get(p)??0)+a.affinity/(i+1))));
 const risk=scores.jordan>0||diagnostic.scores.riskAppetite>=75||diagnostic.archetypes[0]?.id==="gambler";
 if(risk)priority.set("fase-2-5",10000);
 if(diagnostic.scores.impulse>=65)priority.set("fase-1",(priority.get("fase-1")??0)+50);
 if(diagnostic.scores.pixChaos>=65)priority.set("fase-2",(priority.get("fase-2")??0)+50);
 // No quiz can establish mastery: every phase remains available in the plan.
 // Preserve the curriculum sequence within each phase and reserve before advanced assets.
 const ordered=[...CURRICULUM].sort((a,b)=>(priority.get(b.id)??0)-(priority.get(a.id)??0));
 const advanced=ordered.findIndex(p=>p.id==="fase-4"), reserve=ordered.findIndex(p=>p.id==="fase-3");
 if(advanced<reserve){const [p]=ordered.splice(reserve,1);ordered.splice(advanced,0,p);}
 const active=ordered.flatMap(p=>p.lessons).find(l=>!completed[l.id])?.id??null;
 return {phases:ordered,active,risk};
}
export function personalizedCanOpen(id:string,diagnostic:Diagnostic,completed:Record<string,LessonResult>,scores:Scores){
 return Boolean(CURRICULUM.some(p=>p.lessons.some(l=>l.id===id))&&(completed[id]||learningPlan(diagnostic,completed,scores).active===id));
}
