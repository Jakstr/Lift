// Exercises, ranks, XP, streaks, badges and import. Everything here is worked out from the saved workouts.
const MUS={chest:'Chest',delts:'Shoulders',reardelt:'Rear delts',traps:'Traps',upback:'Upper back',lats:'Lats',lowback:'Lower back',biceps:'Biceps',triceps:'Triceps',forearms:'Forearms',abs:'Abs',obliques:'Obliques',glutes:'Glutes',quads:'Quads',hams:'Hamstrings',calves:'Calves',adductors:'Adductors',abductors:'Abductors',neck:'Neck'};
const GROUPS={Chest:['chest'],Back:['lats','upback','traps','lowback'],Shoulders:['delts','reardelt','neck'],Arms:['biceps','triceps','forearms'],Core:['abs','obliques'],Legs:['quads','hams','glutes','calves','adductors','abductors']};
const groupOf=m=>Object.keys(GROUPS).find(g=>GROUPS[g].includes(m));
const EQUIP=['Barbell','Dumbbell','Machine','Cable','Bodyweight','Smith machine','EZ bar','Kettlebell','Band','Other'];
const TYPES={w:'Weight and reps',b:'Bodyweight plus weight',a:'Assisted bodyweight',r:'Reps only',t:'Time',d:'Distance and time'};
const TIERS=[['Iron',0,'#878C96'],['Bronze',.42,'#C47A42'],['Silver',.58,'#C9CFD8'],['Gold',.75,'#FFC21F'],['Platinum',.92,'#6FE0DA'],['Emerald',1.1,'#1DC776'],['Diamond',1.3,'#B48CFF'],['Master',1.52,'#FF4A5E'],['Legend',1.78,'#FF8F1F']];
const DIV=['','I','II','III'];
const DAY=864e5;
const M={ex:{},all:[],w:[],st:{},how:null};

/* ---------- dates and units ---------- */
const dnum=t=>{const d=new Date(t);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY)};
const wnum=n=>Math.floor((n+3)/7);              // Monday-based week number
const weekStart=w=>w*7-3;                        // day number of that Monday
const dayDate=n=>{const d=new Date(n*DAY);return new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())};
const monthId=t=>{const d=new Date(t);return 'w-'+d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const DEF={goal:3,rest:2,unit:'kg',sex:'m',restSec:120,restLearn:true,bar:20,sound:true,theme:'auto',autoRest:true,plates:[25,20,15,10,5,2.5,1.25],place:'gym',weekGoal:false};
const cfg=()=>({...DEF,...(Store.item('settings','main')||{})});
const LB=.45359237;
const toU=kg=>cfg().unit==='lb'?kg/LB:kg;
const fromU=v=>cfg().unit==='lb'?v*LB:v;
const num=v=>{if(v===''||v==null)return null;const n=parseFloat(String(v).replace(',','.').replace(/\s/g,''));return isFinite(n)?n:null};
const fx=(n,d=2)=>{const s=(Math.round(n*10**d)/10**d);return s.toLocaleString('en-US',{maximumFractionDigits:d})};
const kgT=(kg,d=2)=>fx(toU(kg),d)+' '+cfg().unit;
const secT=s=>{s=Math.round(s||0);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=String(s%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+x:m+':'+x};
const durT=ms=>{const m=Math.round(ms/6e4);return m>=60?Math.floor(m/60)+' h '+(m%60)+' min':m+' min'};
const parseT=(v,min)=>{v=String(v||'').trim();if(!v)return null;if(v.includes(':')){return v.split(':').map(Number).reduce((a,b)=>a*60+(b||0),0)}const n=num(v);return n==null?null:min?n*60:n};

/* ---------- exercises ---------- */
async function loadExercises(){const r=await fetch('data/exercises.json');if(!r.ok)throw new Error('exercises');M.base=await r.json();M.base.forEach((x,i)=>x.o=i);buildEx()}
function buildEx(){M.all=[...(M.base||[]),...Store.list('custom').map((c,i)=>({...c,i:c.id,mine:1,o:-1,p:c.p||[],s:c.s||[],c:c.t==='d'?'cardio':'strength'}))];M.ex={};for(const x of M.all)M.ex[x.i]=x}
const exOf=id=>M.ex[id]||{i:id,n:'Deleted exercise',e:'Other',p:[],s:[],t:'w',r:0,c:'strength'};
async function howTo(id){if(!M.how){const r=await fetch('data/instructions.json');M.how=new Map(await r.json())}return M.how.get(id)}
const NO={'markløft':'deadlift','knebøy':'squat','benkpress':'bench press','benk':'bench','nedtrekk':'pulldown','roing':'row','skulderpress':'shoulder press','sidehev':'lateral raise','utfall':'lunge','manual':'dumbbell','manualer':'dumbbell','hantel':'dumbbell','hantler':'dumbbell','stang':'barbell','vektstang':'barbell','maskin':'machine','kabel':'cable','strikk':'band','bånd':'band','kroppsvekt':'bodyweight','bryst':'chest','rygg':'back','skulder':'shoulder','skuldre':'shoulders','bein':'legs','ben':'legs','mage':'abs','rumpe':'glutes','lår':'quads','legger':'calves','legg':'calf','tåhev':'calf raise','armer':'arms','underarm':'forearms','planke':'plank','situps':'sit up','hopp':'jump','løping':'running','løp':'run','gå':'walking','sykkel':'cycling','tredemølle':'treadmill','svømming':'swimming','ski':'skiing','tur':'hiking','beinpress':'leg press','benpress':'leg press','hoftehev':'hip thrust','hofteløft':'hip thrust','pullups':'pull up','pullup':'pull up','pushups':'push up','pushup':'push up','chinup':'chin up','chinups':'chin up','dips':'dip','rdl':'romanian deadlift','ohp':'overhead press','db':'dumbbell','bb':'barbell','pecdeck':'chest fly machine','flyes':'fly','skullcrushers':'skullcrusher','hammercurl':'hammer curl'};
function searchEx({q='',mus='',eq='',recent=true}){
  const words=q.toLowerCase().replace(/[-_/(),]/g,' ').split(/\s+/).filter(Boolean).flatMap(w=>(NO[w]||w).split(' ')),st=M.st.exs||{},out=[];
  for(const x of M.all){
    if(mus){if(GROUPS[mus]?!x.p.some(m=>GROUPS[mus].includes(m)):mus==='Cardio'?x.c!=='cardio':mus==='Stretching'?x.c!=='stretch':!x.p.includes(mus))continue}
    if(mus&&mus!=='Cardio'&&x.c==='cardio')continue;
    if(mus&&mus!=='Stretching'&&x.c==='stretch'&&!words.length)continue;
    if(eq&&x.e!==eq&&!(eq==='Barbell'&&x.e==='EZ bar'))continue;
    let s=0;
    if(words.length){
      const n=x.n.toLowerCase().replace(/[-_/(),]/g,' '),h=n+' '+x.e.toLowerCase()+' '+x.p.map(m=>MUS[m]+' '+groupOf(m)).join(' ').toLowerCase()+(x.c==='cardio'?' cardio':x.c==='stretch'?' stretching':'');
      if(!words.every(w=>h.includes(w)||(w.length>4&&w.endsWith('s')&&h.includes(w.slice(0,-1)))))continue;
      for(const w of words)s+=new RegExp('(^| )'+w.replace(/[^a-z0-9æøå]/g,'')).test(n)?3:n.includes(w)?2:0;
      if(n.startsWith(words.join(' ')))s+=4;
    }
    if(recent&&st[x.i])s+=2+Math.min(3,st[x.i].n/6);
    if(x.mine)s+=1;if(x.z)s-=2;if(x.c==='stretch')s-=1;
    out.push([s,x]);
  }
  return out.sort((a,b)=>b[0]-a[0]||a[1].o-b[1].o).map(a=>a[1]);
}

/* ---------- strength maths ---------- */
const e1=(load,reps)=>!load||!reps?0:reps<=1?load:load*(1+Math.min(reps,15)/30);
const loadOf=(x,s,bw)=>x.t==='b'?bw+(s.w||0):x.t==='a'?Math.max(0,bw-(s.w||0)):(s.w||0);
const setVol=(x,s,bw)=>('wba'.includes(x.t)?loadOf(x,s,bw)*(s.r||0):0);
const LOWER=new Set(['quads','hams','glutes','calves','adductors','abductors','lowback']);
const refOf=(x,bw,sex)=>{
  if(!x.r||x.c==='stretch'||x.t==='d')return 0;
  const f=sex==='f';
  if(x.t==='w')return x.r*(bw/80)**.67*(f?(LOWER.has(x.p[0])?.68:.54):1);
  if(x.t==='b'||x.t==='a')return x.r*bw*(80/bw)**.33*(f?.85:1);
  if(x.t==='r')return x.r*(f?.62:1);
  return x.r;
};
const valOf=(x,s,bw)=>'wba'.includes(x.t)?e1(loadOf(x,s,bw),s.r):x.t==='r'?(s.r||0):x.t==='t'?(s.t||0):(s.d||0);
const scoreOf=(x,val,bw,sex)=>{const r=refOf(x,bw,sex);if(!r||!val)return 0;return 'rt'.includes(x.t)?Math.sqrt(val/r):val/r};
function rankOf(score){
  let i=0;while(i<8&&score>=TIERS[i+1][1])i++;
  if(!score)return null;
  const lo=TIERS[i][1],hi=i<8?TIERS[i+1][1]:lo+.36,f=Math.min(.9999,(score-lo)/(hi-lo)),d=Math.floor(f*3);
  const next=lo+(hi-lo)*(d+1)/3;
  return{tier:i,div:3-d,name:TIERS[i][0]+' '+DIV[3-d],step:i*3+d,pct:f*3-d,rp:Math.round((i*3+f*3)*100),next:i===8&&d===2?null:next,color:TIERS[i][2]};
}
const rankRP=rp=>{const st=Math.min(26,Math.floor(rp/100)),i=Math.floor(st/3),d=st%3;return{tier:i,div:3-d,name:TIERS[i][0]+' '+DIV[3-d],step:st,pct:Math.min(1,rp/100-st),rp:Math.round(rp),color:TIERS[i][2],next:st<26?(st+1)*100:null}};
const stepName=s=>rankRP(s*100).name;
// What one more division asks for, in the exercise's own unit.
function needFor(x,score,bw,sex){const r=refOf(x,bw,sex);return 'rt'.includes(x.t)?score*score*r:score*r}

/* ---------- everything derived ---------- */
function derive(){
  buildEx();
  const c=cfg(),bwL=Store.list('body').filter(b=>b.type==='weight').sort((a,b)=>a.d-b.d),bw0=c.bw||80;
  const bwAt=t=>{let v=bwL.length?bwL[0].v:bw0;for(const b of bwL){if(b.d<=t+DAY)v=b.v;else break}return v};
  M.bw=bwL.length?bwL[bwL.length-1].v:bw0;M.bwKnown=bwL.length>0||!!c.bw;M.bwL=bwL;
  M.w=Store.ids().filter(i=>i.startsWith('w-')).flatMap(i=>Store.list(i)).filter(w=>w.start&&w.ex).sort((a,b)=>a.start-b.start);
  const exs={},days=new Map(),weeks=new Map(),mus={};let xp=0,vol=0,prs=0,setsN=0,mins=0;
  // how long the streak was on each day, for the bonus
  const td=[...new Set(M.w.map(w=>dnum(w.start)))].sort((a,b)=>a-b),dm=new Map(td.map(d=>[d,1])),PS=pauses(dm,dnum(Date.now())).set,run=new Map();td.forEach((d,i)=>{let g=99;if(i){g=0;for(let q=td[i-1]+1;q<d;q++)if(!PS.has(q))g++}run.set(d,g<=c.rest?run.get(td[i-1])+1:1)});
  M.w.forEach((w,wi)=>{
    const bw=bwAt(w.start),d=dnum(w.start),wk=wnum(d),info=w.$={rk:{},vol:0,sets:0,reps:0,prs:[],ups:[],mus:{},dist:0,dmg:0,crit:0};
    let hitN=0;
    for(const e of w.ex){
      const x=exOf(e.x),sets=e.sets.filter(s=>s.k!=='w');if(!sets.length)continue;
      const st=exs[x.i]||(exs[x.i]={n:0,h:[],best:{},score:0,last:0});
      const b={w:0,v:0,vol:0,r:0,sv:0};
      for(const s of sets){const v=valOf(x,s,bw);b.w=Math.max(b.w,'wb'.includes(x.t)?(s.w||0):0);if(v>b.v){b.v=v;b.s=s}b.sv=Math.max(b.sv,setVol(x,s,bw));b.vol+=setVol(x,s,bw);if(++hitN<=SETCAP)b.hit=(b.hit||0)+(setVol(x,s,bw)||(x.t==='r'?(s.r||0)*bw*.6:x.t==='t'?(s.t||0)*bw*.1:x.t==='d'?(s.d||0)*250:0));b.r=Math.max(b.r,s.r||0);info.reps+=s.r||0;info.dist+=s.d||0}
      info.vol+=b.vol;info.sets+=sets.length;
      for(const m of x.p){info.mus[m]=(info.mus[m]||0)+sets.length}
      for(const m of x.s){info.mus[m]=(info.mus[m]||0)+sets.length*.5}
      const pr=(k,val,label)=>{if(val>0){const o=st.best[k];if(o&&st.n&&val>o.v+1e-6)info.prs.push({x:x.i,k,label,v:val,old:o.v,s:b.s});if(!o||val>o.v)st.best[k]={v:val,t:w.start,s:b.s}}};
      if('wba'.includes(x.t)){pr('e1',b.v,'Best 1RM');if(x.t!=='a')pr('w',b.w,'Heaviest weight');pr('sv',b.sv,'Best set volume')}
      else pr('v',b.v,x.t==='r'?'Most reps':x.t==='t'?'Longest time':'Longest distance');
      info.dmg+=b.hit||0;if(info.prs.some(p=>p.x===x.i))info.crit+=b.hit||0;
      const sc=scoreOf(x,b.v,bw,c.sex),r0=st.score;
      if(sc>st.score){const a=rankOf(st.score),n=rankOf(sc);if(st.n&&a&&n.step>a.step)info.ups.push({x:x.i,from:a.step,to:n.step});else if(!a)info.ups.push({x:x.i,from:-1,to:n.step});st.score=sc}
      // the rank of this exercise before and after the workout
      if(st.score)info.rk[x.i]={a:info.rk[x.i]?info.rk[x.i].a:r0,b:st.score};
      st.n++;st.last=w.start;st.h.push({g:w.gym,t:w.start,id:w.id,v:b.v,w:b.w,vol:b.vol,r:b.r,s:b.s,sets,b:sets});
    }
    for(const m in info.mus){const o=mus[m]||(mus[m]={last:0,lastP:0});if(info.mus[m]>=1)o.last=w.start}
    const prEx=new Set(info.prs.map(p=>p.x)).size;info.prEx=prEx;prs+=prEx;
    const ups=info.ups.reduce((a,u)=>a+(u.from<0?1:u.to-u.from),0);
    info.xpb=[['Turning up',100],['Sets',(d<GAME0?info.sets:Math.min(SETCAP,info.sets))*6],['Weight lifted',Math.min(120,Math.floor(info.vol/200))],['Distance',Math.min(120,Math.round(info.dist*8))],['Records',prEx*30],['Rank ups',Math.min(150,ups*25)]];
    info.xp=info.xpb.reduce((a,q)=>a+q[1],0);info.bonus=d<GAME0?0:Math.round(info.xp*Math.min(25,run.get(d))/100);info.xp+=info.bonus;info.xpb=[...info.xpb,['Streak bonus',info.bonus]].filter(q=>q[1]);
    xp+=info.xp;vol+=info.vol;setsN+=info.sets;info.no=wi+1;
    const mm=w.end?Math.min(300,(w.end-w.start)/6e4):0;mins+=mm;
    days.set(d,(days.get(d)||0)+1);
    const W=weeks.get(wk)||{n:0,xp:0,vol:0,sets:0,mus:{},days:new Set()};W.n++;W.xp+=info.xp;W.vol+=info.vol;W.sets+=info.sets;W.days.add(d);for(const m in info.mus)W.mus[m]=(W.mus[m]||0)+info.mus[m];weeks.set(wk,W);
  });
  for(const g of Store.list('game'))xp+=g.xp||0;
  // ranks
  const ranked=Object.keys(exs).filter(i=>exs[i].score>0).map(i=>({x:exOf(i),score:exs[i].score,rank:rankOf(exs[i].score)})).sort((a,b)=>b.score-a.score);
  const per={},top=[];for(const r of ranked){if(!r.x.s.length||r.x.iso)continue;const g=groupOf(r.x.p[0])||'Other';if((per[g]=per[g]||0)<2&&top.length<5){per[g]++;top.push(r)}}
  const mr={};for(const r of ranked)for(const m of r.x.p)(mr[m]=mr[m]||[]).push(r.rank.rp);
  const musRank={};for(const m in mr){const a=mr[m].slice(0,3);musRank[m]=rankRP(a.reduce((x,y)=>x+y,0)/a.length)}
  const overall=top.length===5?rankRP(top.reduce((a,r)=>a+r.rank.rp,0)/5):null;
  M.st={exs,days,weeks,mus,xp,vol,prs,sets:setsN,mins,ranked,top,musRank,overall,level:levelOf(xp),streak:streaks(days,weeks,c)};
  M.st.badges=badges();
  if(gameSync())derive();
}
function levelOf(xp){let l=1,need=200,left=xp;while(left>=need){left-=need;l++;need=200+(l-1)*50}return{l,left,need}}
const goalFor=(c,wk)=>{const g=c.goalLog||[];let v=g.length?g[0].goal:c.goal;for(const e of g)if(e.from<=wk)v=e.goal;return v};
// A pause for illness or travel freezes the streak. Training ends it, and there are only so many days a year.
const PAUSE=21;
function pauses(days,today){
  const set=new Set(),used={},yr=d=>dayDate(d).getFullYear();let open=null;
  for(const p of Store.list('pauses').sort((a,b)=>a.a-b.a)){
    let end=p.b??Math.max(today,p.a),live=p.b==null,full=false;for(const d of days.keys())if(d>=p.a&&d<=end){end=d-1;live=false}
    for(let d=p.a;d<=end;d++){if(set.has(d))continue;const y=yr(d);if((used[y]||0)>=PAUSE){full=true;break}if(d<=today)used[y]=(used[y]||0)+1;set.add(d)}
    if(live&&!full)open=p;
  }
  return{set,open,left:PAUSE-(used[yr(today)]||0)};
}
function streaks(days,weeks,c){
  const today=dnum(Date.now()),wk=wnum(today),cnt=w=>weeks.has(w)?weeks.get(w).days.size:0,goal=goalFor(c,wk),done=cnt(wk);
  let week=done>=goal?1:0;for(let w=wk-1;cnt(w)>=goalFor(c,w);w--)week++;
  let bestW=0,run=0;const ks=[...weeks.keys()];if(ks.length)for(let w=Math.min(...ks);w<=wk;w++){if(cnt(w)>=goalFor(c,w)){run++;bestW=Math.max(bestW,run)}else if(w!==wk)run=0}
  // every training day adds one. Up to `rest` days off in between are fine, one more and it is gone.
  const P=pauses(days,today),offs=(a,b)=>{let n=0;for(let d=a+1;d<b;d++)if(!P.set.has(d))n++;return n};
  const ds=[...days.keys()].sort((a,b)=>a-b),mx=c.rest;let run2=0,bestD=0,day=0,left=mx,by=null,from=null;
  ds.forEach((d,i)=>{run2=i&&(d-ds[i-1]-1<=mx||P.set.size&&offs(ds[i-1],d)<=mx)?run2+1:1;bestD=Math.max(bestD,run2)});
  if(ds.length){const L=ds[ds.length-1],gap=offs(L,today);if(gap<=mx){day=run2;from=ds[ds.length-run2];left=mx-gap;if(!P.open){by=L;for(let n=0;n<=mx;)if(!P.set.has(++by))n++}}}
  return{goal,done,week,bestW,day,bestD,left,by,from,today,trained:days.has(today),paused:day?P.open:null,off:P.set,pauseLeft:P.left};
}
function badges(){
  const s=M.st,w=M.w,b1=n=>((s.exs[n]||{best:{}}).best.w||{v:0}).v,maxW=ids=>Math.max(0,...ids.map(b1)),hr=t=>new Date(t).getHours();
  const bench=maxW(['Barbell_Bench_Press_-_Medium_Grip']),sq=maxW(['Barbell_Squat','Barbell_Full_Squat']),dl=maxW(['Barbell_Deadlift','Sumo_Deadlift','Trap_Bar_Deadlift']),tot=bench+sq+dl;
  const full=Math.max(0,...[...s.weeks.values()].map(k=>Object.values(GROUPS).filter(g=>g.some(m=>k.mus[m]>=1)).length));
  const topStep=s.ranked.length?s.ranked[0].rank.tier:-1;
  const L=[['First plate','Finish your first workout',w.length,1],['Ten down','Finish 10 workouts',w.length,10],['Quarter century','Finish 25 workouts',w.length,25],['Half century','Finish 50 workouts',w.length,50],['Hundred club','Finish 100 workouts',w.length,100],['Regular','Finish 250 workouts',w.length,250],
  ['Warmed up','Hit your weekly goal 2 weeks in a row',s.streak.bestW,2],['Month strong','Hit your weekly goal 4 weeks in a row',s.streak.bestW,4],['Quarter strong','Hit your weekly goal 12 weeks in a row',s.streak.bestW,12],['Half a year','Hit your weekly goal 26 weeks in a row',s.streak.bestW,26],['Whole year','Hit your weekly goal 52 weeks in a row',s.streak.bestW,52],['Thirty days','Reach a streak of 30 training days',s.streak.bestD,30],
  ['Record breaker','Set 10 records',s.prs,10],['Record collector','Set 50 records',s.prs,50],['Record machine','Set 200 records',s.prs,200],
  ['Ten tonnes','Lift 10,000 kg in total',s.vol,1e4],['Hundred tonnes','Lift 100,000 kg in total',s.vol,1e5],['Kilotonne','Lift 1,000,000 kg in total',s.vol,1e6],
  ['Two plates','Bench 100 kg',bench,100],['Three plates','Squat 140 kg',sq,140],['Four plates','Deadlift 180 kg',dl,180],['500 total','Bench, squat and deadlift add up to 500 kg',tot,500],
  ['Head to toe','Train all six muscle groups in one week',full,6],['Placed','Get your overall rank',s.top.length,5],['Going gold','Reach Gold in any exercise',topStep+1,4],['Precious stone','Reach Diamond in any exercise',topStep+1,7],['Legendary','Reach Legend in any exercise',topStep+1,9],
  ['Early bird','Start a workout before 07:00',w.some(x=>hr(x.start)<7&&hr(x.start)>=4&&!x.imp)?1:0,1],['Night shift','Start a workout after 21:00',w.some(x=>hr(x.start)>=21&&!x.imp)?1:0,1],['All-rounder','Log 50 different exercises',Object.keys(s.exs).length,50],['On a roll','Reach a streak of 10 training days',s.streak.bestD,10],['Unbroken','Reach a streak of 50 training days',s.streak.bestD,50],['Hundred days','Reach a streak of 100 training days',s.streak.bestD,100]];
  const T=['1','10','25','50','100','250','2 wk','4 wk','12 wk','26 wk','52 wk','30 d','10','50','200','10 t','100 t','1000 t','100','140','180','500','','','','','','','','','10 d','50 d','100 d'],I={22:'target',23:'rank',24:'rank',25:'rank',26:'rank',27:'cal',28:'timer',29:'list'};
  return L.map(([n,d,v,g],i)=>({n,d,v,g,ok:v>=g,t:T[i],i:I[i]||'medal'})).filter(b=>b.ok||cfg().weekGoal||!b.d.includes('weekly goal'));
}
// Which muscles a list of exercises hits: done and planned sets.
function hits(list){const o={};for(const e of list){const x=exOf(e.x);for(const s of e.sets){if(s.k==='w')continue;for(const [ms,f] of [[x.p,1],[x.s,.5]])for(const m of ms){const a=o[m]||(o[m]={plan:0,done:0});a.plan+=f;if(s.ok)a.done+=f}}}return o}
// Last time you did it. Machines and cables are not alike from gym to gym, so the same gym comes first.
const gymy=x=>['Machine','Cable','Smith machine'].includes(x.e);
const lastH=(id,skip,gym)=>{const s=M.st.exs[id];if(!s)return null;const a=s.h.filter(h=>h.id!==skip);if(!a.length)return null;if(gym&&gymy(exOf(id))){const b=a.filter(h=>h.g===gym);if(b.length)return b[b.length-1]}return a[a.length-1]};
const lastSets=(id,skip,gym)=>{const h=lastH(id,skip,gym);return h?h.sets:null};
const gyms=()=>Store.list('gyms').sort((a,b)=>(a.at||0)-(b.at||0)),gymName=id=>(Store.item('gyms',id)||{}).n||'';
// What to go for today: one more rep than last time, or the next weight once the reps are at the top of your own range.
function coach(id,gym,skip){
  const x=exOf(id),st=M.st.exs[id];if(!st||x.t==='d')return null;const here=st.h.filter(h=>h.id!==skip&&h.b.length&&(!gym||!gymy(x)||h.g===gym||!st.h.some(q=>q.g===gym))),h=here.slice(-12);if(!h.length)return null;
  const top=q=>q.b.reduce((a,s)=>x.t==='w'?((s.w||0)>(a.w||0)||((s.w||0)===(a.w||0)&&s.r>a.r)?s:a):((s.r||s.t||0)>(a.r||a.t||0)?s:a)),L=top(h[h.length-1]);
  if(x.t==='t')return L.t?{t:L.t+5,last:L}:null;if(x.t==='r')return{r:(L.r||0)+1,last:L};if(x.t==='b'||x.t==='a')return L.r?{...(L.w?{w:L.w}:{}),r:L.r+1,last:L}:null;
  if(!L.w||!L.r)return null;
  const pt=planTarget(id,h,top);if(pt)return pt;
  const rs=h.map(q=>top(q).r).filter(Boolean).sort((a,b)=>a-b),hi=Math.min(20,Math.max(8,rs[Math.floor(rs.length*.8)]||10)),lo=Math.max(4,Math.min(hi-2,rs[Math.floor(rs.length*.25)]||8));
  if(L.r<hi)return{w:L.w,r:L.r+1,last:L};
  const used=[...new Set(here.flatMap(q=>q.b.map(s=>s.w||0)))].sort((a,b)=>a-b),gaps=used.slice(1).map((v,i)=>v-used[i]).filter(g=>g>=1).sort((a,b)=>a-b),step=gaps.length>2?gaps[gaps.length>>2]:x.e==='Dumbbell'?2:2.5;
  const nx=used.find(v=>v>L.w+.4&&v<=L.w*1.2);return{w:nx||Math.round((L.w+Math.max(1,step))*10)/10,r:lo,last:L,up:1};
}
/* plans made from what you already do: the exercises that keep coming back on the same kind of day */
function habits(){
  const a=M.w.filter(w=>w.ex.length>=3).slice(-45),by={};for(const w of a){const d=dayName(w.ex);(by[d]=by[d]||[]).push(w)}
  return Object.entries(by).filter(([,l])=>l.length>=4).sort((p,q)=>q[1].length-p[1].length).slice(0,4).map(([n,l])=>{
    const r=l.slice(-10),m=new Map();r.forEach((w,wi)=>w.ex.forEach((e,i)=>{const o=m.get(e.x)||{x:e.x,n:0,pos:0,sets:[],wt:0};o.n++;o.wt+=1+wi/r.length;o.pos+=i/w.ex.length;o.sets.push(e.sets.filter(s=>s.k!=='w'));m.set(e.x,o)}));
    const med=v=>v.sort((x,y)=>x-y)[v.length>>1],size=Math.min(8,Math.max(4,med(r.map(w=>w.ex.length)))),ex=[...m.values()].filter(o=>o.n>=Math.max(2,r.length*.3)).sort((p,q)=>q.wt-p.wt).slice(0,size).sort((p,q)=>p.pos/p.n-q.pos/q.n);
    return{n,k:l.length,ex:ex.map(o=>{const c=Math.max(2,med(o.sets.map(s=>s.length)));return{x:o.x,sets:Array.from({length:c},(_,j)=>{const rr=o.sets.map(s=>s[j]&&s[j].r).filter(Boolean);return rr.length?{k:'n',r:med(rr)}:{k:'n'}})}})}}).filter(p=>p.ex.length>=3);
}
// Exercises you used to do a lot and have not touched for a while.
const dusty=()=>{const now=Date.now();return Object.entries(M.st.exs).filter(([id,s])=>s.n>=8&&now-s.last>45*DAY&&exOf(id).c!=='cardio').sort((a,b)=>b[1].n-a[1].n).slice(0,5).map(([id,s])=>({x:exOf(id),n:s.n,last:s.last}))};

/* the year in numbers */
const years=()=>[...new Set(M.w.map(w=>new Date(w.start).getFullYear()))].sort((a,b)=>b-a);
function recap(y){
  const W=M.w.filter(w=>new Date(w.start).getFullYear()===y),P=M.w.filter(w=>new Date(w.start).getFullYear()<y);if(!W.length)return null;
  const ex={},mus={},wd=Array(7).fill(0),hr=Array(24).fill(0),days=new Set(),mo=Array(12).fill(0);let vol=0,sets=0,mins=0,prs=0,km=0,big=null;
  for(const w of W){const d=new Date(w.start);wd[(d.getDay()+6)%7]++;hr[d.getHours()]++;mo[d.getMonth()]++;days.add(dnum(w.start));vol+=w.$.vol;sets+=w.$.sets;prs+=w.$.prEx;mins+=Math.min(300,(w.end-w.start)/6e4);km+=w.$.dist;if(!big||w.$.vol>big.$.vol)big=w;for(const m in w.$.mus)mus[m]=(mus[m]||0)+w.$.mus[m];
    for(const e of w.ex){const x=exOf(e.x),s=e.sets.filter(q=>q.k!=='w');const o=ex[x.i]||(ex[x.i]={x,n:0,s:0,h:[]});o.n++;o.s+=s.length;const h=M.st.exs[x.i]&&M.st.exs[x.i].h.find(q=>q.id===w.id);if(h&&h.v)o.h.push({t:w.start,v:h.v,g:w.gym})}}
  const fav=Object.values(ex).sort((a,b)=>b.s-a.s);
  // best gain: the average of the first three days against the best three of the last five, on the same machines
  let gain=null;for(const o of Object.values(ex)){if(o.x.t!=='w'||!refOf(o.x,80,'m'))continue;const g={};for(const h of o.h)(g[h.g||'']=g[h.g||'']||[]).push(h);const l=gymy(o.x)?Object.values(g).sort((a,b)=>b.length-a.length)[0]:o.h;if(!l||l.length<8||l[l.length-1].t-l[0].t<60*DAY)continue;const av=a=>a.reduce((q,h)=>q+h.v,0)/a.length,a=av(l.slice(0,3)),b=av(l.slice(-5).sort((p,q)=>q.v-p.v).slice(0,3)),k=b/a-1;if(k>.02&&(!gain||k>gain.k))gain={x:o.x,k,a,b,h:l}}
  let run=0,best=0,prev=null;for(const wk of [...M.st.weeks.keys()].sort((a,b)=>a-b)){if(new Date(dayDate(weekStart(wk))).getFullYear()!==y)continue;run=prev!=null&&wk===prev+1?run+1:1;prev=wk;best=Math.max(best,run)}
  const news=Object.values(ex).filter(o=>!P.some(w=>w.ex.some(e=>e.x===o.x.i))).length,mi=a=>a.indexOf(Math.max(...a));
  return{y,n:W.length,days,vol,sets,hours:mins/60,prs,km,big,mus,fav,gain,best,news:P.length?news:0,wd:mi(wd),hr:mi(hr),wdN:wd,mo,per:Math.round(W.length/Math.max(1,(Math.min(Date.now(),+new Date(y+1,0,1))-Math.max(+new Date(y,0,1),W[0].start))/(7*DAY))*10)/10};
}

/* ---------- plates and warm-up ---------- */
const PCOL={25:'#E3132C',20:'#1F56E0',15:'#FFC800',10:'#0E9B4A',5:'#F4F4F0',2.5:'#E3132C',1.25:'#B9BDC6',55:'#E3132C',45:'#1F56E0',35:'#FFC800'};
function loadBar(total,bar,av){let side=(total-bar)/2;const out=[];for(const p of [...av].sort((a,b)=>b-a))while(side>=p-1e-6){out.push(p);side-=p}return{out,left:Math.max(0,side*2)}}
function warmups(w,bar){const r=v=>Math.max(bar,Math.round(v/2.5)*2.5),o=[];const add=(a,n)=>{if(a<w&&!o.some(s=>s.w===a))o.push({w:a,r:n,k:'w'})};if(bar)add(bar,10);add(r(w*.5),6);add(r(w*.7),4);add(r(w*.85),2);return o}

/* ---------- import ---------- */
function parseCSV(t){
  t=t.replace(/^\uFEFF/,'');const h=t.slice(0,t.search(/\r?\n|$/)),n=c=>h.split(c).length,dl=[',',';','\t'].sort((a,b)=>n(b)-n(a))[0];
  const rows=[];let r=[],f='',q=false;
  for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"'&&!f)q=true;else if(c===dl){r.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;r.push(f);if(r.some(x=>x.trim()))rows.push(r);r=[];f=''}else f+=c}
  r.push(f);if(r.some(x=>x.trim()))rows.push(r);return rows;
}
const MON={jan:0,feb:1,mar:2,apr:3,may:4,mai:4,jun:5,jul:6,aug:7,sep:8,oct:9,okt:9,nov:10,dec:11,des:11};
function parseDate(s,mdy){
  s=String(s||'').trim();if(!s)return null;
  if(/^\d{10}(\.\d+)?$/.test(s))return +s*1000;if(/^\d{13}$/.test(s))return +s;
  const tm=s.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([ap]m)?/i);let H=12,Mi=0,S=0;if(tm){H=+tm[1];Mi=+tm[2];S=+(tm[3]||0);if(tm[4]){H=H%12+(/p/i.test(tm[4])?12:0)}}
  if(/^\d{4}-\d\d-\d\dT.*(Z|[+-]\d\d:?\d\d)$/.test(s)){const d=Date.parse(s);if(!isNaN(d))return d}
  let m=s.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);if(m)return +new Date(+m[1],m[2]-1,+m[3],H,Mi,S);
  m=s.match(/(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})/);if(m){let a=+m[1],b=+m[2],y=+m[3];if(y<100)y+=2000;const us=b>12||(mdy&&a<=12);return +new Date(y,(us?a:b)-1,us?b:a,H,Mi,S)}
  m=s.match(/(\d{1,2})\.?\s+([a-zæøå]{3})[a-zæøå]*\.?,?\s+(\d{4})/i);if(m&&MON[m[2].toLowerCase()]!=null)return +new Date(+m[3],MON[m[2].toLowerCase()],+m[1],H,Mi,S);
  m=s.match(/([a-zæøå]{3})[a-zæøå]*\.?\s+(\d{1,2}),?\s+(\d{4})/i);if(m&&MON[m[1].toLowerCase()]!=null)return +new Date(+m[3],MON[m[1].toLowerCase()],+m[2],H,Mi,S);
  const d=Date.parse(s);return isNaN(d)?null:d;
}
const COLS=[['date',/^(date|dato|start.?time|started|start|workout.?date|performed|timestamp|created|time.?started|logged)/],['end',/^(end.?time|ended|finish|completed.?at|end)/],['workout',/^(workout.?(name|title)?|title|session|routine|okt|treningsokt|name.?of.?workout)$/],['ex',/(exercise.?(name|title)?|^ovelse|^lift$|^movement)/],['kind',/(set.?type|^type$)/],['order',/^(set.?(order|index|number|nr|no|#)?|sett|order)$/],['weight',/(weight|^vekt|^load|^kg$|^lbs?$)/],['reps',/(^reps?|repetitions|^repetisjoner)/],['count',/^(sets|num.?sets|set.?count|antall.?sett)$/],['dist',/(distance|distanse|^km$|^miles$)/],['sec',/(second|^duration.?s|set.?duration|^time$|hold)/],['dur',/(duration|varighet|length|minutes)/],['note',/(note|comment|notat)/],['unit',/^(unit|weight.?unit|units)$/]];
function mapCols(head){
  const m={},used=new Set(),n=head.map(h=>h.toLowerCase().trim().replace(/ø/g,'o').replace(/å/g,'a').replace(/æ/g,'ae').replace(/[()_]+/g,' ').replace(/\s+/g,' ').trim());
  const bad={weight:/body ?weight|unit/,ex:/note|id$|type|muscle|category/,date:/end/,note:/workout/};
  for(const [k,re] of COLS){const i=n.findIndex((h,i)=>!used.has(i)&&re.test(h)&&!(bad[k]&&bad[k].test(h)));if(i>=0){m[k]=i;used.add(i)}}
  if(m.ex==null){const i=n.findIndex((h,i)=>!used.has(i)&&/^name$/.test(h));if(i>=0)m.ex=i}
  m.lb=m.weight!=null&&/lb|pound/.test(n[m.weight]);m.kgKnown=m.weight!=null&&/kg|kilo|lb|pound/.test(n[m.weight]);m.mi=m.dist!=null&&/mi/.test(n[m.dist]);m.meters=m.dist!=null&&/ m$|meter/.test(n[m.dist])&&!/km|kilo/.test(n[m.dist]);
  return m;
}
const SYN={flye:'fly',flyes:'fly',biceps:'bicep',triceps:'tricep',pullups:'pull up',pullup:'pull up',pullups:'pull up',pushups:'push up',pushup:'push up',pushups:'push up',chinup:'chin up',dips:'dip',curls:'curl',raises:'raise',rows:'row',extensions:'extension',squats:'squat',lunges:'lunge',crunches:'crunch',situp:'sit up',db:'dumbbell',bb:'barbell',ez:'ez',ohp:'overhead press',military:'overhead',barbells:'barbell',dumbbells:'dumbbell',laterals:'lateral',lat:'lat',pec:'chest',deck:'fly',reardelt:'rear delt',calves:'calf',bodyweight:'',machine:'machine',leverage:'machine',lever:'machine',skullcrushers:'skullcrusher',crusher:'crusher',the:'',with:'',on:'',grip:'',medium:''};
const toks=n=>[...new Set(n.toLowerCase().replace(/[^a-z0-9æøå]+/g,' ').trim().split(' ').flatMap(w=>(SYN[w]??NO[w]??w).split(' ')).filter(Boolean))];
// What the exercises are called in Liftoff, where the words alone would point at the wrong one.
const ALIAS=Object.fromEntries(`iso-lateral row=x_Iso_Lateral_Row|iso lateral row=x_Iso_Lateral_Row|iso-lateral shoulder press=x_Iso_Lateral_Shoulder_Press|iso-lateral chest press=x_Iso_Lateral_Chest_Press|iso-lateral incline chest press=x_Iso_Lateral_Incline_Press|iso-lateral lat pulldown=x_Iso_Lateral_Lat_Pulldown|iso-lateral front lat pulldown=x_Iso_Lateral_Lat_Pulldown|pull ups=Pullups|chin ups=Chin-Up|push ups=Pushups|dips=Dips_-_Triceps_Version|chest dips=Dips_-_Chest_Version|half kneeling one arm lat pulldown=x_Half_Kneeling_Lat_Pulldown|incline side lying lateral raise=x_Incline_Side_Lying_Lateral_Raise|one arm cable reverse fly=x_One_Arm_Cable_Reverse_Fly|one arm dumbbell lateral raise=x_One_Arm_Lateral_Raise|horizontal leg press=x_Horizontal_Leg_Press|leg press=Leg_Press|tricep pushdown=Triceps_Pushdown|tricep rope pushdown=Triceps_Pushdown_-_Rope_Attachment|single arm tricep pushdown=Cable_One_Arm_Tricep_Extension|neutral grip lat pulldown=x_Neutral_Grip_Lat_Pulldown|close grip lat pulldown=Close-Grip_Front_Lat_Pulldown|lat pulldown=Wide-Grip_Lat_Pulldown|one arm lat pulldown=One_Arm_Lat_Pulldown|cable reverse fly=Cable_Rear_Delt_Fly|dumbbell row=One-Arm_Dumbbell_Row|treadmill=Running_Treadmill|walking=Walking_Outdoor|dumbbell spider curl=x_Spider_Curl_Dumbbell|machine seated crunch=Ab_Crunch_Machine|one arm seated cable row=Seated_One-arm_Cable_Pulley_Rows|wide grip seated cable row=x_Wide_Grip_Cable_Row|seated cable row=Seated_Cable_Rows|ez bar lying tricep extension=EZ-Bar_Skullcrusher|lying tricep extension=EZ-Bar_Skullcrusher|reverse ez bar curl=x_Reverse_Curl_EZ|ez bar curl=EZ-Bar_Curl|one arm dumbbell preacher curl=One_Arm_Dumbbell_Preacher_Curl|one arm cable bicep curl=Standing_One-Arm_Cable_Curl|chest press=Machine_Bench_Press|machine chest press=Machine_Bench_Press|incline machine bench press=Leverage_Incline_Chest_Press|machine back extension=x_Back_Extension_Machine|captain's chair knee raise=Knee_Hip_Raise_On_Parallel_Bars|bodyweight calf raise=x_Bodyweight_Calf_Raise|dumbbell fly=Dumbbell_Flyes|hanging knee raise=Wind_Sprints|incline hammer curl=Incline_Hammer_Curls|machine calf press=Calf_Press|machine calf raise=Standing_Calf_Raises|cable wrist curl=Cable_Wrist_Curl|dumbbell reverse wrist curl=Seated_Dumbbell_Palms-Down_Wrist_Curl|dumbbell wrist curl=Seated_Dumbbell_Palms-Up_Wrist_Curl|machine row=Leverage_Iso_Row|bent over row=Bent_Over_Barbell_Row|bench press=Barbell_Bench_Press_-_Medium_Grip|romanian deadlift=Romanian_Deadlift`.split('|').map(s=>s.split('=')));
let TOK=null;
function matchEx(name){
  if(!TOK||TOK.n!==M.all.length)TOK={n:M.all.length,a:M.all.map(x=>[x,toks(x.n+(x.z&&!x.n.toLowerCase().includes(x.e.toLowerCase())?' '+x.e:''))])};
  const low=name.toLowerCase().trim();if(ALIAS[low]&&M.ex[ALIAS[low]])return{x:M.ex[ALIAS[low]],s:1};const ex=M.all.find(x=>x.n.toLowerCase()===low);if(ex)return{x:ex,s:1};
  const a=toks(name);let best=null,bs=0;
  for(const [x,b] of TOK.a){let c=0;for(const w of a)if(b.includes(w))c++;let s=c/(a.length+b.length-c);if(x.z)s-=.04;if(x.c==='stretch')s-=.1;if(s>bs||(s===bs&&best&&x.o<best.o)){bs=s;best=x}}
  return{x:best,s:bs};
}
// Liftoff writes pounds without saying so. Gym weights sit on round numbers in the unit they were typed in.
function looksLb(a){const w=a.filter(v=>v>0);if(w.length<12)return false;const off=v=>Math.abs(v*2-Math.round(v*2))/2,kg=w.filter(v=>off(v)<.011).length,lb=w.filter(v=>off(v*LB)<.03).length;return lb>kg*1.05}
const neat=kg=>{const h=Math.round(kg*4)/4;return Math.abs(kg-h)<.045?h:Math.round(kg*10)/10};
function readImport(text,opt={}){
  const rows=parseCSV(text);if(rows.length<2)throw new Error('That file has no rows. Export it again and pick the new file.');
  let hi=rows.findIndex((r,i)=>i<8&&(m=>m.ex!=null&&m.date!=null)(mapCols(r)));
  if(hi<0)throw new Error('Could not find a date column and an exercise column. The first line of the file was: '+rows[0].slice(0,8).join(', '));
  const c=mapCols(rows[hi]),get=(r,k)=>c[k]==null?'':(r[c[k]]||'').trim(),W=new Map(),names=new Map();
  const mdy=opt.mdy??rows.slice(hi+1).some(r=>{const m=get(r,'date').match(/^(\d{1,2})[-/.](\d{1,2})[-/.]\d/);return m&&+m[2]>12});
  const lb=opt.lb??(c.kgKnown||c.unit!=null?c.lb:looksLb(rows.slice(hi+1).map(r=>num(get(r,'weight')))));let skipped=0;
  for(const r of rows.slice(hi+1)){
    const t=parseDate(get(r,'date'),mdy),name=get(r,'ex');if(!t||!name){skipped++;continue}
    const ord=get(r,'order');if(/rest|note/i.test(ord)){skipped++;continue}
    const wn=get(r,'workout'),key=t+'|'+wn,w=W.get(key)||{name:wn,start:t,ex:[],by:new Map()};W.set(key,w);
    if(!w.end){const e=parseDate(get(r,'end'),mdy);if(e&&e>t)w.end=e;else{const d=get(r,'dur'),m=[0,(d.match(/(\d+)\s*h/i)||[])[1],(d.match(/(\d+)\s*m/i)||[])[1]];let ms=0;if(/\d\s*[hm]/i.test(d))ms=((+m[1]||0)*60+(+m[2]||0))*6e4;else if(/^\d+:\d+/.test(d))ms=parseT(d)*1000;else if(num(d))ms=num(d)*(num(d)>400?1000:6e4);if(ms)w.end=t+ms}}
    let e=w.by.get(name);if(!e){e={name,sets:[]};w.by.set(name,e);w.ex.push(e)}
    names.set(name,(names.get(name)||0)+1);
    const kd=(get(r,'kind')+' '+ord).toLowerCase(),wv=num(get(r,'weight')),ul=/lb/i.test(get(r,'unit'))||(lb&&!/kg/i.test(get(r,'unit'))),s={k:/warm|^\s*w\s*$|oppvarm/.test(kd)?'w':/drop|^\s*d\s*$/.test(kd)?'d':/fail|^\s*f\s*$/.test(kd)?'f':'n',ok:true};
    if(wv)s.w=ul?neat(wv*LB):Math.round(wv*100)/100;const rp=num(get(r,'reps'));if(rp)s.r=Math.round(rp);
    const ds=num(get(r,'dist'));if(ds)s.d=c.mi?ds*1.609344:c.meters?ds/1000:ds;const sc=parseT(get(r,'sec'));if(sc)s.t=sc;
    if(!s.r&&!s.t&&!s.d){skipped++;continue}
    const nc=Math.min(20,Math.max(1,num(get(r,'count'))||1));for(let i=0;i<nc;i++)e.sets.push({...s});
  }
  // a walk or a few push ups logged afterwards has no clock time of its own
  const ws=[...W.values()].map(w=>{const ex=w.ex.filter(e=>e.sets.length),n=ex.reduce((a,e)=>a+e.sets.length,0),tm=ex.reduce((a,e)=>a+e.sets.reduce((b,s)=>b+(s.t||0),0),0)*1000;let d=w.end?w.end-w.start:0;if(!d&&n>5)d=36e5;if(tm>d&&tm<=6*36e5)d=tm;if(d<12e4*Math.min(n,3))d=Math.max(d,n*6e4,tm<=6*36e5?tm:0);return{name:w.name.trim(),start:w.start,end:w.start+d,ex}}).filter(w=>w.ex.length);
  if(!ws.length)throw new Error('No sets with reps, time or distance were found in that file.');
  const map=[...names].map(([name,n])=>{const m=matchEx(name);return{name,n,x:m.s>=.6?m.x.i:null,s:m.s,near:m.x}}).sort((a,b)=>(a.x?1:0)-(b.x?1:0)||a.s-b.s);
  return{ws,map,skipped,lb,mdy,askUnit:!c.kgKnown&&c.weight!=null&&c.unit==null};
}
// Push, Pull, Legs and so on, from what was actually trained.
function dayName(ex){
  const n={push:0,pull:0,legs:0,core:0,cardio:0};let tot=0;
  for(const e of ex){const x=exOf(e.x),k=(e.sets||[]).filter(s=>s.k!=='w').length;if(!k)continue;tot+=k;const m=x.p[0];n[x.c==='cardio'?'cardio':['chest','delts','triceps'].includes(m)?'push':['abs','obliques'].includes(m)?'core':GROUPS.Legs.includes(m)?'legs':'pull']+=k}
  if(!tot)return'Workout';if(ex.length===1)return exOf(ex[0].x).n.replace(/ \(.*/,'');if(n.cardio===tot)return'Cardio';
  const t=n.push+n.pull+n.legs||1,p=n.push/t,q=n.pull/t,l=n.legs/t;
  if(p>=.7)return'Push';if(q>=.7)return'Pull';if(l>=.7)return'Legs';if(l<.12)return'Upper body';if(q+l>=.8&&q>.15)return'Pull and legs';if(p+l>=.8&&p>.15)return'Push and legs';return'Full body';
}
function saveImport(imp){
  const rows=[],id={};
  for(const m of imp.map){if(m.x){id[m.name]=m.x;continue}const cid='c_'+m.name.toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,60);let t='r';for(const w of imp.ws)for(const e of w.ex)if(e.name===m.name)for(const s of e.sets){if(s.d)t='d';else if(s.w&&t!=='d')t='w';else if(!s.r&&s.t&&t==='r')t='t'}
    rows.push(['custom',cid,{n:m.name,e:'Other',p:m.near&&m.s>.25?m.near.p:[],s:m.near&&m.s>.25?m.near.s:[],t,r:0}]);id[m.name]=cid}
  for(const w of imp.ws)rows.push([monthId(w.start),'i'+w.start.toString(36),{name:w.name||dayName(w.ex.map(e=>({x:id[e.name],sets:e.sets}))),start:w.start,end:w.end,imp:1,ex:w.ex.map(e=>({x:id[e.name],sets:e.sets}))}]);
  Store.putMany(rows);
}
const csvCell=v=>{v=String(v??'');return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
function toCSV(){const L=[['Date','Workout Name','Duration','Exercise Name','Set Order','Set Type','Weight (kg)','Reps','Distance (km)','Seconds','Notes']];
  for(const w of M.w){const d=new Date(w.start),p=n=>String(n).padStart(2,'0'),ds=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())+':00';for(const e of w.ex)e.sets.forEach((s,i)=>L.push([ds,w.name,Math.round((w.end-w.start)/6e4)+'m',exOf(e.x).n,i+1,{n:'normal',w:'warmup',d:'drop',f:'failure'}[s.k||'n'],s.w?fx(s.w).replace(/,/g,''):'',s.r||'',s.d||'',s.t||'',i?'':e.note||'']))}
  return L.map(r=>r.map(csvCell).join(',')).join('\n')}
