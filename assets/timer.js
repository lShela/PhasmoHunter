// Pure timer state, independent of DOM and audio.
export const newTimer=()=>({start:0,elapsed:0,fired:new Set()});
export const elapsed=(t,now=Date.now())=>Math.max(0,t.elapsed+(t.start?now-t.start:0));
export function adjust(t,seconds,marks,now=Date.now()){
  const target=Math.max(0,elapsed(t,now)+seconds*1000);t.elapsed=target;if(t.start)t.start=now;
  for(const [mark] of marks)if(target<mark*1000)t.fired.delete(mark);
}
export function crossed(t,marks,ms){const hits=[];for(const [i,[mark]] of marks.entries())if(ms>=mark*1000&&!t.fired.has(mark)){t.fired.add(mark);hits.push(i);}return hits;}
