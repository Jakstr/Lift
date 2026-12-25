// What fills the front page under the big button: shortcuts, the plan that fits today, three quests a week, small stats.
const QB=[['qwalk','shoe','Walk','#2F78EE'],['qpush','push','Push ups','#EA4557'],['logbody','scale','Weigh in','#8453E6'],['plates','bar','Plates','#E8960A']];
const quickBar=()=>`<div class="qbar">${QB.map(([a,i,l,g],k)=>`<button data-a="${a}" style="--i:${k}"><span>${pico(i,g,62)}</span>${l}</button>`).join('')}</div>`;
A.qwalk=()=>A.quick({dataset:{x:'Walking_Outdoor'}});A.qpush=()=>A.quick({dataset:{x:'Pushups'}});A.plates=()=>openPlates(60,cfg().bar);
const cap=s=>s[0].toUpperCase()+s.slice(1);
// The plan whose main muscles have rested the longest comes first.
function rested(t){const h=hits(t.ex),now=dnum(Date.now());let a=0,n=0;for(const m in h){if(h[m].plan<2)continue;const o=M.st.mus[m];a+=h[m].plan*Math.min(10,o&&o.last?now-dnum(o.last):10);n+=h[m].plan}return n?a/n:0}
const planRow=(t,first)=>{const d=Math.round(rested(t)),w=M.w.filter(q=>q.tpl===t.id).pop();return first?`<div class="field nextp g-${planG(t.ex)}"><button class="pl" data-a="tpl" data-id="${esc(t.id)}"><span class="nb">${bodies(planFill(t.ex))}</span><span class="t"><b>${esc(t.name)}</b><small>${d<=0?'Trained today':d>=10?'Fully rested':`Rested ${d} ${d===1?'day':'days'}`}</small></span></button><button class="playb" data-a="starttpl" data-id="${esc(t.id)}" aria-label="Start ${esc(t.name)}">${icon('play',24)}</button></div>`
  :`<div class="li"><button class="pl" data-a="tpl" data-id="${esc(t.id)}">${mini(planG(t.ex),bodies(planFill(t.ex)))}<span class="t"><b>${esc(t.name)}</b><small>${w?cap(ago(w.start)):t.ex.length+' exercises'}</small></span></button><button class="playb" data-a="starttpl" data-id="${esc(t.id)}" aria-label="Start ${esc(t.name)}">${icon('play',22)}</button></div>`};

/* what it takes to climb: the lifts closest to their next rank */
function climb(x,score,next){ // one concrete set that would do it
  const v=needFor(x,next,M.bw,cfg().sex),c=coach(x.i),l=c&&c.last;if(x.t==='r')return`${Math.ceil(v)} reps`;if(x.t==='t')return secT(Math.ceil(v));if(!l)return'';
  const load=x.t==='w'?l.w:loadOf(x,l,M.bw);if(!load)return'';let r=Math.max(1,Math.ceil((v/load-1)*30-1e-6));
  if(r<=15)return setText(x,{...(l.w?{w:l.w}:{}),r});if(x.t==='a')return'';const w=Math.ceil((v/(1+10/30)-(x.t==='b'?M.bw:0))*2)/2;return setText(x,{w,r:10});
}
const near=(st=M.st.exs,score=i=>st[i].score,until=Date.now())=>Object.keys(st).map(i=>{const x=exOf(i),s=score(i),r=s?rankOf(s):null;return{x,s,r,k:r&&r.next?r.next/s-1:9}}).filter(o=>o.k<.12&&st[o.x.i].h.filter(h=>h.t<until&&h.t>until-60*DAY).length>=2).sort((a,b)=>a.k-b.k);
const nearRow=()=>{const l=near().map(o=>({...o,go:climb(o.x,o.s,o.r.next)})).filter(o=>o.go).slice(0,8);return l.length>1?`<section class="s"><div class="wrap">${secH('Next rank up')}</div><div class="cards">${l.map(o=>`<button class="rc" data-a="exercise" data-x="${esc(o.x.i)}"><span class="field pic">${thumb(o.x)}${plate(rankRP((o.r.step+1)*100),44)}</span><b>${esc(o.x.n.replace(/ \(.*/,''))}</b><span class="num">${esc(o.go)}</span></button>`).join('')}</div></section>`:''};

/* three quests a week, worked out from everything before Monday so they stay put */
function quests(){
  const wk=wnum(dnum(Date.now())),from=+dayDate(weekStart(wk)),old=M.w.filter(w=>w.start<from);if(old.length<8)return[];
  const now=(M.st.weeks.get(wk)||{mus:{}}).mus,sum={},Q=[];for(let w=wk-4;w<wk;w++){const o=M.st.weeks.get(w);if(o)for(const m in o.mus)sum[m]=(sum[m]||0)+o.mus[m]}
  const low=['chest','lats','upback','delts','biceps','triceps','quads','hams','glutes','calves','abs'].sort((a,b)=>(sum[a]||0)-(sum[b]||0))[0],goal=Math.max(4,Math.min(10,Math.round((sum[low]||0)/4*1.5)+2));
  const st=M.st.exs,sc={};for(const i in st)sc[i]=Math.max(0,...st[i].h.filter(h=>h.t<from).map(h=>scoreOf(exOf(i),h.v,M.bw,cfg().sex)));
  const up=near(st,i=>sc[i],from).find(o=>o.x.t!=='d'&&climb(o.x,o.s,o.r.next));
  if(up){const n=rankOf(st[up.x.i].score);Q.push({id:'up',x:up.x,a:'exercise',t:`Rank up ${up.x.n.replace(/ \(.*/,'')}`,s:climb(up.x,up.s,up.r.next),v:n&&n.step>up.r.step?1:0,g:1})}
  Q.push({id:'mus',m:low,a:'muscle',t:`${goal} sets for ${MUS[low].toLowerCase()}`,v:Math.min(goal,now[low]||0),g:goal});
  const gone=Object.keys(st).filter(i=>{const h=st[i].h.filter(q=>q.t<from);return h.length>=8&&exOf(i).c!=='cardio'&&from-h[h.length-1].t>45*DAY}).sort((a,b)=>st[b].n-st[a].n),pick=gone.length?exOf(gone[wk%gone.length]):null;
  if(pick)Q.push({id:'new',x:pick,a:'exercise',t:`Bring back ${pick.n.replace(/ \(.*/,'')}`,v:st[pick.i].last>=from?1:0,g:1});
  else{const c=M.all.filter(x=>x.m&&!x.z&&x.c==='strength'&&x.p.includes(low)&&!(st[x.i]&&st[x.i].h[0].t<from)),x=c[wk%Math.max(1,c.length)];if(x)Q.push({id:'new',x,a:'exercise',t:`Try ${x.n.replace(/ \(.*/,'')}`,v:st[x.i]?1:0,g:1})}
  return Q;
}
const questPart=()=>{const q=quests();if(!q.length)return'';const n=q.filter(o=>o.v>=o.g).length;return `<section class="s"><div class="wrap">${secH('Quests this week',`<b class="num mut">${n}/${q.length}</b>`)}${chestRow(q)}${q.map(o=>{const ok=o.v>=o.g;return `<button class="li qst g-${o.x?exGroup(o.x):groupOf(o.m)} ${ok?'done':''}" data-a="${o.a}" ${o.x?`data-x="${esc(o.x.i)}"`:`data-m="${o.m}"`}>${o.x?thumb(o.x):`<span class="th fig g-${groupOf(o.m)}">${bodySvg(['lats','upback','triceps','glutes','hams','calves'].includes(o.m)?'b':'f',m=>m===o.m?heat(0):null)}</span>`}<span class="t"><b>${esc(o.t)}</b><small>${ok?'Done, +'+QXP+' XP':o.s?esc(o.s):o.g>1?`${fx(o.v,1)} of ${o.g}`:'One set is enough'}</small></span><span class="qr" style="--p:${Math.min(100,o.v/o.g*100)}%">${ok?icon('check',20):''}</span></button>`}).join('')}</div></section>`};

/* small numbers */
const spark=(a,lab)=>{const mx=Math.max(1,...a);return `<span class="spark" role="img" aria-label="${lab}">${a.map((v,i)=>`<i class="${i===a.length-1?'on':''}" style="--h:${Math.max(4,v/mx*100)}%"></i>`).join('')}</span>`};
function statTiles(){
  const s=M.st,wk=wnum(dnum(Date.now())),W=Array.from({length:8},(_,i)=>s.weeks.get(wk-7+i)),mins=Array(8).fill(0);if(!M.w.length)return'';
  const lastFrom=+dayDate(weekStart(wk-1)),same=Date.now()-7*DAY;let vNow=W[7]?W[7].vol:0,vThen=0;
  for(const w of M.w){const k=wnum(dnum(w.start))-(wk-7);if(k>=0&&k<8)mins[k]+=Math.min(300,(w.end-w.start)/6e4);if(w.start>=lastFrom&&w.start<=same)vThen+=w.$.vol}
  const d=vThen>0?Math.round((vNow/vThen-1)*100):null,pw=[...M.w].reverse().find(w=>w.$.prs.length),p=pw&&(pw.$.prs.find(q=>q.k==='e1')||pw.$.prs[0]),o=s.overall,l=s.level,vt=v=>toU(v)>=1e4&&cfg().unit==='kg'?fx(toU(v)/1000,1)+' t':fx(toU(v),0)+' '+cfg().unit;
  return `<section class="s"><div class="wrap">${secH('Your numbers')}<div class="tls">
  <button class="tl g-Back" data-a="toprog"><small>Lifted this week</small><b class="num">${vt(vNow)}</b>${spark(W.map(w=>w?w.vol:0),'Weight lifted, last eight weeks')}${d!=null?`<em class="${d>=0?'up':''}">${Math.abs(d)}% ${d>=0?'ahead of':'behind'} last week</em>`:''}</button>
  <button class="tl g-Legs" data-a="toprog"><small>Time this week</small><b class="num">${durT(mins[7]*6e4).replace(' min','m').replace(' h','h')}</b>${spark(mins,'Training time, last eight weeks')}<em>${fx(mins.slice(0,7).reduce((a,b)=>a+b,0)/7/60,1)} h in a normal week</em></button>
  ${p?`<button class="tl g-Chest" data-a="exercise" data-x="${esc(p.x)}"><small>Latest record</small><span class="row" style="gap:10px">${thumb(exOf(p.x))}<b class="num">${bestText(exOf(p.x),p.k,p.v).replace(' incl. body','')}</b></span><em>${esc(exOf(p.x).n.replace(/ \(.*/,''))}${p.k==='e1'?' 1RM':''}, ${ago(pw.start)}</em></button>`:''}
  <button class="tl g-Arms" data-a="torank"><small>Overall rank</small><span class="row" style="gap:10px">${plate(o,52)}<b style="font-size:19px">${o?o.name:'Not placed'}</b></span><em>${o?o.next?`${fx(o.next-o.rp,0)} points to go`:'Top of the ladder':`${s.top.length} of 5 lifts`}</em></button>
  <button class="tl wide g-Shoulders" data-a="tobadge"><span class="row">${levelArt(l.l,50)}<span class="sp"><span class="row"><b class="sp" style="font-size:19px">Level ${l.l}</b><small class="num">${fx(l.need-l.left,0)} XP left</small></span>${pbar(l.left/l.need,'var(--gc)')}</span></span>${(b=>b?`<span class="row nbd">${badgeArt(b,50)}<em class="sp">Next badge: ${b.n}<br>${fx(Math.floor(b.v),0)} of ${fx(b.g,0)}</em></span>`:'')(s.badges.filter(b=>!b.ok&&b.v>0).sort((a,b)=>b.v/b.g-a.v/a.g)[0])}</button></div></div></section>`;
}
const goTab=(t,f)=>()=>{if(f)f();setTab(t)};
A.toprog=goTab('prog',()=>UI.ptab='all');A.torank=goTab('ranks');A.tobadge=goTab('prog',()=>UI.ptab='bdg');
const seasonCard=()=>{const d=new Date(),on=d.getMonth()===11&&d.getDate()>=10||d.getMonth()===0&&d.getDate()<=15;return on?`<div class="wrap" style="padding-top:18px">${recapCard()}</div>`:''};

/* The body on the front page has three colours. Resting: two sets or more today or yesterday. Almost ready: trained two or three days ago,
   or only lightly since. Ready: four days or more. A muscle you have not trained for 30 days has no colour, unless that goes for all of them. */
let msFor=null,msAt=0,msRes={};
function muscleStates(){
  const now=dnum(Date.now());if(msFor===M.st&&msAt===now)return msRes;const o={},old={};
  for(const m in M.st.mus){const l=M.st.mus[m].last;if(!l)continue;(now-dnum(l)>30?old:o)[m]='ready'}
  if(!Object.keys(o).length)Object.assign(o,old);
  for(let i=M.w.length-1;i>=0;i--){const w=M.w[i],d=now-dnum(w.start);if(d>3)break;for(const m in w.$.mus){const n=w.$.mus[m];if(d<=1&&n>=2)o[m]='rest';else if(n>=1&&o[m]!=='rest')o[m]='almost'}}
  msFor=M.st;msAt=now;return msRes=o;
}
// Muscles with the same state are named together where that is how people say it.
const TOGETHER=[['Legs',['quads','hams','glutes','calves']],['Back',['lats','upback']],['Shoulders',['delts','reardelt']],['Arms',['biceps','triceps','forearms']],['Thighs',['quads','hams']]];
const MORDER=['chest','lats','upback','delts','quads','hams','biceps','triceps','glutes','abs','calves','reardelt','lowback','traps','forearms','obliques','adductors','abductors','neck'];
function named(ms){const left=new Set(ms),out=[];for(const [n,g] of TOGETHER)if(g.every(m=>left.has(m))){out.push([n,MORDER.indexOf(g[0]),n!=='Back']);g.forEach(m=>left.delete(m))}
  for(const m of left)out.push([MUS[m],MORDER.indexOf(m),/s$/.test(MUS[m])]);return out.sort((a,b)=>a[1]-b[1])}
const STN=[['ready','Ready'],['almost','Almost ready'],['rest','Resting']];
function readyTitle(){
  const s=muscleStates(),k=Object.keys(s),of=(v,big)=>named(k.filter(m=>s[m]===v&&(!big||MORDER.indexOf(m)<8)));if(!k.length)return 'Train, and your muscles light up here';
  const say=(a,w)=>{a=a.slice(0,3);return `${cap(list(a.map(x=>x[0].toLowerCase())))} ${a.length>1||a[0][2]?'are':'is'} ${w}`};
  if(k.every(m=>s[m]==='ready'))return 'Everything is ready';
  const r=of('ready',1);if(r.length)return say(r,'ready');const a=of('almost',1);if(a.length)return say(a,'almost ready');
  const x=of('ready');return x.length?say(x,'ready'):'Your muscles are resting';
}
const mNames=(a,n)=>cap(a.slice(0,n).map(x=>x[0].toLowerCase()).join(', '))+(a.length>n?` +${a.length-n}`:'');
const readyKey=()=>{const s=muscleStates(),r=STN.map(([v,n])=>[v,n,named(Object.keys(s).filter(m=>s[m]===v))]).filter(q=>q[2].length);return r.length?`<button class="rkey" data-a="readyinfo" aria-label="What the colours mean">${r.map(([v,n,a])=>`<span><i style="background:var(--${v})"></i><span><b>${n}</b><small>${mNames(a,5)}</small></span></span>`).join('')}</button>`:''};
A.readyinfo=()=>{const s=muscleStates(),w=v=>{const a=named(Object.keys(s).filter(m=>s[m]===v));return a.length?`<small>${mNames(a,99)}</small>`:''};sheet('What the colours mean',`<ul class="rinfo"><li><i style="background:var(--ready)"></i><span><b>Ready</b>Four days or more since you trained it.${w('ready')}</span></li><li><i style="background:var(--almost)"></i><span><b>Almost ready</b>Two or three days ago, or only a set or so since then.${w('almost')}</span></li><li><i style="background:var(--rest)"></i><span><b>Resting</b>Two sets or more today or yesterday.${w('rest')}</span></li><li><i class="no"></i><span><b>No colour</b>Not trained in the last 30 days.</span></li></ul><p class="mut" style="margin-top:14px">This is a rule of thumb. It counts days and sets, not how hard you went. Tap a muscle to see when you last trained it.</p>`)};
