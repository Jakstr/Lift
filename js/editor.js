// UI basics (pages, sheets, toasts) and the set editor, which is shared by live workouts, past workouts and plans.
const $=(s,e=document)=>e.querySelector(s);
const A={},PAGES={},UI={tab:'home',stack:[],cur:null,ed:null,tp:null,seg:'rec',rtab:'body'};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* pages */
function open(name,props={}){
  const el=document.createElement('section');el.className='page';el.dataset.name=name;const p={name,props,el,from:document.activeElement};UI.stack.push(p);$('#stack').append(el);if(SIDE.has(name))el.classList.add('side');draw(p);layers();document.body.style.overflow='hidden';el.tabIndex=-1;el.focus({preventScroll:true});return p;
}
function draw(p){const y=p.el.scrollTop;p.el.innerHTML=PAGES[p.name](p.props,p);p.el.scrollTop=y;const f=PAGES[p.name].after;if(f)f(p)}
function close(){const p=UI.stack.pop();if(!p)return;p.el.classList.add('out');setTimeout(()=>p.el.remove(),calm()?0:p.el.classList.contains('side')?270:190);layers();if(p.props.onclose)p.props.onclose();if(!UI.stack.length)document.body.style.overflow='';refresh();if(p.from&&p.from.isConnected)p.from.focus({preventScroll:true})}
const top_=()=>UI.stack[UI.stack.length-1];
const bar=(t,right='',cls='')=>`<div class="bar ${cls}"><button class="ib" data-a="close" aria-label="Back">${icon('back',26)}</button><h2>${t}</h2>${right}</div>`;
// Redraw what is on screen, but never a page somebody is typing in.
let pend=false;
function refresh(){
  const f=document.activeElement,typing=f&&/INPUT|TEXTAREA/.test(f.tagName);
  if(!(typing&&$('#view').contains(f)))renderTab();
  for(const p of UI.stack){if(p.name==='intro')continue;if(typing&&p.el.contains(f)){pend=true;continue}draw(p)}
  renderNav();
}
document.addEventListener('focusout',()=>{if(pend)setTimeout(()=>{const f=document.activeElement;if(pend&&!(f&&/INPUT|TEXTAREA/.test(f.tagName))){pend=false;refresh()}},250)});
const changed=()=>{derive();refresh()};

/* sheets, questions, toasts */
let sheetDone=null;
function sheet(title,html){const s=$('#sheet');s.firstElementChild.innerHTML=`<div class="row" style="margin-bottom:8px"><h2 class="sp">${title}</h2><button class="ib" data-a="shut" aria-label="Close">${icon('close')}</button></div>${html}`;s.classList.remove('on','off');void s.offsetWidth;s.classList.add('on');s.firstElementChild.scrollTop=0}
let offT=0;
function shut(v){const s=$('#sheet');if(s.classList.contains('on')&&!calm()){s.classList.add('off');clearTimeout(offT);offT=setTimeout(()=>s.classList.remove('off'),210)}s.classList.remove('on');const d=sheetDone;sheetDone=null;if(d)d(v)}
A.shut=()=>shut();
function ask(title,text,opts){return new Promise(r=>{sheetDone=r;sheet(title,`<p class="mut" style="margin-bottom:16px">${text}</p><div style="display:grid;gap:10px">${opts.map(([l,v,c=''])=>`<button class="btn full ${c}" data-a="answer" data-v="${v}">${l}</button>`).join('')}</div>`)})}
A.answer=el=>shut(el.dataset.v);
const menu=items=>`<div class="menu">${items.filter(Boolean).map(([a,ic,l,c=''])=>`<button data-a="${a}" class="${c}">${icon(ic)}${l}</button>`).join('')}</div>`;
function toast(html,cls=''){const t=document.createElement('div');t.className='toast '+cls;t.innerHTML=html;$('#toast').append(t);while($('#toast').children.length>3)$('#toast').firstChild.remove();setTimeout(()=>t.remove(),cls==='und'?6200:3700)}
const say=t=>toast(`<span>${esc(t)}</span>`);

/* sound */
let AC=null;const wake=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}};
function beep(seq=[[880,0],[880,.18],[1320,.36]]){if(!cfg().sound||!AC)return;try{for(const [f,t] of seq){const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+t;o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(.35,n+.01);g.gain.exponentialRampToValueAtTime(.001,n+.16);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+.18)}}catch(e){}}

/* ---------- shared pieces ---------- */
const figure=x=>`<span class="th fig g-${exGroup(x)}">${bodySvg(x.p.some(m=>['lats','upback','lowback','traps','reardelt','triceps','glutes','hams','calves','abductors'].includes(m))?'b':'f',exFill(x))}</span>`;
const thumb=x=>x.m&&MOVES[x.m]?`<fig-pic class="th pic g-${exGroup(x)}" data-g="${exGroup(x)}" data-m="${x.m}" data-p="${x.p.join(' ')}" data-s="${x.s.join(' ')}"></fig-pic>`:x.k==null?figure(x):`<span class="th duo g-${exGroup(x)}" style="background-image:url(img/t${x.k/100|0}.webp);background-position:${(x.k%10)/9*100}% ${((x.k%100)/10|0)/9*100}%"></span>`;
const setText=(x,s)=>x.t==='w'?`${s.w?kgT(s.w):'0 '+cfg().unit} × ${s.r||0}`:x.t==='b'?(s.w?`+${kgT(s.w)} × ${s.r||0}`:`${s.r||0} reps`):x.t==='a'?`−${kgT(s.w||0)} × ${s.r||0}`:x.t==='r'?`${s.r||0} reps`:x.t==='t'?secT(s.t):`${s.d?fx(s.d)+' km':''}${s.d&&s.t?' in ':''}${s.t?secT(s.t):''}`;
const bestText=(x,k,v)=>k==='e1'?(x.t==='w'?kgT(v,1):kgT(v,1)+' incl. body'):k==='w'||k==='sv'?kgT(v,1):x.t==='r'?v+' reps':x.t==='t'?secT(v):fx(v)+' km';
const hitList=(h,n=6)=>{const a=Object.entries(h).sort((a,b)=>b[1].plan-a[1].plan).slice(0,n);return a.length?`<ul class="hl">${a.map(([m,v])=>`<li><span>${MUS[m]}</span><span class="num">${v.done?fx(v.done,1)+'/':''}${fx(v.plan,1)}</span><i style="--p:${v.plan?v.done/v.plan*100:0}%"></i></li>`).join('')}</ul>`:'<p class="mut" style="font-size:15px">Add an exercise and the muscles it hits light up here.</p>'};

/* ---------- workout object ---------- */
const W=m=>m==='active'?UI.cur:m==='edit'?UI.ed:UI.tp;
const newSet=()=>({k:'n'});
const keep=m=>{if(m==='active')Store.put('active','cur',UI.cur,1500)};
function mkEx(id,from,gym){const l=lastSets(id,null,gym),n=l?Math.min(6,Math.max(1,l.length)):3;return{x:id,sets:from?from.map(s=>({...s,ok:undefined,pr:undefined})):Array.from({length:n},newSet)}}
function startWorkout(tpl){
  if(UI.cur){open('editor',{mode:'active'});return}
  const h=new Date().getHours(),nm=h<11?'Morning workout':h<17?'Afternoon workout':'Evening workout';
  UI.cur={name:tpl?tpl.name:nm,start:Date.now(),tpl:tpl?tpl.id:null,auto:tpl?0:nm,...(g=>g?{gym:g}:{})((l=>l&&gymName(l.gym)?l.gym:null)(M.w.filter(w=>w.gym).pop())),note:'',ex:tpl?tpl.ex.map(e=>({...JSON.parse(JSON.stringify(e)),sets:e.sets.map(s=>({k:s.k||'n',tw:s.w,tr:s.r,tt:s.t,td:s.d}))})):[]};
  keep('active');wake();awake();open('editor',{mode:'active'});renderNav();
}
let lock=null;async function awake(){try{if(navigator.wakeLock&&!lock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>lock=null)}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&UI.cur)awake()});

const cols=x=>({w:[['w',cfg().unit],['r','Reps']],b:[['w','+'+cfg().unit],['r','Reps']],a:[['w','−'+cfg().unit],['r','Reps']],r:[['r','Reps']],t:[['t','Time']],d:[['d','km'],['t','Time']]})[x.t]||[];
const showV=(f,v)=>v==null||v===''?'':f==='w'?fx(toU(v)).replace(/,/g,''):f==='t'?secT(v):f==='d'?String(v):String(v);
const readV=(x,f,v)=>f==='w'?(n=>n==null?undefined:fromU(n))(num(v)):f==='t'?parseT(v,x.t==='d')??undefined:f==='r'?(n=>n==null?undefined:Math.round(n))(num(v)):num(v)??undefined;
// Grey suggestion in an empty box. Weight: the set above, then last time, then the plan. Reps: the plan, then last time.
function hint(e,j,f,skip,gym){const s=e.sets[j],l=lastSets(e.x,skip,gym),nw=e.sets.slice(0,j).filter(q=>q.k!=='w').length;if(s.k==='w')return undefined;const p=l&&(l[nw]||l[l.length-1]);if(e.sug&&s['t'+f]!=null)return s['t'+f];if(j){for(let i=j-1;i>=0;i--)if(e.sets[i].ok&&e.sets[i].k!=='w'&&e.sets[i][f]!=null&&f==='w'){const q=l&&nw&&l[nw-1];if(q&&p&&l[nw]&&Math.abs((q.w||0)-e.sets[i].w)<.3)return p.w;return e.sets[i][f]}}const t=s['t'+f];if(f==='w'&&p&&p.w!=null)return p.w;if(t!=null)return t;if(p&&p[f]!=null)return p[f];for(let i=j-1;i>=0;i--)if(e.sets[i][f]!=null&&e.sets[i].k!=='w')return e.sets[i][f]}
const KN={n:'',w:'W',d:'D',f:'F'};
function setRow(o,i,j,mode){
  const e=o.ex[i],x=exOf(e.x),s=e.sets[j],c=cols(x),l=mode==='template'?null:lastSets(e.x,o.id,o.gym),nw=e.sets.slice(0,j).filter(q=>q.k!=='w').length,p=l&&s.k!=='w'?l[nw]:null,lab=s.k&&s.k!=='n'?KN[s.k]:nw+1,tp=mode==='template';
  return `<div class="sr ${c.length<2?'one':''} ${tp?'tp':''} ${s.ok&&!tp?'ok':''}" data-i="${i}" data-j="${j}"><button class="k ${s.k||'n'}" data-a="kind" aria-label="Set ${j+1} type">${lab}</button><button class="pv num" data-a="useprev" ${p?'':'disabled'}>${s.pr&&s.ok?`<em>${esc(s.pr)}</em>`:p?esc(setText(x,p)):tp?'':'–'}</button>${c.map(([f,n])=>{const h=hint(e,j,f,o.id,o.gym);return `<input id="s-${i}-${j}-${f}" data-f="${f}" inputmode="${f==='r'?'numeric':f==='t'?'text':'decimal'}" autocomplete="off" aria-label="${n}, set ${j+1}" value="${esc(showV(f,s[f]))}" placeholder="${esc(h!=null?showV(f,h):f==='t'?'0:00':'')}">`}).join('')}${tp?`<button class="ck" data-a="rmset" aria-label="Remove set ${j+1}">${icon('close',18)}</button>`:`<button class="ck" data-a="tick" aria-label="Set ${j+1} done" aria-pressed="${!!s.ok}">${icon('check')}</button>`}</div>`;
}
const SSC=['#D3102A','#0E9B4A','#E0A800','#7A4BE0'];
// today's target: a tap puts it in the next open set
const hitAim=(x,e,c)=>e.sets.some(s=>s.ok&&s.k!=='w'&&(x.t==='t'?s.t>=c.t:x.t==='w'?s.w>=c.w&&s.r>=c.r||e1(s.w,s.r)>=e1(c.w,c.r)&&s.w>=c.w:(s.w||0)>=(c.w||0)&&s.r>=c.r));
const aim=(o,e,x)=>{const c=coach(e.x,o.gym,o.id);if(!c)return'';const ok=hitAim(x,e,c);return `<button class="btn sm aim ${ok?'ok':''}" data-a="aim" aria-label="Target ${esc(setText(x,c))}${ok?', reached':''}">${icon(ok?'check':'target',18)}<span class="num">${esc(setText(x,c))}</span></button>`};
A.aim=el=>{const c=ctx(el),e=c.o.ex[c.i],t=coach(e.x,c.o.gym,c.o.id),s=e.sets.filter(q=>!q.ok&&q.k!=='w').pop();if(!t)return;if(!s)return say('All sets are done. Add one to go for it.');for(const f of'wrt')if(t[f]!=null)s[f]=t[f];redrawEx(c)};
function exBlock(o,i,mode){
  const e=o.ex[i],x=exOf(e.x),c=cols(x),ssi=e.ss?[...new Set(o.ex.map(q=>q.ss).filter(Boolean))].indexOf(e.ss):-1,plates=['Barbell','EZ bar','Smith machine'].includes(x.e)&&x.t==='w';
  return `<div class="exb ${e.ss?'ss':''}" style="${e.ss?`--ssc:${SSC[ssi%4]}`:''}" data-i="${i}"><div class="wrap"><div class="row"><button class="row sp" data-a="exinfo" data-x="${esc(x.i)}">${thumb(x)}<span class="nm sp">${esc(x.n)}</span></button><button class="ib" data-a="exmenu" aria-label="Options for ${esc(x.n)}">${icon('dots')}</button></div>
  ${e.note!=null?`<textarea class="in" style="min-height:48px;margin-top:8px" rows="1" data-f="note" id="n-${i}" placeholder="Note for this exercise" aria-label="Note">${esc(e.note)}</textarea>`:''}
  <div style="margin-top:8px"><div class="sr h ${c.length<2?'one':''} ${mode==='template'?'tp':''}"><span>Set</span><span>${mode==='template'?'':'Last time'}</span>${c.map(k=>`<span>${k[1]}</span>`).join('')}<span></span></div><div class="sets">${e.sets.map((s,j)=>setRow(o,i,j,mode)).join('')}</div></div>
  <div class="tools"><button class="btn sm" data-a="addset">${icon('plus',18)}Add set</button>${mode==='active'?aim(o,e,x)+vsChip(versus(o,i)):''}${plates?`<button class="btn sm ico" data-a="platecalc" aria-label="Plates per side">${icon('bar',22)}</button>`:''}</div></div></div>`;
}
const fieldPart=o=>bodies(hitFill(hits(o.ex)),1);
PAGES.editor=({mode})=>{
  const o=W(mode);if(!o)return bar('Workout')+'<div class="wrap"><p class="mut">This workout is finished.</p></div>';
  const act=mode==='active',tp=mode==='template';
  return `<div class="bar on-field"><button class="ib" data-a="edclose" aria-label="${act?'Minimise':'Close'}">${icon(act?'down':'close',26)}</button><h2 class="num" ${act?'id="clock"':''}>${act?secT((Date.now()-o.start)/1000):tp?(o.id?'Edit plan':'New plan'):'Edit workout'}</h2>${act?`<span id="vs">${vsChip(versus(o))}</span>`:''}<button class="btn go sm" data-a="${act?'finish':'edsave'}">${act?'Finish':'Save'}</button></div>
  <div class="field wfield"><div class="wrap"><input class="title" id="wname" data-f="name" value="${esc(o.name)}" placeholder="${tp?'Name this plan':'Workout name'}" aria-label="Name" autocomplete="off">
  ${mode==='edit'?`<div class="two" style="margin:4px 0 10px;color:var(--ink)"><input class="in" type="datetime-local" id="wdate" data-f="start" value="${localISO(o.start)}" aria-label="Started"><input class="in" style="width:96px" inputmode="numeric" id="wdur" data-f="dur" value="${Math.round((o.end-o.start)/6e4)}" aria-label="Minutes"></div>`:''}${!tp&&gyms().length?`<button class="gymb" data-a="gym">${icon('pin',18)}${esc(gymName(o.gym)||'Choose gym')}</button>`:''}<div id="wf">${fieldPart(o)}</div></div></div>
  <div id="exs">${o.ex.map((e,i)=>exBlock(o,i,mode)).join('')}</div>
  <div class="wrap" style="display:grid;gap:10px;padding-top:18px;padding-bottom:40px"><button class="btn go full" data-a="addex">${icon('plus')}Add exercises</button>
  ${tp?'':`<textarea class="in" data-f="wnote" id="wnote" placeholder="Workout note" aria-label="Workout note">${esc(o.note||'')}</textarea>`}
  ${act?'<button class="btn bad ghost full" data-a="discard">Discard workout</button>':o.id?`<button class="btn bad ghost full" data-a="${tp?'deltpl':'delwo'}">${tp?'Delete plan':'Delete workout'}</button>`:''}</div>
  ${act?'<div id="rest"></div>':''}`;
};
const localISO=t=>{const d=new Date(t-new Date(t).getTimezoneOffset()*6e4);return d.toISOString().slice(0,16)};
const edPage=()=>[...UI.stack].reverse().find(p=>p.name==='editor');
const ctx=el=>{const p=edPage(),m=p.props.mode,r=el.closest('[data-i]');return{p,m,o:W(m),i:r?+r.dataset.i:UI.menuI,j:el.closest('[data-j]')?+el.closest('[data-j]').dataset.j:null}};
const redrawEx=(c)=>{const b=$(`.exb[data-i="${c.i}"]`,c.p.el);if(b)b.outerHTML=exBlock(c.o,c.i,c.m);redrawField(c);drawVs(c);keep(c.m)};
const redrawField=c=>{const h=hits(c.o.ex),f=$('#wf',c.p.el);if(!f)return;paintBody($('.bodies',f),hitFill(h))};
const redrawAll=c=>{draw(c.p);keep(c.m)};

document.addEventListener('input',ev=>{
  const el=ev.target,f=el.dataset.f;if(!f||!el.closest('.page[data-name=editor]'))return;
  const c=ctx(el),o=c.o;if(!o)return;
  if(f==='name')o.name=el.value;else if(f==='wnote')o.note=el.value;else if(f==='note')o.ex[c.i].note=el.value;
  else if(f==='start'){const t=+new Date(el.value);if(t){const d=o.end-o.start;o.start=t;o.end=t+d}}else if(f==='dur')o.end=o.start+(num(el.value)||0)*6e4;
  else if(c.j!=null){const x=exOf(o.ex[c.i].x),s=o.ex[c.i].sets[c.j],v=readV(x,f,el.value);if(v===undefined)delete s[f];else s[f]=v}
  keep(c.m);
});
document.addEventListener('focusin',e=>{if(e.target.closest('.sr')&&e.target.tagName==='INPUT')setTimeout(()=>{try{e.target.select()}catch(x){}},0)});
document.addEventListener('focusout',e=>{const el=e.target;if(el.dataset&&el.dataset.f==='t'&&el.closest('.sr')&&UI.stack.length){const c=ctx(el),s=c.o&&c.o.ex[c.i]&&c.o.ex[c.i].sets[c.j];if(s&&s.t!=null)el.value=secT(s.t)}});

A.edclose=async el=>{const c=ctx(el);if(c.m==='active')return close();if(JSON.stringify(c.o)===c.p.props.was)return close();const a=await ask('Leave without saving?','Your changes here will be lost.',[['Keep editing','no','go'],['Leave without saving','yes','bad']]);if(a==='yes'){if(c.m==='edit')UI.ed=null;else UI.tp=null;close()}};
A.addset=el=>{const c=ctx(el),e=c.o.ex[c.i],l=e.sets[e.sets.length-1];e.sets.push(c.m==='template'&&l?{...l}:newSet());redrawEx(c)};
A.rmset=el=>{const c=ctx(el);c.o.ex[c.i].sets.splice(c.j,1);redrawEx(c)};
A.kind=el=>{const c=ctx(el);UI.sel=c;const k=c.o.ex[c.i].sets[c.j].k||'n';sheet('Set type',`<div class="menu">${[['n','Normal set'],['w','Warm-up, not counted'],['d','Drop set'],['f','Taken to failure']].map(([v,l])=>`<button data-a="setkind" data-v="${v}"><b style="width:22px">${KN[v]||c.j+1}</b><span class="sp">${l}</span>${k===v?icon('check'):''}</button>`).join('')}<button data-a="setdel" class="red">${icon('trash')}Remove set</button></div>`)};
A.setkind=el=>{const c=UI.sel;c.o.ex[c.i].sets[c.j].k=el.dataset.v;shut();redrawEx(c)};
A.setdel=()=>{const c=UI.sel;c.o.ex[c.i].sets.splice(c.j,1);shut();redrawEx(c)};
A.useprev=el=>{const c=ctx(el),e=c.o.ex[c.i],s=e.sets[c.j],l=lastSets(e.x,c.o.id,c.o.gym),p=l[e.sets.slice(0,c.j).filter(q=>q.k!=='w').length];if(!p)return;for(const f of 'wrtd')if(p[f]!=null)s[f]=p[f];redrawEx(c)};
A.tick=el=>{
  const c=ctx(el),e=c.o.ex[c.i],x=exOf(e.x),s=e.sets[c.j],row=el.closest('.sr');wake();
  if(s.ok){s.ok=false;delete s.pr;redrawEx(c);return}
  for(const [f] of cols(x))if(s[f]==null){const h=hint(e,c.j,f,c.o.id,c.o.gym);if(h!=null)s[f]=h}
  if(!(x.t==='d'?s.d||s.t:x.t==='t'?s.t:x.t==='w'?s.r&&s.w!=null:s.r)){row.classList.remove('shake');void row.offsetWidth;row.classList.add('shake');const i=$(`input[data-f="${x.t==='d'?'d':x.t==='t'?'t':x.t==='w'&&s.w==null?'w':'r'}"]`,row);i&&i.focus();return}
  s.ok=true;if(document.activeElement&&document.activeElement.closest('.sr'))document.activeElement.blur();
  if(c.m==='active'&&s.k!=='w')livePR(c,x,e,s);
  redrawEx(c);const nr=$(`.exb[data-i="${c.i}"] .sr[data-j="${c.j}"]`,c.p.el);nr&&nr.classList.add('pop');if(nr&&c.m==='active'){const b=$('[data-a=tick]',nr).getBoundingClientRect();flecks(b.x+b.width/2,b.y+b.height/2,14)}
  if(c.m!=='active')return;
  Rest.tick(c.o,c.i,c.j);
  const nx=c.o.ex[c.i+1];
  if(e.ss&&nx&&nx.ss===e.ss&&nx.sets.some(q=>!q.ok)){$(`.exb[data-i="${c.i+1}"]`,c.p.el)?.scrollIntoView({behavior:calm()?'auto':'smooth',block:'center'});return}
  if(cfg().autoRest&&c.o.ex.some(q=>q.sets.some(z=>!z.ok))){const n=Rest.secs(e);Rest.started(c.o,n);setRest(n)}else setRest(0);
};
function livePR(c,x,e,s){
  const st=M.st.exs[x.i],bw=M.bw,v=valOf(x,s,bw),others=c.o.ex.filter(q=>q.x===x.i).flatMap(q=>q.sets).filter(q=>q!==s&&q.ok&&q.k!=='w');
  const mx=(f,b)=>Math.max(b,0,...others.map(f)),b=st?st.best:{};let pr='';
  if(st){if('wb'.includes(x.t)&&(s.w||0)>mx(q=>q.w||0,(b.w||{v:0}).v)+1e-6)pr='Heaviest weight';else if('wba'.includes(x.t)&&v>mx(q=>valOf(x,q,bw),(b.e1||{v:0}).v)+1e-6)pr='Best 1RM';else if('rtd'.includes(x.t)&&v>mx(q=>valOf(x,q,bw),(b.v||{v:0}).v)+1e-6)pr=x.t==='r'?'Most reps':x.t==='t'?'Longest':'Furthest'}
  if(pr)s.pr=pr;
  const old=Math.max(st?st.score:0,...others.map(q=>scoreOf(x,valOf(x,q,bw),bw,cfg().sex))),sc=scoreOf(x,v,bw,cfg().sex),a=rankOf(old),n=rankOf(sc);
  if(n&&a&&n.step>a.step){toast(`${plate(n,46)}<span>${esc(x.n)} is now ${n.name}<small>${setText(x,s)}</small></span>`);flecks(innerWidth/2,90,70);beep([[660,0],[880,.12],[1175,.24]])}
  else if(pr){toast(`${pico('cup','#D9304A',46)}<span>${pr==='Heaviest weight'?'Heaviest you have lifted':pr==='Best 1RM'?'New best 1RM':'New record'}<small>${esc(x.n)}, ${setText(x,s)}${pr==='Best 1RM'?', 1RM about '+kgT(v,1):''}</small></span>`,'pr');beep([[660,0],[990,.12]])}
}
/* rest timer */
function setRest(sec){const o=UI.cur;if(!o)return;if(sec>0)o.rest={end:Date.now()+sec*1000,len:sec};else delete o.rest;keep('active');tickRest(true)}
function tickRest(force){
  const el=$('#rest'),r=UI.cur&&UI.cur.rest;
  if(r&&Date.now()>=r.end){const late=Date.now()-r.end;delete UI.cur.rest;keep('active');if(late<4000){beep();try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}}toast(`${icon('timer',26)}<span>Rest is over<small>Next set</small></span>`);if(el)el.classList.remove('on');return}
  if(!el)return;if(!r){el.classList.remove('on');el.innerHTML='';return}
  const left=(r.end-Date.now())/1000;if(force||!el.firstChild)el.innerHTML=`<div class="p"></div><div class="row"><b></b><button class="btn sm" data-a="restadd" data-v="-15">−15</button><button class="btn sm" data-a="restadd" data-v="15">+15</button><button class="btn sm go" data-a="restskip">Skip</button></div>`;
  el.classList.add('on');el.firstChild.style.setProperty('--p',Math.max(0,Math.min(100,left/r.len*100))+'%');$('b',el).textContent=secT(Math.ceil(left));
}
A.restadd=el=>{const r=UI.cur.rest;if(!r)return;r.end+=el.dataset.v*1000;r.len=Math.max(r.len,(r.end-Date.now())/1000);keep('active');tickRest()};
A.restskip=()=>setRest(0);
setInterval(()=>{if(!UI.cur)return;tickRest();const t=secT((Date.now()-UI.cur.start)/1000);const a=$('#clock');if(a)a.textContent=t;const b=$('#rclock');if(b)b.textContent=UI.cur.rest?'Rest '+secT(Math.ceil((UI.cur.rest.end-Date.now())/1000)):t},500);

/* exercise options */
A.exinfo=el=>open('exercise',{id:el.dataset.x});
A.exmenu=el=>{const c=ctx(el);UI.sel=c;UI.menuI=c.i;const e=c.o.ex[c.i],n=c.o.ex.length;sheet(esc(exOf(e.x).n),menu([exOf(e.x).t==='w'&&c.m!=='x'&&['warm2','warm','Add warm-up sets'],c.i>0&&['exup','up','Move up'],c.i<n-1&&['exdown','down','Move down'],c.i<n-1&&['exss','link',e.ss&&c.o.ex[c.i+1].ss===e.ss?'Break up superset':'Superset with the next one'],['exswap','swap','Replace exercise'],['exnote','note',e.note!=null?'Remove note':'Add note'],['exrest','timer',`Rest after each set: ${secT(Rest.secs(e))}`],['exrm','trash','Remove exercise','red']]))};
const mv=d=>()=>{const c=UI.sel,a=c.o.ex;[a[c.i],a[c.i+d]]=[a[c.i+d],a[c.i]];shut();redrawAll(c)};A.exup=mv(-1);A.exdown=mv(1);
A.exss=()=>{const c=UI.sel,a=c.o.ex[c.i],b=c.o.ex[c.i+1];if(a.ss&&b.ss===a.ss){const id=a.ss;for(let k=c.i+1;k<c.o.ex.length&&c.o.ex[k].ss===id;k++)delete c.o.ex[k].ss;if(!(c.i&&c.o.ex[c.i-1].ss===id))delete a.ss}else{const id=a.ss||b.ss||uid();a.ss=b.ss=id}shut();redrawAll(c)};
A.exnote=()=>{const c=UI.sel,e=c.o.ex[c.i];if(e.note!=null)delete e.note;else e.note='';shut();redrawEx(c);if(e.note==='')$('#n-'+c.i,c.p.el)?.focus()};
A.exrest=()=>{const c=UI.sel,e=c.o.ex[c.i],a={...e,rest:0};sheet('Rest after each set',`${Rest.on()?`<button class="btn full ${e.rest?'':'go'}" data-a="exrestset" data-v="0">${icon('timer',20)}Automatic, ${secT(Rest.secs(a))}</button><p class="mut" style="font-size:15px;margin:8px 0 14px">${Rest.got(e.x)?'That is what you usually take on this one.':'It learns from how long you really rest.'}</p>`:''}<div class="pcs">${[45,60,90,120,150,180,240,300].map(s=>`<button class="btn ${e.rest===s?'go':''}" data-a="exrestset" data-v="${s}">${secT(s)}</button>`).join('')}</div>`)};
A.exrestset=el=>{const e=UI.sel.o.ex[UI.sel.i],v=+el.dataset.v;if(v)e.rest=v;else delete e.rest;keep(UI.sel.m);shut()};
A.exrm=()=>{const c=UI.sel;c.o.ex.splice(c.i,1);shut();redrawAll(c)};
A.exswap=()=>{const c=UI.sel;shut();open('picker',{one:1,title:'Replace with',mus:groupOf(exOf(c.o.ex[c.i].x).p[0])||'',done:ids=>{const e=c.o.ex[c.i];e.x=ids[0];e.sets=e.sets.map(s=>({k:s.k}));keep(c.m)}})};
A.addex=el=>{const c=ctx(el);open('picker',{title:'Add exercises',done:ids=>{for(const id of ids)c.o.ex.push(mkEx(id,null,c.o.gym));keep(c.m)}})};

/* plate calculator */
A.platecalc=el=>{const c=ctx(el),e=c.o.ex[c.i],x=exOf(e.x),j=e.sets.findIndex(s=>!s.ok&&s.k!=='w'),k=j<0?e.sets.length-1:j,s=e.sets[k]||{},w=s.w??hint(e,k,'w',c.o.id,c.o.gym)??60;openPlates(w,x.e==='EZ bar'?10:cfg().bar)};
function openPlates(w,b){UI.pc={w:Math.max(w,0),b};sheet('Plates per side',`<div class="two"><label class="lab">Total weight (${cfg().unit})<input class="in" id="pcw" inputmode="decimal" value="${fx(toU(w)).replace(/,/g,'')}"></label><label class="lab">Bar<select class="in" id="pcb" style="width:112px">${[25,20,15,10,7,0].map(v=>`<option value="${v}" ${v===b?'selected':''}>${v?kgT(v,1):'None'}</option>`).join('')}</select></label></div><div id="pco"></div><div class="row" style="justify-content:center">${[-5,-2.5,2.5,5].map(v=>`<button class="btn sm" data-a="pcadd" data-v="${v}">${v>0?'+':'−'}${Math.abs(v)}</button>`).join('')}</div>`);drawPlates()}
function drawPlates(){const lb=cfg().unit==='lb',k=lb?LB:1,{w,b}=UI.pc,av=lb?[45,35,25,10,5,2.5]:cfg().plates,r=loadBar(toU(w),toU(b),av),n={};r.out.forEach(p=>n[p]=(n[p]||0)+1);$('#pco').innerHTML=barbell(r.out)+`<div class="pcs" style="margin-bottom:12px">${r.out.length?Object.keys(n).sort((a,b)=>b-a).map(p=>`<span><i style="background:${PCOL[p]||'#666'}"></i>${n[p]} × ${p}</span>`).join(''):'<span>Just the bar</span>'}</div>${w<b?'<p class="mut" style="margin-bottom:12px">Lighter than the bar.</p>':r.left>.01?`<p class="mut" style="margin-bottom:12px">Your plates cannot make the last ${fx(r.left)} ${cfg().unit}. Closest is ${fx(toU(w)-r.left)} ${cfg().unit}.</p>`:''}`}
A.pcadd=el=>{UI.pc.w=Math.max(0,UI.pc.w+fromU(+el.dataset.v));$('#pcw').value=fx(toU(UI.pc.w)).replace(/,/g,'');drawPlates()};
document.addEventListener('input',e=>{if(e.target.id==='pcw'){UI.pc.w=fromU(num(e.target.value)||0);drawPlates()}if(e.target.id==='pcb'){UI.pc.b=+e.target.value;drawPlates()}});

/* warm-up */
A.warm2=()=>warmSheet(UI.sel);
function warmSheet(c){const e=c.o.ex[c.i],x=exOf(e.x),j=e.sets.findIndex(s=>s.k!=='w'),w=j<0?null:e.sets[j].w??hint(e,j,'w',c.o.id,c.o.gym);UI.sel=c;
  if(!w){sheet('Warm-up sets','<p class="mut">Fill in the weight of your first working set, then open this again.</p>');return}
  const b=x.e==='Barbell'?cfg().bar:x.e==='EZ bar'?10:0,l=warmups(w,b);UI.wu=l;
  sheet('Warm-up sets',`<p class="mut">Building up to ${kgT(w)}. These do not count towards volume or ranks.</p><ul style="margin:10px 0 16px">${l.map(s=>`<li class="li" style="min-height:48px"><b class="sp num">${s.w===b&&b?'Empty bar, ':''}${kgT(s.w)}</b><span class="num">${s.r} reps</span></li>`).join('')}</ul><button class="btn go full" data-a="warmadd" ${l.length?'':'disabled'}>Add ${l.length} warm-up sets</button>`)}
A.warmadd=()=>{const c=UI.sel,e=c.o.ex[c.i];e.sets=[...UI.wu.map(s=>({...s})),...e.sets.filter(s=>s.k!=='w'||s.ok)];shut();redrawEx(c)};

/* finishing and saving */
const tidy=o=>o.ex.map(e=>({x:e.x,...(e.note?{note:e.note}:{}),...(e.ss?{ss:e.ss}:{}),...(e.rest?{rest:e.rest}:{}),sets:e.sets.filter(s=>s.ok).map(s=>{const n={k:s.k||'n',ok:true};for(const f of 'wrtd')if(s[f]!=null)n[f]=s[f];return n})})).filter(e=>e.sets.length);
A.finish=async()=>{
  const o=UI.cur,ex=tidy(o),left=o.ex.reduce((a,e)=>a+e.sets.filter(s=>!s.ok).length,0);
  if(!ex.length){const a=await ask('No sets are ticked off','Tick the sets you have done, or discard this workout.',[['Keep going','no','go'],['Discard workout','yes','bad']]);if(a==='yes')dropCur();return}
  if(left){const a=await ask('Finish workout?',`${left} ${left===1?'set is':'sets are'} not ticked off and will be left out.`,[['Finish','yes','go'],['Keep going','no']]);if(a!=='yes')return}
  let end=Date.now();if(end-o.start>4*36e5){const a=await ask('Did you forget to stop?',`The clock says ${durT(end-o.start)}.`,[['Save as 60 minutes','60','go'],['Keep the full time','all']]);if(!a)return;if(a==='60')end=o.start+36e5}
  const before={lvl:M.st.level.l,badges:M.st.badges.filter(b=>b.ok).map(b=>b.n),overall:M.st.overall,streak:snapStreak(),mus:Object.fromEntries(Object.entries(M.st.musRank).map(([m,r])=>[m,r.step])),game:snapGame()};
  const id='w'+o.start.toString(36);Store.put(monthId(o.start),id,{name:!o.name.trim()||o.name===o.auto?dayName(ex):o.name.trim(),start:o.start,end,...(o.gym?{gym:o.gym}:{}),note:o.note||'',tpl:o.tpl||null,ex});
  Store.putMany(Rest.rows(o));Store.del('active','cur');UI.cur=null;if(lock)lock.release().catch(()=>{});derive();
  const p=UI.stack.pop();p.el.remove();renderNav();open('summary',{id,before});renderTab();
};
function dropCur(){Store.del('active','cur');UI.cur=null;if(lock)lock.release().catch(()=>{});close();renderNav()}
A.discard=async()=>{if(await ask('Discard this workout?','Nothing from it will be saved.',[['Keep going','no','go'],['Discard workout','yes','bad']])==='yes')dropCur()};
A.edsave=el=>{
  const c=ctx(el),o=c.o;
  if(c.m==='template'){if(!o.ex.length)return say('Add at least one exercise first');const id=o.id||uid();Store.put('templates',id,{name:o.name.trim()||'My plan',at:o.at||Date.now(),ex:o.ex.map(e=>({x:e.x,...(e.note?{note:e.note}:{}),...(e.ss?{ss:e.ss}:{}),...(e.rest?{rest:e.rest}:{}),sets:e.sets.map(s=>{const n={k:s.k||'n'};for(const f of 'wrtd')if(s[f]!=null)n[f]=s[f];return n})}))});UI.tp=null;close();say('Plan saved');return}
  const ex=tidy(o);if(!ex.length)return say('Tick off at least one set first');
  const id=o.id||'w'+o.start.toString(36)+uid().slice(-3),m=monthId(o.start);if(o.month&&o.month!==m)Store.del(o.month,o.id);
  Store.put(m,id,{name:o.name.trim()||'Workout',start:o.start,end:Math.max(o.end,o.start),note:o.note||'',...(o.gym?{gym:o.gym}:{}),...(o.imp?{imp:1}:{}),ex});UI.ed=null;derive();close();say('Workout saved');
};
A.delwo=async()=>{const o=UI.ed;if(await ask('Delete this workout?','Its sets, records and XP go with it.',[['Keep it','no','go'],['Delete workout','yes','bad']])==='yes'){Store.del(o.month,o.id);UI.ed=null;derive();const p=UI.stack.pop();p.el.remove();if(top_()&&top_().name==='workout')close();else refresh()}};
A.deltpl=async()=>{const o=UI.tp;if(await ask('Delete this plan?','Workouts you did with it stay in your history.',[['Keep it','no','go'],['Delete plan','yes','bad']])==='yes'){Store.del('templates',o.id);UI.tp=null;close()}};
