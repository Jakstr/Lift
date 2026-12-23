// The colours of the app. Each set has one look for light mode (l) and what changes in dark mode (d).
// f field, on/om text on it, go main button, link text and lines on the page, base/mus body, p/s working muscles, disc plates.
const PALS={
  dusk:{n:'Dusk',l:{f:'#20264D',on:'#FFFFFF',om:'#BFC5E6',go:'#FF8066',gi:'#2B0B04',link:'#3D4CC2',base:'#5A659E',mus:'#A7B0DC',p:'#FF7A63',s:'#FFD59A',shoe:'#FFFFFF',hair:'#0D1026',disc:'#FFD166',disc2:'#FF7A63',frame:'#3E4779'},d:{f:'#1D2244',link:'#A3AEFF'}},
  forest:{n:'Forest',l:{f:'#14493D',on:'#FFFFFF',om:'#BCD8CD',go:'#FFB184',gi:'#2A1408',link:'#14604E',base:'#4E8C79',mus:'#9CC8B7',p:'#FF9A5F',s:'#FFD6BC',shoe:'#FFF7EE',hair:'#08261F',disc:'#F3E4CB',disc2:'#FF9A5F',frame:'#33705F'},d:{f:'#103A31',link:'#8CD3BB'}},
  graphite:{n:'Graphite',l:{f:'#2C3038',on:'#FFFFFF',om:'#BEC4CF',go:'#FF8364',gi:'#260B03',link:'#B23A1B',base:'#6C7483',mus:'#B2B9C6',p:'#FF7350',s:'#FFC6B3',shoe:'#FFFFFF',hair:'#12141A',disc:'#8CB9E8',disc2:'#FF7350',frame:'#4C5361'},d:{f:'#2A2D35',link:'#FF9C82'}},
  chalk:{n:'Chalk',l:{f:'#E6EAF0',on:'#1A2130',om:'#505B70',go:'#D8321F',gi:'#FFFFFF',link:'#B62614',base:'#8792A6',mus:'#BAC3D2',p:'#E8432E',s:'#F5A99D',shoe:'#1A2130',hair:'#1A2130',disc:'#39455C',disc2:'#E8432E',frame:'#A9B3C4'},d:{f:'#262B35',on:'#FFFFFF',om:'#B9C1CF',go:'#FF6A55',gi:'#260703',link:'#FF9384',base:'#6A7488',mus:'#ABB5C6',p:'#FF5E47',s:'#FFBDB2',shoe:'#F1F3F7',hair:'#0F1219',disc:'#C9D1DE',disc2:'#FF5E47',frame:'#48505F'}},
  lilac:{n:'Lilac',l:{f:'#DDD5FB',on:'#22183F',om:'#574A80',go:'#4A2FBD',gi:'#FFFFFF',link:'#4A2FBD',base:'#8A79CF',mus:'#B7ABEC',p:'#FF6B3D',s:'#FFBE9F',shoe:'#22183F',hair:'#22183F',disc:'#4A2FBD',disc2:'#FF6B3D',frame:'#A99CDC'},d:{f:'#2B2150',on:'#FFFFFF',om:'#C6BBEE',go:'#C5B6FF',gi:'#1B1238',link:'#BFB0FF',base:'#7363B8',mus:'#B3A5EC',p:'#FF7F55',s:'#FFCBB4',shoe:'#FFFFFF',hair:'#120C28',disc:'#C5B6FF',disc2:'#FF7F55',frame:'#4F418A'}},
  berry:{n:'Berry',l:{f:'#5C1F44',on:'#FFFFFF',om:'#E8C3D7',go:'#FFC0CF',gi:'#350F25',link:'#8C2A64',base:'#A0608A',mus:'#DBA9C6',p:'#FFD27A',s:'#FFECC9',shoe:'#FFFFFF',hair:'#2B0B1F',disc:'#FFC0CF',disc2:'#FFD27A',frame:'#7F3D66'},d:{f:'#481A36',link:'#F0A3C8'}},
  blue:{n:'Blue',l:{f:'#1238CC',on:'#FFFFFF',om:'#C9D4FF',go:'#FFCF0D',gi:'#16171B',link:'#1238CC',base:'#6A84E8',mus:'#A9B9F6',p:'#FFCF0D',s:'#FFE99B',shoe:'#FFFFFF',hair:'#0A1A63',disc:'#FF3B47',disc2:'#FFCF0D',frame:'#4F6BE0'},d:{f:'#12309E',link:'#93ABFF'}}
};
const PAL0='dusk',palOf=()=>PALS[cfg().pal]?cfg().pal:PAL0,look=(k,dark)=>dark?{...PALS[k].l,...PALS[k].d}:PALS[k].l;
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),blend=(a,b,t)=>'#'+hx(a).map((q,i)=>Math.round(q+(hx(b)[i]-q)*t).toString(16).padStart(2,'0')).join('');
const isDark=()=>{const t=cfg().theme;if(t!=='auto')return t==='dark';const h=document.documentElement.dataset.theme;return h?h==='dark':matchMedia('(prefers-color-scheme:dark)').matches};
let SKIN=null;
function paint(k=palOf()){
  const a=look(k,0),b=look(k,1),r=document.documentElement.style,set=(n,f)=>{const x=f(a),y=f(b);r.setProperty('--'+n,x===y?x:`light-dark(${x},${y})`)};
  set('field',q=>q.f);set('on',q=>q.on);set('onm',q=>q.om);set('go',q=>q.go);set('goink',q=>q.gi);set('link',q=>q.link);set('hot',q=>q.p);
  // the clock on an iPhone is white, so light colour sets get the dark floor behind it
  const deepOf=q=>q.on==='#FFFFFF'?q.f:blend(blend(look(k,1).f,'#17181B',.55),'#000000',.12);set('strip',deepOf);
  for(const t of document.querySelectorAll('meta[name=theme-color]'))t.content=deepOf(isDark()?b:a);
  set('disc',q=>q.disc);set('disc2',q=>q.disc2);
  set('rod',q=>hx(q.f)[1]>150?q.hair:'#EEF0F4');set('mid',q=>q.s);
  set('idle',q=>q.on==='#FFFFFF'?blend(q.base,q.mus,.3):q.base);set('limb',q=>blend(q.base,q.f,.25));set('musc',q=>q.mus);
  [q=>q.p,q=>blend(q.p,q.s,.38),q=>blend(q.p,q.s,.75),q=>q.s,q=>blend(q.s,q.mus,.4)].forEach((f,i)=>set('h'+i,f));
  r.setProperty('--soft',`light-dark(${blend('#F3F3F2',a.link,.055)},${blend('#26282C',b.link,.06)})`);r.setProperty('--line',`light-dark(${blend('#DEDEDC',a.link,.09)},${blend('#383A40',b.link,.08)})`);
  const night=look(k,1);r.setProperty('--deep',blend(night.f,'#000000',.12));r.setProperty('--floor',blend(blend(night.f,'#17181B',.55),'#000000',.12));r.setProperty('--floorgo',night.p);specks(night);
  const dark=isDark();SKIN={id:k+(dark?1:0),...look(k,dark)};Figure.skin(SKIN);Still.skin(SKIN);
}
// specks in the rubber floor, fixed pattern
function specks(q){let r=7;const rnd=()=>(r=r*16807%2147483647)/2147483647,c=[q.base,q.go,'#E8E8E4',q.p,'#62656E'].map(x=>x.replace('#','%23'));
  document.documentElement.style.setProperty('--specks',`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150'%3E${Array.from({length:90},()=>`%3Crect x='${(rnd()*150).toFixed(1)}' y='${(rnd()*150).toFixed(1)}' width='${(1+rnd()*2.2).toFixed(1)}' height='${(1+rnd()*1.6).toFixed(1)}' fill='${c[rnd()*5|0]}' opacity='${(.25+rnd()*.5).toFixed(2)}' transform='rotate(${rnd()*90|0} 75 75)'/%3E`).join('')}%3C/svg%3E")`)}

/* small pictures of the exercises, drawn by the same figure as the animation and kept while the app is open */
const pics=new Map();let picQ=[];
class FigPic extends HTMLElement{connectedCallback(){if(!picQ.length)requestAnimationFrame(picRun);picQ.push(this)}}
const picKey=e=>[e.dataset.g||SKIN.id,e.dataset.m,e.dataset.p,e.dataset.s,cfg().sex].join('|');
function picRun(){const t=performance.now();while(picQ.length&&performance.now()-t<9){const e=picQ.shift();if(!e.isConnected)continue;const k=picKey(e);let c=pics.get(k);
    if(!c){const m=MOVES[e.dataset.m];c=document.createElement('canvas');c.width=c.height=168;Still.skin(e.dataset.g?GC[e.dataset.g].skin:SKIN);try{Still.still(c,m,m.loop?.12:.44,{p:e.dataset.p.split(' '),s:e.dataset.s.split(' '),female:cfg().sex==='f',pad:.09})}catch(x){}if(pics.size>220)pics.delete(pics.keys().next().value);pics.set(k,c)}
    const d=document.createElement('canvas');d.width=d.height=168;d.getContext('2d').drawImage(c,0,0);e.replaceChildren(d)}
  if(picQ.length)requestAnimationFrame(picRun)}
customElements.define('fig-pic',FigPic);

/* choosing colours */
const swatches=()=>{const c=palOf(),d=isDark();return `<div class="pals">${Object.keys(PALS).map(k=>{const q=look(k,d);return `<button data-a="pal" data-v="${k}" class="${k===c?'on':''}" aria-pressed="${k===c}"><i style="background:${q.f}"><u style="background:${q.mus}"></u><u style="background:${q.p}"></u><u style="background:${q.go}"></u></i>${PALS[k].n}</button>`}).join('')}</div>`};
A.pal=el=>{saveCfg({pal:el.dataset.v});paint();document.querySelectorAll('.pals button').forEach(b=>{const on=b.dataset.v===el.dataset.v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});refresh()};
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{paint();refresh()});
