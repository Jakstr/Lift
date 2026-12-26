// Things built on your own history: the year in review, plans from habits, gyms, quick logging.
const DAYN=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function slidesOf(r){
  const u=cfg().unit,st=M.st,S=[],top=r.fav.find(f=>f.x.c!=='cardio'),ms=Object.entries(r.mus).filter(([m])=>['chest','lats','upback','delts','reardelt','biceps','triceps','quads','hams','glutes','calves','abs','forearms'].includes(m)).sort((a,b)=>b[1]-a[1]),mx=ms.length?ms[0][1]:1;
  const y0=dnum(+new Date(r.y,0,1)),off=(new Date(r.y,0,1).getDay()+6)%7,len=dnum(+new Date(r.y+1,0,1))-y0;let k=0;
  S.push(`<div class="yr num">${r.y}</div><div class="ygrid" role="img" aria-label="${r.days.size} training days">${'<i class="no"></i>'.repeat(off)}${Array.from({length:len},(_,i)=>r.days.has(y0+i)?`<i class="x" style="--i:${k++}"></i>`:'<i></i>').join('')}</div><h1>${r.n} workouts</h1><p class="mut">${fx(r.per,1)} a week, ${fx(r.hours,0)} hours in all</p>`);
  if(r.vol>500){const t=toU(r.vol)>=1e4;S.push(`${weekBar(7,7,1)}<div class="hugen num" data-count="${t&&u==='kg'?toU(r.vol)/1000:toU(r.vol)}">0</div><h1>${t&&u==='kg'?'tonnes':u} lifted</h1><p class="mut">${likeA(r.vol)}</p>`)}
  if(top)S.push(`<div class="stage ob" data-tap="0" data-x="${esc(top.x.i)}"></div><h1>${esc(top.x.n.replace(/ \(.*/,''))}</h1><p class="mut">Your most trained exercise. ${top.s} sets on ${top.n} days.</p>`);
  if(r.gain){const g=r.gain;S.push(`<div class="hugen num">+${fx(g.k*100,0)}%</div><h1>${esc(g.x.n.replace(/ \(.*/,''))}</h1><div class="win" style="width:100%;color-scheme:light">${lineChart(g.h.map(h=>({t:h.t,v:toU(h.v)})),{fmt:v=>fx(v,1),label:u})}</div><p class="mut">Biggest jump. 1RM from about ${kgT(g.a,0)} to ${kgT(g.b,0)}.</p>`)}
  if(ms.length>2)S.push(`<div class="rbod">${bodies(m=>r.mus[m]?heat(r.mus[m]>mx*.7?0:r.mus[m]>mx*.45?1:r.mus[m]>mx*.25?2:r.mus[m]>mx*.1?3:4):null,1)}</div><h1>${MUS[ms[0][0]]} got the most</h1><p class="mut">${fx(ms[0][1],0)} sets. ${MUS[ms[ms.length-1][0]]} got the least, with ${fx(ms[ms.length-1][1],0)}.</p>`);
  const wm=Math.max(...r.wdN);S.push(`<div class="wdb">${r.wdN.map((n,i)=>`<div class="${i===r.wd?'on':''}"><b class="num">${n}</b><i style="--h:${n/wm*100}%;--i:${i}"></i><span>${DAYN[i][0]}</span></div>`).join('')}</div><h1>${DAYN[r.wd]} is your day</h1><p class="mut">Most often you start around ${String(r.hr).padStart(2,'0')}:00.${r.best>2?` You trained ${r.best} weeks in a row.`:''}</p>`);
  S.push(`<div class="slam">${plate(st.overall,170,1)}</div><h1>${r.prs} new records</h1><p class="mut">${[st.overall?'You are '+st.overall.name:'',r.news?r.news+' exercises you had never done before':'',r.km>=5?fx(r.km,0)+' km on foot or cardio':''].filter(Boolean).join('. ')}.</p>`);
  return S;
}
let rcT=0;
PAGES.recap=(p)=>{const r=p.r||(p.r=recap(p.y)),S=p.S||(p.S=slidesOf(r)),i=p.i||0,ys=years(),o=ys.find(y=>y<p.y);
  return `<div class="field intro rec"><div class="obtop"><button class="ib" data-a="close" aria-label="Close">${icon('close',26)}</button><div class="dots" role="img" aria-label="Page ${i+1} of ${S.length}">${S.map((_,j)=>`<i class="${j<=i?'on':''}"></i>`).join('')}</div><span class="ib"></span></div>
  <div class="obbody" data-k="r${i}"><div class="rcs" data-a="rcnext">${S[i]}</div><div class="row" style="gap:10px">${i?`<button class="btn" data-a="rcback" aria-label="Previous">${icon('back',24)}</button>`:''}<button class="btn go full huge sp" data-a="${i<S.length-1?'rcnext':o?'rcyear':'close'}" data-y="${o||''}">${i<S.length-1?'Next':o?'See '+o:'Done'}</button></div></div></div>`};
PAGES.recap.after=p=>{const i=p.props.i||0;if(p.shown===i)return;p.shown=i;
  const st=$('.stage',p.el);if(st){const x=exOf(st.dataset.x),m=moveOf(x);if(m)Figure.skin(SKIN);if(m)Figure.play(st,MOVES[m],{female:cfg().sex==='f',p:x.p,s:x.s});else st.innerHTML=bodies(exFill(x))}
  const h=$('[data-count]',p.el);if(h){const to=+h.dataset.count;if(calm())h.textContent=fx(to,0);else{const t0=performance.now();(function f(n){const k=Math.min(1,Math.max(0,(n-t0)/1500));h.textContent=fx(to*(1-(1-k)**4),0);if(k<1&&h.isConnected)requestAnimationFrame(f)})(t0)}}
  if(i===p.props.S.length-1)flecks(innerWidth/2,innerHeight*.35,80)};
const rcGo=d=>{const p=top_();if(p.name!=='recap')return;const n=(p.props.i||0)+d;if(n<0||n>=p.props.S.length)return;p.props.i=n;draw(p)};
A.rcnext=()=>rcGo(1);A.rcback=()=>rcGo(-1);
A.rcyear=el=>{const p=top_();p.props={y:+el.dataset.y};p.shown=null;draw(p)};
A.recap=el=>open('recap',{y:+el.dataset.y});
const recapCard=()=>{const y=years()[0],r=M.w.filter(w=>new Date(w.start).getFullYear()===y).length;return r>=10?`<button class="field rcc g-Cardio" data-a="recap" data-y="${y}"><span class="t"><b>Your ${y}</b><small>${r} workouts, one minute to look back</small></span><span class="playb">${icon('play',22)}</span></button>`:''};
const dustyList=()=>{const d=dusty();return d.length?`<section class="s">${secH('Worth bringing back')}${d.map(o=>`<button class="li" data-a="exercise" data-x="${esc(o.x.i)}">${thumb(o.x)}<span class="t"><b>${esc(o.x.n)}</b><small>Done ${o.n} times, last ${ago(o.last)}</small></span></button>`).join('')}</section>`:''};

/* plans from your own workouts */
const habitPart=()=>{const h=habits();return h.length?`<section class="s"><div class="row"><div class="sp"><h2>From your workouts</h2><p class="mut">What you keep coming back to</p></div><button class="btn go sm" data-a="addhabit">Add</button></div>${h.map(d=>`<div class="li">${mini(planG(d.ex),bodies(planFill(d.ex)))}<span class="t"><b>${d.n}</b><small>${d.ex.map(e=>exOf(e.x).n.replace(/ \(.*/,'')).join(', ')}</small></span></div>`).join('')}</section>`:''};
A.addhabit=()=>{const have=new Set(Store.list('templates').map(t=>t.name)),h=habits();h.forEach((d,i)=>Store.put('templates',uid(),{name:have.has(d.n)?d.n+' 2':d.n,at:Date.now()+i,ex:d.ex}));if(top_())close();else refresh();say(`${h.length} plans added`)};

/* gyms */
const gymSheet=o=>{const g=gyms();UI.gymFor=o;sheet('Where are you training?',`<p class="mut" style="margin-bottom:8px">Machines weigh differently from gym to gym. Last time and targets follow the one you pick.</p>${g.map(q=>`<button class="li" data-a="gymset" data-id="${esc(q.id)}"><span class="t"><b>${esc(q.n)}</b></span>${o.gym===q.id?icon('check'):''}</button>`).join('')}<button class="link" data-a="gymnew">${icon('plus',18)}New gym</button>`)};
A.gym=el=>gymSheet(ctx(el).o);
A.gymset=el=>{const o=UI.gymFor;if(o)o.gym=el.dataset.id;shut();const p=edPage();if(p){keep(p.props.mode);draw(p)}};
const gymForm=(id)=>{UI.gymId=id||null;const n=id?M.w.filter(w=>w.gym===id).length:0;sheet(id?'Edit gym':'New gym',`<label class="lab">Name<input class="in" id="gyn" autocomplete="off" value="${esc(id?gymName(id):'')}"></label>${id?`<p class="mut" style="margin-top:10px">${n} workouts</p>`:''}<button class="btn go full" style="margin-top:16px" data-a="gymok">Save</button>${id?`<button class="btn bad ghost full" data-a="gymrm">Remove gym</button>`:''}`)};
A.gymnew=()=>gymForm();A.gymed=el=>{UI.gymFor=null;gymForm(el.dataset.id)};A.gymadd=()=>{UI.gymFor=null;gymForm()};
A.gymok=()=>{const n=$('#gyn').value.trim();if(!n)return $('#gyn').focus();const id=UI.gymId||'g'+uid(),old=Store.item('gyms',id)||{};Store.put('gyms',id,{...old,n,at:old.at||Date.now()});const o=UI.gymFor;if(o){o.gym=id;UI.gymFor=null;shut();const p=edPage();if(p){keep(p.props.mode);draw(p)}}else{shut();changed()}};
A.gymrm=async()=>{const id=UI.gymId;if(await ask('Remove this gym?','The workouts stay. They only lose the label.',[['Keep it','no','go'],['Remove gym','yes','bad']])==='yes'){Store.del('gyms',id);changed()}};
const gymSettings=()=>{const g=gyms();return `<section class="s">${secH('Gyms',`<button class="link" data-a="gymadd">${icon('plus',18)}Add</button>`)}${g.length?g.map(q=>{const w=M.w.filter(z=>z.gym===q.id);return `<button class="li" style="min-height:58px" data-a="gymed" data-id="${esc(q.id)}"><span class="t"><b>${esc(q.n)}</b><small>${w.length} workouts${w.length?', last '+ago(w[w.length-1].start):''}</small></span>${icon('edit',18)}</button>`}).join(''):'<p class="mut">Train in more than one place? Add them, and last time follows the machines you are standing at.</p>'}</section>`};

/* a walk or some push ups, without starting a workout */
const QUICK=[['Walking_Outdoor','Walk'],['Pushups','Push ups']];
const quickRow=()=>`<div class="two2" style="margin-top:10px">${QUICK.map(([i,n])=>`<button class="btn" data-a="quick" data-x="${i}">${icon('plus',18)}${n}</button>`).join('')}</div>`;
A.quick=el=>{const x=exOf(el.dataset.x),l=(lastSets(x.i)||[{}])[0],d=x.t==='d';UI.qx=x.i;sheet(d?'Log a walk':'Log push ups',`<div class="${d?'two2':''}">${d?`<label class="lab">Distance (km)<input class="in" id="qa" inputmode="decimal" value="${l.d?fx(l.d):''}"></label><label class="lab">Minutes<input class="in" id="qb" inputmode="numeric" value="${l.t?Math.round(l.t/60):''}"></label>`:`<label class="lab">Reps<input class="in" id="qa" inputmode="numeric" value="${l.r||20}"></label>`}</div><p class="mut" style="margin:10px 0 14px">Counts as a training day in your streak.</p><button class="btn go full" data-a="quickok">Save</button>`)};
A.quickok=()=>{const x=exOf(UI.qx),a=num($('#qa').value),b=$('#qb')?num($('#qb').value):null,s={k:'n',ok:true};if(x.t==='d'){if(!a&&!b)return $('#qa').focus();if(a)s.d=a;if(b)s.t=b*60}else{if(!a)return $('#qa').focus();s.r=Math.round(a)}
  const end=Date.now(),start=end-(s.t?s.t*1000:12e4),id='w'+start.toString(36),before={streak:snapStreak()};Store.put(monthId(start),id,{name:x.t==='d'?'Walk':'Push ups',start,end,note:'',tpl:null,ex:[{x:x.i,sets:[s]}]});shut();changed();if(M.st.streak.day>before.streak.day)return open('summary',{id,before,S:['streak']});flecks(innerWidth/2,innerHeight*.4,50);say('Saved')};

/* month calendar on Progress, and the whole year behind it */
const byDay=()=>{const o=new Map();for(const w of M.w){const d=dnum(w.start);if(!o.has(d))o.set(d,[]);o.get(d).push(w)}return o};
const mFirst=()=>{const d=M.w.length?new Date(M.w[0].start):new Date();return d.getFullYear()*12+d.getMonth()},mNow=()=>{const d=new Date();return d.getFullYear()*12+d.getMonth()};
const mName=(k,o={month:'long',year:'numeric'})=>new Date(Math.floor(k/12),k%12,1).toLocaleDateString('en-GB',o);
const mCells=(k,cell)=>{const y=Math.floor(k/12),m=k%12,a=dnum(+new Date(y,m,1)),n=new Date(y,m+1,0).getDate(),off=(new Date(y,m,1).getDay()+6)%7;return '<span></span>'.repeat(off)+Array.from({length:n},(_,i)=>cell(a+i,i+1)).join('')};
const mStat=k=>{const id=`w-${Math.floor(k/12)}-${String(k%12+1).padStart(2,'0')}`;return M.w.filter(w=>monthId(w.start)===id)};
// the main muscle group of each day
const dayG=W=>{const o=new Map();for(const w of W)o.set(dnum(w.start),woG(w));return o};
function monthCal(){
  const k=UI.cal=Math.max(mFirst(),Math.min(mNow(),UI.cal??mNow())),days=M.st.days,td=dnum(Date.now()),W=mStat(k),dg=dayG(W),nd=new Set(W.map(w=>dnum(w.start))).size,h=W.reduce((a,w)=>a+Math.min(300,(w.end-w.start)/6e4),0)/60;
  return `<div class="mhead"><button class="ib" data-a="calgo" data-v="-1" aria-label="Previous month" ${k<=mFirst()?'disabled':''}>${icon('back',24)}</button><h2>${mName(k)}</h2><button class="ib flipx" data-a="calgo" data-v="1" aria-label="Next month" ${k>=mNow()?'disabled':''}>${icon('back',24)}</button></div>
  <div class="mgrid">${['M','T','W','T','F','S','S'].map(l=>`<b>${l}</b>`).join('')}${mCells(k,(d,n)=>{const c=days.get(d)||0;return c?`<button class="x g-${dg.get(d)} ${d===td?'td':''}" data-a="calday" data-v="${d}" aria-label="${n}, ${c} ${c===1?'workout':'workouts'}">${n}${c>1?`<i>${c}</i>`:''}</button>`:`<span class="${d===td?'td':''} ${d>td?'fu':''}">${n}</span>`})}</div>
  <div class="mleg">${Object.keys(GC).filter(g=>[...dg.values()].includes(g)).map(g=>`<span class="g-${g}"><i></i>${g}</span>`).join('')}</div>
  <p class="mut mfoot">${nd?`Trained ${nd} ${nd===1?'day':'days'}${h>=1?`, ${fx(h,0)} hours`:''}`:'No workouts this month'}</p>
  <button class="btn full" data-a="calyear">${icon('cal',20)}Whole year</button>`;
}
A.calgo=el=>{UI.cal+= +el.dataset.v;$('#mcal').innerHTML=monthCal()};
A.calday=el=>{const l=byDay().get(+el.dataset.v)||[];if(l.length===1)return open('workout',{id:l[0].id});sheet(dayDate(+el.dataset.v).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}),l.map(wRow).join(''))};
A.calyear=()=>open('year',{y:Math.floor(UI.cal/12)});
PAGES.year=({y})=>{const days=M.st.days,td=dnum(Date.now()),a=Math.floor(mFirst()/12),b=Math.floor(mNow()/12),W=M.w.filter(w=>new Date(w.start).getFullYear()===y),nd=new Set(W.map(w=>dnum(w.start))).size,dg=dayG(W);
  return bar('Whole year')+`<div class="wrap pb"><div class="mhead"><button class="ib" data-a="yrgo" data-v="-1" aria-label="Previous year" ${y<=a?'disabled':''}>${icon('back',24)}</button><h2>${y}</h2><button class="ib flipx" data-a="yrgo" data-v="1" aria-label="Next year" ${y>=b?'disabled':''}>${icon('back',24)}</button></div><p class="mut" style="text-align:center;margin-bottom:16px">Trained ${nd} days</p>
  <div class="ymon">${Array.from({length:12},(_,m)=>{const k=y*12+m,out=k<mFirst()||k>mNow(),n=new Set(mStat(k).map(w=>dnum(w.start))).size;return `<button data-a="calopen" data-v="${k}" ${out?'disabled':''} aria-label="${mName(k)}, ${n} days"><span class="row"><b class="sp">${mName(k,{month:'short'})}</b><span class="num mut">${n||''}</span></span><span class="mini">${mCells(k,d=>`<i class="${days.has(d)?'x g-'+dg.get(d):''} ${d===td?'td':''}"></i>`)}</span></button>`}).join('')}</div></div>`};
A.yrgo=el=>{const p=top_();p.props.y+= +el.dataset.v;draw(p)};
A.calopen=el=>{UI.cal=+el.dataset.v;close()};
