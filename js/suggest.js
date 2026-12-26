// The suggested workout, lifts that stand still, and the small notices on the front page.

/* ---------- suggested workout ---------- */
// how ready a muscle is, from days since it last got real work
const readyOf=m=>{const o=M.st.mus[m];if(!o||!o.last)return 1.1;return[0,.25,.65,1,1.05,1.1][Math.min(5,dnum(Date.now())-dnum(o.last))]};
const lastGym=()=>{const w=M.w.filter(q=>q.gym).pop();return w&&gymName(w.gym)?w.gym:null};
// your kinds of day (push, pull, legs and so on), the most rested first
function dayTypes(){
  const a=M.w.filter(w=>w.ex.filter(e=>exOf(e.x).c==='strength').length>=3).slice(-45),by={};
  a.forEach((w,i)=>{const n=dayName(w.ex),t=by[n]||(by[n]={n,k:0,mus:{},ex:new Map(),len:[]}),wt=1+2*i/a.length;t.k++;t.len.push(w.ex.length);for(const m in w.$.mus)t.mus[m]=(t.mus[m]||0)+w.$.mus[m];
    w.ex.forEach((e,j)=>{const o=t.ex.get(e.x)||{id:e.x,wt:0,pos:0,n:0};o.wt+=wt;o.n++;o.pos+=j/w.ex.length;t.ex.set(e.x,o)})});
  const l=Object.values(by).filter(t=>t.k>=3&&t.n!=='Workout'),mx=Math.max(1,...l.map(t=>t.k));
  for(const t of l){let s=0,n=0;for(const m in t.mus){s+=t.mus[m]*readyOf(m);n+=t.mus[m]}t.rest=n?s/n:0;t.score=t.rest*(.7+.3*t.k/mx)}
  return l.sort((p,q)=>q.score-p.score);
}
const ONE=new Set(['forearms','calves','abs','obliques','traps','neck','lowback']);
function poolOf(types,type,gym){ // exercises you do on that kind of day, best first
  const now=Date.now(),t=types.find(q=>q.n===type);if(!t)return[];const own=[...t.ex.values()],usual=own.filter(o=>o.n>=Math.max(2,t.k*.2));
  return(usual.length>=5?usual:own).map(o=>{const x=exOf(o.id),s=M.st.exs[o.id];if(!s||x.c!=='strength'||x.t==='d'||!x.p.length||now-s.last>120*DAY)return null;
    if(gym&&gymy(x)&&!s.h.some(h=>h.g===gym))return null;const r=x.p.reduce((a,m)=>a+readyOf(m),0)/x.p.length;return{id:o.id,x,pos:o.pos/o.n,score:o.wt*r}}).filter(o=>o&&o.score>0).sort((a,b)=>b.score-a.score);
}
function pickFor(types,type,size,gym){
  const n={},out=[],pool=poolOf(types,type,gym);
  for(const lim of [0,1])for(const o of pool){if(out.length>=size)break;if(out.includes(o))continue;const m=o.x.p[0];if((n[m]||0)>=(ONE.has(m)?1:2)+lim)continue;n[m]=(n[m]||0)+1;out.push(o)}
  return out.sort((a,b)=>a.pos-b.pos).map(o=>o.id);
}
const sizeOf=(t,k)=>{const l=[...t.len].sort((a,b)=>a-b),n=Math.max(5,Math.min(8,l[l.length>>1]));return k==='s'?Math.max(3,n-2):k==='l'?Math.min(10,n+2):n};
// last time's sets with today's target in place of the top one
function sugSets(id,gym){
  const x=exOf(id),h=lastH(id,null,gym),c=coach(id,gym),src=h?h.sets.slice(0,5):[],P=stuckPlan(id);if(!src.length)return[{},{},{}];
  const k=x.t==='w'?s=>(s.w||0)*1e3+(s.r||0):s=>s.r||s.t||0;let top=0;src.forEach((s,i)=>{if(k(s)>=k(src[top]))top=i});
  return src.map((s,i)=>{const o={};for(const f of 'wrt')if(s[f]!=null)o[f]=s[f];if(!c)return o;
    if(i===top){for(const f of 'wrt')if(c[f]!=null)o[f]=c[f]}
    else if(P&&c.plan&&o.w&&c.last.w){if(o.w>=c.last.w*.95){o.w=c.w;o.r=c.r}else if(P.mode!=='heavy')o.w=nearW(id,o.w*c.w/c.last.w)}return o});
}
const minPerSet=()=>{const a=M.w.filter(w=>w.$.sets>=8&&w.end-w.start>12e5&&w.end-w.start<9e6).slice(-20);return a.length?a.reduce((s,w)=>s+(w.end-w.start)/6e4,0)/a.reduce((s,w)=>s+w.$.sets,0):3.2};
const TYG={Push:'Chest',Pull:'Back',Legs:'Legs'},sugG=(s,ex)=>TYG[s.type]||planG(ex);
let SG=null; // {type,size,ex,gym}: stays put until you train or change it
function suggestion(){
  if(M.w.length<6)return null;const key=M.w.length+'|'+dnum(Date.now())+'|'+M.w[M.w.length-1].start;if(SG&&SG.key===key)return SG;
  const types=dayTypes(),gym=lastGym(),t=types[0];if(!t)return null;const ex=pickFor(types,t.n,sizeOf(t,'n'),gym);return ex.length>=3?SG={key,types,gym,type:t.n,size:'n',ex}:null;
}
const sugEx=s=>s.ex.map(id=>({x:id,sug:1,sets:sugSets(id,s.gym).map(q=>({k:'n',...q}))}));
const sugMin=ex=>Math.max(10,Math.round(ex.reduce((a,e)=>a+e.sets.length,0)*minPerSet()/5)*5);
function whyText(ex){
  const h=hits(ex),ms=Object.keys(h).filter(m=>h[m].plan>=3).sort((a,b)=>h[b].plan-h[a].plan).slice(0,3),td=dnum(Date.now()),d=ms.map(m=>M.st.mus[m]&&M.st.mus[m].last?td-dnum(M.st.mus[m].last):99);if(!ms.length)return'';
  const lo=Math.min(...d),n=cap(list(ms.map(m=>MUS[m].toLowerCase())));return lo<=0?`${n}. Some of it was trained today.`:lo===1?`${n}. Some of it was trained yesterday.`:lo>30?`${n}. Well rested.`:`${n} have rested ${lo} days or more.`;
}
const sugCard=()=>{const s=suggestion();if(!s||UI.cur)return'';const ex=sugEx(s);return `<section class="s" style="padding-top:18px"><div class="wrap">${secH(M.st.streak.trained?'Suggested next':'Suggested today')}<div class="field nextp g-${sugG(s,ex)}"><button class="pl" data-a="suggest"><span class="nb">${bodies(planFill(ex))}</span><span class="t"><b>${esc(s.type)}</b><small>${ex.length} exercises, ${sugMin(ex)} min</small></span></button><button class="playb" data-a="sugstart" aria-label="Start ${esc(s.type)}">${icon('play',24)}</button></div></div></section>`};
PAGES.suggest=(p,pg)=>{
  const s=suggestion();if(!s)return bar('Suggested workout')+'<div class="wrap"><p class="mut">Log a few more workouts first.</p></div>';
  const ex=sugEx(s),g=sugG(s,ex);pg.strip=()=>GC[g].strip;
  return bar('Suggested workout',`<button class="ib" data-a="sugnew" aria-label="Another mix">${icon('refresh',24)}</button>`,'on-field g-'+g)+`<div class="field g-${g}" style="padding:2px 0 20px"><div class="wrap"><h1>${esc(s.type)}</h1><p class="mut" style="margin:4px 0 10px">${whyText(ex)}</p><div class="wf">${bodies(planFill(ex))}${hitList(Object.fromEntries(Object.entries(hits(ex)).map(([m,v])=>[m,{plan:v.plan,done:v.plan}]))).replace(/>[\d.]+\/([\d.]+)</g,'>$1<')}</div></div></div>
  <div class="wrap" style="padding-bottom:calc(100px + var(--sab))"><div class="chips" style="margin-top:12px">${s.types.slice(0,6).map(t=>`<button class="chip ${t.n===s.type?'on':''}" data-a="sugtype" data-v="${esc(t.n)}">${esc(t.n)}</button>`).join('')}</div>
  <div class="seg" style="margin:8px 0 6px">${[['s','Short'],['n','Normal'],['l','Long']].map(([k,l])=>`<button data-a="sugsize" data-v="${k}" class="${s.size===k?'on':''}">${l}</button>`).join('')}</div>
  ${ex.map((e,i)=>{const x=exOf(e.x),c=coach(e.x,s.gym);return `<div class="li"><button class="pl" data-a="exercise" data-x="${esc(e.x)}">${thumb(x)}<span class="t"><b>${esc(x.n)}</b><small>${e.sets.length} sets${c?', aim for '+esc(setText(x,c)):''}</small>${c&&c.plan?`<small class="sgt">${PLN[c.plan][0]}</small>`:''}</span></button><button class="ib" data-a="sugswap" data-v="${i}" aria-label="Swap ${esc(x.n)}">${icon('swap',22)}</button><button class="ib mut" data-a="sugrm" data-v="${i}" aria-label="Remove ${esc(x.n)}">${icon('close',20)}</button></div>`}).join('')}
  <button class="btn full" style="margin-top:14px" data-a="sugplan">Save as a plan</button></div><div class="sgo"><button class="btn go full huge" data-a="sugstart">Start, about ${sugMin(ex)} min</button></div>`;
};
const sugDraw=()=>{const p=UI.stack.find(q=>q.name==='suggest');if(p){draw(p);layers()}};
const sugFill=()=>{SG.ex=pickFor(SG.types,SG.type,sizeOf(SG.types.find(t=>t.n===SG.type),SG.size),SG.gym)};
A.suggest=()=>{shut();open('suggest')};
A.sugtype=el=>{SG.type=el.dataset.v;sugFill();sugDraw()};
A.sugsize=el=>{SG.size=el.dataset.v;sugFill();sugDraw()};
A.sugrm=el=>{if(SG.ex.length<2)return say('One exercise has to stay');SG.ex.splice(+el.dataset.v,1);sugDraw()};
// the next best exercise for the same muscle, or the same group
function swapFor(id,used){const x=exOf(id),all=new Map();for(const t of SG.types)for(const o of poolOf(SG.types,t.n,SG.gym)){const q=all.get(o.id);if(!q||q.score<o.score)all.set(o.id,o)}
  const l=[...all.values()].filter(o=>!used.has(o.id)).sort((a,b)=>b.score-a.score),same=l.filter(o=>o.x.p[0]===x.p[0]);return(same.length?same:l.filter(o=>groupOf(o.x.p[0])===groupOf(x.p[0])))[0]}
let seen={};
A.sugswap=el=>{const i=+el.dataset.v,id=SG.ex[i],k=SG.type+i,s=seen[k]=seen[k]||new Set();s.add(id);let o=swapFor(id,new Set([...SG.ex,...s]));if(!o){s.clear();s.add(id);o=swapFor(id,new Set(SG.ex))}if(!o)return say('Nothing else you do hits that muscle');SG.ex[i]=o.id;sugDraw()};
A.sugnew=()=>{let n=0;SG.ex.slice().forEach((id,i)=>{if(n>=3||(i%2&&SG.ex.length>4))return;const s=seen.all=seen.all||new Set();s.add(id);const o=swapFor(id,new Set([...SG.ex,...s]));if(o){SG.ex[i]=o.id;n++}});if(!n){seen={};sugFill()}sugDraw()};
A.sugstart=()=>{const s=suggestion();if(!s)return;shut();while(UI.stack.length)UI.stack.pop().el.remove();startWorkout({id:null,name:s.type,ex:sugEx(s)})};
A.sugplan=()=>{const s=suggestion();Store.put('templates',uid(),{name:s.type,at:Date.now(),ex:sugEx(s).map(e=>({x:e.x,sets:e.sets}))});say('Saved to your plans');refresh()};

/* ---------- lifts that stand still ---------- */
const PLN={light:['Lighter next time'],heavy:['Heavier, fewer reps'],high:['Lighter, more reps']};
const stuckPlan=id=>{const p=Store.item('coach',id);return p&&PLN[p.mode]?p:null};
const nearW=(id,v)=>{const s=M.st.exs[id],used=s?[...new Set(s.h.flatMap(h=>h.b.map(q=>q.w||0)))]:[],n=used.sort((a,b)=>Math.abs(a-v)-Math.abs(b-v))[0];return n&&Math.abs(n-v)<=Math.max(1.25,v*.04)?n:Math.max(1,Math.round(v/(exOf(id).e==='Dumbbell'?2:2.5))*(exOf(id).e==='Dumbbell'?2:2.5))};
// strength of the best set that day. Unlike the 1RM estimate this keeps counting above 15 reps.
const dayBest=(x,q)=>x.t==='r'?q.v:Math.max(0,...q.b.map(s=>loadOf(x,s,M.bw)*(1+Math.min(40,s.r||0)/30)));
// No new best for three weeks or more, though the lift has been done at least four times since.
function stuck(){
  const now=Date.now(),gym=lastGym();
  return Object.keys(M.st.exs).map(id=>{const x=exOf(id),s=M.st.exs[id];if(x.c!=='strength'||!'wbr'.includes(x.t)||now-s.last>21*DAY)return null;
    const p=Store.item('coach',id);if(p&&now-p.at<35*DAY)return null;
    const h=s.h.filter(q=>q.v>0&&now-q.t<150*DAY&&(!gym||!gymy(x)||q.g===gym)).map(q=>({t:q.t,s:q.s,v:dayBest(x,q)}));if(h.length<6)return null;
    let b=0;h.forEach((q,i)=>{if(q.v>h[b].v*1.005)b=i});const since=h.slice(b+1),wk=Math.floor((now-h[b].t)/(7*DAY));if(since.length<4||wk<3)return null;
    return{x,h,b:h[b],n:since.length,wk,k:s.n}}).filter(Boolean).sort((a,b)=>b.k-a.k);
}
const stuckPart=()=>{const l=stuck().slice(0,3);return l.length?`<section class="s"><div class="wrap">${secH('Standing still')}${l.map(o=>`<button class="li" data-a="stuck" data-x="${esc(o.x.i)}">${thumb(o.x)}<span class="t"><b>${esc(o.x.n)}</b><small>No new best for ${o.wk} weeks</small></span><span class="stf">${icon('flat',26)}</span></button>`).join('')}</div></section>`:''};
const topReps=o=>{const r=o.h.slice(-6).map(q=>q.s&&q.s.r).filter(Boolean).sort((a,b)=>a-b);return r[r.length>>1]||8};
function planFor(id,mode){ // what to aim for, from the best you have done lately
  const x=exOf(id),h=lastH(id,null,lastGym()),L=h.b.reduce((a,s)=>(s.w||0)>(a.w||0)||((s.w||0)===(a.w||0)&&(s.r||0)>(a.r||0))?s:a),e=L.w*(1+Math.min(40,L.r)/30),base={w:L.w,r:L.r},rep=(w,k)=>Math.round((e/w-1)*30*k);
  if(mode==='light')return{mode,base,w:nearW(id,L.w*.85),r:L.r};
  const st=x.e==='Dumbbell'?2:2.5;let w=nearW(id,L.w*(mode==='heavy'?1.08:.85));if(mode==='heavy'&&(w<=L.w||w>L.w*1.16))w=L.w+st;if(mode==='high'&&(w>=L.w||w<L.w*.7))w=Math.max(1,L.w-st);
  return{mode,base,w,r:mode==='heavy'?Math.max(3,Math.min(L.r-1,rep(w,.9))):Math.max(L.r+2,Math.min(30,rep(w,.88)))};
}
A.stuck=el=>{const o=stuck().find(q=>q.x.i===el.dataset.x);if(!o)return;const x=o.x,id=x.i,r=topReps(o),opt=x.t==='w'?['light',r>7?'heavy':'high']:[],pts=o.h.map(q=>({t:q.t,v:x.t==='r'?q.v:toU(q.v)}));
  sheet(esc(x.n),`<p>Your best is ${o.wk} weeks old. You have done it ${o.n} times since without beating it.</p><div class="g-${exGroup(x)}">${lineChart(pts,{fmt:v=>fx(v,1),label:x.t==='r'?'reps':cfg().unit})}</div>
  <h3 style="margin:10px 0">What usually helps</h3>${opt.map(m=>{const p=planFor(id,m);return `<button class="li" data-a="stuckgo" data-x="${esc(id)}" data-v="${m}"><span class="t"><b>${PLN[m][0]}</b><small>${m==='light'?`${setText(x,p)} once, then back to ${kgT(p.base.w)}. Good if you feel worn out.`:`Start at ${setText(x,p)} and build from there for four weeks.`}</small></span>${icon('back',20).replace('class="ic"','class="ic flipx"')}</button>`}).join('')}
  ${opt.length?'':`<p>${x.t==='b'?'Hang on a little extra weight and take fewer reps, or do':'Do'} one more set than you normally do for a few weeks.</p>`}<button class="btn full" style="margin-top:14px" data-a="stuckgo" data-x="${esc(id)}" data-v="off">Leave it for now</button>`)};
A.stuckgo=el=>{const id=el.dataset.x,m=el.dataset.v;Store.put('coach',id,m==='off'?{mode:m,at:Date.now()}:{...planFor(id,m),at:Date.now()});shut();SG=null;refresh();say(m==='off'?'Hidden for five weeks':'Your next target is set')};
// The target while such a plan runs. Null when it is over, and the normal target takes over again.
function planTarget(id,h,top){
  const p=stuckPlan(id);if(!p||exOf(id).t!=='w')return null;const last=top(h[h.length-1]),a=h.filter(q=>q.t>p.at).map(top),out=(w,r)=>({w,r,last,plan:p.mode});
  if(p.mode==='light'){if(!a.length)return out(p.w,p.r);if(Date.now()-p.at>28*DAY||a.some(s=>s.w>=p.base.w))return null;return{w:p.base.w,r:p.base.r+1,last}}
  if(Date.now()-p.at>28*DAY)return null;const b=a.filter(s=>Math.abs(s.w-p.w)<=p.w*.12||s.w>p.w&&p.mode==='heavy').pop();if(!b)return out(p.w,p.r);
  if(b.r<p.r+1)return out(b.w,b.r+1);const up=[...new Set(h.flatMap(q=>q.b.map(s=>s.w||0)))].sort((x,y)=>x-y).find(v=>v>b.w+.4&&v<=b.w*1.12);return out(up||b.w+(exOf(id).e==='Dumbbell'?2:2.5),p.r);
}

/* ---------- notices on the front page ---------- */
const backupDue=()=>{if(Cloud.state||!M.w.length||Date.now()<(+Store.ls.get('bkwait')||0))return false;const t=+Store.ls.get('backup');return !t||Date.now()-t>14*DAY&&M.w[M.w.length-1].start>t};
// at most two at a time, the most important first
const notices=()=>[Update.ready?`<div class="note g-Back"><span>${icon('refresh',26)}</span><p><b>New version ready</b></p><button class="btn sm" data-a="update">Update</button></div>`:'',Cloud.state&&Cloud.state.err&&Cloud.state.err!=='clash'?`<div class="note g-Shoulders"><span>${icon('info',26)}</span><p><b>Backup has stopped</b><small>${Cloud.state.at?'Last saved '+agoText(Cloud.state.at):'It has not saved anything yet'}</small></p><button class="btn sm" data-a="cloud">Fix</button></div>`:'',wkNote(),backupDue()?`<div class="note g-Shoulders"><span>${icon('copy',26)}</span><p><b>Back up your workouts</b><small>${backupText()}</small></p><button class="btn sm" data-a="bkask">Back up</button><button class="ib" data-a="bkwait" aria-label="Remind me in three days">${icon('close',20)}</button></div>`:'',balNote()].filter(Boolean).slice(0,2).join('');
A.bkwait=()=>{Store.ls.set('bkwait',Date.now()+3*DAY);refresh();say('Asking again in three days')};
A.update=el=>{el.disabled=true;el.textContent='Updating';Update.apply()};
const buildText=()=>{const d=new Date(BUILD.at);return isNaN(d)?'':`From ${d.toLocaleDateString('en-GB',{day:'numeric',month:'long'})}, ${d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}`};
A.upcheck=async el=>{if(Update.ready)return A.update(el);el.disabled=true;el.textContent='Checking';const r=await Update.check();if(!el.isConnected)return;el.disabled=false;el.textContent=r==='new'?'Update':'Check';el.classList.toggle('go',r==='new');say(r==='new'?'A new version is ready':r==='same'?'You have the newest version':'Could not reach GitHub. Try again later')};
A.news=()=>sheet('What is new',`<ul class="news">${BUILD.news.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><button class="btn go full" style="margin-top:16px" data-a="shut">Got it</button>`);
// once after each update, never the first time the app is used
function showNews(){const old=Store.ls.get('build');if(old===BUILD.at)return;Store.ls.set('build',BUILD.at);if((old||M.w.length)&&BUILD.news.length&&!UI.stack.length&&!UI.cur)A.news()}
