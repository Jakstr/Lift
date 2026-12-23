// Every muscle group has its own colour, the same everywhere: pictures, plans, the calendar and the bars.
// f field behind the figure, p working muscles on it, c the clear colour for dots, bars and days, i text on c.
const GC={
  Chest:{f:'#6B1B30',p:'#FFC24D',c:'#EE4F5A',i:'#fff'},
  Back:{f:'#1A3A85',p:'#FF9A5F',c:'#3B78F0',i:'#fff'},
  Shoulders:{f:'#6A430D',p:'#FFDD55',c:'#F2A20C',i:'#241500'},
  Arms:{f:'#432A7D',p:'#FFB84D',c:'#8A62EE',i:'#fff'},
  Core:{f:'#0D505C',p:'#FFCE4A',c:'#0F9FA6',i:'#fff'},
  Legs:{f:'#14553F',p:'#FF9A5F',c:'#1C9E62',i:'#fff'},
  Cardio:{f:'#6D1E5A',p:'#FFC24D',c:'#DB4597',i:'#fff'},
  Stretching:{f:'#34495F',p:'#8FE3C4',c:'#5B87AE',i:'#fff'}
};
const gLook=(f,p)=>({f,on:'#FFFFFF',base:blend(f,'#FFFFFF',.36),mus:blend(f,'#FFFFFF',.64),p,s:blend(p,'#FFFFFF',.6),shoe:'#FFFFFF',hair:blend(f,'#000000',.55),disc:'#F6E9D2',disc2:p,frame:blend(f,'#FFFFFF',.2)});
for(const g in GC)GC[g].skin={id:g,...gLook(GC[g].f,GC[g].p)};
// the same names the palette sets on the page, so anything drawn inside follows
const gVars=q=>`--field:${q.f};--on:#fff;--onm:${blend(q.f,'#FFFFFF',.74)};--dim:#ffffff21;--hot:${q.p};--mid:${q.s};--musc:${q.mus};--idle:${blend(q.base,q.mus,.3)};--limb:${blend(q.base,q.f,.25)};--h0:${q.p};--h1:${blend(q.p,q.s,.38)};--h2:${blend(q.p,q.s,.75)};--h3:${q.s};--h4:${blend(q.s,q.mus,.4)}`;
document.head.append(Object.assign(document.createElement('style'),{textContent:Object.keys(GC).map(g=>`.g-${g}{--gc:${GC[g].c};--gi:${GC[g].i};${gVars(GC[g].skin)}}`).join('\n')}));
const exGroup=x=>x.c==='cardio'?'Cardio':x.c==='stretch'?'Stretching':groupOf(x.p[0])||'Cardio';
// the group that got most of a set of muscles {m:sets}
const mainOf=mus=>{let b='',n=0;for(const g in GROUPS){const s=GROUPS[g].reduce((a,m)=>a+(mus[m]||0),0);if(s>n){n=s;b=g}}return b};
const planMus=ex=>{const h=hits(ex),o={};for(const m in h)o[m]=h[m].plan;return o};
const planG=ex=>mainOf(planMus(ex)),woG=w=>w.ex.length&&w.ex.every(e=>exOf(e.x).c==='cardio')?'Cardio':mainOf(w.$.mus)||'Cardio';
const mini=(g,html)=>`<span class="minib g-${g}">${html}</span>`;
// the rank page takes the colour of your rank
const deepen=c=>'#'+hx(c).map(v=>Math.round(((v/255)**1.6)*128).toString(16).padStart(2,'0')).join('');
const tierLook=o=>o?gLook(deepen(TIERS[o.tier][2]),TIERS[o.tier][2]):null;
