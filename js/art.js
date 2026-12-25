// Drawings: icons, body map, rank plates, barbells, charts, rubber flecks.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IC={even:'<path d="M5 9h14M5 15h14"/>',balance:'<path d="M12 4v16M8 20h8M4 7h16M4 7l-2.500 7h5zM20 7l-2.500 7h5z"/>',refresh:'<path d="M20 11a8 8 0 0 0-14.300-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14.300 4L20 15M20 20v-5h-5"/>',flat:'<path d="M3 17l5-6 4 3M12 14h9M18 11l3 3-3 3"/>',play:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',turn:'<path d="M4 12c0-2.500 3.600-4.500 8-4.500s8 2 8 4.500-3.600 4.500-8 4.500M12 16.500l3-2.700M12 16.500l3 2.700"/>',gear:'<path d="M10.11 5.16L10.38 2.54A9.6 9.6 0 0 1 13.62 2.54L13.89 5.16A7.1 7.1 0 0 1 15.50 5.82L17.54 4.16A9.6 9.6 0 0 1 19.84 6.46L18.18 8.50A7.1 7.1 0 0 1 18.84 10.11L21.46 10.38A9.6 9.6 0 0 1 21.46 13.62L18.84 13.89A7.1 7.1 0 0 1 18.18 15.50L19.84 17.54A9.6 9.6 0 0 1 17.54 19.84L15.50 18.18A7.1 7.1 0 0 1 13.89 18.84L13.62 21.46A9.6 9.6 0 0 1 10.38 21.46L10.11 18.84A7.1 7.1 0 0 1 8.50 18.18L6.46 19.84A9.6 9.6 0 0 1 4.16 17.54L5.82 15.50A7.1 7.1 0 0 1 5.16 13.89L2.54 13.62A9.6 9.6 0 0 1 2.54 10.38L5.16 10.11A7.1 7.1 0 0 1 5.82 8.50L4.16 6.46A9.6 9.6 0 0 1 6.46 4.16L8.50 5.82A7.1 7.1 0 0 1 10.11 5.16Z"/><circle cx="12" cy="12" r="3"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="M5 12.500l4.5 4.500L19 7.5"/>',back:'<path d="M15 5l-7 7 7 7"/>',close:'<path d="M6 6l12 12M18 6L6 18"/>',dots:'<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',timer:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.500v4l2.5 2M9.5 2.800h5"/>',flame:'<path d="M12 3c1 3.5 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2.2 1-3.8 2.2-5 .3 1.5 1 2.3 1.8 2.800C10.3 8.5 10.5 5.5 12 3z"/>',snow:'<path d="M12 3v18M4.2 7.500l15.6 9M19.8 7.500l-15.6 9M9.5 4.500L12 7l2.5-2.500M9.5 19.500L12 17l2.5 2.5"/>',home:'<path d="M4 11l8-7 8 7v9h-5.500v-5.500h-5V20H4z"/>',list:'<path d="M3 12h2.500M18.5 12H21M9 12h6"/><rect x="5.5" y="6.5" width="3.5" height="11" rx="1.2"/><rect x="15" y="6.5" width="3.5" height="11" rx="1.2"/>',rank:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.5 5M17 6h3c0 3-1 5-3.5 5M12 14v3.500M8.5 20.500h7"/>',chart:'<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>',up:'<path d="M12 19V6M6 11l6-6 6 6"/>',down:'<path d="M12 5v13M6 13l6 6 6-6"/>',trash:'<path d="M5 7h14M9.5 7V4.500h5V7M7 7l1 13h8l1-13"/>',swap:'<path d="M7 4L3.5 7.5 7 11M3.5 7.500H17M17 13l3.5 3.500L17 20M20.5 16.500H7"/>',link:'<path d="M9 8H7a4 4 0 0 0 0 8h2M15 8h2a4 4 0 0 1 0 8h-2M9 12h6"/>',note:'<path d="M5 4h14v16H5zM8.5 9h7M8.5 13h7M8.5 17h4"/>',bar:'<path d="M2 12h20"/><rect x="5" y="5" width="3" height="14" rx="1"/><rect x="16" y="5" width="3" height="14" rx="1"/>',warm:'<path d="M7 20c-2-3 2-5 0-8s2-5 0-8M12.5 20c-2-3 2-5 0-8s2-5 0-8M18 20c-2-3 2-5 0-8s2-5 0-8"/>',edit:'<path d="M5 19l1-4L16.5 4.500l3 3L9 18z"/>',cal:'<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10.500h16M8.5 3v4M15.5 3v4"/>',walk:'<circle cx="13" cy="4.500" r="1.800"/><path d="M12.500 9l-2 5.500 3.500 2.500 1 4M10.500 14.500L8 21M12.500 9l-4 2-.8 3M12.500 9l2.300 3 3 .8"/>',push:'<circle cx="19" cy="9.500" r="1.800"/><path d="M3 17.500l13-5.500M16 12v5.500M2 20.500h20"/>',scale:'<rect x="3.500" y="4" width="17" height="16" rx="4"/><path d="M8 10a5.500 5.500 0 0 1 8 0l-2.500 2.500h-3zM12 12.200V9.500"/>',pause:'<path d="M8.500 5.500v13M15.500 5.500v13"/>',pin:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/>',medal:'<circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 10L6 3h12l-2.5 7"/>',info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.800v.200"/>',file:'<path d="M6 3h8l4 4v14H6zM12 17v-6M9.5 13.500L12 11l2.5 2.5"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>'};
const icon=(n,s=22)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

/* body map. fill(m) returns {c:colour,o:opacity,cls} or null */
function bodySvg(side,fill,tap){
  const b=BODY[cfg().sex==='f'?'f':'m'][side];
  return `<svg class="body" viewBox="${b.vb}" role="img" aria-label="${side==='f'?'Front':'Back'} of the body">`+b.p.map(([m,d])=>{
    if(m==='_')return `<path d="${d}" class="limb"/>`;const f=fill(m)||{};
    return `<path d="${d}" class="mus ${f.cls||''}" data-m="${m}" ${tap?`data-a="muscle"`:''} style="${f.c?`fill:${f.c};`:''}${f.o!=null?`fill-opacity:${f.o};`:''}"/>`}).join('')+'</svg>';
}
const bodies=(fill,tap)=>`<div class="bodies">${bodySvg('f',fill,tap)}${bodySvg('b',fill,tap)}</div>`;
// Recolour an existing pair in place so the change animates.
function paintBody(el,fill){if(!el)return;for(const p of el.querySelectorAll('.mus')){const f=fill(p.dataset.m)||{};p.style.fill=f.c||'';p.style.fillOpacity=f.o??'';p.setAttribute('class','mus '+(f.cls||''))}}
// One ramp from full yellow down to pale blue. Solid steps, so nothing turns muddy on the blue field.
const RAMP=['var(--h0)','var(--h1)','var(--h2)','var(--h3)','var(--h4)'],heat=i=>({c:RAMP[Math.max(0,Math.min(4,i))],o:1});
// the front page map: ready, almost ready or resting, see state() in home.js
const readyFill=m=>{const s=muscleStates()[m];return s?{c:`var(--${s})`,o:1}:null};
const volFill=src=>m=>{const n=src[m]||0;return n<=0?null:heat(n>=12?0:n>=8?1:n>=4?2:n>=2?3:4)};
const hitFill=h=>m=>{const a=h[m];if(!a)return null;const f=a.plan?a.done/a.plan:0;return a.done>0?heat(f>=.99?0:f>=.5?1:2):{cls:'plan'}};
const exFill=x=>m=>x.p.includes(m)?heat(0):x.s.includes(m)?heat(3):null;
const rankFill=m=>{const r=M.st.musRank[m];return r?{c:r.color,o:1}:null};

/* rank plate */
const RIM=[[0,0],[0,0],[0,0],[1,18],[1.6,24],['p',8],['s',16,3],['s',12,6],['s',24,7]];
function rim(t){const [a,n,k]=RIM[t];let d='';if(a==='p'){for(let i=0;i<n;i++){const an=(i+.5)/n*6.28318;d+=(i?'L':'M')+(50+48.5*Math.cos(an)).toFixed(2)+' '+(50+48.5*Math.sin(an)).toFixed(2)}return d+'Z'}
  if(a==='s'){for(let i=0;i<n*2;i++){const an=i/(n*2)*6.28318-1.5708,r=i%2?48.5-k:48.5;d+=(i?'L':'M')+(50+r*Math.cos(an)).toFixed(2)+' '+(50+r*Math.sin(an)).toFixed(2)}return d+'Z'}
  if(!a)return 'M50 2a48 48 0 1 0 .01 0z';for(let i=0;i<144;i++){const an=i/144*6.28318,r=47-a+a*Math.cos(n*an);d+=(i?'L':'M')+(50+r*Math.cos(an)).toFixed(2)+' '+(50+r*Math.sin(an)).toFixed(2)}return d+'Z'}
const INK=['#fff','#fff','#23262D','#3A2A00','#05383A','#fff','#fff','#fff','#fff'];
function plate(r,size=44,big){
  if(!r)return `<svg class="plate" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="4" stroke-dasharray="7 8"/><circle cx="50" cy="50" r="9" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="4"/></svg>`;
  const t=r.tier,c=TIERS[t][2],n=r.div,ink=INK[t],u='g'+t;let s=`<path d="${rim(t)}" fill="url(#${u})"/>`;
  s+=`<circle cx="50" cy="50" r="${big?33:36}" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="2.5"/><circle cx="50" cy="50" r="${big?31:34}" fill="#000" fill-opacity=".16"/>`;
  if(t>=2){const k=t>=5?5:3;for(let i=0;i<k;i++){const a=i/k*6.28318-1.5708,w=t>=5?.32:.42;const P=(R,q)=>(50+R*Math.cos(a+q)).toFixed(1)+' '+(50+R*Math.sin(a+q)).toFixed(1);s+=`<path d="M${P(24.5,-w)}A24.5 24.5 0 0 1 ${P(24.5,w)}" stroke="#000" stroke-opacity=".34" stroke-width="7" stroke-linecap="round" fill="none"/>`}}
  s+=`<circle cx="50" cy="50" r="15.5" fill="#fff" fill-opacity=".9"/><circle cx="50" cy="50" r="15.5" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="1.5"/>`;
  for(let i=0;i<n;i++)s+=`<rect x="${50-(n*6-1.6)/2+i*6}" y="42" width="4.4" height="16" rx="1.6" fill="#16171B"/>`;
  if(big){const id='tp'+Math.random().toString(36).slice(2,7);s+=`<path id="${id}" d="M50 50m-37.2 0a37.2 37.2 0 1 1 74.4 0a37.2 37.2 0 1 1 -74.4 0" fill="none"/><text class="lett" fill="${ink}" font-size="8.5"><textPath href="#${id}" startOffset="25%" text-anchor="middle">${TIERS[t][0].toUpperCase()}</textPath></text><text class="lett" fill="${ink}" font-size="8.5"><textPath href="#${id}" startOffset="75%" text-anchor="middle">${TIERS[t][0].toUpperCase()}</textPath></text>`}
  return `<svg class="plate ${big?'big':''}" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="${esc(r.name)}">${s}</svg>`;
}
const DEFS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${TIERS.map((t,i)=>`<linearGradient id="g${i}" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="color-mix(in srgb,${t[2]} 72%,#fff)"/><stop offset=".45" stop-color="${t[2]}"/><stop offset="1" stop-color="color-mix(in srgb,${t[2]} 74%,#000)"/></linearGradient>`).join('')}</defs></svg>`;

/* the week as a loaded bar: one plate per workout */
const WK=['var(--disc)','var(--disc2)','var(--musc)','var(--disc)','var(--disc2)','var(--musc)','var(--disc)'];
function weekBar(done,goal,anim){
  const n=Math.max(goal,done),W=26,G=6,x0=96,hs=[86,86,86,74,62,52,46];let s=`<rect x="-20" y="45" width="${x0+8}" height="10" rx="2" fill="var(--musc)"/><rect x="${x0-24}" y="36" width="14" height="28" rx="3" fill="var(--rod)"/><rect x="${x0-10}" y="41" width="${Math.max(190,n*(W+G)+26)}" height="18" rx="4" fill="var(--rod)"/>`;
  for(let i=0;i<n;i++){const h=hs[Math.min(i,6)],x=x0+i*(W+G);s+=i<done?`<g class="${anim?'load':''}" style="--i:${i}"><rect x="${x}" y="${50-h/2}" width="${W}" height="${h}" rx="6" fill="${WK[i%7]}"/><rect x="${x+W-7}" y="${50-h/2+7}" width="3" height="${h-14}" rx="1.5" fill="#000" fill-opacity=".18"/></g>`:`<rect x="${x+1}" y="${50-h/2+1}" width="${W-2}" height="${h-2}" rx="6" fill="var(--field)" stroke="var(--on)" stroke-opacity=".6" stroke-width="2" stroke-dasharray="5 5"/>`}
  if(done>=goal){const x=x0+n*(W+G);s+=`<rect class="${anim?'load':''}" style="--i:${n}" x="${x}" y="33" width="12" height="34" rx="3" fill="var(--hot)"/>`}
  return `<svg class="wbar" viewBox="0 0 ${Math.max(300,x0+n*(W+G)+40)} 100" role="img" aria-label="${done} of ${goal} workouts this week">${s}</svg>`;
}
function barbell(side,bar){
  const H=p=>p>=20?92:p>=15?84:p>=10?74:p>=5?54:p>=2.5?42:32,B=p=>p>=20?24:p>=10?19:p>=5?15:11;let x=70,s='<rect x="0" y="47" width="70" height="8" fill="var(--steel)"/><rect x="52" y="38" width="12" height="26" rx="3" fill="var(--steel)"/>';
  let w=side.reduce((a,p)=>a+B(p)+3,0);s+=`<rect x="64" y="43" width="${Math.max(180,w+30)}" height="16" rx="3" fill="var(--steel)"/>`;
  side.forEach((p,i)=>{const h=H(p),b=B(p);s+=`<g class="load" style="--i:${i}"><rect x="${x}" y="${51-h/2}" width="${b}" height="${h}" rx="4" fill="${PCOL[p]||'#666'}" stroke="#000" stroke-opacity=".25"/></g>`;x+=b+3});
  return `<svg class="bb" viewBox="0 0 ${Math.max(270,x+40)} 102" role="img" aria-label="Plates on one side">${s}</svg>`;
}

/* charts: one series, one axis, tooltip on touch and hover */
const nice=(lo,hi)=>{if(lo===hi){lo-=1;hi+=1}const st=10**Math.floor(Math.log10((hi-lo)/3)),k=[1,2,2.5,5,10].map(m=>m*st).find(s=>(hi-lo)/s<=4)||st*10;const a=[];for(let v=Math.floor(lo/k)*k;v<=hi+k*.999;v+=k)a.push(+v.toFixed(6));return a};
const dT=(t,y)=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',...(y?{year:'numeric'}:{})});
function lineChart(pts,{fmt=v=>fx(v,1),goal,label=''}={}){
  if(!pts.length)return '';const W=640,H=250,L=52,R=16,T=16,B=30,vs=pts.map(p=>p.v).concat(goal!=null?[goal]:[]),tk=nice(Math.min(...vs),Math.max(...vs)),lo=tk[0],hi=tk[tk.length-1],t0=pts[0].t,t1=pts[pts.length-1].t,X=t=>t1===t0?(L+W-R)/2:L+(t-t0)/(t1-t0)*(W-L-R),Y=v=>T+(hi-v)/(hi-lo)*(H-T-B);
  let s=tk.map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="${L-8}" y="${Y(v)+6}" text-anchor="end" class="tick">${esc(fmt(v))}</text>`).join('');
  if(goal!=null)s+=`<line x1="${L}" x2="${W-R}" y1="${Y(goal)}" y2="${Y(goal)}" class="goal"/><text x="${W-R}" y="${Y(goal)-8}" text-anchor="end" class="tick strong">Goal ${esc(fmt(goal))}</text>`;
  s+=`<path d="${pts.map((p,i)=>(i?'L':'M')+X(p.t).toFixed(1)+' '+Y(p.v).toFixed(1)).join('')}" class="line"/>`;
  if(pts.length<=12)s+=pts.map(p=>`<circle cx="${X(p.t)}" cy="${Y(p.v)}" r="4.5" class="dot"/>`).join('');
  s+=`<text x="${L}" y="${H-6}" class="tick">${dT(t0,t1-t0>3e10)}</text>`+(t1!==t0?`<text x="${W-R}" y="${H-6}" text-anchor="end" class="tick">${dT(t1,t1-t0>3e10)}</text>`:'');
  return `<div class="chart" data-pts="${esc(JSON.stringify(pts.map(p=>[+X(p.t).toFixed(1),+Y(p.v).toFixed(1),fmt(p.v)+(label?' '+label:''),dT(p.t,1)])))}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart, latest ${esc(fmt(pts[pts.length-1].v))}">${s}<line class="cross" y1="${T}" y2="${H-B}"/></svg><div class="tip"></div></div>`;
}
function barChart(rows,{goal,fmt=v=>fx(v,0)}={}){
  const W=640,H=230,L=52,R=8,T=16,B=30,tk=nice(0,Math.max(1,goal||0,...rows.map(r=>r.v))),hi=tk[tk.length-1],Y=v=>T+(hi-v)/hi*(H-T-B),bw=(W-L-R)/rows.length,w=Math.min(34,bw-6);
  let s=tk.map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="${L-8}" y="${Y(v)+6}" text-anchor="end" class="tick">${esc(fmt(v))}</text>`).join('');
  rows.forEach((r,i)=>{const x=L+bw*i+(bw-w)/2,y=Y(r.v),h=H-B-y;if(r.v>0)s+=`<path class="bar ${r.now?'now':''}" d="M${x} ${H-B}V${y+Math.min(4,h)}q0-${Math.min(4,h)} ${Math.min(4,h)}-${Math.min(4,h)}h${w-2*Math.min(4,h)}q${Math.min(4,h)} 0 ${Math.min(4,h)} ${Math.min(4,h)}V${H-B}z"/>`;if(r.l)s+=`<text x="${x+w/2}" y="${H-6}" text-anchor="middle" class="tick">${esc(r.l)}</text>`});
  if(goal)s+=`<line x1="${L}" x2="${W-R}" y1="${Y(goal)}" y2="${Y(goal)}" class="goal"/>`;
  return `<div class="chart" data-pts="${esc(JSON.stringify(rows.map((r,i)=>[+(L+bw*(i+.5)).toFixed(1),+Y(r.v).toFixed(1),fmt(r.v),r.t])))}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart by week">${s}<line class="cross" y1="${T}" y2="${H-B}"/></svg><div class="tip"></div></div>`;
}
function chartMove(ch,cx){const svg=ch.querySelector('svg'),r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal,x=(cx-r.left)/r.width*vb.width,p=JSON.parse(ch.dataset.pts);let b=p[0];for(const q of p)if(Math.abs(q[0]-x)<Math.abs(b[0]-x))b=q;const l=ch.querySelector('.cross'),t=ch.querySelector('.tip');l.setAttribute('x1',b[0]);l.setAttribute('x2',b[0]);ch.classList.add('on');t.textContent='';const a=document.createElement('b');a.textContent=b[2];t.append(a,' '+b[3]);const px=b[0]/vb.width*r.width;t.style.left=Math.max(4,Math.min(r.width-t.offsetWidth-4,px-t.offsetWidth/2))+'px'}

/* flecks of gym floor rubber, thrown up when something heavy lands */
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function flecks(x=innerWidth/2,y=innerHeight*.4,n=110){
  if(calm())return;const c=document.createElement('canvas');c.className='flecks';c.width=innerWidth;c.height=innerHeight;document.body.append(c);const g=c.getContext('2d'),col=[SKIN.disc,SKIN.p,SKIN.go,SKIN.s,SKIN.mus];
  const P=Array.from({length:n},()=>{const a=Math.random()*6.28,v=4+Math.random()*11;return{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-6,s:3+Math.random()*7,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:col[Math.random()*5|0],k:3+(Math.random()*3|0)}});let f=0;
  (function t(){g.clearRect(0,0,c.width,c.height);for(const p of P){p.vy+=.42;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;g.fillStyle=p.c;g.beginPath();for(let i=0;i<p.k;i++){const a=p.r+i/p.k*6.28,q=p.s*(i%2?.75:1);g.lineTo(p.x+q*Math.cos(a),p.y+q*Math.sin(a))}g.fill()}if(++f<110)requestAnimationFrame(t);else c.remove()})();
}
