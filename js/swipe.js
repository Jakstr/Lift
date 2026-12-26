// Swipe a set to the left to remove it. Works in a workout, in a plan and when you edit an old workout.
(()=>{
  let g=null;
  const clear=(g,ms)=>{const {row,bg}=g;row.style.transition=`transform ${ms}ms ease-out`;row.style.transform='';setTimeout(()=>{bg.remove();row.style.transition=row.style.background='';row.classList.remove('swp')},ms+20)};
  addEventListener('touchstart',e=>{
    const row=e.target.closest&&e.target.closest('.exb .sets .sr');g=null;if(!row||e.touches.length>1||row.classList.contains('swp')||$('#sheet').classList.contains('on'))return;
    const t=e.touches[0];g={row,x0:t.clientX,x:t.clientX,y:t.clientY,t:Date.now(),d:0,on:false};
  },{passive:true});
  addEventListener('touchmove',e=>{
    if(!g)return;const t=e.touches[0],dx=t.clientX-g.x,dy=Math.abs(t.clientY-g.y);
    if(!g.on){
      if(dy>10&&dy>Math.abs(dx)||dx>12){g=null;return}if(dx>-9)return;
      g.on=true;g.x=t.clientX;g.w=g.row.offsetWidth;const f=document.activeElement;if(f&&f.closest('.sr'))f.blur();
      const bg=g.bg=document.createElement('div');bg.className='srx';bg.innerHTML=icon('trash',22)+'<b>Remove</b>';bg.style.cssText=`top:${g.row.offsetTop}px;height:${g.row.offsetHeight}px`;g.row.parentNode.append(bg);g.row.classList.add('swp');g.row.style.transition='none';
    }
    e.preventDefault();g.d=Math.min(0,t.clientX-g.x);g.row.style.transform=`translateX(${g.d}px)`;
    const go=-g.d>g.w*.36;if(go!==g.go){g.go=go;g.bg.classList.toggle('go',go);if(go)try{navigator.vibrate&&navigator.vibrate(12)}catch(x){}}
  },{passive:false});
  addEventListener('touchend',()=>{
    if(!g||!g.on){g=null;return}const q=g,flick=q.d<-30&&(q.x0-q.x-q.d)/(Date.now()-q.t)>.4;g=null;
    if(!q.go&&!flick)return clear(q,200);
    q.bg.classList.add('go');const ms=calm()?0:170,h=q.row.offsetHeight,c=ctx(q.row);
    q.row.style.transition=`transform ${ms}ms ease-in`;q.row.style.transform=`translateX(${-q.w*1.1}px)`;
    setTimeout(()=>{
      if(!q.row.isConnected)return;
      for(const el of [q.row,q.bg])el.style.overflow='hidden';
      q.row.style.height=h+'px';void q.row.offsetHeight;q.row.style.transition=`height ${ms}ms,padding ${ms}ms`;q.row.style.height=q.row.style.paddingTop=q.row.style.paddingBottom='0px';q.bg.style.transition=`height ${ms}ms`;q.bg.style.height='0px';
      setTimeout(()=>drop(c),ms);
    },ms);
  });
  addEventListener('touchcancel',()=>{if(g&&g.on)clear(g,200);g=null});
  function drop(c){
    const e=c.o&&c.o.ex[c.i],s=e&&e.sets[c.j];if(!s)return;e.sets.splice(c.j,1);redrawEx(c);
    UI.gone={c,e,s};for(const t of document.querySelectorAll('.toast.und'))t.remove();
    toast('<span>Set removed</span><button class="btn sm" data-a="unset">Undo</button>','und');
  }
  A.unset=el=>{const q=UI.gone;UI.gone=null;const t=el.closest('.toast');if(t)t.remove();if(!q)return;const {c,e,s}=q,i=c.o.ex.indexOf(e);
    if(i<0||W(c.m)!==c.o)return;e.sets.splice(Math.min(c.j,e.sets.length),0,s);const p=edPage();if(p)redrawEx({p,m:c.m,o:c.o,i})};
})();
