// First start: a few questions, then three short lessons you do with your own finger.
const OB={i:0,d:null};
const OSTEPS=['hello','figure','colours','weight','days','place','plan','import','set','bar','rank'];
function startIntro(){
  const c=cfg();OB.i=0;OB.d={sex:c.sex,unit:c.unit,goal:c.goal,place:c.place,w:M.bwKnown?M.bw:80,wset:M.bwKnown,sets:0,demo:[],wk:!!c.weekGoal,rk:0};
  if(!UI.stack.some(p=>p.name==='intro'))open('intro');
}
const recPlan=()=>{const d=OB.d;return d.place==='none'?5:d.place==='db'?4:d.goal<=2?2:d.goal===4?1:0};
PAGES.intro=()=>{
  const k=OSTEPS[OB.i],d=OB.d,q=(t,b)=>`<h1>${t}</h1>${b}`,next=(t='Next')=>`<button class="btn go full huge" data-a="obnext">${t}</button>`;
  const body={
    hello:()=>`<div class="stage ob" data-tap="0"></div>${q('Welcome to Lift','')}${next('Get started')}<button class="btn full" data-a="obrestore">I have a backup</button>`,
    figure:()=>`<div class="stage ob" data-tap="0"></div>${q('Pick your figure',`<div class="pick two2">${[['m','Male'],['f','Female']].map(([v,l])=>`<button data-a="obset" data-k="sex" data-v="${v}" class="${d.sex===v?'on':''}">${l}</button>`).join('')}</div>`)}${next()}`,
    colours:()=>`<div class="stage ob" data-tap="0"></div>${q('Pick your colours',swatches())}${next()}`,
    weight:()=>`<span class="sp"></span>${q('What do you weigh?',`<div class="wt"><button class="ib" data-a="obw" data-v="-1" aria-label="Less">−</button><input id="obw" inputmode="decimal" aria-label="Body weight" value="${fx(d.unit==='lb'?d.w/LB:d.w,1)}"><button class="ib" data-a="obw" data-v="1" aria-label="More">+</button></div><div class="pick two2" style="width:220px;margin:auto">${['kg','lb'].map(u=>`<button data-a="obset" data-k="unit" data-v="${u}" class="${d.unit===u?'on':''}">${u}</button>`).join('')}</div><p class="mut">Your ranks are based on it.</p>`)}<span class="sp"></span>${next()}`,
    days:()=>`<span class="sp"></span>${q('How often do you want to train?',`<div id="obbar">${weekBar(d.goal,d.goal,1)}</div><div class="wt"><button class="ib" data-a="obd" data-v="-1" aria-label="Less">−</button><b class="num" id="obn">${d.goal}</b><button class="ib" data-a="obd" data-v="1" aria-label="More">+</button></div><p class="mut">days a week</p><div class="set obsw"><div>Show it as a weekly goal</div><button class="sw" role="switch" aria-checked="${d.wk}" data-a="obwk" aria-label="Show it as a weekly goal"></button></div>`)}<span class="sp"></span>${next()}`,
    place:()=>`<span class="sp"></span>${q('Where do you train?',`<div class="pick">${[['gym','bar','Gym'],['db','list','Dumbbells at home'],['none','home','No equipment']].map(([v,i,l])=>`<button data-a="obset" data-k="place" data-v="${v}" class="${d.place===v?'on':''}">${icon(i,26)}${l}</button>`).join('')}</div>`)}<span class="sp"></span>${next()}`,
    plan:()=>{const p=PROG[recPlan()];return `<span class="sp"></span>${q(p[0],`<div class="obp">${p[2].map(x=>`<div>${bodies(planFill(progEx(x[1])))}<b>${x[0]}</b></div>`).join('')}</div>`)}<span class="sp"></span><button class="btn go full huge" data-a="obplan">Use this plan</button><button class="btn full" data-a="obnext">I'll make my own</button>`},
    import:()=>M.w.length?`<span class="sp"></span><div class="slam">${plate(M.st.overall||null,150,1)}</div>${q(`${M.w.length} workouts are in`,`<p class="mut">${M.st.overall?'That makes you '+M.st.overall.name+'.':'Your history is ready.'}</p>`)}<span class="sp"></span>${next()}`:`<span class="sp"></span>${icon('file',64)}${q('Bring your old workouts?','<p class="mut">From Liftoff, Strong or Hevy.</p>')}<span class="sp"></span>${next('Start fresh')}<button class="btn full" data-a="import">Import a file</button>`,
    set:()=>`<div id="obb" style="--bh:min(36vh,280px)">${bodies(obFill(),0)}</div>${q(d.sets>=3?'That is all there is to it':'Tap the tick after each set',`<div class="obset">${[0,1,2].map(j=>`<div class="sr ${j<d.sets?'ok':''}"><span class="k">${j+1}</span><b class="num">60 kg</b><b class="num">8 reps</b><button class="ck" data-a="obtick" data-v="${j}" aria-label="Set ${j+1} done">${icon('check')}</button></div>`).join('')}</div>`)}<span class="sp"></span>${d.sets>=3?next():''}`,
    bar:()=>{const s=demoS(),tr=d.demo.includes('x');return `<span class="sp"></span><div class="dstk ${s.n?'':'off'}">${flameArt(110,0)}<b class="num">${s.n}</b></div>${q(s.lost?'Three days off, streak lost':!tr?'Every training day adds one':s.off===2?'Two days off, train today':s.off===1?'One day off is fine':'You can take two days off',`<div class="srow sdemo"><span class="sd">${Array.from({length:7},(_,k)=>{const v=d.demo.slice(-7)[k];return `<span><i class="${v==='x'?'x':v==='r'?'r':v==='l'?'l':''}">${v==='x'?icon('check',18):v==='r'?icon('snow',16):v==='l'?icon('close',16):''}</i></span>`}).join('')}</span></div><div class="two2"><button class="btn" data-a="obload" data-v="r" ${tr&&!s.lost?'':'disabled'}>${icon('snow',20)}Day off</button><button class="btn ${tr?'':'go'}" data-a="obload" data-v="x">${icon('bar',22)}Train</button></div>`)}<span class="sp"></span>${tr?next():''}`},
    rank:()=>`<span class="sp"></span><div class="slam">${plate({tier:d.rk,div:1,name:TIERS[d.rk][0]},190,1)}</div>${q('Lift more, rank up',`<div class="five" style="flex-wrap:wrap;max-width:300px;margin:auto">${TIERS.map((t,i)=>`<span style="opacity:${i<=d.rk?1:.25};transition:opacity .3s">${plate({tier:i,div:1,name:t[0]},46)}</span>`).join('')}</div>`)}<span class="sp"></span>${next('Start training')}`
  }[k]();
  return `<div class="field intro"><div class="obtop">${OB.i?`<button class="ib" data-a="obback" aria-label="Back">${icon('back',26)}</button>`:'<span class="ib"></span>'}<div class="dots" role="img" aria-label="Step ${OB.i+1} of ${OSTEPS.length}">${OSTEPS.map((_,i)=>`<i class="${i<=OB.i?'on':''}"></i>`).join('')}</div><button class="link" data-a="obskip">Skip</button></div><div class="obbody" data-k="${k}">${body}</div></div>`;
};
const obFill=()=>hitFill({chest:{plan:3,done:OB.d.sets},triceps:{plan:3,done:OB.d.sets*.7},delts:{plan:3,done:OB.d.sets*.7}});
let obT=0;
PAGES.intro.after=p=>{
  clearInterval(obT);const k=OSTEPS[OB.i],st=$('.stage',p.el);
  if(st){if(p.stage&&p.sk===k){st.replaceWith(p.stage)}else{p.stage=st;p.sk=k;const hello=k==='hello',L=['deadlift','bench_db','pullup','squat','curl_db'],P=[['hams','glutes','lowback'],['chest'],['lats'],['quads','glutes'],['biceps']];let i=0;
    Figure.skin(SKIN);const go=()=>Figure.play(p.stage,MOVES[hello?L[i]:k==='colours'?'curl_db':'squat_db'],{female:OB.d.sex==='f',p:hello?P[i]:k==='colours'?['biceps']:['quads','glutes'],s:[]}).catch(()=>{if(p.stage.isConnected)p.stage.innerHTML=bodies(readyFill)});go();
    if(hello)obT=setInterval(()=>{if(OSTEPS[OB.i]!=='hello'||!p.el.isConnected)return clearInterval(obT);i=(i+1)%5;go()},6000)}}
  if(k==='rank'&&!calm()&&OB.d.rk<8)obT=setInterval(()=>{if(OSTEPS[OB.i]!=='rank'||!p.el.isConnected||OB.d.rk>=8)return clearInterval(obT);OB.d.rk++;draw(p)},480);
};
const obP=()=>UI.stack.find(p=>p.name==='intro'),obDraw=()=>{const p=obP();if(p)draw(p)};
A.obnext=()=>{if(OSTEPS[OB.i]==='weight')OB.d.wset=true;if(OB.i>=OSTEPS.length-1)return obDone();OB.i++;obDraw();obP().el.scrollTop=0};
A.obback=()=>{OB.i--;obDraw()};
A.obset=el=>{OB.d[el.dataset.k]=el.dataset.v;if(el.dataset.k==='sex')obP().sk='';obDraw()};
A.obw=el=>{const u=OB.d.unit==='lb'?LB:1;OB.d.w=Math.max(25,Math.round(OB.d.w/u*2)/2*u+el.dataset.v*u);$('#obw').value=fx(OB.d.w/u,1)};
document.addEventListener('input',e=>{if(e.target.id==='obw'){const v=num(e.target.value);if(v)OB.d.w=OB.d.unit==='lb'?v*LB:v}});
A.obd=el=>{OB.d.goal=Math.max(1,Math.min(7,OB.d.goal+ +el.dataset.v));$('#obn').textContent=OB.d.goal;$('#obbar').innerHTML=weekBar(OB.d.goal,OB.d.goal,0)};
A.obwk=el=>{OB.d.wk=!OB.d.wk;el.setAttribute('aria-checked',OB.d.wk)};
A.obplan=()=>{OB.d.plan=recPlan();A.obnext()};
A.obtick=el=>{const j=+el.dataset.v;wake();OB.d.sets=j<OB.d.sets?j:j+1;paintBody($('#obb'),obFill());const y=OB.d.sets;setTimeout(()=>{if(OB.d.sets===y)obDraw()},calm()?0:y>=3?420:0);document.querySelectorAll('.obset .sr').forEach((r,i)=>r.classList.toggle('ok',i<y));if(y>=3){flecks(innerWidth/2,innerHeight*.35,60);beep([[660,0],[990,.12]])}};
const demoS=()=>{let n=0,off=0,lost=false;for(const v of OB.d.demo){if(v==='x'){n=lost?1:n+1;off=0;lost=false}else if(++off>2){n=0;lost=true}}return{n,off,lost}};
A.obload=el=>{const v=el.dataset.v;wake();OB.d.demo.push(v==='r'&&demoS().off===2?'l':v);obDraw();const l=[...document.querySelectorAll('.sdemo i[class]:not([class=""])')].pop();if(l)l.classList.add('pop2');if(v==='x')beep([[660,0],[990,.12]])};
function obSave(){
  const d=OB.d;saveCfg({pal:palOf(),weekGoal:d.wk,sex:d.sex,unit:d.unit,place:d.place,onb:1});if(d.goal!==cfg().goal||!cfg().goalLog)setGoal(d.goal);
  if(d.wset&&(!M.bwL.length||Math.abs(M.bw-d.w)>.04)){const old=M.bwL.find(b=>dnum(b.d)===dnum(Date.now()));Store.put('body',old?old.id:uid(),{type:'weight',d:Date.now(),v:d.w})}
  if(d.plan!=null){PROG[d.plan][2].forEach((x,i)=>Store.put('templates',uid(),{name:x[0],at:Date.now()+i,ex:progEx(x[1])}))}
  derive();
}
function obDone(){obSave();obLeave()}
function obLeave(){clearInterval(obT);UI.tab='home';firstHome=true;while(UI.stack.length>1)UI.stack.shift().el.remove();close()}
A.obskip=()=>obDone();
A.replay=()=>{close();setTimeout(startIntro,calm()?0:200)};
