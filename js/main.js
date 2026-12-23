// Start-up and events.
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(el&&!el.disabled&&A[el.dataset.a]){A[el.dataset.a](el,e);return}if(e.target.id==='sheet')shut()});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('#sheet').classList.contains('on'))shut();else if(UI.stack.length){const x=$('[data-a=edclose]',top_().el);if(top_().name==='intro')return;x?A.edclose(x):close()}});
for(const t of ['pointerdown','pointermove'])document.addEventListener(t,e=>{const c=e.target.closest&&e.target.closest('.chart');for(const o of document.querySelectorAll('.chart.on'))if(o!==c)o.classList.remove('on');if(c)chartMove(c,e.clientX)});
(async()=>{
  document.body.insertAdjacentHTML('afterbegin',DEFS);
  Store.load();theme();UI.cur=Store.item('active','cur');
  const start=async()=>{try{await loadExercises()}catch(e){$('#view').innerHTML=`<div class="field hero"><div class="wrap"><h1>The exercise list did not load</h1><p style="margin:10px 0 16px">Check your connection. Your workouts are safe.</p><button class="btn go" data-a="retry">Try again</button></div></div>`;return}
    derive();
    const saved=boot||{};if(['home','ex','ranks','prog'].includes(saved.tab))UI.tab=saved.tab;renderTab();renderNav();
    if(saved.ed){UI.ed=saved.ed;open('editor',{mode:'edit',was:saved.was})}else if(saved.tp){UI.tp=saved.tp;open('editor',{mode:'template',was:saved.was})}else if(saved.live&&UI.cur)open('editor',{mode:'active'});
    if(UI.cur)awake();
    Store.on(()=>{const c=Store.item('active','cur');
      // another tab finished, started or changed the workout
      if(!c&&UI.cur){UI.cur=null}else if(c&&(!UI.cur||c.u>(UI.cur.u||0)&&!(Date.now()-lastTouch<4000)))UI.cur=c;
      theme();changed()},s=>{const e=$('#sync');if(e)e.textContent=SYNC[s]});
    Store.keep();
    if(!cfg().onb&&!UI.cur&&!UI.stack.length)startIntro();else if(!cfg().pal&&!UI.stack.length)open('colours');
  };
  A.retry=start;
  let boot=null,lastTouch=0;document.addEventListener('input',()=>lastTouch=Date.now(),true);document.addEventListener('click',()=>lastTouch=Date.now(),true);
  // where you are in the app, kept across an update
  const snap=()=>{const p=UI.stack.find(q=>q.name==='editor');return{tab:UI.tab,live:!!(p&&p.props.mode==='active'),was:p?p.props.was||'':'',...(p&&p.props.mode==='edit'?{ed:JSON.parse(JSON.stringify(UI.ed))}:{}),...(p&&p.props.mode==='template'?{tp:JSON.parse(JSON.stringify(UI.tp))}:{})}};
  try{boot=JSON.parse(sessionStorage.getItem('lift:snap'));sessionStorage.removeItem('lift:snap')}catch(e){}
  Update.on(()=>!UI.stack.length&&!$('#sheet').classList.contains('on')&&Date.now()-lastTouch>2500,()=>{try{sessionStorage.setItem('lift:snap',JSON.stringify(snap()))}catch(e){}});
  start();
})();
