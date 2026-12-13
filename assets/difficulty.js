// Base active hunt duration, excluding grace period and death extensions.
export const huntLengths={short:{small:15,medium:30,large:40},medium:{small:20,medium:40,large:50},long:{small:30,medium:50,large:60}};
export const difficulties={amateur:{name:'Любитель',count:3,hunt:'short',grace:5,drain:1},intermediate:{name:'Средний',count:3,hunt:'medium',grace:4,drain:1.5},professional:{name:'Профессионал',count:3,hunt:'long',grace:3,drain:2},nightmare:{name:'Кошмар',count:2,hunt:'long',grace:2,drain:2},insanity:{name:'Безумие',count:1,hunt:'long',grace:2,drain:2},custom0:{name:'Своя · 0 улик',count:0,hunt:'long',grace:null,drain:null},custom1:{name:'Своя · 1 улика',count:1,hunt:'long',grace:null,drain:null},custom2:{name:'Своя · 2 улики',count:2,hunt:'long',grace:null,drain:null},custom3:{name:'Своя · 3 улики',count:3,hunt:'long',grace:null,drain:null}};
export const legacyDifficulty=count=>({0:'custom0',1:'insanity',2:'nightmare',3:'professional'})[count]||'insanity';
export const isCustom=s=>s.difficulty.startsWith('custom');
export function profile(s){return difficulties[s.difficulty]||difficulties.insanity;}
export function baseHunt(s){return huntLengths[isCustom(s)?s.customHunt:profile(s).hunt]?.[s.mapSize]??30;}
export function selectDifficulty(s,id){if(!Object.hasOwn(difficulties,id))return;s.difficulty=id;s.count=difficulties[id].count;if(!isCustom(s))s.speed=100;}
