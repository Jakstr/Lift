// The rest timer learns how long you rest on each exercise. It is learned from finished workouts and kept in the rest document.
// While you train, the samples wait in the workout itself (cur.rl), so a workout you discard teaches it nothing.
const Rest=(()=>{
  const KEEP=12,NEED=4,on=()=>cfg().restLearn!==false;
  const med=a=>{const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
  const step=s=>Math.max(30,Math.min(360,Math.round(s/15)*15));
  const got=id=>{const d=Store.item('rest',id);return d&&d.v&&d.v.length>=NEED?step(med(d.v)):null};
  // before it knows you: your own setting for the big lifts, three quarters of it for lifts that work one muscle
  const guess=x=>x.p&&x.p.length+(x.s||[]).length<=1?step(cfg().restSec*.75):cfg().restSec;
  const secs=e=>e.rest||(on()?got(e.x)||guess(exOf(e.x)):cfg().restSec);
  // how long the set itself took, so it is not counted as rest
  const work=(x,s)=>x.t==='t'?(s.t||30)+5:Math.min(75,(s.r||8)*3+8);
  // called when a set is ticked off, before the next rest starts
  function tick(o,i,j){
    const e=o.ex[i],x=exOf(e.x),s=e.sets[j],now=Date.now(),l=o.lt;o.lt={i,j,x:e.x,at:now,k:s.k,ss:e.ss};
    if(!on()||!l||l.x!==e.x||l.i!==i||e.ss||x.t==='d'||s.k==='w'||l.k==='w'||s.k==='d')return;
    const r=(now-l.at)/1000-work(x,s);if(r<15||r>420)return;
    // started close to the bell: that length suited you
    const len=l.len,v=len&&r>=len-8&&r<=len+25?len:r;(o.rl=o.rl||[]).push({x:e.x,v:Math.round(v)});
  }
  // the length the timer was given, so tick() can tell an early start from a late one
  const started=(o,sec)=>{if(o.lt)o.lt.len=sec};
  const rows=o=>{const by={};for(const q of o.rl||[])(by[q.x]=by[q.x]||[]).push(q.v);return Object.entries(by).map(([id,v])=>['rest',id,{v:[...((Store.item('rest',id)||{}).v||[]),...v].slice(-KEEP)}])};
  return{secs,got,tick,started,rows,on};
})();
