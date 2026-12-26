// Automatic backup to a private GitHub repository the user owns. Off until it is set up under Settings, Automatic backup.
// The key is pasted in by the user and stays in this browser. It is not part of the workouts, so it is never in a backup.
const Cloud=(()=>{
  const API='https://api.github.com',NAME='lift-backup',FILE='lift-backup.json',SKIP='active';
  let busy=null,timer=0,due=0,restored=()=>{};
  const state=()=>{try{return JSON.parse(Store.ls.get('gh'))}catch(e){return null}};
  // turned off while a copy was on its way: stay off
  const keep=o=>{const c=state();if(!c)return null;const s={...c,...o};Store.ls.set('gh',JSON.stringify(s));return s};
  // redraw only what shows the backup, never a page that is in the middle of something
  const show=was=>{for(const p of UI.stack)if((p.name==='cloud'||p.name==='settings')&&!p.el.contains(document.activeElement&&document.activeElement.closest('input,textarea')))draw(p);if(!UI.stack.length&&was!==((state()||{}).err||''))renderTab()};
  const fail=(code,text)=>Object.assign(new Error(text||code),{code});
  const docs=()=>{const d=Store.dump();delete d[SKIP];return d};
  // newest change and number of entries: tells whether there is something new, and whether something went missing here
  const mark=d=>{let u=0,n=0;for(const id in d)for(const k in d[id].items){n++;u=Math.max(u,d[id].items[k].u||0)}return{u,n}};
  async function call(tok,path,opt={}){
    const c=new AbortController(),t=setTimeout(()=>c.abort(),3e4);let r;
    try{r=await fetch(API+path,{cache:'no-store',...opt,signal:c.signal,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+tok,...(opt.body?{'Content-Type':'application/json'}:{}),...opt.headers}})}catch(e){throw fail('off')}finally{clearTimeout(t)}
    if(r.ok)return r;
    if(r.status===401)throw fail('key');
    if(r.status===409||r.status===422)throw fail('clash');
    if(r.status===429||r.status>=500||r.headers.get('x-ratelimit-remaining')==='0')throw fail('off');
    if(r.status===404)throw fail('none');
    throw fail('repo');
  }
  const b64=s=>{const b=new TextEncoder().encode(s);let o='';for(let i=0;i<b.length;i+=32768)o+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(o)};
  // the copy on GitHub: its id, or null when there is none yet
  async function remote(s){try{const l=await(await call(s.tok,`/repos/${s.repo}/contents/`)).json(),f=Array.isArray(l)&&l.find(q=>q.name===FILE);return f?f.sha:null}catch(e){if(e.code==='none')return null;throw e}}
  // take in what the copy has that is newer than here. Nothing here is lost.
  async function pull(s){
    const sha=await remote(s);if(!sha)return{sha:null,got:0};
    let o;try{o=await(await call(s.tok,`/repos/${s.repo}/contents/${FILE}`,{headers:{Accept:'application/vnd.github.raw+json'}})).json()}catch(e){throw e.code?e:fail('bad')}
    if(!o||o.app!=='lift'||!o.docs)throw fail('bad');delete o.docs[SKIP];
    const got=Store.merge(o.docs);if(got)restored();return{sha,got};
  }
  async function push(s){
    const d=docs(),m=mark(d),w=Object.keys(d).filter(k=>k.startsWith('w-')).reduce((a,k)=>a+Object.values(d[k].items).filter(i=>!i.del).length,0);
    const r=await(await call(s.tok,`/repos/${s.repo}/contents/${FILE}`,{method:'PUT',body:JSON.stringify({message:`Backup, ${w} workouts`,content:b64(JSON.stringify({app:'lift',v:1,docs:d})),...(s.sha?{sha:s.sha}:{})})})).json();
    return keep({sha:r.content.sha,at:Date.now(),u:m.u,n:m.n,w,err:''});
  }
  const dirty=()=>{const s=state();return !!s&&mark(docs()).u!==s.u};
  // one at a time. Resolves true when the copy is up to date.
  function run(force){
    if(busy)return busy;const s=state();if(!s||!force&&!dirty())return Promise.resolve(!!s);clearTimeout(timer);due=0;
    const was=s.err||'';
    busy=(async()=>{
      await 0;try{
        // fewer entries here than in the last copy means this phone lost something: fetch before saving over it
        if(mark(docs()).n<(s.n||0))s.sha=(await pull(s)).sha;
        try{await push(s)}catch(e){if(e.code!=='clash')throw e;s.sha=(await pull(s)).sha;await push(s)}
        return true;
      }catch(e){if(e.code!=='off')keep({err:e.code==='none'?'repo':e.code||'bad'});return false}
      finally{busy=null;show(was)}
    })();show(was);return busy;
  }
  // a finished workout is saved at once, small changes are gathered for a minute
  function soon(id){if(!state()||id===SKIP)return;const at=Date.now()+(id.startsWith('w-')?1500:6e4);if(due&&due<=at)return;due=at;clearTimeout(timer);timer=setTimeout(()=>{due=0;run()},at-Date.now())}
  async function connect(tok){
    const me=await(await call(tok,'/user')).json();let r;
    try{r=await(await call(tok,`/repos/${me.login}/${NAME}`)).json()}catch(e){throw e.code==='none'||e.code==='repo'?fail('norepo'):e}
    if(!r.private)throw fail('public');
    const s={tok,repo:r.full_name,sha:null},p=await pull(s);s.sha=p.sha;
    try{Store.ls.set('gh',JSON.stringify(s));await push(s)}catch(e){Store.ls.del('gh');throw e.code==='repo'||e.code==='none'?fail('read'):e}
    return p.got;
  }
  return{connect,run,soon,dirty,NAME,
    on(f){restored=f;Store.onSave(soon);const go=()=>{if(!document.hidden)run()};document.addEventListener('visibilitychange',go);addEventListener('online',go);go()},
    off(){clearTimeout(timer);due=0;Store.ls.del('gh')},
    get state(){return state()},get busy(){return !!busy}};
})();

/* ---------- the page ---------- */
const CLOUDERR={key:'GitHub does not accept the key any more. It has expired or been deleted, so make a new one.',repo:'Lift can no longer write to the repository. Make a new key and pick lift-backup.',bad:'The copy on GitHub could not be read, so nothing was saved over it.',clash:'GitHub was busy. Lift tries again the next time you open it.'};
const CONNERR={off:'No answer from GitHub. Check your connection and try again.',key:'GitHub does not know that key. Copy the whole key and try again.',norepo:'The key works, but it cannot see a repository named lift-backup. Check step 1, and that you picked it in step 2.',public:'That repository is public, so anyone could read your training. Make it private on GitHub and try again.',read:'The key can read but not write. In step 2, Contents has to be Read and write.',bad:'The backup in that repository could not be read.'};
const agoText=t=>{const n=dnum(Date.now())-dnum(t);return n<1?'today at '+new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):n===1?'yesterday':n+' days ago'};
const cloudText=()=>{const s=Cloud.state;return !s?'Off. Saves to your own GitHub':s.err?'Stopped. Tap to fix it':Cloud.busy?'Saving now':s.at?'Saved '+agoText(s.at):'On'};
const NEWREPO='https://github.com/new?name=lift-backup&visibility=private&description=Backup+from+Lift',NEWKEY='https://github.com/settings/personal-access-tokens/new?name=Lift+backup&description=Lets+Lift+save+to+lift-backup&expires_in=366&contents=write';
const keyBox=l=>`<label class="lab">${l}<input class="in" id="ghk" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…"></label><p class="warnb" id="gherr" role="alert" style="margin-top:10px" hidden></p><button class="btn go full" style="margin-top:12px" data-a="ghgo">Connect</button>`;
const ghStep=(n,t,b)=>`<li><b class="num">${n}</b><div><h3>${t}</h3>${b}</div></li>`,ghLink=(u,t)=>`<a class="btn sm" href="${u}" target="_blank" rel="noopener">${t}${icon('link',18)}</a>`;
const makeKey=`<p>Choose <b>Only select repositories</b> and pick lift-backup. The rest is filled in. Press Generate token and copy it.</p>${ghLink(NEWKEY,'Make the key')}`;
PAGES.cloud=()=>{
  const s=Cloud.state;
  if(!s)return bar('Automatic backup')+`<div class="wrap pb"><p style="margin-top:8px">Lift can save a copy to a private place on your GitHub after every workout. You set it up once.</p><ol class="ghs">${
    ghStep(1,'Make a private repository',`<p>Name it lift-backup. Got one from before? Skip this.</p>${ghLink(NEWREPO,'Make the repository')}`)}${ghStep(2,'Make a key',makeKey)}${ghStep(3,'Paste the key here',keyBox('Key'))}</ol>
    <p class="mut" style="font-size:15px">The key stays on this phone and only opens that one repository. It lasts a year, and Lift tells you when it needs a new one. If there is a backup there already, it is brought back here.</p></div>`;
  return bar('Automatic backup')+`<div class="wrap pb"><div class="ghst ${s.err?'bad':''}">${icon(s.err?'info':'check',34)}<div><h1>${s.err?'Backup has stopped':Cloud.busy?'Saving now':'Backup is on'}</h1><p>${s.err?CLOUDERR[s.err]||CLOUDERR.bad:s.at?`${s.w} workouts saved ${agoText(s.at)}`:''}</p></div></div>
    ${s.err==='key'||s.err==='repo'?`<ol class="ghs">${ghStep(1,'Make a new key',makeKey)}${ghStep(2,'Paste it here',keyBox('Key'))}</ol>`:''}
    <button class="btn full" data-a="ghnow" ${Cloud.busy?'disabled':''}>Back up now</button>
    <div class="menu" style="margin-top:14px"><a href="https://github.com/${esc(s.repo)}/commits" target="_blank" rel="noopener">${icon('list')}Older copies on GitHub</a><button data-a="ghoff" class="red">${icon('close')}Turn off</button></div>
    <p class="mut" style="font-size:15px;margin-top:14px">New phone? Open Lift there, choose I have a backup, and connect with a new key.</p></div>`;
};
A.cloud=()=>{shut();open('cloud')};
A.ghgo=async el=>{
  const i=$('#ghk'),k=i.value.trim(),e=$('#gherr');e.hidden=true;if(!k)return i.focus();el.disabled=true;el.textContent='Connecting';
  try{const got=await Cloud.connect(k);i.blur();const ob=UI.stack.some(p=>p.name==='intro');if(ob&&cfg().onb)obLeave();else refresh();say(got?`${M.w.length} workouts are here, and backup is on`:'Backup is on')}
  catch(x){if(!el.isConnected)return;e.textContent=CONNERR[x.code]||CONNERR.off;e.hidden=false;el.disabled=false;el.textContent='Connect'}
};
A.ghnow=async()=>{const p=Cloud.run(true);refresh();say(await p?'Backup saved':Cloud.state&&Cloud.state.err?'Backup did not work':'No answer from GitHub. Lift tries again later')};
A.ghoff=async()=>{if(await ask('Turn off automatic backup?','The copies on GitHub stay. New workouts are only saved on this phone.',[['Keep it on','no','go'],['Turn off','yes','bad']])==='yes'){Cloud.off();refresh();say('Automatic backup is off')}};
A.bkask=()=>sheet('Back up your workouts',`<div style="display:grid;gap:10px"><button class="btn go full" data-a="cloud">Do it automatically</button><button class="btn full" data-a="bkfile">Save a file now</button></div>`);
A.bkfile=()=>{shut();A.backup()};
A.obrestore=()=>sheet('Where is the backup?',`<div style="display:grid;gap:10px"><button class="btn full" data-a="rsfile">${icon('file')}In a file</button><button class="btn full" data-a="cloud">${icon('link')}On my GitHub</button></div>`);
A.rsfile=()=>{shut();A.restore()};
