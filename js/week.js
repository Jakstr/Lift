// This workout against last time, the balance between muscle groups, and the week in review.

/* ---------- against last time ---------- */
// Only sets that are ticked off count, each against the same set last time. An extra set counts in full.
function versus(o,only){
  let d=0,n=0;o.ex.forEach((e,i)=>{if(only!=null&&i!==only)return;const x=exOf(e.x),l=lastSets(e.x,o.id,o.gym);if(!l||!'wba'.includes(x.t))return;let j=0;for(const s of e.sets){if(s.k==='w')continue;if(s.ok){const p=l[j];d+=setVol(x,s,M.bw)-(p?setVol(x,p,M.bw):0);n++}j++}});
  return n?{d:Math.round(d*10)/10,n}:null;
}
const vsChip=(v,a='vsinfo')=>v?`<button class="vs ${v.d>0?'up':v.d<0?'dn':''}" data-a="${a}" aria-label="${v.d>0?'Ahead of':v.d<0?'Behind':'Level with'} last time">${icon(v.d>0?'up':v.d<0?'down':'even',15)}<b class="num">${v.d?kgT(Math.abs(v.d),0):'Even'}</b></button>`:'';
A.vsinfo=()=>say('Kilos lifted, against the same sets last time');
const drawVs=c=>{if(c.m!=='active')return;const e=$('#vs',c.p.el);if(e)e.innerHTML=vsChip(versus(c.o))};

/* ---------- balance ---------- */
const BAL_DAYS=42,PUSH=['chest','delts','triceps'],PULL=['lats','upback','traps','reardelt','biceps'],LEG=['quads','hams','glutes','calves','adductors','abductors'];
// working sets by the muscle each exercise is mainly for, the last six weeks
function balance(){
  const from=Date.now()-BAL_DAYS*DAY,c={},W=M.w.filter(w=>w.start>from);let days=0;for(const w of W){let any=0;for(const e of w.ex){const x=exOf(e.x);if(x.c!=='strength'||!x.p.length)continue;const k=e.sets.filter(s=>s.k!=='w').length;c[x.p[0]]=(c[x.p[0]]||0)+k;any+=k}if(any)days++}
  if(days<6)return null;const sum=a=>a.reduce((s,m)=>s+(c[m]||0),0),push=sum(PUSH),pull=sum(PULL),legs=sum(LEG),up=push+pull,front=sum(['quads']),back=sum(['hams','glutes']);
  // lim: how lopsided it may be before it is worth a word. Legs are a third of the body's big work, so the middle is moved for them.
  const row=(id,a,b,A1,B1,ga,gb,mid,lo,hi,less,ms)=>{const t=a+b,p=t?a/t:.5;return{id,a,b,A:A1,B:B1,ga,gb,p,mid,off:t<12?0:p>hi?1:p<lo?-1:0,less,ms}};
  return[row('pp',push,pull,'Push','Pull','Chest','Back',.5,.4,.6,['Pull','Push'],[PULL,PUSH]),row('ul',up,legs,'Upper','Legs','Arms','Legs',.67,.5,.78,['Legs','Upper body'],[LEG,[...PUSH,...PULL]]),row('qh',front,back,'Front of thigh','Back of thigh','Shoulders','Core',.5,.35,.65,['The back of your thighs','The front of your thighs'],[['hams','glutes'],['quads']])];
}
const balWord=r=>!r.off?'Good balance':`${r.off>0?r.B:r.A} could use more`;
const balPart=()=>{const l=balance();return l?`<section class="s">${secH('Balance, six weeks')}${l.map(r=>`<button class="bal" data-a="bal" data-v="${r.id}" aria-label="${r.A} ${r.a} sets, ${r.B} ${r.b} sets. ${balWord(r)}"><span class="row"><b class="sp">${r.A} <span class="num mut">${r.a}</span></b><b><span class="num mut">${r.b}</span> ${r.B}</b></span><span class="blb" style="--p:${(r.p*100).toFixed(1)}%;--m:${r.mid*100}%"><i class="g-${r.ga}"></i><i class="g-${r.gb}"></i><u></u></span><small class="${r.off?'off':''}">${balWord(r)}</small></button>`).join('')}</section>`:''};
A.bal=el=>{const r=(balance()||[]).find(q=>q.id===el.dataset.v);if(!r)return;Store.ls.set('bal:'+r.id,Date.now());const k=r.off<0?1:0,ms=r.ms[k],gym=lastGym();
  const mine=Object.keys(M.st.exs).map(exOf).filter(x=>x.c==='strength'&&ms.includes(x.p[0])&&(!gym||!gymy(x)||M.st.exs[x.i].h.some(h=>h.g===gym))).sort((a,b)=>M.st.exs[b.i].n-M.st.exs[a.i].n),l=[];for(const x of mine)if(l.length<4&&l.filter(q=>q.p[0]===x.p[0]).length<2)l.push(x);
  const need=r.off>0?Math.ceil((r.a/r.mid-r.a-r.b)/6):r.off<0?Math.ceil((r.b/(1-r.mid)-r.a-r.b)/6):0;
  sheet(r.off?balWord(r):`${r.A} and ${r.B.toLowerCase()}`,`<p>${r.a} sets for ${r.A.toLowerCase()} and ${r.b} for ${r.B.toLowerCase()} the last six weeks.${need>0?` About ${need} more ${need===1?'set':'sets'} a week for ${r.less[k].toLowerCase()} evens it out.`:''}</p>${r.off&&l.length?`<h3 style="margin:16px 0 4px">What you already do for it</h3>${l.map(x=>`<button class="li" data-a="exercise" data-x="${esc(x.i)}">${thumb(x)}<span class="t"><b>${esc(x.n)}</b></span></button>`).join('')}`:''}<p class="mut" style="margin-top:14px;font-size:14px">A rule of thumb, counted by the main muscle of each exercise. Different goals call for different splits.</p>`);if(!UI.stack.length)refresh()};
// said once on the front page, then quiet for four weeks
const balNote=()=>{const r=(balance()||[]).find(q=>q.off&&Date.now()-(+Store.ls.get('bal:'+q.id)||0)>28*DAY);return r?`<div class="note g-Core"><span>${icon('balance',26)}</span><button class="nt" data-a="bal" data-v="${r.id}"><b>${balWord(r)}</b><small>${r.a} against ${r.b} sets in six weeks</small></button><button class="ib" data-a="balwait" data-v="${r.id}" aria-label="Hide for four weeks">${icon('close',20)}</button></div>`:''};
A.balwait=el=>{Store.ls.set('bal:'+el.dataset.v,Date.now());refresh()};

/* ---------- the week in review ---------- */
const thisWk=()=>wnum(dnum(Date.now())),wkFrom=w=>dayDate(weekStart(w)),wkSpan=w=>{const a=wkFrom(w),b=dayDate(weekStart(w)+6),m=d=>d.toLocaleDateString('en-GB',{month:'short'});return a.getMonth()===b.getMonth()?`${a.getDate()} to ${b.getDate()} ${m(b)}`:`${a.getDate()} ${m(a)} to ${b.getDate()} ${m(b)}`};
const wkOf=w=>{const L=M.w.filter(q=>wnum(dnum(q.start))===w);return{L,vol:L.reduce((a,q)=>a+q.$.vol,0),min:L.reduce((a,q)=>a+Math.min(300,(q.end-q.start)/6e4),0),sets:L.reduce((a,q)=>a+q.$.sets,0),prs:L.reduce((a,q)=>a+q.$.prEx,0),xp:L.reduce((a,q)=>a+q.$.xp,0),mus:(M.st.weeks.get(w)||{mus:{}}).mus}};
const wkNote=()=>{const w=thisWk()-1,s=wkOf(w);if(!s.L.length||+Store.ls.get('wkseen')>=w)return'';return `<div class="note wkn g-${mainOf(s.mus)||'Cardio'}"><button class="nt" data-a="week" data-v="${w}"><b>Your week is in</b><small>${s.L.length} ${s.L.length===1?'workout':'workouts'}${s.prs?`, ${s.prs} ${s.prs===1?'record':'records'}`:''}</small></button><span class="playb">${icon('play',20)}</span></div>`};
A.week=el=>{const w=+el.dataset.v;if(w===thisWk()-1)Store.ls.set('wkseen',w);open('week',{w})};
A.wkgo=el=>{const p=top_();p.props.w+= +el.dataset.v;p.ran=0;draw(p);layers();p.el.scrollTop=0};
function wkLine(a,b){ // one honest sentence about the week
  if(!a.L.length)return 'No workouts this week. It happens.';if(!b.L.length)return 'Back at it after a week off.';if(!a.vol||!b.vol)return `${a.L.length} workouts, against ${b.L.length} the week before.`;
  const k=Math.round((a.vol/b.vol-1)*100);return Math.abs(k)<4?'About as much as the week before.':k>0?`${k}% more than the week before.`:`${-k}% less than the week before.`;
}
PAGES.week=({w},pg)=>{
  const a=wkOf(w),b=wkOf(w-1),g=mainOf(a.mus)||'Cardio',s0=weekStart(w),dg=dayG(a.L),first=M.w.length?wnum(dnum(M.w[0].start)):w,now=thisWk();pg.strip=()=>GC[g].strip;
  const recs=a.L.flatMap(q=>[...new Set(q.$.prs.map(p=>p.x))].map(x=>({x:exOf(x),p:q.$.prs.find(p=>p.x===x&&p.k==='e1')||q.$.prs.find(p=>p.x===x)}))),ups=a.L.flatMap(q=>q.$.ups.filter(u=>u.from>=0)),seenX=new Set(),rec=recs.reverse().filter(r=>!seenX.has(r.x.i)&&seenX.add(r.x.i)).slice(0,5),t=toU(a.vol)>=1e4&&cfg().unit==='kg';
  const vs=(x,y,f)=>{const d=x-y;return b.L.length?`<em class="${d>0?'up':''}">${d?(d>0?'+':'−')+f(Math.abs(d)):'Same as before'}</em>`:''};
  return bar(w===now?'This week':w===now-1?'Last week':'Week in review',`<button class="ib" data-a="wkgo" data-v="-1" aria-label="Week before" ${w<=first?'disabled':''}>${icon('back',22)}</button><button class="ib flipx" data-a="wkgo" data-v="1" aria-label="Week after" ${w>=now?'disabled':''}>${icon('back',22)}</button>`,'on-field g-'+g)+`<div class="field g-${g} wkf"><div class="wrap"><p class="mut b">${wkSpan(w)}</p>
  <div class="hugen num" ${a.vol?`data-count="${t?toU(a.vol)/1000:toU(a.vol)}" data-dec="${t?1:0}"`:''}>${a.vol?(t?fx(toU(a.vol)/1000,1):fx(toU(a.vol),0)):a.L.length}</div><h1>${a.vol?(t?'tonnes':cfg().unit)+' lifted':a.L.length===1?'workout':'workouts'}</h1><p style="margin-top:6px">${wkLine(a,b)}</p>
  <div class="wkd">${['M','T','W','T','F','S','S'].map((l,i)=>{const q=dg.get(s0+i);return `<span><i class="${q?'x g-'+q:''}">${q?icon('check',18):''}</i>${l}</span>`}).join('')}</div>
  ${bodies(volFill(a.mus),1)}</div></div>
  <div class="wrap pb"><div class="wkt">${[['Workouts',a.L.length,vs(a.L.length,b.L.length,v=>v)],['Time',durT(a.min*6e4).replace(' min','m').replace(' h','h'),vs(a.min,b.min,v=>durT(v*6e4).replace(' min','m').replace(' h','h'))],['Sets',a.sets,vs(a.sets,b.sets,v=>v)],['XP',fx(a.xp,0),vs(a.xp,b.xp,v=>fx(v,0))]].map(([l,v,d],i)=>`<div class="tl g-${['Back','Legs','Arms','Shoulders'][i]}"><small>${l}</small><b class="num">${v}</b>${d}</div>`).join('')}</div>
  ${rec.length?`<section class="s">${secH(`${a.prs} ${a.prs===1?'record':'records'}`)}${rec.map(r=>`<button class="li" data-a="exercise" data-x="${esc(r.x.i)}">${thumb(r.x)}<span class="t"><b>${esc(r.x.n)}</b><small>${r.p.label}: ${bestText(r.x,r.p.k,r.p.v)}, was ${bestText(r.x,r.p.k,r.p.old)}</small></span></button>`).join('')}</section>`:''}
  ${ups.length?`<section class="s">${secH('Ranked up')}${ups.map(u=>`<button class="li" data-a="exercise" data-x="${esc(u.x)}">${plate(rankRP(u.to*100),50)}<span class="t"><b>${esc(exOf(u.x).n)}</b><small>${stepName(u.from)} to ${stepName(u.to)}</small></span></button>`).join('')}</section>`:''}
  ${a.L.length?`<section class="s">${secH('Workouts')}${a.L.map(wRow).join('')}</section>`:''}</div>`;
};
PAGES.week.after=p=>{if(p.ran||calm())return;p.ran=1;const h=$('[data-count]',p.el);if(!h)return;const to=+h.dataset.count,k=+h.dataset.dec,t0=performance.now();(function f(n){const q=Math.min(1,Math.max(0,(n-t0)/1100));h.textContent=(to*(1-(1-q)**4)).toLocaleString('en-US',{minimumFractionDigits:k,maximumFractionDigits:k});if(q<1&&h.isConnected)requestAnimationFrame(f)})(t0)};
