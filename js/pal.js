// The themes. Each has a light look (l) and a dark look (d), and they colour the page, the cards and the bottom bar too.
// f field, on/om text on it, go main button with gi text, link text and lines on the page, base/mus body, p/s working muscles,
// disc plates, bg page, card buttons and cards, line dividers.
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),blend=(a,b,t)=>'#'+hx(a).map((q,i)=>Math.round(q+(hx(b)[i]-q)*t).toString(16).padStart(2,'0')).join('');
const lum=c=>hx(c).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0),contrast=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
// the clock on an iPhone is always white, so what lies behind it is as pale as it can be with the clock still readable
const clockBg=c=>{let q=c,i=0;while(contrast(q,'#FFFFFF')>3.4&&i++<60)q=blend(q,'#FFFFFF',.04);while(contrast(q,'#FFFFFF')<3.2&&i++<90)q=blend(q,'#000000',.04);return q};
const lightOf=({f,link,p,go,gi,tone=link,...o})=>{const on=blend(tone,'#0B0D14',.74),bg=blend(f,'#FFFFFF',.68);return{f,link,p,go,gi,on,om:blend(on,f,.24),base:blend(f,tone,.44),mus:blend(f,tone,.24),s:blend(p,f,.5),shoe:on,hair:on,disc:tone,disc2:p,frame:blend(f,tone,.34),bg,card:'#FFFFFF',line:blend(bg,on,.13),well:blend(bg,on,.08),pick:'#FFFFFF',nav:'#FFFFFF',...o,strip:clockBg(o.strip||link)}};
const darkOf=q=>{const bg=q.bg||blend('#141519',q.f,.24);return{on:'#FFFFFF',shoe:'#FFFFFF',bg,card:blend(bg,'#FFFFFF',.075),line:blend(bg,'#FFFFFF',.15),well:blend(bg,'#FFFFFF',.075),pick:bg,nav:blend(bg,'#000000',.3),strip:q.f,...q}};
const PALS={
  dusk:{n:'Dusk',l:lightOf({f:'#DCE1FC',link:'#3D4CC2',p:'#F2553A',go:'#FF8066',gi:'#2B0B04'}),
    d:darkOf({f:'#1D2244',om:'#BFC5E6',go:'#FF8066',gi:'#2B0B04',link:'#A3AEFF',base:'#5A659E',mus:'#A7B0DC',p:'#FF7A63',s:'#FFD59A',hair:'#0D1026',disc:'#FFD166',disc2:'#FF7A63',frame:'#3E4779'})},
  ocean:{n:'Ocean',l:lightOf({f:'#CBECEE',link:'#0B6470',p:'#EC4F35',go:'#0B7480',gi:'#FFFFFF'}),
    d:darkOf({f:'#0C3A45',om:'#B5DDE2',go:'#5FE0D6',gi:'#03282B',link:'#7CDDE0',base:'#3F7F8B',mus:'#93C9D0',p:'#FF8C6B',s:'#FFD0BF',hair:'#05222A',disc:'#5FE0D6',disc2:'#FF8C6B',frame:'#2B616D'})},
  sunset:{n:'Sunset',l:lightOf({f:'#FFDCC6',link:'#A2380F',tone:'#9A4A2A',p:'#D9265A',go:'#FF7A3D',gi:'#2E0E00'}),
    d:darkOf({f:'#4A1B35',om:'#F0C2CF',go:'#FFA14D',gi:'#331300',link:'#FFB27A',base:'#8F5573',mus:'#D3A0B6',p:'#FFA14D',s:'#FFDFB8',hair:'#220A18',disc:'#FF6F91',disc2:'#FFA14D',frame:'#6E3854'})},
  forest:{n:'Forest',l:lightOf({f:'#D3EADD',link:'#14604E',p:'#E4611F',go:'#FFA56F',gi:'#2A1408'}),
    d:darkOf({f:'#103A31',om:'#BCD8CD',go:'#FFB184',gi:'#2A1408',link:'#8CD3BB',base:'#4E8C79',mus:'#9CC8B7',p:'#FF9A5F',s:'#FFD6BC',shoe:'#FFF7EE',hair:'#08261F',disc:'#F3E4CB',disc2:'#FF9A5F',frame:'#33705F'})},
  blue:{n:'Blue',l:lightOf({f:'#D3DEFF',link:'#1238CC',p:'#F2600C',go:'#FFCF0D',gi:'#16171B'}),
    d:darkOf({f:'#12309E',om:'#C9D4FF',go:'#FFCF0D',gi:'#16171B',link:'#93ABFF',base:'#6A84E8',mus:'#A9B9F6',p:'#FFCF0D',s:'#FFE99B',hair:'#0A1A63',disc:'#FF3B47',disc2:'#FFCF0D',frame:'#4F6BE0'})},
  lilac:{n:'Lilac',l:lightOf({f:'#DDD5FB',link:'#4A2FBD',p:'#F25A2A',go:'#4A2FBD',gi:'#FFFFFF'}),
    d:darkOf({f:'#2B2150',om:'#C6BBEE',go:'#C5B6FF',gi:'#1B1238',link:'#BFB0FF',base:'#7363B8',mus:'#B3A5EC',p:'#FF7F55',s:'#FFCBB4',hair:'#120C28',disc:'#C5B6FF',disc2:'#FF7F55',frame:'#4F418A'})},
  berry:{n:'Berry',l:lightOf({f:'#F9D8E6',link:'#8C2A64',p:'#D9266B',go:'#B22F74',gi:'#FFFFFF'}),
    d:darkOf({f:'#481A36',om:'#E8C3D7',go:'#FFC0CF',gi:'#350F25',link:'#F0A3C8',base:'#A0608A',mus:'#DBA9C6',p:'#FFD27A',s:'#FFECC9',hair:'#2B0B1F',disc:'#FFC0CF',disc2:'#FFD27A',frame:'#7F3D66'})},
  sand:{n:'Sand',l:lightOf({f:'#EDE1CB',link:'#775014',tone:'#7A6238',p:'#CF4A22',go:'#DDA63C',gi:'#2B1B00'}),
    d:darkOf({f:'#3A3020',om:'#DCCFB6',go:'#E9BE6B',gi:'#2B1B00',link:'#E9C987',base:'#7C6C4E',mus:'#C2B190',p:'#FF8A5C',s:'#FFD6BF',hair:'#1A150C',disc:'#E9BE6B',disc2:'#FF8A5C',frame:'#5A4C34'})},
  volt:{n:'Volt',l:lightOf({f:'#E1F1B2',link:'#476200',tone:'#5B7020',p:'#E8502C',go:'#B5E32A',gi:'#1A2400'}),
    d:darkOf({f:'#23271C',om:'#C5CCB4',go:'#C8F04A',gi:'#1A2400',link:'#C8F04A',base:'#5E664C',mus:'#A3AC8C',p:'#C8F04A',s:'#EAF9B8',hair:'#0E1009',disc:'#F4F4F0',disc2:'#C8F04A',frame:'#454B37'})},
  graphite:{n:'Graphite',l:lightOf({f:'#DFE2E9',link:'#B23A1B',tone:'#4A5160',p:'#E8502C',go:'#FF8364',gi:'#260B03',strip:'#4A5160'}),
    d:darkOf({f:'#2A2D35',om:'#BEC4CF',go:'#FF8364',gi:'#260B03',link:'#FF9C82',base:'#6C7483',mus:'#B2B9C6',p:'#FF7350',s:'#FFC6B3',hair:'#12141A',disc:'#8CB9E8',disc2:'#FF7350',frame:'#4C5361'})},
  chalk:{n:'Chalk',l:lightOf({f:'#E9EDF3',link:'#B62614',tone:'#5A6B8A',p:'#E8432E',go:'#D8321F',gi:'#FFFFFF',bg:'#FFFFFF',card:'#F0F3F7',strip:'#B62614'}),
    d:darkOf({f:'#262B35',om:'#B9C1CF',go:'#FF6A55',gi:'#260703',link:'#FF9384',base:'#6A7488',mus:'#ABB5C6',p:'#FF5E47',s:'#FFBDB2',shoe:'#F1F3F7',hair:'#0F1219',disc:'#C9D1DE',disc2:'#FF5E47',frame:'#48505F'})},
  midnight:{n:'Midnight',l:lightOf({f:'#F1F1F4',link:'#2450D8',tone:'#55585F',p:'#2F6BFF',go:'#16171B',gi:'#FFFFFF',bg:'#FFFFFF',card:'#F3F3F6',strip:'#16171B'}),
    d:darkOf({f:'#000000',bg:'#000000',nav:'#000000',om:'#B4B7C0',go:'#FFFFFF',gi:'#0B0C0F',link:'#8FB5FF',base:'#4A4D55',mus:'#9EA2AD',p:'#4D8DFF',s:'#B5D0FF',hair:'#2A2C31',disc:'#FFFFFF',disc2:'#4D8DFF',frame:'#3A3D44'})}
};
const PAL0='dusk',palOf=()=>PALS[cfg().pal]?cfg().pal:PAL0,look=(k,dark)=>dark?PALS[k].d:PALS[k].l;
const isDark=()=>{const t=cfg().theme;if(t!=='auto')return t==='dark';const h=document.documentElement.dataset.theme;return h?h==='dark':matchMedia('(prefers-color-scheme:dark)').matches};
let SKIN=null;
function paint(k=palOf()){
  const a=look(k,0),b=look(k,1),r=document.documentElement.style,set=(n,f)=>{const x=f(a),y=f(b);r.setProperty('--'+n,x===y?x:`light-dark(${x},${y})`)};
  set('field',q=>q.f);set('on',q=>q.on);set('onm',q=>q.om);set('go',q=>q.go);set('goink',q=>q.gi);set('link',q=>q.link);set('hot',q=>q.p);
  set('strip',q=>q.strip);for(const t of document.querySelectorAll('meta[name=theme-color]'))t.content=(isDark()?b:a).strip;
  for(const n of ['bg','card','line','well','pick','nav'])set({card:'soft',nav:'navbg'}[n]||n,q=>q[n]);
  set('disc',q=>q.disc);set('disc2',q=>q.disc2);
  set('rod',q=>hx(q.f)[1]>150?q.hair:'#EEF0F4');set('mid',q=>q.s);
  set('idle',q=>q.on==='#FFFFFF'?blend(q.base,q.mus,.3):blend(q.base,q.mus,.45));set('limb',q=>blend(q.base,q.f,.25));set('musc',q=>q.mus);
  [q=>q.p,q=>blend(q.p,q.s,.38),q=>blend(q.p,q.s,.75),q=>q.s,q=>blend(q.s,q.mus,.4)].forEach((f,i)=>set('h'+i,f));
  r.setProperty('--deep',blend(b.f,'#000000',.12));
  const dark=isDark();document.documentElement.dataset.look=dark?'dark':'light';SKIN={id:k+(dark?1:0),...look(k,dark)};Figure.skin(SKIN);Still.skin(SKIN);
}
/* small pictures of the exercises, drawn by the same figure as the animation and kept while the app is open */
const pics=new Map();let picQ=[];
class FigPic extends HTMLElement{connectedCallback(){if(!picQ.length)requestAnimationFrame(picRun);picQ.push(this)}}
const picKey=e=>[e.dataset.g?e.dataset.g+isDark():SKIN.id,e.dataset.m,e.dataset.p,e.dataset.s,cfg().sex].join('|');
function picRun(){const t=performance.now();while(picQ.length&&performance.now()-t<9){const e=picQ.shift();if(!e.isConnected)continue;const k=picKey(e);let c=pics.get(k);
    if(!c){const m=MOVES[e.dataset.m];c=document.createElement('canvas');c.width=c.height=168;Still.skin(e.dataset.g?GC[e.dataset.g].skin:SKIN);try{Still.still(c,m,m.loop?.12:.44,{p:e.dataset.p.split(' '),s:e.dataset.s.split(' '),female:cfg().sex==='f',pad:.09})}catch(x){}if(pics.size>220)pics.delete(pics.keys().next().value);pics.set(k,c)}
    const d=document.createElement('canvas');d.width=d.height=168;d.getContext('2d').drawImage(c,0,0);e.replaceChildren(d)}
  if(picQ.length)requestAnimationFrame(picRun)}
customElements.define('fig-pic',FigPic);

/* choosing colours */
const swatches=()=>{const c=palOf(),d=isDark();return `<div class="pals">${Object.keys(PALS).map(k=>{const q=look(k,d);return `<button data-a="pal" data-v="${k}" class="${k===c?'on':''}" aria-pressed="${k===c}"><i style="background:${q.bg};--ed:${q.line}"><s style="background:${q.f}"><u style="background:${q.mus}"></u><u style="background:${q.p}"></u></s><em style="background:${q.go}"></em></i>${PALS[k].n}</button>`}).join('')}</div>`};
A.pal=el=>{saveCfg({pal:el.dataset.v});paint();document.querySelectorAll('.pals button').forEach(b=>{const on=b.dataset.v===el.dataset.v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});refresh()};
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{paint();refresh()});
