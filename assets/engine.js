import {difficulties,legacyDifficulty,selectDifficulty} from './difficulty.js?v=1.8.0';
import { ghosts, evidence, tests, categories } from './data.js?v=1.8.0';
export const fresh = () => ({difficulty:'insanity',mapSize:'small',customHunt:'long',count:1, evidence:{}, results:{}, manual:[], showExcluded:false, category:'Все', speed:100, bloodMoon:false, cursedHunt:false, speedFilter:[], huntSanity:0});
export function combinations(arr,n){ if(n===0)return [[]]; if(n>arr.length)return []; return arr.flatMap((v,i)=>combinations(arr.slice(i+1),n-1).map(a=>[v,...a])); }
export function possibleSets(g,count){return combinations(g.evidence,count).filter(s=>!count||g.forced.every(e=>s.includes(e))).map(s=>g.id==='mimic'?[...s,'orb']:s);}
export function clean(raw){const s=fresh(); if(!raw||typeof raw!=='object')return s; if(Object.hasOwn(difficulties,raw.difficulty))selectDifficulty(s,raw.difficulty);else if([0,1,2,3].includes(raw.count))selectDifficulty(s,legacyDifficulty(raw.count));if(['small','medium','large'].includes(raw.mapSize))s.mapSize=raw.mapSize;if(['short','medium','long'].includes(raw.customHunt))s.customHunt=raw.customHunt; for(const e of Object.keys(evidence))if([1,-1].includes(raw.evidence?.[e]))s.evidence[e]=raw.evidence[e]; for(const t of tests){const i=raw.results?.[t.id];if(Number.isInteger(i)&&i>=0&&i<t.results.length)s.results[t.id]=i;} s.manual=ghosts.filter(g=>Array.isArray(raw.manual)&&raw.manual.includes(g.id)).map(g=>g.id); s.showExcluded=raw.showExcluded===true; s.bloodMoon=raw.bloodMoon===true; s.cursedHunt=raw.cursedHunt===true; if(categories.includes(raw.category))s.category=raw.category; if([50,75,100,125,150].includes(raw.speed))s.speed=raw.speed; if(Array.isArray(raw.speedFilter))s.speedFilter=['slow','normal','fast'].filter(v=>raw.speedFilter.includes(v)); if(Number.isInteger(raw.huntSanity)&&raw.huntSanity>=0&&raw.huntSanity<=100)s.huntSanity=raw.huntSanity; return s;}
// Special speed states, not ordinary acceleration from line of sight. Ranges include intermediate states conservatively.
export function speedClasses(g){if(g.id==='mimic')return ['slow','normal','fast'];if(g.id==='aswang')return ['slow'];const nums=(g.speed.match(/\d+(?:\.\d+)?/g)||[]).map(Number);const out=new Set(nums.map(v=>v<1.7?'slow':v>1.7?'fast':'normal'));if(/[–→]/.test(g.speed)&&Math.min(...nums)<1.7&&Math.max(...nums)>1.7)out.add('normal');return [...out];}
// Maximum natural (or ability/target-average) sanity at which a ghost can begin a normal hunt (0.21.1.0).
// Demon (ability), Onryo (3rd flame), Banshee (target player <=50%, team average up to 100%), and Mimic can hunt up to 100%.
export function maxHuntSanity(g){
 if(['mimic','demon','onryo','banshee'].includes(g.id))return 100;
 const nums=(g.sanity.match(/\d+/g)||[]).map(Number);
 return nums.length?Math.max(...nums):50;
}
// Threshold classes represent possible hunting thresholds, not the actual sanity at a random hunt.
export function sanityClasses(g){
 // Filter threshold categories, not the actual sanity at any random hunt.
 // 50% exactly is intentionally not selectable; >80% is a strict subset of >50%.
 if(g.id==='mimic')return ['late','early','veryEarly'];
 const nums=(g.sanity.match(/\d+/g)||[]).map(Number),out=new Set();
 if(nums.some(v=>v<50))out.add('late');
 if(nums.some(v=>v>50))out.add('early');
 if(nums.some(v=>v>80)||['demon','onryo'].includes(g.id)){out.add('early');out.add('veryEarly');}
 return [...out];
}
function matchesEvidence(set, marks) {
  return Object.entries(marks).every(([key, value]) => set.includes(key) === (value === 1));
}

function available(t, s) {
  if (!t.requiredSets) return true;
  const target = ghosts.find(g => g.id === t.targets[0]);
  return possibleSets(target, s.count).some(set =>
    matchesEvidence(set, s.evidence) && t.requiredSets.some(keys => keys.every(key => set.includes(key)))
  );
}

export function evaluate(s){return ghosts.map(g=>{const reasons=[];let score=0;const sets=possibleSets(g,s.count);if(!sets.some(set=>matchesEvidence(set,s.evidence)))reasons.push('Несовместимые улики или обязательная улика при выбранной сложности');if(s.speedFilter?.length&&!s.speedFilter.some(v=>speedClasses(g).includes(v)))reasons.push('Не совпадает фильтр скорости');if(s.huntSanity>0&&maxHuntSanity(g)<s.huntSanity)reasons.push('Макс. порог охоты ниже '+s.huntSanity+'% ('+maxHuntSanity(g)+'%)');if(s.manual.includes(g.id))reasons.push('Исключён вручную');for(const t of tests){const result=t.results[s.results[t.id]];if(!result||t.id==='orb'||!available(t,s))continue; if(g.id!=='mimic'&&((result.include.length&&!result.include.includes(g.id))||result.exclude.includes(g.id)))reasons.push(t.title+': '+result.label);if(result.boost.includes(g.id)||result.include.includes(g.id))score+=result.include.includes(g.id)?3:2;if(result.down.includes(g.id))score-=1;}return {...g,reasons,score,sets};}).sort((a,b)=>Number(!!a.reasons.length)-Number(!!b.reasons.length)||b.score-a.score||a.name.localeCompare(b.name,'ru'));}
export function impact(t,candidates){let best=0;for(const r of t.results){let n=candidates.filter(g=>g.id!=='mimic'&&((r.include.length&&!r.include.includes(g.id))||r.exclude.includes(g.id))).length;best=Math.max(best,n);}if(t.id==='orb'&&candidates.some(g=>g.id==='mimic'))best=Math.max(best,1);return best;}
export function recommendations(s,candidates){return tests.filter(t=>{if(t.id==='orb')return candidates.some(g=>g.id==='mimic')&&!s.evidence.orb;if(s.results[t.id]!==undefined)return false;if(!available(t,s))return false;if(t.id==='dots'&&s.evidence.dots!==1)return false;if(t.id==='finger'&&s.evidence.uv!==1)return false;return t.targets.some(id=>candidates.some(g=>g.id===id));}).map(t=>({...t,impact:impact(t,candidates),relevance:t.targets.filter(id=>candidates.some(g=>g.id===id)).length})).sort((a,b)=>priority(b)-priority(a)||a.title.localeCompare(b.title,'ru'));}
function priority(t){return (t.category==='Без охоты'?22:t.category==='Таймер'?5:0)+(t.quality==='hard'?18:0)+Math.min(t.impact,12)*2+t.relevance*2-t.time*2+(t.id==='orb'?15:0);}
