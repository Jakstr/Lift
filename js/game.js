// Seasons, the boss of the month, quest rewards and effects.
// Season points and damage are worked out from the workouts. Only what you win is saved, in the document "game".
const GAME0=dnum(+new Date(2026,11,25)),SETCAP=25;   // the day the new XP rules start, and how many sets a workout can earn from
const QXP=75,BXP=500,QHIT=.02;

/* ---------- seasons: a quarter each ---------- */
const LEAGUE=[['Bronze',0,'#C9824E'],['Silver',1800,'#A9B4C6'],['Gold',4000,'#F5B921'],['Platinum',7000,'#3FC7BE'],['Diamond',10500,'#8E7BFF'],['Legend',15000,'#FF6A3D']];
const LSTEP=LEAGUE.flatMap(([n,a,c],t)=>t===5?[{n,t,d:0,a,c}]:[0,1,2].map(i=>({n:n+' '+['III','II','I'][i],t,d:3-i,a:Math.round((a+(LEAGUE[t+1][1]-a)*i/3)/50)*50,c})));
const qOf=t=>{const d=new Date(t);return d.getFullYear()*4+(d.getMonth()/3|0)},qStart=q=>+new Date(Math.floor(q/4),q%4*3,1),qName=q=>['Winter','Spring','Summer','Autumn'][q%4]+' '+Math.floor(q/4),Q0=qOf(+new Date(2026,11,25));
function seasonAt(xp){let i=0;while(i+1<LSTEP.length&&xp>=LSTEP[i+1].a)i++;const s=LSTEP[i],n=LSTEP[i+1];return{...s,i,xp,next:n?n.a:0,pct:n?(xp-s.a)/(n.a-s.a):1}}
const won=()=>Store.list('game');
function seasonXp(q){let v=0;for(const w of M.w)if(qOf(w.start)===q)v+=w.$.xp;for(const g of won())if(g.xp&&qOf(g.at)===q)v+=g.xp;return v}
const daysTo=t=>Math.max(0,Math.ceil((dnum(t)-dnum(Date.now()))));
// a crest, so it is not mistaken for the plates that show how strong you are
function crest(s,size=64,cls=''){
  const c=s.c,d=blend(c,'#000000',.32),l=blend(c,'#FFFFFF',.35),k=blend(c,'#0B0D14',.74),sh='M40 5L70 15V41C70 58 56 69 40 76C24 69 10 58 10 41V15Z',id='c'+s.t;
  const wing=s.t>2?[-1,1].map(q=>`<g transform="translate(40 0) scale(${q} 1)"><path d="M27 24L${s.t>3?57:51} 13L49 28L${s.t>3?55:48} 29L46 41L49 43L29 57Z" fill="${d}"/><path d="M27 30L44 24L40 34L43 35L29 47Z" fill="${c}"/></g>`).join(''):'';
  const mark=s.t===5?`<path d="M22 50L19 27L31 37L40 21L49 37L61 27L58 50Z" fill="${l}"/><rect x="22" y="53" width="36" height="6" rx="2" fill="${l}"/>`:Array.from({length:4-s.d},(_,i)=>{const y=(s.d===1?27:s.d===2?33:38)+i*12;return `<path d="M24 ${y+9}L40 ${y}L56 ${y+9}V${y+17}L40 ${y+8}L24 ${y+17}Z" fill="${l}"/>`}).join('');
  return `<svg class="crest ${cls}" viewBox="-20 0 120 80" width="${size*1.5}" height="${size}" role="img" aria-label="${s.n}">${wing}<path d="${sh}" fill="${c}"/><path d="M40 5L70 15V41C70 58 56 69 40 76Z" fill="${d}"/><path d="M40 12L64 20V41C64 54 53 63 40 69C27 63 16 54 16 41V20Z" fill="${k}"/>${mark}</svg>`;
}

/* ---------- the boss of the month ---------- */
const BOSS=[['Boulderback','golem','#7D8AA6','#FFB13D'],['Rustjaw','disc','#C2582E','#FFE08A'],['Gripkraken','squid','#7A4FD0','#FFD166'],['Rackula','rack','#B3263F','#FFE3A3'],['Links','chain','#2E8C78','#FFD84D'],['Sunbell','bell','#E2762B','#FFF0A8'],
  ['Sandback','golem','#C39A56','#FF6A4D'],['Platejaw','disc','#3568C9','#FFD166'],['Inkgrip','squid','#1F7E99','#FF9A7A'],['Rackenstein','rack','#5B9440','#FFE45C'],['Rattlelink','chain','#A9762B','#FF5D4D'],['Frostbell','bell','#4E9BD6','#EAF7FF']];
const mkOf=t=>{const d=new Date(t);return d.getFullYear()*12+d.getMonth()},mkStart=k=>+new Date(Math.floor(k/12),k%12,1),B0=mkOf(+new Date(2026,11,25));
function boss(k=mkOf(Date.now())){
  const [name,art,c,e]=BOSS[k%12],sum={},cnt={};for(const w of M.w){const m=mkOf(w.start);if(m<k&&m>=k-3){sum[m]=(sum[m]||0)+w.$.dmg+w.$.crit;cnt[m]=(cnt[m]||0)+1}}
  // as tough as your own last three months, so it takes a normal month and a bit of effort
  // (the very first one came on 25 December and is smaller)
  const a=Object.keys(sum).filter(m=>cnt[m]>=4).map(m=>sum[m]),part=k===B0?.35:1,hp=Math.max(k===B0?15e3:2e4,Math.round((a.length?a.reduce((x,y)=>x+y,0)/a.length*1.2:4e4)*part/5000)*5000);
  const hits=M.w.filter(w=>mkOf(w.start)===k&&dnum(w.start)>=GAME0&&w.$.dmg>0).map(w=>({t:w.start,id:w.id,n:w.name,d:Math.round(w.$.dmg),c:Math.round(w.$.crit)}));
  for(const g of won())if(g.id[0]==='q'&&mkOf(g.at)===k)hits.push({t:g.at,n:g.t||'Quest',d:Math.round(hp*QHIT),c:0,q:1});
  hits.sort((x,y)=>x.t-y.t);let left=hp,at=0;for(const h of hits){h.from=left;left=Math.max(0,left-h.d-h.c);h.to=left;if(!left&&!at)at=h.t}
  return{k,name,art,c,e,hp,left,hits,at,dead:!left};
}
const dt=v=>{const u=toU(v);return cfg().unit==='kg'&&u>=1e4?fx(u/1000,1)+' t':fx(u,0)+' '+cfg().unit};
function bossArt(b,cls=''){
  const c=b.c,d=blend(c,'#0B0D14',.38),l=blend(c,'#FFFFFF',.3),k=blend(c,'#0B0D14',.8),e=b.e,w='#FFF8EA';
  const eye=(x,y,r,m=1)=>b.dead?`<path d="M${x-r*.8} ${y-r*.8}l${r*1.6} ${r*1.6}m0 ${-r*1.6}l${-r*1.6} ${r*1.6}" stroke="${k}" stroke-width="${r*.55}" stroke-linecap="round"/>`:`<g class="eye"><circle cx="${x}" cy="${y}" r="${r}" fill="${w}"/><circle cx="${x+m*r*.22}" cy="${y+r*.2}" r="${r*.45}" fill="${k}"/></g><path d="M${x-m*r*1.35} ${y-r*1.25}L${x+m*r*1.25} ${y-r*.35}" stroke="${k}" stroke-width="${r*.62}" stroke-linecap="round"/>`;
  const teeth=(x,y,W,n,h,up)=>Array.from({length:n},(_,i)=>`<path d="M${x+i*W/n} ${y}h${W/n}l${-W/n/2} ${up?-h:h}Z" fill="${w}"/>`).join('');
  const bell=(x,y,s=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-17" y="-3.500" width="34" height="7" rx="2" fill="${blend(k,'#FFFFFF',.55)}"/><rect x="-25" y="-13" width="12" height="26" rx="4" fill="${k}"/><rect x="13" y="-13" width="12" height="26" rx="4" fill="${k}"/></g>`;
  const A={
    bell:()=>`<g class="b1"><path d="M50 96C22 84 14 58 26 34C36 52 48 60 66 64ZM150 96C178 84 186 58 174 34C164 52 152 60 134 64Z" fill="${e}"/></g><path d="M70 80C54 14 146 14 130 80" fill="none" stroke="${d}" stroke-width="19"/><path d="M70 80C57 18 100 20 100 20" fill="none" stroke="${c}" stroke-width="19"/><circle cx="100" cy="116" r="54" fill="${c}"/><path d="M100 62A54 54 0 0 1 100 170Z" fill="${d}"/><path d="M58 82C74 60 126 60 142 82L134 96L125 84L115 100L104 84L92 102L82 85L72 97Z" fill="${e}"/>${eye(80,112,12)}${eye(120,112,12,-1)}<path d="M70 136C84 130 116 130 130 136C126 160 74 160 70 136Z" fill="${k}"/>${teeth(76,134,48,5,9)}`,
    golem:()=>`<g class="b1"><path d="M52 66L22 78L10 112L18 146L46 152L58 126L46 104L62 92Z" fill="${d}"/><path d="M148 66L178 78L190 112L182 146L154 152L142 126L154 104L138 92Z" fill="${d}"/><path d="M12 116L46 108L58 128L48 154L18 148Z" fill="${c}"/><path d="M188 116L154 108L142 128L152 154L182 148Z" fill="${c}"/></g><path d="M66 152L62 172H94L96 150ZM134 152L138 172H106L104 150Z" fill="${d}"/><path d="M48 78L76 58H124L152 78L144 134L118 158H82L56 134Z" fill="${c}"/><path d="M124 58L152 78L144 134L118 158H100V58Z" fill="${d}"/><path d="M62 82L80 96L74 112L88 126M136 92L122 106L130 122" fill="none" stroke="${e}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M70 26L92 12L122 16L136 40L126 66H78L64 48Z" fill="${l}"/><path d="M122 16L136 40L126 66H100V13Z" fill="${c}"/>${eye(86,40,9)}${eye(116,40,9,-1)}<path d="M82 56H120" stroke="${k}" stroke-width="6" stroke-linecap="round"/>`,
    disc:()=>`<path d="M62 146L52 172H82L86 152ZM138 146L148 172H118L114 152Z" fill="${k}"/><circle cx="100" cy="92" r="74" fill="${d}"/><circle cx="100" cy="92" r="64" fill="${c}"/><path d="M100 28A64 64 0 0 1 100 156Z" fill="${blend(c,d,.45)}"/><circle cx="100" cy="92" r="71" fill="none" stroke="${l}" stroke-width="3" stroke-dasharray="4 14"/>${eye(76,62,13)}${eye(124,62,13,-1)}<path d="M42 92C70 82 130 82 158 92C152 140 48 140 42 92Z" fill="${k}"/>${teeth(48,90,104,8,16)}${teeth(62,126,76,6,13,1)}<path d="M150 40L158 50L148 56L156 66" fill="none" stroke="${k}" stroke-width="4"/><circle cx="100" cy="37" r="6" fill="${e}"/>`,
    squid:()=>`<g fill="none" stroke-linecap="round" stroke-width="17"><g class="b1"><path d="M62 104C24 108 14 82 30 58" stroke="${d}"/><path d="M138 104C176 108 186 82 170 58" stroke="${d}"/></g><path d="M70 116C48 140 28 134 18 154" stroke="${c}"/><path d="M130 116C152 140 172 134 182 154" stroke="${c}"/><path d="M86 122C84 146 66 150 62 168" stroke="${l}"/><path d="M114 122C116 146 134 150 138 168" stroke="${d}"/></g><g class="b1">${bell(30,50,.95,-18)}${bell(170,50,.95,18)}</g><path d="M50 84C50 30 76 8 100 8C124 8 150 30 150 84C150 116 128 130 100 130C72 130 50 116 50 84Z" fill="${c}"/><path d="M100 8C124 8 150 30 150 84C150 116 128 130 100 130Z" fill="${d}"/><circle cx="74" cy="36" r="7" fill="${e}"/><circle cx="90" cy="24" r="4" fill="${e}"/><circle cx="128" cy="38" r="5" fill="${e}"/>${eye(78,76,14)}${eye(122,76,14,-1)}<path d="M82 108C90 100 110 100 118 108C112 120 88 120 82 108Z" fill="${k}"/>${teeth(87,105,26,3,8)}`,
    rack:()=>`<g class="b1"><rect x="6" y="66" width="188" height="8" rx="3" fill="${blend(k,'#FFFFFF',.55)}"/>${[[12,46],[24,38],[164,38],[176,46]].map(([x,y])=>`<rect x="${x}" y="${y}" width="11" height="${(70-y)*2}" rx="4" fill="${k}"/>`).join('')}</g><path d="M44 150H36V172H76V150ZM156 150H164V172H124V150Z" fill="${k}"/><rect x="46" y="16" width="22" height="146" rx="4" fill="${c}"/><rect x="132" y="16" width="22" height="146" rx="4" fill="${d}"/>${[88,104,120,136].map(y=>`<circle cx="57" cy="${y}" r="3.500" fill="${k}"/><circle cx="143" cy="${y}" r="3.500" fill="${k}"/>`).join('')}<path d="M40 8L66 24H134L160 8L152 60C140 72 124 76 100 76C76 76 60 72 48 60Z" fill="${c}"/><path d="M134 24L160 8L152 60C140 72 124 76 100 76V24Z" fill="${d}"/>${eye(80,44,11)}${eye(120,44,11,-1)}<path d="M66 84H134L126 124C112 134 88 134 74 124Z" fill="${k}"/>${teeth(70,83,60,3,22)}<path d="M80 122C92 114 108 114 120 122" fill="none" stroke="${e}" stroke-width="6" stroke-linecap="round"/>`,
    chain:()=>{const P=[[150,160,8],[118,164,0],[86,158,-14],[58,140,-52],[56,112,-104],[80,96,-160],[108,98,-188],[134,92,-222],[142,66,-264]];return P.map(([x,y,r],i)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-21" y="${i%2?-6:-12}" width="42" height="${i%2?12:24}" rx="${i%2?6:12}" fill="${i%2?d:'none'}" ${i%2?'':`stroke="${i<4?c:l}" stroke-width="8.500"`}/></g>`).join('')+`<g class="b1"><path d="M70 40C70 16 96 8 122 10C152 12 172 28 170 50C168 72 144 78 120 76C96 76 70 66 70 40Z" fill="${c}"/><path d="M122 10C152 12 172 28 170 50C168 72 144 78 120 76Z" fill="${d}"/>${eye(98,34,10)}${eye(130,34,10,-1)}<path d="M78 52C96 60 134 60 158 54C150 70 92 72 78 52Z" fill="${k}"/><path d="M90 55l12 2l-7 17ZM136 58l12-1l-4 17Z" fill="${w}"/><path d="M84 62C72 76 60 74 54 84M72 72L62 68" fill="none" stroke="${e}" stroke-width="5" stroke-linecap="round"/></g>`}
  };
  return `<svg class="bossv ${cls}" viewBox="0 0 200 180" role="img" aria-label="${b.name}"><ellipse cx="100" cy="172" rx="66" ry="7" fill="#0000" class="shd"/><g class="bob">${A[b.art]()}</g></svg>`;
}
const bossVars=b=>gVars(duo(deepen(b.c),b.e==='#EAF7FF'?'#9BE0FF':b.e,b.c));
const hpBar=(b,from)=>`<div class="hp" style="--p:${b.left/b.hp*100}%;--f:${(from??b.left)/b.hp*100}%"><u></u><i></i></div>`;

/* ---------- quests, chests and what you have won ---------- */
const FX={plates:['Plates','What you start with'],sparks:['Sparks','chest'],snow:['Snow','chest'],stars:['Stars','chest'],bubbles:['Bubbles','chest'],coins:['Coins','chest'],bolts:['Lightning','Beat your first boss'],embers:['Embers','Beat three bosses'],shock:['Shockwave','Reach level 55'],prism:['Prism','Reach level 75'],gold:['Gold rain','Finish a season in Diamond or higher']};
const hasFx=k=>{if(k==='plates')return true;const l=won(),nb=l.filter(g=>g.id[0]==='b').length;
  return k==='bolts'?nb>=1:k==='embers'?nb>=3:k==='shock'?M.st.level.l>=55:k==='prism'?M.st.level.l>=75:k==='gold'?l.some(g=>g.id[0]==='s'&&g.tier>=4):l.some(g=>g.fx===k)};
const fxNow=()=>{const k=cfg().fx;return k&&FX[k]&&hasFx(k)?k:'plates'};
const chests=()=>won().filter(g=>g.id[0]==='c'&&!g.open);
// Saves what has just been won. Runs after everything is worked out, and says whether there was anything new.
function gameSync(){
  if(!M.w.length)return false;let n=0;const has=id=>!!Store.item('game',id),now=Date.now(),put=(id,o)=>{Store.put('game',id,o);n++};
  const wk=wnum(dnum(now)),q=quests();q.forEach((o,i)=>{if(o.v>=o.g&&!has(`q${wk}-${o.id||i}`))put(`q${wk}-${o.id||i}`,{xp:QXP,at:now,t:o.t})});
  if(q.length>2&&q.every(o=>o.v>=o.g)&&!has('c'+wk))put('c'+wk,{at:now});
  const k=mkOf(now);for(const m of[k-1,k])if(m>=B0&&!has('b'+m)){const b=boss(m);if(b.dead)put('b'+m,{xp:BXP,at:Math.max(b.at,mkStart(m)),t:b.name})}
  return n>0;
}
const snapGame=()=>{const k=mkOf(Date.now()),b=boss(k);return{ids:won().map(g=>g.id),left:b.left,k,s:seasonAt(seasonXp(qOf(Date.now()))).i}};
A.chest=el=>{
  const g=chests()[0];if(!g)return;const lock=['sparks','snow','stars','bubbles','coins'].filter(k=>!hasFx(k)),xp=150+Math.floor(Math.random()*7)*25,f=lock.length&&(Math.random()<.5||lock.length===5)?lock[Math.random()*lock.length|0]:null;
  const {id,u,...o}=g;Store.put('game',id,{...o,at:Date.now(),open:true,xp,...(f?{fx:f}:{})});wake();
  sheet('Weekly chest',`<div class="chs">${chestArt()}<div class="loot"><b class="num">+${xp} XP</b>${f?`<p>New effect: <b>${FX[f][0]}</b></p>`:''}</div></div><button class="btn go full" data-a="${f?'usefx':'shutr'}" data-v="${f||''}">${f?'Use '+FX[f][0]:'Collect'}</button>${f?'<button class="btn full" style="margin-top:10px" data-a="shutr">Keep the one I have</button>':''}`);
  setTimeout(()=>{const c=$('.chs');if(!c)return;c.classList.add('op');beep([[523,0],[659,.1],[784,.2],[1046,.32]]);flecks(innerWidth/2,innerHeight*.62,80,f||fxNow())},calm()?0:700);changed();
};
A.shutr=()=>shut();A.usefx=el=>{saveCfg({fx:el.dataset.v});shut();changed();say(FX[el.dataset.v][0]+' is on')};
const chestArt=()=>`<svg class="chest" viewBox="0 0 140 120" aria-hidden="true"><g class="ray"><path d="M70 60L20 6H46ZM70 60L58 0H82ZM70 60L94 6H120Z" fill="#FFD84D" opacity=".55"/></g><g class="lid"><path d="M16 56C16 30 34 22 52 22H88C106 22 124 30 124 56Z" fill="#B9692F"/><path d="M88 22C106 22 124 30 124 56H98C98 40 96 28 88 22Z" fill="#8F4C1E"/><path d="M30 26H42V56H30ZM98 26H110V56H98Z" fill="#F2B72C"/></g><path d="M16 56H124V104C124 110 120 114 114 114H26C20 114 16 110 16 104Z" fill="#A5581F"/><path d="M98 56H124V104C124 110 120 114 114 114H98Z" fill="#7E4116"/><path d="M30 56H42V114H30ZM98 56H110V114H98Z" fill="#F2B72C"/><path d="M12 52H128V64H12Z" fill="#F2B72C"/><rect x="58" y="50" width="24" height="28" rx="6" fill="#FFE08A"/><circle cx="70" cy="62" r="4" fill="#5A2D0C"/><path d="M67.500 63h5l1.500 9h-8Z" fill="#5A2D0C"/></svg>`;

/* ---------- on the front page ---------- */
const seasonRow=()=>{const q=qOf(Date.now()),s=seasonAt(seasonXp(q)),n=daysTo(qStart(q+1));return `<button class="snr" data-a="season" style="--sc:${s.c}">${crest(s,54)}<span class="t"><span class="row"><b class="sp">${s.n}</b><small>${n} ${n===1?'day':'days'} left</small></span>${pbar(s.pct,s.c)}<small>${s.next?`${fx(s.next-s.xp,0)} XP to ${LSTEP[s.i+1].n}`:'Top of the season'}</small></span></button>`};
const bossCard=()=>{const b=boss(),n=daysTo(mkStart(b.k+1));return `<button class="field bcd ${b.dead?'dead':''}" style="${bossVars(b)}" data-a="boss">${bossArt(b)}<span class="t"><b>${b.name}</b>${b.dead?`<small>Beaten. The next one comes in ${n} ${n===1?'day':'days'}</small>`:`${hpBar(b)}<small class="num">${dt(b.left)} left, ${n} ${n===1?'day':'days'}</small>`}</span></button>`};
const gamePart=()=>M.w.length?`<section class="s" style="padding-top:18px"><div class="wrap">${bossCard()}${seasonRow()}</div></section>`:'';
const chestRow=q=>{const c=chests().length,n=q.filter(o=>o.v>=o.g).length,open=!!Store.item('game','c'+wnum(dnum(Date.now())))&&!c;return `<${c?'button':'div'} class="chr ${c?'rdy':''}" ${c?'data-a="chest"':''}>${chestArt()}<span class="t"><b>${c?'Your chest is ready':open?'Chest opened':'Weekly chest'}</b><small>${c?'Tap to open it':open?'A new one on Monday':`Finish all ${q.length} quests, ${n} done`}</small></span>${c?`<span class="btn go sm">Open</span>`:''}</${c?'button':'div'}>`};
A.season=()=>open('season');A.boss=()=>open('boss');A.effects=()=>open('effects');

/* ---------- pages ---------- */
PAGES.season=()=>{const now=Date.now(),q=qOf(now),s=seasonAt(seasonXp(q)),n=daysTo(qStart(q+1)),run=M.st.streak.day,bon=Math.min(25,run+(M.st.streak.trained?0:1)),first=M.w.length?qOf(M.w[0].start):q,past=[];for(let i=q-1;i>=first&&past.length<8;i--){const v=seasonXp(i);if(v)past.push([i,seasonAt(v)])}
  return `<div class="field rhero" style="${gVars(duo(deepen(s.c),s.c,s.c))}"><div class="wrap"><div class="row"><button class="ib" data-a="close" aria-label="Back">${icon('back',26)}</button><h2 class="sp">${qName(q)}</h2><span class="ib"></span></div><div class="slam">${crest(s,150)}</div><h1>${s.n}</h1>${pbar(s.pct,'var(--hot)')}<p class="num b">${s.next?`${fx(s.next-s.xp,0)} XP to ${LSTEP[s.i+1].n}`:'Top of the season'}</p><p class="mut">${n} ${n===1?'day':'days'} left. You start over on ${new Date(qStart(q+1)).toLocaleDateString('en-GB',{day:'numeric',month:'long'})}.</p></div></div>
  <div class="wrap pb"><section class="s">${secH('What gives XP')}<div class="xpl">${[['Turning up','100'],['Each set, up to '+SETCAP,'6'],['Each 1,000 kg lifted, up to 120 XP','5'],['Each lift with a record','30'],['Moving up a rank','25'],['Each quest',QXP],['Weekly chest','150 to 300'],['Beating the boss',BXP]].map(([a,b])=>`<div><span class="sp">${a}</span><b class="num">${b}</b></div>`).join('')}</div><div class="snr" style="--sc:var(--hot)">${`<span class="fl f${flameTier(run)}">${icon('flame',38)}</span>`}<span class="t"><b>${bon}% streak bonus</b><small>1% for each day in your streak, up to 25% on every workout</small></span></div></section>
  <section class="s">${secH('The ladder')}<div class="lds">${LEAGUE.map((l,t)=>`<div class="${t===s.t?'me':t>s.t?'fut':''}">${crest({...LSTEP[Math.min(15,t*3+2)],t,d:t===5?0:1,c:l[2],n:l[0]},46)}<b>${l[0]}</b><small class="num">${fx(l[1],0)}</small></div>`).join('')}</div></section>
  ${past.length?`<section class="s">${secH('Seasons before')}${past.map(([i,v])=>`<div class="li">${crest(v,44)}<span class="t"><b>${qName(i)}</b><small>${v.n}, ${fx(v.xp,0)} XP</small></span></div>`).join('')}</section>`:''}
  <section class="s"><button class="btn full" data-a="effects">${icon('gift',20)}Effects</button></section></div>`};
PAGES.boss=()=>{const b=boss(),n=daysTo(mkStart(b.k+1)),old=[];for(let k=b.k-1;k>=B0;k--)old.push(boss(k));
  return `<div class="field rhero" style="${bossVars(b)}"><div class="wrap"><div class="row"><button class="ib" data-a="close" aria-label="Back">${icon('back',26)}</button><h2 class="sp">${new Date(mkStart(b.k)).toLocaleDateString('en-GB',{month:'long'})}</h2><span class="ib"></span></div><button class="bpg" data-a="poke" aria-label="Poke ${b.name}">${bossArt(b)}</button><h1>${b.name}</h1>${hpBar(b)}<p class="num b">${b.dead?'Beaten':`${dt(b.left)} of ${dt(b.hp)} left`}</p><p class="mut">${b.dead?`You won ${BXP} XP. `:''}${n} ${n===1?'day':'days'} until the next boss.</p></div></div>
  <div class="wrap pb"><section class="s">${secH('How to hurt it')}<div class="xpl"><div><span class="sp">Every kilo you lift</span><b>1 damage</b></div><div><span class="sp">A lift with a record</span><b>Double</b></div><div><span class="sp">A finished quest</span><b class="num">${dt(b.hp*QHIT)}</b></div></div><p class="mut" style="margin-top:10px">Only the first ${SETCAP} sets of a workout count. The boss is as tough as your last three months.</p></section>
  <section class="s">${secH('Hits this month')}${[...b.hits].reverse().map(h=>`<${h.id?'button':'div'} class="li" ${h.id?`data-a="workout" data-id="${esc(h.id)}"`:''}><span class="t"><b>${esc(h.n)}</b><small>${ago(h.t)}${h.c?', '+dt(h.c)+' critical':''}</small></span><b class="num red">−${dt(h.d+h.c)}</b></${h.id?'button':'div'}>`).join('')||'<p class="mut">No hits yet. Your next workout lands the first one.</p>'}</section>
  ${old.length?`<section class="s">${secH('Bosses before')}<div class="obs">${old.map(o=>`<div>${bossArt({...o,dead:o.dead})}<b>${o.name}</b><small>${o.dead?'Beaten':'Got away with '+dt(o.left)}</small></div>`).join('')}</div></section>`:''}</div>`};
A.poke=el=>{const s=$('svg',el);s.classList.remove('hit');void s.getBoundingClientRect();s.classList.add('hit');const r=el.getBoundingClientRect();flecks(r.x+r.width/2,r.y+r.height*.5,16)};
PAGES.effects=()=>{const on=fxNow();return bar('Effects')+`<div class="wrap pb"><p class="mut" style="margin:6px 0 14px">They fly when you tick a set, break a record or finish. Tap to try one.</p><div class="fxs">${Object.keys(FX).map(k=>{const h=hasFx(k);return `<button data-a="fx" data-v="${k}" class="${k===on?'on':''} ${h?'':'lk'}" aria-pressed="${k===on}"><canvas width="264" height="190" data-fx="${k}"></canvas><b>${FX[k][0]}</b><small>${k===on?'In use':h?'Unlocked':FX[k][1]==='chest'?'In a weekly chest':FX[k][1]}</small></button>`}).join('')}</div></div>`};
PAGES.effects.after=p=>p.el.querySelectorAll('canvas[data-fx]').forEach(c=>{const g=c.getContext('2d');g.scale(2,2);fxDraw(g,fxMake(c.dataset.fx,66,52,20,.42,3),14)});
A.fx=el=>{const k=el.dataset.v,r=el.getBoundingClientRect();if(hasFx(k)){saveCfg({fx:k});changed();draw(top_())}flecks(r.x+r.width/2,r.y+r.height/2,40,k)};

/* ---------- after a workout ---------- */
function gameSum(id,before){const g=before.game;if(!g)return'';const b=boss(g.k),q=qOf(Date.now()),s=seasonAt(seasonXp(q)),w=M.w.find(x=>x.id===id),news=won().filter(x=>!g.ids.includes(x.id)),qs=news.filter(x=>x.id[0]==='q'),hit=g.left-b.left,up=s.i>g.s;
  return `${hit>0?`<div class="field bsum fd" style="--d:.45s;${bossVars(b)}" data-from="${g.left}" data-to="${b.left}">${bossArt({...b,dead:false},'w8')}<div class="t"><b>${b.name}</b>${hpBar({...b,left:g.left})}<small class="num">${dt(b.left)} left</small></div><span class="dmg num">−${dt(hit)}${w.$.crit?'<em>Critical hit</em>':''}</span></div>`:''}
  ${qs.length?`<div class="win fd" style="--d:.7s"><h2 style="padding-top:14px">${qs.length===1?'Quest done':'Quests done'}</h2>${qs.map(x=>`<div class="li"><span class="disc ok" style="width:44px;height:44px">${icon('check',22)}</span><span class="t"><b>${esc(x.t)}</b></span><b class="num">+${x.xp} XP</b></div>`).join('')}${chests().length?`<div style="padding-bottom:14px"><button class="btn go full" data-a="chest">Open your chest</button></div>`:''}</div>`:''}
  <div class="fd" style="--d:.95s;margin-top:16px"><div class="${up?'win ':''}"><div class="snr sm" style="--sc:${s.c}">${`<span class="${up?'slam':''}" style="--d:1.2s">${crest(s,58)}</span>`}<span class="t"><b>${up?'Season rank up: ':''}${s.n}</b>${pbar(s.pct,s.c)}<small>${s.next?`${fx(s.next-s.xp,0)} XP to ${LSTEP[s.i+1].n}`:'Top of the season'}${w.$.bonus?`, ${w.$.bonus} from your streak`:''}</small></span></div></div></div>`}
function gameHit(p){const c=$('.bsum',p.el);if(!c)return;const to=+c.dataset.to,b=boss(),svg=$('.bossv',c);setTimeout(()=>{if(!c.isConnected)return;c.classList.add('go');$('.hp',c).style.setProperty('--p',to/b.hp*100+'%');svg.classList.add('hit');beep([[110,0],[82,.09]]);const r=svg.getBoundingClientRect();if(r.top<innerHeight)flecks(r.x+r.width/2,r.y+r.height/2,to?26:90);if(!to)setTimeout(()=>{svg.classList.add('gone');$('.t b',c).textContent=b.name+' is beaten';$('.t small',c).textContent=`+${BXP} XP`;beep([[392,0],[523,.12],[659,.24],[784,.36],[1046,.5]])},650)},calm()?0:1500)}

/* ---------- a season has ended ---------- */
PAGES.seasonend=({q})=>{const s=seasonAt(seasonXp(q));return `<div class="field intro rec" style="${gVars(duo(deepen(s.c),s.c,s.c))}"><div class="obbody"><div class="rcs"><p class="mut b">${qName(q)} is over</p><div class="slam">${crest(s,170)}</div><h1>You finished in ${s.n}</h1><p class="mut">${fx(s.xp,0)} XP. The crest is yours to keep.${s.t>=4?' You also unlocked Gold rain.':''}</p></div><button class="btn go full huge" data-a="close">Start ${qName(qOf(Date.now()))}</button></div></div>`};
PAGES.seasonend.after=p=>{if(!p.ran){p.ran=1;setTimeout(()=>flecks(innerWidth/2,innerHeight*.4,120),500)}};
function seasonCheck(){const q=qOf(Date.now())-1;if(q<Q0||UI.stack.length||UI.cur||Store.item('game','s'+q))return false;const v=seasonXp(q);if(!v)return false;Store.put('game','s'+q,{at:qStart(q+1)-1,tier:seasonAt(v).t});derive();open('seasonend',{q});return true}

/* ---------- effects ---------- */
const flameTier=n=>n>=50?3:n>=25?2:n>=10?1:0;
function fxMake(k,x,y,n,v=1,dpr=1){const R=Math.random,P=[],T=6.283,add=o=>P.push({k,a:1,r:R()*T,vr:(R()-.5)*.3,...o}),burst=(s0,s1,up)=>{const a=R()*T,s=(s0+R()*(s1-s0))*v;return{x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-up*v}},col=a=>a[R()*a.length|0];
  if(k==='shock'){for(let i=0;i<Math.min(4,1+n/18);i++)add({x,y,vx:0,vy:0,s:4,d:i*7,c:col([SKIN.p,SKIN.go,SKIN.s]),w:7-i,gr:v})}
  if(k==='bolts')for(let i=0;i<Math.min(9,3+n/12);i++){const a=i/Math.min(9,3+n/12)*T+R()*.5,L=(70+R()*110)*v,pts=[[x,y]];for(let j=1;j<6;j++)pts.push([x+Math.cos(a)*L*j/5+(R()-.5)*26*v,y+Math.sin(a)*L*j/5+(R()-.5)*26*v]);add({pts,x,y,vx:0,vy:0,d:R()*10|0,c:col(['#FFE45C','#FFF6C9','#8FD0FF']),w:4*v+1})}
  const m=k==='shock'?n*.3:k==='bolts'?n*.4:n;for(let i=0;i<m;i++){
    if(k==='sparks'||k==='bolts')add({...burst(5,17,3),k:'sparks',s:2+R()*2,g:.22,f:.955,c:col(['#FFE45C','#FFB02E','#FF7A2E','#FFFFFF'])});
    else if(k==='snow')add({...burst(1,8,3),s:4+R()*6,g:.05,f:.94,c:col(['#FFFFFF','#CDEBFF','#9BD4FF']),sw:R()*T});
    else if(k==='stars')add({...burst(4,13,6),s:5+R()*8,g:.38,f:.985,c:col(['#FFD84D','#FFB02E','#FFF1B5'])});
    else if(k==='bubbles')add({...burst(1,8,1),s:4+R()*11,g:-.12,f:.95,c:col(['#7FD8FF','#A9F0E4','#C9B8FF']),sw:R()*T});
    else if(k==='coins')add({...burst(4,13,8),s:7+R()*4,g:.45,f:.99,c:'#F7BE2D',sp:R()*T});
    else if(k==='embers')add({...burst(1,7,2),s:2+R()*5,g:-.09,f:.95,c:col(['#FF5A2E','#FF9A3D','#FFD166']),sw:R()*T});
    else if(k==='prism')add({...burst(4,15,5),s:6+R()*9,g:.34,f:.985,c:`hsl(${R()*360} 90% 62%)`});
    else if(k==='gold')add({x:dpr===3?x+(R()-.5)*110:R()*innerWidth,y:dpr===3?y+(R()-.5)*70:-R()*innerHeight*.6,vx:(R()-.5)*1.5,vy:3+R()*3,s:4+R()*6,g:.02,f:1,c:col(['#FFD84D','#F2A92C','#FFF1B5']),sp:R()*T});
    else add({...burst(4,15,6),k:'plates',s:3+R()*7,g:.42,f:.985,c:col([SKIN.disc,SKIN.p,SKIN.go,SKIN.s,SKIN.mus]),e:3+(R()*3|0)});
  }
  if(dpr===3)for(const p of P)if(p.k!=='bolts'&&p.k!=='shock'&&k!=='gold'&&p.g!=null){const a=R()*T,q=Math.sqrt(R());p.x=x+Math.cos(a)*q*54;p.y=y+Math.sin(a)*q*36;p.s*=.85}return P}
function fxDraw(g,P,f){for(const p of P){const t=f-(p.d||0);if(t<0)continue;g.globalAlpha=Math.max(0,Math.min(1,(100-f)/28));g.fillStyle=g.strokeStyle=p.c;g.lineCap='round';g.lineJoin='round';const s=p.s;
    if(p.k==='shock'){g.globalAlpha*=Math.max(0,1-t/46);g.lineWidth=p.w*(p.gr<1?.6:1);g.beginPath();g.arc(p.x,p.y,(8+t*6.500*(p.gr<1?.55:1)),0,6.3);g.stroke();continue}
    if(p.k==='bolts'){if(t>15&&f!==14)continue;g.globalAlpha=t%5<3?1:.35;g.lineWidth=p.w;g.beginPath();p.pts.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke();continue}
    g.beginPath();
    if(p.k==='sparks'){g.lineWidth=s;g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*1.9,p.y-p.vy*1.9);g.stroke()}
    else if(p.k==='snow'){g.lineWidth=Math.max(1.2,s*.24);for(let i=0;i<3;i++){const a=p.r+i*1.047;g.moveTo(p.x-Math.cos(a)*s,p.y-Math.sin(a)*s);g.lineTo(p.x+Math.cos(a)*s,p.y+Math.sin(a)*s)}g.stroke()}
    else if(p.k==='bubbles'){g.lineWidth=2;g.arc(p.x,p.y,s,0,6.3);g.stroke();g.beginPath();g.arc(p.x-s*.35,p.y-s*.35,s*.18,0,6.3);g.fill()}
    else if(p.k==='embers'){g.globalAlpha*=.6+.4*Math.sin(f*.3+p.sw);g.arc(p.x,p.y,s,0,6.3);g.fill()}
    else if(p.k==='coins'){const q=Math.abs(Math.cos(p.sp+f*.16));g.ellipse(p.x,p.y,Math.max(1.2,s*q),s,0,0,6.3);g.fill();g.fillStyle='#FFE592';g.beginPath();g.ellipse(p.x,p.y,Math.max(.6,s*q*.6),s*.62,0,0,6.3);g.fill()}
    else if(p.k==='gold'){const q=Math.cos(p.sp+f*.12);g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillRect(-s*q/2,-s*.8,s*q,s*1.6);g.restore()}
    else if(p.k==='stars'){for(let i=0;i<10;i++){const a=p.r+i*.6283,q=i%2?s*.45:s;g.lineTo(p.x+q*Math.cos(a),p.y+q*Math.sin(a))}g.fill()}
    else{const e=p.k==='prism'?3:p.e;for(let i=0;i<e;i++){const a=p.r+i/e*6.28,q=s*(p.k==='plates'&&i%2?.75:1);g.lineTo(p.x+q*Math.cos(a),p.y+q*Math.sin(a))}g.fill()}
  }g.globalAlpha=1}
function flecks(x=innerWidth/2,y=innerHeight*.4,n=110,k){
  if(calm())return;const c=document.createElement('canvas'),q=Math.min(2,devicePixelRatio||1);c.className='flecks';c.width=innerWidth*q;c.height=innerHeight*q;document.body.append(c);const g=c.getContext('2d'),P=fxMake(k||fxNow(),x,y,n,n<30?.55:1.0001);let f=0;g.scale(q,q);
  (function t(){g.clearRect(0,0,innerWidth,innerHeight);for(const p of P){p.vy+=p.g||0;p.vx*=p.f||1;if((p.g||0)<.2)p.vy*=p.f||1;p.x+=p.vx+(p.sw!=null?Math.sin(f*.09+p.sw)*.8:0);p.y+=p.vy;p.r+=p.vr}fxDraw(g,P,n<30?f+30:f);if(++f<(n<30?70:100))requestAnimationFrame(t);else c.remove()})();
}
