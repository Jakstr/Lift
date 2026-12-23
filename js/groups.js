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
// on a light page the same colour is a pale field with the clear colour on the working muscles
const gLight=c=>{const f=blend(c,'#FFFFFF',.8),on=blend(c,'#0B0D14',.76),p=clockLike(c,2.6);return{f,on,base:blend(f,on,.36),mus:blend(f,on,.19),p,s:blend(p,f,.5),shoe:on,hair:on,disc:blend(c,on,.5),disc2:p,frame:blend(f,on,.26)}};
const clockLike=(c,k)=>{let q=c,i=0;while(contrast(q,'#FFFFFF')<k&&i++<30)q=blend(q,'#000000',.05);return q};
const duo=(f,p,c)=>({l:gLight(c),d:gLook(f,p),strip:`light-dark(${clockBg(c)},${f})`});
for(const g in GC){const q=Object.assign(GC[g],duo(GC[g].f,GC[g].p,GC[g].c));Object.defineProperty(q,'skin',{get:()=>isDark()?q.d:q.l})}
// the same names the palette sets on the page, so anything drawn inside follows
const gVars=({l,d})=>{const v=(n,f)=>`--${n}:light-dark(${f(l)},${f(d)})`,lt=q=>q.on!=='#FFFFFF';return[v('field',q=>q.f),v('on',q=>q.on),v('onm',q=>lt(q)?blend(q.on,q.f,.24):blend(q.f,'#FFFFFF',.74)),v('dim',q=>q.on+(lt(q)?'1c':'21')),v('hot',q=>q.p),v('mid',q=>q.s),v('musc',q=>q.mus),v('idle',q=>blend(q.base,q.mus,lt(q)?.45:.3)),v('limb',q=>blend(q.base,q.f,.25)),v('h0',q=>q.p),v('h1',q=>blend(q.p,q.s,.38)),v('h2',q=>blend(q.p,q.s,.75)),v('h3',q=>q.s),v('h4',q=>blend(q.s,q.mus,.4))].join(';')};
document.head.append(Object.assign(document.createElement('style'),{textContent:Object.keys(GC).map(g=>`.g-${g}{--gc:${GC[g].c};--gi:${GC[g].i};${gVars(GC[g])}}`).join('\n')}));
const exGroup=x=>x.c==='cardio'?'Cardio':x.c==='stretch'?'Stretching':groupOf(x.p[0])||'Cardio';
// the group that got most of a set of muscles {m:sets}
const mainOf=mus=>{let b='',n=0;for(const g in GROUPS){const s=GROUPS[g].reduce((a,m)=>a+(mus[m]||0),0);if(s>n){n=s;b=g}}return b};
const planMus=ex=>{const h=hits(ex),o={};for(const m in h)o[m]=h[m].plan;return o};
const planG=ex=>mainOf(planMus(ex)),woG=w=>w.ex.length&&w.ex.every(e=>exOf(e.x).c==='cardio')?'Cardio':mainOf(w.$.mus)||'Cardio';
const mini=(g,html)=>`<span class="minib g-${g}">${html}</span>`;
// the rank page takes the colour of your rank
const deepen=c=>'#'+hx(c).map(v=>Math.round(((v/255)**1.6)*128).toString(16).padStart(2,'0')).join('');
const tierLook=o=>o?duo(deepen(TIERS[o.tier][2]),TIERS[o.tier][2],TIERS[o.tier][2]):null;
