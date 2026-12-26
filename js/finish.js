// After a workout: the streak, the workout in numbers, every exercise, and what it earned. One screen each.
const snapStreak=()=>{const s=M.st.streak;return{day:s.day,trained:s.trained,bestD:s.bestD}};
const FLAMES=[10,25,50];

/* ---------- one exercise in a finished workout ---------- */
function exCard(w,i,open){
  const e=w.ex[i],x=exOf(e.x),H=(M.st.exs[x.i]||{h:[]}).h,mine=H.map((h,n)=>n).filter(n=>H[n].id===w.id),nth=w.ex.slice(0,i).filter(q=>q.x===e.x&&q.sets.some(s=>s.k!=='w')).length,at=mine[nth],h=H[at],first=mine[0],prev=first>0?H[first-1]:null;
  const rk=w.$.rk[x.i],a=rk&&rankOf(rk.a),b=rk&&rankOf(rk.b),up=!!(b&&a&&b.step>a.step),pts=b?b.rp-(a?a.rp:0):0,W='wba'.includes(x.t),val=v=>W?kgT(v,1):x.t==='r'?v+' reps':x.t==='t'?secT(v):fx(v)+' km';
  const d=h&&prev?h.v-prev.v:0,big=Math.abs(d)>(W?.05:1e-6),prs=w.$.prs.filter(p=>p.x===x.i),ps=prev?prev.sets.filter(s=>s.k!=='w'):[];let n=0,m=0;
  const line=!b?'':up?`${a.name} to <b>${b.name}</b>`:!a?`First rank: <b>${b.name}</b>`:`${b.name}${pts>0?`, <b>+${pts} points</b>`:''}`;
  return `<div class="exc" style="--gc:${GC[exGroup(x)].c};--i:${i}"><button class="row" data-a="exercise" data-x="${esc(x.i)}">${thumb(x)}<span class="t"><b>${esc(x.n)}</b>${h?`<small class="num">${h.sets.length} ${h.sets.length===1?'set':'sets'}, best ${setText(x,h.s||h.sets[0])}</small>`:''}</span>${b?`<span class="${up||!a?'slam':''}" style="--d:${.35+i*.12}s">${plate(b,54)}</span>`:''}</button>
  ${b?`${up||!a?`<span class="upb">${icon('up',16)}${up?'Rank up':'New rank'}</span>`:''}<div class="pbar gain" style="--f:${(up||!a?0:a.pct)*100}%;--p:${b.pct*100}%"><i></i><u></u></div><p class="exl"><span>${line}</span><span>${b.next?nextText(x,rk.b,b):'Top of the ladder'}</span></p>`:''}
  ${h?`<p class="exl v"><span>${W?'1RM':x.t==='d'?'Distance':'Best'} <b class="num">${val(h.v)}</b></span>${prev?`<span class="vs ${big?d>0?'up':'dn':''}">${icon(big?d>0?'up':'down':'even',15)}<b class="num">${big?val(Math.abs(d)):'Same as last time'}</b></span>`:'<span>First time</span>'}</p>`:''}
  ${prs.map(p=>`<p class="exr">${pico('cup','#D9304A',26)}<span>${p.label}: <b class="num">${bestText(x,p.k,p.v)}</b>, was ${bestText(x,p.k,p.old)}</span></p>`).join('')}${e.note?`<p class="mut" style="margin-top:8px">${esc(e.note)}</p>`:''}
  <details ${open?'open':''}><summary class="link">All sets</summary><ol>${e.sets.map(s=>{const q=s.k==='w'?null:ps[m++];return `<li class="num"><b>${s.k&&s.k!=='n'?KN[s.k]:++n}</b><span>${setText(x,s)}</span><small>${q?'Last time '+setText(x,q):s.k==='w'?'Warm-up':''}</small></li>`}).join('')}</ol></details></div>`;
}
const exCards=(w,open)=>`<div class="excs">${w.ex.map((e,i)=>exCard(w,i,open)).join('')}</div>`;

/* ---------- the four screens ---------- */
const FIN={
  streak(w,{streak:o}){
    const s=M.st.streak,to=s.day,from=o.day,up=to>from,t0=flameTier(from),t1=flameTier(to),nx=FLAMES.find(n=>n>to),pv=[...FLAMES].reverse().find(n=>n<=to)||0,by=s.by==null?'':s.by-s.today===1?'tomorrow':s.by===s.today?'today':dayDate(s.by).toLocaleDateString('en-GB',{weekday:'long'}),long=to>o.bestD&&o.bestD>0;
    return `<div class="fsk ${up?'grow':''}"><div class="ffl"><i></i><i></i><span class="n">${flameArt(210,t1)}</span>${up?`<span class="o">${flameArt(210,t0,!from)}</span>`:''}</div><div class="fnum num" role="img" aria-label="Streak ${to}"><span class="n">${to}</span>${up?`<span class="o">${from}</span>`:''}</div>
    <h1 class="fx1">${up?to===1?'Your streak has started':'Your streak goes up':'Today already counts'}</h1><p class="mut fx1">${up&&t1>t0&&from?'You lit a new flame. ':''}${by?`Train by ${by} to keep it.`:''}</p></div>
    <div class="sd fsd fx2">${streakDays(up?s.today:null)}</div>
    <div class="facts fx2 ff2"><div><b class="num">${s.bestD}</b><small>${long?'Your longest yet':'Longest streak'}</small></div><div><b class="num">+${Math.min(25,to)}%</b><small>XP on every workout</small></div></div>
    ${nx?`<div class="snr fx2" style="--sc:var(--hot)">${flameArt(50,flameTier(nx))}<span class="t"><b>${nx-to} ${nx-to===1?'day':'days'} to the next flame</b>${pbar((to-pv)/(nx-pv),'var(--hot)')}</span></div>`:''}
    ${cfg().weekGoal?`<div class="fx2">${weekBar(s.done,s.goal,1)}</div>`:''}`},
  work(w){
    const i=w.$,ups=i.ups.filter(q=>q.from>=0).length,more=M.w.filter(q=>q.$.vol>i.vol).length+1,nth=['','','2nd ','3rd ','4th ','5th '][more];let dv=0,has=0;
    for(const id of new Set(w.ex.map(e=>e.x))){const H=(M.st.exs[id]||{h:[]}).h,k=H.findIndex(h=>h.id===w.id);if(k>0){has=1;dv+=H.filter(h=>h.id===w.id).reduce((a,h)=>a+h.vol,0)-H[k-1].vol}}
    const u=toU(Math.abs(dv)),F=[[durT(w.end-w.start),'Time'],[i.sets,i.sets===1?'Set':'Sets'],[fx(i.reps,0),'Reps'],[i.prEx,i.prEx===1?'Lift with a record':'Lifts with a record'],[ups,ups===1?'Exercise ranked up':'Exercises ranked up'],...(has&&i.vol?[[`${dv<-.5?'−':'+'}${fx(u,0)} ${cfg().unit}`,'Against last time']]:i.dist?[[fx(i.dist)+' km','Distance']]:[])];
    return `<h1 class="fd">Workout ${i.no} done</h1><p class="mut fd" style="--d:.1s">${esc(w.name)}${gymName(w.gym)?', '+esc(gymName(w.gym)):''}</p>
    <div class="hugen num fd" style="margin-top:14px;--d:.2s" id="huge" data-to="${i.vol?toU(i.vol):i.reps}">${fx(i.vol?toU(i.vol):i.reps,0)}</div><p class="fd" style="--d:.25s;font-size:18px;font-weight:700">${i.vol?`${cfg().unit} lifted. ${likeA(i.vol)}${M.w.length>9&&more<6?` Your ${nth}biggest workout.`:''}`:'reps in all.'}</p>
    <div class="facts six fd" style="--d:.35s">${F.map(([v,l])=>`<div><b class="num">${v}</b><small>${l}</small></div>`).join('')}</div>
    <h2 class="fd" style="--d:.45s;margin:20px 0 12px">Muscles</h2><div class="fd finm" style="--d:.5s">${bodies(volFill(i.mus),1)}</div><div class="fd finh" style="--d:.55s">${hitList(Object.fromEntries(Object.entries(i.mus).map(([m,v])=>[m,{plan:v,done:v}])),12).replace(/>[\d.]+\/([\d.]+)</g,'>$1<').replace(/--p:100%/g,(k=>()=>`--p:${k.shift()}%`)((a=>a.map(v=>v/a[0]*100))(Object.values(i.mus).sort((a,b)=>b-a).slice(0,12))))}</div>`},
  ex(w){
    const u=w.$.ups.filter(q=>q.from>=0).length,f=w.$.ups.length-u,r=w.$.prEx;
    return `<h1 class="fd">${u?`${u} ${u===1?'exercise':'exercises'} ranked up`:f?`${f} new ${f===1?'rank':'ranks'}`:'Your exercises'}</h1><p class="mut fd" style="--d:.1s;margin-bottom:14px">${r?`Records in ${r} ${r===1?'lift':'lifts'}`:u||f?'':'No rank ups this time. The bars show how close you are.'}</p>${exCards(w)}`},
  win(w,before,p){
    const i=w.$,st=M.st,l=st.level,lup=l.l>before.lvl,nb=st.badges.filter(b=>b.ok&&!before.badges.includes(b.n)),ov=st.overall&&(!before.overall||st.overall.step>before.overall.step),mu=Object.keys(st.musRank).filter(m=>before.mus[m]!=null&&st.musRank[m].step>before.mus[m]),t=w.tpl&&Store.item('templates',w.tpl),same=t&&JSON.stringify(woPlan(w).ex)===JSON.stringify(t.ex);
    return `<h1 class="fd">${lup?`Level up: ${l.l}`:'What you earned'}</h1>
    <div class="fd" style="--d:.1s;margin-top:14px"><div class="row"><span class="${lup?'slam':''}" style="--d:.4s">${levelArt(l.l,58)}</span><h2 class="sp">Level ${l.l}</h2><b class="num" style="font-size:20px">+${i.xp} XP</b></div><div class="pbar" id="xpbar" style="--p:0%;--c:var(--go)" data-to="${l.left/l.need*100}"><i></i></div><p class="mut">${fx(l.need-l.left,0)} XP to level ${l.l+1}</p></div>
    <ul class="xpb fd" style="--d:.2s">${i.xpb.map(([n,v])=>`<li><span>${n}</span><b class="num">+${v}</b></li>`).join('')}</ul>
    ${gameSum(w.id,before)}
    ${ov?`<div class="win fd" style="--d:.8s"><div class="li"><span class="slam" style="--d:1s">${plate(st.overall,78)}</span><span class="t"><b>Overall rank: ${st.overall.name}</b><small>${before.overall?'Up from '+before.overall.name:'All five placement lifts are in'}</small></span></div></div>`:''}
    ${mu.length?`<div class="win fd" style="--d:.9s"><h2 style="padding-top:14px">${mu.length===1?'Muscle ranked up':'Muscles ranked up'}</h2>${mu.map(m=>`<div class="li"><span class="slam" style="--d:1.1s">${plate(st.musRank[m],54)}</span><span class="t"><b>${MUS[m]}</b><small>${stepName(before.mus[m])} to ${st.musRank[m].name}</small></span></div>`).join('')}</div>`:''}
    ${nb.length?`<div class="win fd" style="--d:1s"><h2 style="padding-top:14px">New ${nb.length===1?'badge':'badges'}</h2>${nb.map(b=>`<div class="li"><span class="slam" style="--d:1.2s">${badgeArt(b,66)}</span><span class="t"><b>${b.n}</b><small>${b.d}</small></span></div>`).join('')}</div>`:''}
    <div style="display:grid;margin-top:18px">${t&&!same?`<button class="btn full" data-a="uptpl" data-id="${esc(w.id)}">Update the plan with these sets</button>`:!t?`<button class="btn full" data-a="wo2tpl" data-id="${esc(w.id)}">Save as a plan</button>`:''}</div>`}
};
PAGES.summary=(q,p)=>{const w=M.w.find(z=>z.id===q.id);if(!w)return bar('Workout');const S=q.S||(q.S=['streak','work','ex','win']),k=q.i||0,end=k===S.length-1;
  return `<div class="field fin"><div class="obtop"><button class="ib" data-a="close" aria-label="Close">${icon('close',26)}</button>${S.length>1?`<div class="dots" role="img" aria-label="Page ${k+1} of ${S.length}">${S.map((_,j)=>`<i class="${j<=k?'on':''}"></i>`).join('')}</div><span class="ib"></span>`:''}</div>
  <div class="wrap finb ${p.shown===k?'still':''} fin-${S[k]}">${FIN[S[k]](w,q.before,p)}</div>
  <div class="finn"><div class="wrap row">${k?`<button class="btn" data-a="finback" aria-label="Previous">${icon('back',24)}</button>`:''}<button class="btn go huge sp" data-a="${end?'close':'finnext'}">${end?'Done':'Next'}</button></div></div></div>`};
const finGo=d=>{const p=top_();if(!p||p.name!=='summary')return;const n=(p.props.i||0)+d;if(n<0||n>=p.props.S.length)return;p.props.i=n;draw(p);p.el.scrollTop=0};
A.finnext=()=>finGo(1);A.finback=()=>finGo(-1);
const countUp=(h,to,ms=1200)=>{const t0=performance.now();(function f(n){const k=Math.min(1,Math.max(0,(n-t0)/ms));h.textContent=fx(to*(1-(1-k)**4),0);if(k<1&&h.isConnected)requestAnimationFrame(f)})(t0)};
PAGES.summary.after=p=>{
  const q=p.props,k=q.i||0,w=M.w.find(z=>z.id===q.id),x=$('#xpbar',p.el),again=p.shown===k;if(!w)return;
  if(p.shown==null)$('#toast').innerHTML='';p.shown=k;
  if(again||calm()){if(x)x.style.setProperty('--p',x.dataset.to+'%');const b=$('.bsum',p.el);if(b){$('.hp',b).style.setProperty('--p',b.dataset.to/boss(q.before.game.k).hp*100+'%')}return}
  const later=(ms,f)=>setTimeout(()=>{if(p.el.isConnected&&(q.i||0)===k&&top_()===p)f()},ms),n=q.S[k];
  if(n==='streak'&&$('.grow',p.el))later(1050,()=>{const r=$('.ffl',p.el).getBoundingClientRect();flecks(r.x+r.width/2,r.y+r.height*.55,90);beep([[440,0],[554,.1],[659,.2],[880,.32]]);try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}});
  if(n==='work'){const h=$('#huge',p.el);countUp(h,+h.dataset.to)}
  if(n==='ex'&&w.$.ups.length)later(650,()=>{flecks(innerWidth/2,innerHeight*.3,90);beep([[523,0],[659,.12],[784,.24],[1046,.36]])});
  if(n==='win'){later(450,()=>x.style.setProperty('--p',x.dataset.to+'%'));gameHit(p,1100);if(M.st.level.l>q.before.lvl)later(700,()=>flecks(innerWidth/2,innerHeight*.25,70))}
};
