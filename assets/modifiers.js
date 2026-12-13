// Contract modifiers. Speed and passive sanity drain are independent of hunt timers.
export const speedFactor=s=>(s.speed||100)/100*(s.bloodMoon?1.15:1);
export const passiveSanityFactor=s=>s.bloodMoon?2:1;
export const formatSpeed=n=>Number(n.toFixed(3)).toString();
export const actualSpeed=(value,s)=>value.replace(/\d+(?:\.\d+)?/g,n=>formatSpeed(Number(n)*speedFactor(s)));
export const normalSpeed=s=>formatSpeed(1.7*speedFactor(s));
export const bpmForSpeed=(speed,s)=>speed/1.7*100*speedFactor(s);
export const estimateSpeed=bpm=>bpm/100*1.7;
export function huntMarks(base,cursed=false){const extra=cursed?20:0;return [[Number((base*.8+extra).toFixed(2)),'Обамбо'],[base+extra,'Конец']];}
// Manual exclusions remain visible regardless of the automatic-exclusion switch, always last.
export function visibleCandidates(all,s){const manual=new Set(s.manual);return [...all.filter(g=>!g.reasons.length),...all.filter(g=>g.reasons.length&&!manual.has(g.id)&&s.showExcluded),...all.filter(g=>manual.has(g.id))];}
