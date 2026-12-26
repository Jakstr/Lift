// Moving around: the marker in the bottom bar, tabs that slide the way you go, pages that come in from the side,
// and a swipe from the left edge to go back.
const NAVC={home:'var(--go)',ex:'#6BAEFF',ranks:'#FFCB47',prog:'#4AD9A7'};
const SIDE=new Set(['exercise','settings','history','programs','workout','import','year','suggest','week','cloud']);
let enterT=0;
function setTab(t){
  const at=k=>TABS.findIndex(q=>q[0]===k),dir=at(t)-at(UI.tab);UI.tab=t;renderTab();renderNav();scrollTo(0,0);if(!dir||calm())return;
  const v=$('#view'),b=$(`#nav [data-v=${t}]`);v.classList.add('enter',dir<0?'fromL':'fromR');clearTimeout(enterT);enterT=setTimeout(leaveOff,1100);
  b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');
}
const leaveOff=()=>$('#view').classList.remove('enter','fromL','fromR');
// What lies under a side page moves a little to the left, and the colour behind the clock follows what is on top.
function layers(){
  const s=UI.stack,side=i=>!!s[i]&&SIDE.has(s[i].name);$('#view').classList.toggle('behind',side(0));s.forEach((p,i)=>p.el.classList.toggle('behind',side(i+1)));
  const t=s[s.length-1],o=t?null:UI.tab==='ranks'&&tierLook(M.st.overall),c=t?t.strip&&t.strip():o&&o.strip;
  if(c)document.body.style.setProperty('--strip',c);else document.body.style.removeProperty('--strip');
}
(()=>{
  let g=null;const under=()=>UI.stack.length>1?UI.stack[UI.stack.length-2].el:$('#view');
  addEventListener('touchstart',e=>{const p=top_(),t=e.touches[0];g=null;if(e.touches.length===1&&t.clientX<28&&p&&SIDE.has(p.name)&&!$('#sheet').classList.contains('on'))g={p,x:t.clientX,y:t.clientY,t:Date.now(),d:0,on:false}},{passive:true});
  addEventListener('touchmove',e=>{if(!g)return;const t=e.touches[0],dx=t.clientX-g.x,dy=Math.abs(t.clientY-g.y);
    if(!g.on){if(dy>10&&dy>dx){g=null;return}if(dx<8)return;g.on=true;g.u=under();g.u.style.transition='none'}
    e.preventDefault();g.d=Math.max(0,dx);g.p.el.style.transform=`translateX(${g.d}px)`;g.u.style.transform=`translateX(${-22*(1-g.d/innerWidth)}%)`},{passive:false});
  const end=()=>{if(!g||!g.on){g=null;return}const {p,u,d,t}=g,go=d>innerWidth*.35||d>40&&d/(Date.now()-t)>.5;g=null;u.style.transition='';u.style.transform='';
    if(go&&top_()===p)close();else{p.el.style.transition='transform .22s ease-out';p.el.style.transform='';setTimeout(()=>p.el.style.transition='',240)}};
  addEventListener('touchend',end);addEventListener('touchcancel',end);
})();
